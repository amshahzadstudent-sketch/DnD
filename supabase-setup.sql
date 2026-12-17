-- Run this in Supabase Dashboard > SQL Editor > New query.
create table if not exists public.game_state (
  id text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.game_state enable row level security;

drop policy if exists "Public can view live game board" on public.game_state;
create policy "Public can view live game board"
  on public.game_state for select
  to anon, authenticated
  using (true);

drop policy if exists "Signed-in organizers can update game board" on public.game_state;
create policy "Signed-in organizers can update game board"
  on public.game_state for all
  to authenticated
  using (true)
  with check (true);

grant select on public.game_state to anon, authenticated;
grant insert, update, delete on public.game_state to authenticated;

-- Enable Realtime updates for the player-facing TV display.
alter publication supabase_realtime add table public.game_state;
