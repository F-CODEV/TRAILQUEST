-- One profile per account. Supabase Auth owns identity (ADR-009); this table
-- holds what the app adds to it.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 50),
  locale text not null default 'es' check (locale in ('es', 'en'))
);

alter table public.profiles enable row level security;

-- Supabase grants everything on new tables in `public` to its API roles. Take it
-- back and give only what a signed-in user needs. Profiles are created by the
-- trigger below and deleted with their account.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, locale) on table public.profiles to authenticated;

create policy profiles_select_own on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- A schema that the Data API does not expose.
create schema if not exists private;

-- `security definer` because the role that registers accounts cannot write to
-- `public.profiles`. It reads nothing that the user controls.
create function private.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke execute on function private.create_profile() from public;

create trigger create_profile_after_sign_up
  after insert on auth.users
  for each row execute function private.create_profile();
