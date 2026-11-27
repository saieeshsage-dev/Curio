import { mergeSnapshots, normalizeSnapshot, type SyncSnapshot } from './snapshot.ts';

// ---------------------------------------------------------------
// ACCOUNT SYNC (runtime-neutral)
// Accounts are keyed by the learner's public 5-character ID and protected by
// a server-generated Sync Key, stored only as a salted PBKDF2 hash. Storage is
// pluggable: Postgres on Supabase, a JSON file for the local dev server.
// ---------------------------------------------------------------

export interface SyncAccount {
  learnerId: string;
  keyHash: string;
  salt: string;
  snapshot: SyncSnapshot;
  version: number;
}

export interface SyncStore {
  get(learnerId: string): Promise<SyncAccount | null>;
  // Inserts a new account; resolves false if the learner ID is already taken.
  insert(account: SyncAccount): Promise<boolean>;
  // Saves only if the stored version still equals `expectedVersion`; resolves
  // false when another device saved first, so the caller can merge again.
  update(learnerId: string, snapshot: SyncSnapshot, expectedVersion: number): Promise<boolean>;
  // Records a failed key attempt; resolves the number of failures in the last 15 minutes.
  recordFailure(learnerId: string): Promise<number>;
  recentFailures(learnerId: string): Promise<number>;
}

export class SyncError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const KEY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I look-alikes
const LEARNER_ID_RE = /^[A-Z0-9]{5}$/;
const PBKDF2_ITERATIONS = 150_000;
const MAX_FAILURES = 10;

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

function generateSyncKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const chars = Array.from(bytes, (b) => KEY_ALPHABET[b % KEY_ALPHABET.length]).join('');
  return chars.match(/.{4}/g)!.join('-');
}

function normalizeKey(key: string): string {
  return key.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

async function hashKey(key: string, salt: string): Promise<string> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(normalizeKey(key)), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: PBKDF2_ITERATIONS },
    material,
    256
  );
  return toHex(new Uint8Array(bits));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function parseLearnerId(raw: unknown): string {
  const id = typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  if (!LEARNER_ID_RE.test(id)) throw new SyncError(400, 'Learner IDs are 5 letters or numbers, e.g. K9W4X.');
  return id;
}

export async function registerAccount(
  store: SyncStore,
  learnerIdRaw: unknown,
  snapshotRaw: unknown
): Promise<{ syncKey: string; snapshot: SyncSnapshot }> {
  const learnerId = parseLearnerId(learnerIdRaw);
  const snapshot = normalizeSnapshot(snapshotRaw);
  if (!snapshot.learner || snapshot.learner.id !== learnerId) {
    throw new SyncError(400, 'The snapshot does not belong to this Learner ID.');
  }
  const syncKey = generateSyncKey();
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const created = await store.insert({ learnerId, keyHash: await hashKey(syncKey, salt), salt, snapshot, version: 1 });
  if (!created) {
    throw new SyncError(409, 'Sync is already turned on for this Learner ID. Use "Link this device" with your Sync Key instead.');
  }
  return { syncKey, snapshot };
}

export async function pushSnapshot(
  store: SyncStore,
  learnerIdRaw: unknown,
  syncKey: unknown,
  snapshotRaw: unknown
): Promise<{ snapshot: SyncSnapshot }> {
  const learnerId = parseLearnerId(learnerIdRaw);
  if ((await store.recentFailures(learnerId)) >= MAX_FAILURES) {
    throw new SyncError(429, 'Too many incorrect Sync Key attempts. Please wait 15 minutes and try again.');
  }

  let account = await store.get(learnerId);
  const valid =
    account !== null && typeof syncKey === 'string' && constantTimeEqual(await hashKey(syncKey, account.salt), account.keyHash);
  if (!account || !valid) {
    await store.recordFailure(learnerId);
    throw new SyncError(401, 'That Learner ID and Sync Key do not match a synced account.');
  }

  const incoming = normalizeSnapshot(snapshotRaw);
  // A device may only contribute data to this account, never swap its identity
  if (incoming.learner && incoming.learner.id !== learnerId) incoming.learner = null;

  // Optimistic concurrency: if another device saved in between, merge again.
  for (let attempt = 0; attempt < 5; attempt++) {
    const merged = mergeSnapshots(account.snapshot, incoming);
    if (await store.update(learnerId, merged, account.version)) return { snapshot: merged };
    const fresh = await store.get(learnerId);
    if (!fresh) throw new SyncError(404, 'This synced account no longer exists.');
    account = fresh;
  }
  throw new SyncError(503, 'The account is busy syncing from another device. Please try again.');
}
