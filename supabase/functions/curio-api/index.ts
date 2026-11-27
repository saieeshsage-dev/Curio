import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { configureAi } from './lib/ai.ts';
import { handleCurioRequest } from './lib/router.ts';
import type { SyncAccount, SyncStore } from './lib/sync.ts';
import type { SyncSnapshot } from './lib/snapshot.ts';

// Curio backend on Supabase: AI generation, the AI tutor, and account sync.
// The OpenRouter key is the project secret OPENROUTER_API_KEY; the browser and
// the Android app never see it.

configureAi(() => ({
  apiKey: Deno.env.get('OPENROUTER_API_KEY') || '',
  model: Deno.env.get('CURIO_AI_MODEL') || undefined,
  // Leave headroom under the free plan's 150-second function limit
  callBudgetMs: 135_000,
}));

function serviceKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}') as Record<string, string>;
    if (keys.default) return keys.default;
  } catch {
    // fall back to the legacy key below
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
}

const db = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

const FAILURE_WINDOW_MS = 15 * 60 * 1000;

const postgresStore: SyncStore = {
  async get(learnerId) {
    const { data, error } = await db
      .from('curio_sync_accounts')
      .select('learner_id, key_hash, salt, snapshot, version')
      .eq('learner_id', learnerId)
      .maybeSingle();
    if (error) throw new Error('Sync storage error: ' + error.message);
    if (!data) return null;
    return {
      learnerId: data.learner_id,
      keyHash: data.key_hash,
      salt: data.salt,
      snapshot: data.snapshot as SyncSnapshot,
      version: data.version,
    } satisfies SyncAccount;
  },

  async insert(account) {
    const { error } = await db.from('curio_sync_accounts').insert({
      learner_id: account.learnerId,
      key_hash: account.keyHash,
      salt: account.salt,
      snapshot: account.snapshot,
      version: account.version,
    });
    if (!error) return true;
    if (error.code === '23505') return false; // learner ID already has an account
    throw new Error('Sync storage error: ' + error.message);
  },

  async update(learnerId, snapshot, expectedVersion) {
    const { data, error } = await db
      .from('curio_sync_accounts')
      .update({ snapshot, version: expectedVersion + 1, updated_at: new Date().toISOString() })
      .eq('learner_id', learnerId)
      .eq('version', expectedVersion)
      .select('learner_id');
    if (error) throw new Error('Sync storage error: ' + error.message);
    return (data?.length || 0) > 0;
  },

  async recordFailure(learnerId) {
    const { error } = await db.from('curio_sync_failures').insert({ learner_id: learnerId });
    if (error) throw new Error('Sync storage error: ' + error.message);
    return this.recentFailures(learnerId);
  },

  async recentFailures(learnerId) {
    const since = new Date(Date.now() - FAILURE_WINDOW_MS).toISOString();
    const { count, error } = await db
      .from('curio_sync_failures')
      .select('id', { count: 'exact', head: true })
      .eq('learner_id', learnerId)
      .gte('failed_at', since);
    if (error) throw new Error('Sync storage error: ' + error.message);
    return count || 0;
  },
};

Deno.serve((req: Request) => handleCurioRequest(req, { store: postgresStore }));
