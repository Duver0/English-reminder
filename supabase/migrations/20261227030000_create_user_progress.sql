-- Progreso de cada persona: un documento por cuenta.
-- "version" permite guardar solo si nadie más escribió desde la última lectura.
create table public.user_progress (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 1048576),
  version integer not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

revoke all on public.user_progress from anon, authenticated;
grant select, insert, update, delete on public.user_progress to authenticated;

create policy "Cada quien lee su progreso" on public.user_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Cada quien crea su progreso" on public.user_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Cada quien actualiza su progreso" on public.user_progress
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Cada quien borra su progreso" on public.user_progress
  for delete to authenticated using ((select auth.uid()) = user_id);
