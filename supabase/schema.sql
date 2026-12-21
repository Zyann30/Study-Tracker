-- StudySpace cloud sync schema
-- Run this in the Supabase Dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists public.study_data (
  user_id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.set_study_data_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists study_data_set_updated_at on public.study_data;
create trigger study_data_set_updated_at
  before update on public.study_data
  for each row
  execute function public.set_study_data_updated_at();

alter table public.study_data enable row level security;

drop policy if exists "study_data_select_local" on public.study_data;
create policy "study_data_select_local"
  on public.study_data for select
  to anon, authenticated
  using (user_id = 'local_user');

drop policy if exists "study_data_insert_local" on public.study_data;
create policy "study_data_insert_local"
  on public.study_data for insert
  to anon, authenticated
  with check (user_id = 'local_user');

drop policy if exists "study_data_update_local" on public.study_data;
create policy "study_data_update_local"
  on public.study_data for update
  to anon, authenticated
  using (user_id = 'local_user')
  with check (user_id = 'local_user');

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.study_data to anon, authenticated;
