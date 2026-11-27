import type { IncomingMessage, ServerResponse } from 'http';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { configureAi } from '../supabase/functions/curio-api/lib/ai.ts';
import { handleCurioRequest } from '../supabase/functions/curio-api/lib/router.ts';
import { generateSampleCourse } from '../supabase/functions/curio-api/lib/sampleCourse.ts';
import type { SyncAccount, SyncStore } from '../supabase/functions/curio-api/lib/sync.ts';

// ---------------------------------------------------------------
// LOCAL DEV BACKEND
// Optional: the app normally talks to the Supabase Edge Function. Set
// VITE_API_BASE= (empty) in .env.local to use this local copy instead.
// It runs the exact same router, with a JSON file standing in for Postgres.
// ---------------------------------------------------------------

// Re-read .env on every call so key changes apply without a restart
configureAi(() => {
  const envPath = path.resolve(process.cwd(), '.env');
  const parsed = fs.existsSync(envPath) ? dotenv.parse(fs.readFileSync(envPath)) : {};
  return {
    apiKey: parsed.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY || '',
    model: parsed.OPENROUTER_MODEL || process.env.OPENROUTER_MODEL || undefined,
  };
});

const STORE_FILE = path.resolve(process.cwd(), 'data', 'sync-accounts.json');
const FAILURE_WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, number[]>();

function readAccounts(): Record<string, SyncAccount> {
  if (!fs.existsSync(STORE_FILE)) return {};
  const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')) as { accounts?: Record<string, SyncAccount> };
  return parsed.accounts || {};
}

function writeAccounts(accounts: Record<string, SyncAccount>): void {
  fs.mkdirSync(path.dirname(STORE_FILE), { recursive: true });
  const tmp = `${STORE_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify({ accounts }));
  fs.renameSync(tmp, STORE_FILE);
}

const fileStore: SyncStore = {
  async get(learnerId) {
    return readAccounts()[learnerId] || null;
  },
  async insert(account) {
    const accounts = readAccounts();
    if (accounts[account.learnerId]) return false;
    accounts[account.learnerId] = account;
    writeAccounts(accounts);
    return true;
  },
  async update(learnerId, snapshot, expectedVersion) {
    const accounts = readAccounts();
    const current = accounts[learnerId];
    if (!current || current.version !== expectedVersion) return false;
    accounts[learnerId] = { ...current, snapshot, version: expectedVersion + 1 };
    writeAccounts(accounts);
    return true;
  },
  async recordFailure(learnerId) {
    failures.set(learnerId, [...(failures.get(learnerId) || []), Date.now()]);
    return this.recentFailures(learnerId);
  },
  async recentFailures(learnerId) {
    const recent = (failures.get(learnerId) || []).filter((t) => Date.now() - t < FAILURE_WINDOW_MS);
    failures.set(learnerId, recent);
    return recent.length;
  },
};

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export async function handleApiRequest(req: IncomingMessage, res: ServerResponse, _next?: () => void): Promise<void> {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(name, value);
    else if (Array.isArray(value)) headers.set(name, value.join(', '));
  }
  const method = req.method || 'GET';
  const body = method === 'GET' || method === 'HEAD' ? undefined : new Uint8Array(await readBody(req));
  const request = new Request(`http://${req.headers.host || 'localhost'}${req.url || '/'}`, { method, headers, body });

  const response = await handleCurioRequest(request, { store: fileStore, sampleCourse: generateSampleCourse });
  res.statusCode = response.status;
  response.headers.forEach((value, name) => res.setHeader(name, value));
  res.end(Buffer.from(await response.arrayBuffer()));
}
