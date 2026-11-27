-- Curio account sync storage. Only the curio-api Edge Function (service role)
-- may touch these tables: RLS is enabled with no policies, and the public
-- anon/authenticated roles have no grants.

create table if not exists public.curio_sync_accounts (
  learner_id text primary key check (learner_id ~ '^[A-Z0-9]{5}$'),
  key_hash   text not null,
  salt       text not null,
  snapshot   jsonb not null,
  version    integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.curio_sync_failures (
  id         bigint generated always as identity primary key,
  learner_id text not null,
  failed_at  timestamptz not null default now()
);

create index if not exists curio_sync_failures_learner_time_idx
  on public.curio_sync_failures (learner_id, failed_at);

alter table public.curio_sync_accounts enable row level security;
alter table public.curio_sync_failures enable row level security;

revoke all on public.curio_sync_accounts from anon, authenticated;
revoke all on public.curio_sync_failures from anon, authenticated;

comment on table public.curio_sync_accounts is 'Curio learner sync accounts; written only by the curio-api Edge Function.';
comment on table public.curio_sync_failures is 'Failed Sync Key attempts, used to throttle guessing.';
