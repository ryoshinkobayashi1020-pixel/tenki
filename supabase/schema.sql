create table if not exists public.saved_places (
  device_id text not null,
  place_id text not null,
  created_at timestamptz not null default now(),
  primary key (device_id, place_id)
);

alter table public.saved_places enable row level security;

create policy "personal weather app read" on public.saved_places
for select to anon using (true);

create policy "personal weather app insert" on public.saved_places
for insert to anon with check (true);

create policy "personal weather app delete" on public.saved_places
for delete to anon using (true);
