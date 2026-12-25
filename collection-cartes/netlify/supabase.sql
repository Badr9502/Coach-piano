-- Ma collection de cartes : configuration Supabase
-- 1. Remplace TON_COURRIEL@exemple.com (ligne plus bas) par TON adresse courriel.
--    C'est elle qui pourra modifier la liste des cartes.
-- 2. Colle tout ce texte dans Supabase > SQL Editor > New query, puis appuie sur Run.

create table if not exists public.catalog (
  id int primary key default 1,
  data jsonb not null,
  updated_at timestamptz default now(),
  constraint une_seule_ligne check (id = 1)
);

create table if not exists public.perso (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('TON_COURRIEL@exemple.com')
$$;

alter table public.catalog enable row level security;
alter table public.perso enable row level security;

drop policy if exists "catalog lecture" on public.catalog;
drop policy if exists "catalog ajout admin" on public.catalog;
drop policy if exists "catalog modif admin" on public.catalog;
create policy "catalog lecture" on public.catalog for select using (true);
create policy "catalog ajout admin" on public.catalog for insert with check (public.is_admin());
create policy "catalog modif admin" on public.catalog for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "perso lecture" on public.perso;
drop policy if exists "perso ajout" on public.perso;
drop policy if exists "perso modif" on public.perso;
create policy "perso lecture" on public.perso for select using (auth.uid() = user_id);
create policy "perso ajout" on public.perso for insert with check (auth.uid() = user_id);
create policy "perso modif" on public.perso for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Droits d'accès (les règles ci-dessus limitent chaque personne à ses propres lignes)
grant select on public.catalog to anon, authenticated;
grant insert, update on public.catalog to authenticated;
grant select, insert, update on public.perso to authenticated;

-- Recharge le schéma pour que le site voie tout de suite les nouvelles tables
notify pgrst, 'reload schema';
