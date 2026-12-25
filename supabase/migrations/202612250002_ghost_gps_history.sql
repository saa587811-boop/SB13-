-- Ghost Bus NYX AI — GPS and historical anomaly observations.
-- Additive migration: preserves existing ghost_reports rows and API behavior.

alter table public.ghost_reports
  add column if not exists transport_mode text not null default 'bus'
    check (transport_mode in ('bus', 'metro', 'tram', 'train', 'boat', 'other')),
  add column if not exists network text,
  add column if not exists operator text,
  add column if not exists city text,
  add column if not exists region text,
  add column if not exists latitude double precision
    check (latitude is null or latitude between -90 and 90),
  add column if not exists longitude double precision
    check (longitude is null or longitude between -180 and 180),
  add column if not exists stop_latitude double precision
    check (stop_latitude is null or stop_latitude between -90 and 90),
  add column if not exists stop_longitude double precision
    check (stop_longitude is null or stop_longitude between -180 and 180),
  add column if not exists scheduled_at timestamptz,
  add column if not exists announced_at timestamptz,
  add column if not exists gps_accuracy_m double precision
    check (gps_accuracy_m is null or (gps_accuracy_m >= 0 and gps_accuracy_m <= 10000));

create index if not exists ghost_reports_network_line_time_idx
  on public.ghost_reports (network, line, occurred_at desc);
create index if not exists ghost_reports_status_time_idx
  on public.ghost_reports (status, occurred_at desc);

-- Each observation is a timestamped point in the history of a vehicle/line.
-- Client submissions are explicitly marked user_report; operator feeds must be
-- ingested by a separately trusted server integration, never asserted by a client.
create table if not exists public.ghost_observations (
  id bigint generated always as identity primary key,
  report_id bigint references public.ghost_reports(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  transport_mode text not null default 'bus'
    check (transport_mode in ('bus', 'metro', 'tram', 'train', 'boat', 'other')),
  network text,
  operator text,
  city text,
  region text,
  line text not null check (char_length(line) between 1 and 40),
  vehicle_id text check (vehicle_id is null or char_length(vehicle_id) <= 80),
  trip_id text check (trip_id is null or char_length(trip_id) <= 120),
  stop_id text check (stop_id is null or char_length(stop_id) <= 120),
  observed_at timestamptz not null,
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  accuracy_m double precision check (accuracy_m is null or (accuracy_m >= 0 and accuracy_m <= 10000)),
  scheduled_at timestamptz,
  announced_at timestamptz,
  delay_seconds integer check (delay_seconds is null or delay_seconds between -86400 and 604800),
  observation_status text not null default 'unknown'
    check (observation_status in ('present', 'missing', 'incoherent', 'unknown')),
  source text not null default 'user_report'
    check (source in ('user_report', 'manual', 'operator_gtfs_rt', 'operator_saeiv')),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists ghost_observations_line_time_idx
  on public.ghost_observations (network, line, observed_at desc);
create index if not exists ghost_observations_vehicle_time_idx
  on public.ghost_observations (vehicle_id, observed_at desc)
  where vehicle_id is not null;
create index if not exists ghost_observations_user_time_idx
  on public.ghost_observations (user_id, observed_at desc);

alter table public.ghost_observations enable row level security;
drop policy if exists "Users read own Ghost observations" on public.ghost_observations;
create policy "Users read own Ghost observations"
  on public.ghost_observations for select to authenticated
  using (auth.uid() = user_id);

revoke all on table public.ghost_observations from anon, authenticated;
grant select on table public.ghost_observations to authenticated;
grant all on table public.ghost_observations to service_role;
grant usage, select on sequence public.ghost_observations_id_seq to service_role;
