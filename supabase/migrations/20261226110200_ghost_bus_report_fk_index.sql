-- Cover the report foreign key for efficient joins and deletes.
create index if not exists ghost_bus_observations_report_id_idx
  on public.ghost_bus_observations (report_id)
  where report_id is not null;
