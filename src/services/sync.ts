import { mergeSnapshots, normalizeSnapshot, type SyncSnapshot } from '../sync/snapshot';
import { apiUrl, hasServerAddress } from './apiBase';
import {
  getCourseProgress,
  getEnrolledCourseIds,
  LOCAL_CHANGE_EVENT,
  SYNC_META_STORAGE_KEY,
  SYNCED_KEYS,
  TOMBSTONES_STORAGE_KEY,
} from './storage';

// ---------------------------------------------------------------
// CLIENT SYNC ENGINE
// The device always works from its own localStorage. When sync is on and
// the server is reachable, it pushes a full snapshot, receives the merged
// account back, and folds that into local data.
// ---------------------------------------------------------------

const CONFIG_KEY = 'curio-sync-config';
export const SYNCED_EVENT = 'curio-synced'; // local data was replaced by merged data
const STATUS_EVENT = 'curio-sync-status';
const PUSH_DEBOUNCE_MS = 3000;
const PERIODIC_SYNC_MS = 60000;

export interface SyncConfig {
  learnerId: string;
  syncKey: string;
  lastSyncAt?: string;
}

export type SyncState = 'off' | 'syncing' | 'synced' | 'offline' | 'error';

export interface SyncStatus {
  state: SyncState;
  lastSyncAt?: string;
  error?: string;
}

type Collection = keyof typeof SYNCED_KEYS;
const COLLECTIONS = Object.keys(SYNCED_KEYS) as Collection[];

// ---------- config ----------

export function getSyncConfig(): SyncConfig | null {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    const parsed = raw ? (JSON.parse(raw) as SyncConfig) : null;
    return parsed && parsed.learnerId && parsed.syncKey ? parsed : null;
  } catch {
    return null;
  }
}

