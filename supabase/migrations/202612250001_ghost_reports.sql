-- Ghost Bus NYX AI — Supabase schema
-- Run this migration in the Supabase SQL Editor.
create table if not exists public.ghost_reports (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  line text not null check (char_length(line) between 1 and 40),
  vehicle_id text,
  stop_name text not null check (char_length(stop_name) between 1 and 120),
  occurred_at timestamptz not null,
  reason text not null default 'non_precise',
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists ghost_reports_user_created_idx
  on public.ghost_reports (user_id, created_at desc);
create index if not exists ghost_reports_line_time_idx
  on public.ghost_reports (line, occurred_at desc);

alter table public.ghost_reports enable row level security;

-- Users may read their own reports through the public client.
drop policy if exists "Users read own Ghost reports" on public.ghost_reports;
create policy "Users read own Ghost reports"
  on public.ghost_reports for select
  to authenticated
  using (auth.uid() = user_id);

-- Writes are performed by the authenticated NYX backend using the service role
-- after it independently verifies the user's Supabase JWT.
