-- Nombre de usuario único de cada cuenta. Solo lo escribe la función "account".
create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.-]{3,20}$'),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert on public.profiles to service_role;

create policy "Cada quien lee su perfil" on public.profiles
  for select to authenticated using ((select auth.uid()) = user_id);