function saveSyncConfig(config: SyncConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

// ---------- status ----------

let status: SyncStatus = (() => {
  const config = getSyncConfig();
  return config ? { state: 'synced', lastSyncAt: config.lastSyncAt } : { state: 'off' };
})();

export function getSyncStatus(): SyncStatus {
  return status;
}

function setStatus(next: SyncStatus): void {
  status = next;
  window.dispatchEvent(new Event(STATUS_EVENT));
}

export function onSyncStatusChange(listener: (s: SyncStatus) => void): () => void {
  const handler = () => listener(status);
  window.addEventListener(STATUS_EVENT, handler);
  return () => window.removeEventListener(STATUS_EVENT, handler);
}

// ---------- snapshot <-> localStorage ----------

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export function buildLocalSnapshot(): SyncSnapshot {
  const raw: Record<string, unknown> = {};
  for (const collection of COLLECTIONS) raw[collection] = readJson(SYNCED_KEYS[collection]);
  // A new learner's starter enrollment and progress are defaults the app shows
  // without ever saving; sync must see what the learner sees.
  raw.enrolled = getEnrolledCourseIds();
  raw.progress = getCourseProgress();
  raw.meta = readJson(SYNC_META_STORAGE_KEY);
  raw.tombstones = readJson(TOMBSTONES_STORAGE_KEY);
  return normalizeSnapshot(raw);
}

// Writes a merged snapshot into localStorage without stamping it as a local
// edit. Returns true if anything the app displays actually changed.
function applySnapshot(snapshot: SyncSnapshot): boolean {
  let changed = false;
  for (const collection of COLLECTIONS) {
    const value = snapshot[collection];
    if (value === null || value === undefined) continue; // never erase local data with "nothing"
    const key = SYNCED_KEYS[collection];
    const next = JSON.stringify(value);
    if (localStorage.getItem(key) !== next) {
      localStorage.setItem(key, next);
      changed = true;
    }
  }
  localStorage.setItem(SYNC_META_STORAGE_KEY, JSON.stringify(snapshot.meta));
  localStorage.setItem(TOMBSTONES_STORAGE_KEY, JSON.stringify(snapshot.tombstones));
  return changed;
}

// ---------- network ----------

async function postJson(path: string, body: unknown, config?: SyncConfig) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config) headers.Authorization = `Bearer ${config.learnerId}:${config.syncKey}`;
  let res: Response;
  try {
    res = await fetch(apiUrl(path), { method: 'POST', headers, body: JSON.stringify(body) });
  } catch {
    throw new SyncNetworkError();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Sync failed (HTTP ${res.status})`);
  }
  return data as { snapshot: unknown; syncKey?: string };
}

class SyncNetworkError extends Error {
  constructor() {
    super("Can't reach the Curio server right now. Your progress is saved on this device and will sync later.");
  }
}

// ---------- public actions ----------

// Turns sync on for the learner on this device. Returns the new Sync Key.
export async function enableSync(learnerId: string): Promise<string> {
  if (!hasServerAddress()) throw new Error('Add the Curio server address first.');
  setStatus({ state: 'syncing' });
  try {
    const data = await postJson('/api/sync/register', { learnerId, snapshot: buildLocalSnapshot() });
    const syncKey = data.syncKey as string;
    const now = new Date().toISOString();
    saveSyncConfig({ learnerId, syncKey, lastSyncAt: now });
    setStatus({ state: 'synced', lastSyncAt: now });
    startAutoSync();
    return syncKey;
  } catch (err) {
    setStatus({ state: 'off', error: err instanceof Error ? err.message : String(err) });
    throw err;
  }
}

// Joins this device to an existing account. Courses, notes and progress made on
// this device are kept and added to the account; the account's identity wins.
export async function linkDevice(learnerIdRaw: string, syncKeyRaw: string): Promise<void> {
  if (!hasServerAddress()) throw new Error('Add the Curio server address first.');
  const config: SyncConfig = {
    learnerId: learnerIdRaw.trim().toUpperCase(),
    syncKey: syncKeyRaw.trim().toUpperCase(),
  };
  // Without the old identity or its edit times, the account wins every
  // "latest edit" decision while this device's own items are still unioned in.
  const local = { ...buildLocalSnapshot(), learner: null, meta: {} };
  setStatus({ state: 'syncing' });
  try {
    const data = await postJson('/api/sync/push', { snapshot: local }, config);
    const merged = mergeSnapshots(normalizeSnapshot(data.snapshot), local);
    applySnapshot(merged);
    const now = new Date().toISOString();
    saveSyncConfig({ ...config, lastSyncAt: now });
    setStatus({ state: 'synced', lastSyncAt: now });
    window.dispatchEvent(new Event(SYNCED_EVENT));
    startAutoSync();
  } catch (err) {
    setStatus({ state: getSyncConfig() ? 'error' : 'off', error: err instanceof Error ? err.message : String(err) });
    throw err;
  }
}

export function disconnectDevice(): void {
  localStorage.removeItem(CONFIG_KEY);
  setStatus({ state: 'off' });
}

let inFlight: Promise<void> | null = null;
let rerunRequested = false;

export function syncNow(): Promise<void> {
  if (inFlight) {
    rerunRequested = true;
    return inFlight;
  }
  inFlight = (async () => {
    try {
      do {
        rerunRequested = false;
        await pushOnce();
      } while (rerunRequested);
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

async function pushOnce(): Promise<void> {
  const config = getSyncConfig();
  if (!config) return;
  if (!hasServerAddress()) {
    setStatus({ state: 'error', lastSyncAt: config.lastSyncAt, error: 'Add the Curio server address in Sync settings.' });
    return;
  }
  setStatus({ state: 'syncing', lastSyncAt: config.lastSyncAt });
  try {
    const data = await postJson('/api/sync/push', { snapshot: buildLocalSnapshot() }, config);
    // Re-read local data: anything the learner did while the request was in
    // flight must survive, and will go up on the next push.
    const merged = mergeSnapshots(normalizeSnapshot(data.snapshot), buildLocalSnapshot());
    const changed = applySnapshot(merged);
    const now = new Date().toISOString();
    saveSyncConfig({ ...config, lastSyncAt: now });
    setStatus({ state: 'synced', lastSyncAt: now });
    if (changed) window.dispatchEvent(new Event(SYNCED_EVENT));
  } catch (err) {
    const offline = err instanceof SyncNetworkError;
    setStatus({
      state: offline ? 'offline' : 'error',
      lastSyncAt: config.lastSyncAt,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

let autoSyncStarted = false;

export function startAutoSync(): void {
  if (autoSyncStarted) {
    if (getSyncConfig()) void syncNow();
    return;
  }
  autoSyncStarted = true;
  let debounce: ReturnType<typeof setTimeout> | undefined;
  const runIfEnabled = () => {
    if (getSyncConfig()) void syncNow();
  };
  window.addEventListener(LOCAL_CHANGE_EVENT, () => {
    clearTimeout(debounce);
    debounce = setTimeout(runIfEnabled, PUSH_DEBOUNCE_MS);
  });
  window.addEventListener('online', runIfEnabled);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') runIfEnabled();
  });
  setInterval(runIfEnabled, PERIODIC_SYNC_MS);
  runIfEnabled();
}
