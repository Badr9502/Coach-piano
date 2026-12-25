create table if not exists public.perso (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table public.perso enable row level security;
drop policy if exists "perso lecture" on public.perso;
drop policy if exists "perso ajout" on public.perso;
drop policy if exists "perso modif" on public.perso;
create policy "perso lecture" on public.perso for select using (auth.uid() = user_id);
create policy "perso ajout" on public.perso for insert with check (auth.uid() = user_id);
create policy "perso modif" on public.perso for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.perso to authenticated;
notify pgrst, 'reload schema';
