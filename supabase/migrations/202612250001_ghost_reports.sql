-- Ghost Bus NYX AI — Supabase schema
-- Execute this migration in the Supabase SQL Editor.
create table if not exists public.ghost_reports (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  line text not null check (char_length(line) between 1 and 40),
  vehicle_id text check (vehicle_id is null or char_length(vehicle_id) <= 80),
  stop_name text not null check (char_length(stop_name) between 1 and 120),
  occurred_at timestamptz not null,
  reason text not null default 'non_precise'
    check (reason in ('annonce_disparue', 'vehicule_non_present', 'position_incoherente', 'non_precise')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);
create index if not exists ghost_reports_user_created_idx on public.ghost_reports (user_id, created_at desc);
create index if not exists ghost_reports_line_time_idx on public.ghost_reports (line, occurred_at desc);
alter table public.ghost_reports enable row level security;

drop policy if exists "Users read own Ghost reports" on public.ghost_reports;
create policy "Users read own Ghost reports"
  on public.ghost_reports for select to authenticated
  using (auth.uid() = user_id);

-- Client apps may read only their own rows. All inserts are performed by Render
-- after independent verification of the user's Supabase access token.
revoke all on table public.ghost_reports from anon, authenticated;
grant select on table public.ghost_reports to authenticated;
grant all on table public.ghost_reports to service_role;
grant usage, select on sequence public.ghost_reports_id_seq to service_role;
