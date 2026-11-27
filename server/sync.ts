import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { mergeSnapshots, normalizeSnapshot, type SyncSnapshot } from '../src/sync/snapshot';

// ---------------------------------------------------------------
// ACCOUNT SYNC STORE
// One JSON file holding every synced learner. Accounts are keyed by the
// learner's public 5-character ID and protected by a server-generated
// Sync Key, stored only as a salted scrypt hash.
// ---------------------------------------------------------------

interface SyncAccount {
  keyHash: string;
  salt: string;
  snapshot: SyncSnapshot;
  createdAt: string;
  updatedAt: string;
}

interface SyncStore {
  accounts: Record<string, SyncAccount>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'sync-accounts.json');
const KEY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I look-alikes
const LEARNER_ID_RE = /^[A-Z0-9]{5}$/;

export class SyncError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function loadStore(): SyncStore {
  try {
    if (!fs.existsSync(STORE_FILE)) return { accounts: {} };
    const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')) as SyncStore;
    return parsed && parsed.accounts ? parsed : { accounts: {} };
  } catch (err) {
    // Never silently start over on top of a store we failed to read
    throw new SyncError(500, 'Sync storage is unreadable: ' + (err instanceof Error ? err.message : String(err)));
  }
}

function saveStore(store: SyncStore): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = STORE_FILE + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store));
  fs.renameSync(tmp, STORE_FILE);
}

// Requests are handled one at a time so two devices pushing at once can't
// interleave a read-modify-write and drop each other's changes.
let queue: Promise<unknown> = Promise.resolve();
function serialized<T>(task: () => T | Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

function generateSyncKey(): string {
  const bytes = crypto.randomBytes(16);
  const chars = Array.from(bytes, (b) => KEY_ALPHABET[b % KEY_ALPHABET.length]).join('');
  return chars.match(/.{4}/g)!.join('-');
}

function normalizeKey(key: string): string {
  return key.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function hashKey(key: string, salt: string): string {
  return crypto.scryptSync(normalizeKey(key), salt, 32).toString('hex');
}

function keyMatches(key: string, account: SyncAccount): boolean {
  const expected = Buffer.from(account.keyHash, 'hex');
  const actual = Buffer.from(hashKey(key, account.salt), 'hex');
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

// Throttle guesses per learner ID: 10 failures per 15 minutes.
const failures = new Map<string, number[]>();
const FAILURE_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;

function assertNotThrottled(learnerId: string) {
  const now = Date.now();
  const recent = (failures.get(learnerId) || []).filter((t) => now - t < FAILURE_WINDOW_MS);
  failures.set(learnerId, recent);
  if (recent.length >= MAX_FAILURES) {
    throw new SyncError(429, 'Too many incorrect Sync Key attempts. Please wait 15 minutes and try again.');
  }
}

function recordFailure(learnerId: string) {
  failures.set(learnerId, [...(failures.get(learnerId) || []), Date.now()]);
}

export function parseLearnerId(raw: unknown): string {
  const id = typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  if (!LEARNER_ID_RE.test(id)) throw new SyncError(400, 'Learner IDs are 5 letters or numbers, e.g. K9W4X.');
  return id;
}

export function registerAccount(
  learnerIdRaw: unknown,
  snapshotRaw: unknown
): Promise<{ syncKey: string; snapshot: SyncSnapshot }> {
  return serialized(() => {
    const learnerId = parseLearnerId(learnerIdRaw);
    const incoming = normalizeSnapshot(snapshotRaw);
    if (!incoming.learner || incoming.learner.id !== learnerId) {
      throw new SyncError(400, 'The snapshot does not belong to this Learner ID.');
    }
    const store = loadStore();
    if (store.accounts[learnerId]) {
      throw new SyncError(
        409,
        'Sync is already turned on for this Learner ID. Use "Link this device" with your Sync Key instead.'
      );
    }
    const syncKey = generateSyncKey();
    const salt = crypto.randomBytes(16).toString('hex');
    const now = new Date().toISOString();
    store.accounts[learnerId] = { keyHash: hashKey(syncKey, salt), salt, snapshot: incoming, createdAt: now, updatedAt: now };
    saveStore(store);
    return { syncKey, snapshot: incoming };
  });
}

export function pushSnapshot(
  learnerIdRaw: unknown,
  syncKey: unknown,
  snapshotRaw: unknown
): Promise<{ snapshot: SyncSnapshot }> {
  return serialized(() => {
    const learnerId = parseLearnerId(learnerIdRaw);
    assertNotThrottled(learnerId);
    const store = loadStore();
    const account = store.accounts[learnerId];
    if (!account || typeof syncKey !== 'string' || !keyMatches(syncKey, account)) {
      recordFailure(learnerId);
      throw new SyncError(401, 'That Learner ID and Sync Key do not match a synced account.');
    }
    const incoming = normalizeSnapshot(snapshotRaw);
    // A device may only contribute data to this account, never swap its identity
    if (incoming.learner && incoming.learner.id !== learnerId) incoming.learner = null;
    const merged = mergeSnapshots(account.snapshot, incoming);
    account.snapshot = merged;
    account.updatedAt = new Date().toISOString();
    saveStore(store);
    return { snapshot: merged };
  });
}
