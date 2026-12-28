-- Two users and an anonymous visitor against `profiles`.
begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000000a', 'ana@example.com'),
  ('00000000-0000-4000-8000-00000000000b', 'bruno@example.com');

select is(
  (select extnamespace::regnamespace::text from pg_extension where extname = 'postgis'),
  'extensions',
  'PostGIS lives in the extensions schema'
);
select is(
  (select count(*) from public.profiles where id in (
    '00000000-0000-4000-8000-00000000000a',
    '00000000-0000-4000-8000-00000000000b'
  )),
  2::bigint,
  'each new account gets a profile'
);
select ok(
  (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
  'row level security is on'
);

-- The first user.
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}';

select results_eq(
  'select id from public.profiles',
  $$ values ('00000000-0000-4000-8000-00000000000a'::uuid) $$,
  'a user sees only their own profile'
);
select lives_ok(
  $$ update public.profiles set display_name = 'Ana', locale = 'en', units = 'imperial' $$,
  'a user edits their profile'
);
select throws_ok(
  $$ update public.profiles set units = 'nautical' $$,
  '23514', null,
  'an unknown unit system is refused'
);
select lives_ok(
  $$ update public.profiles set display_name = 'Intruder'
     where id = '00000000-0000-4000-8000-00000000000b' $$,
  'updating someone else does not fail, and changes nothing (checked below)'
);
select throws_ok(
  $$ update public.profiles set id = '00000000-0000-4000-8000-00000000000c' $$,
  '42501', null,
  'a user cannot change the ID'
);
select throws_ok(
  $$ insert into public.profiles (id) values ('00000000-0000-4000-8000-00000000000a') $$,
  '42501', null,
  'a user cannot create profiles'
);
select throws_ok(
  'delete from public.profiles',
  '42501', null,
  'a user cannot delete profiles'
);

-- The role without any user: the policies give nothing, filter or not.
set local request.jwt.claims to '';
select is_empty(
  'select id from public.profiles',
  'without claims there are no rows'
);

-- An anonymous visitor.
set local role anon;
select throws_ok(
  'select id from public.profiles',
  '42501', null,
  'an anonymous visitor cannot read profiles'
);
select throws_ok(
  $$ update public.profiles set display_name = 'Intruder' $$,
  '42501', null,
  'an anonymous visitor cannot edit profiles'
);

-- Back to the owner of the tables, to see what was really written.
reset role;
select results_eq(
  $$ select display_name, locale, units from public.profiles
     where id = '00000000-0000-4000-8000-00000000000a' $$,
  $$ values ('Ana'::text, 'en'::text, 'imperial'::text) $$,
  'the change to the own profile was saved'
);
select results_eq(
  $$ select display_name, locale, units from public.profiles
     where id = '00000000-0000-4000-8000-00000000000b' $$,
  $$ values (''::text, 'es'::text, 'metric'::text) $$,
  'the other profile did not change'
);

select * from finish();
rollback;
