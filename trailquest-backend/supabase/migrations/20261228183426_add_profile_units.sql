-- The unit system in which the app shows distances and paces. It is only a
-- preference: the API always works in metres.
alter table public.profiles
  add column units text not null default 'metric'
    check (units in ('metric', 'imperial'));

-- The select grant and both policies already cover the whole row.
grant update (units) on table public.profiles to authenticated;
