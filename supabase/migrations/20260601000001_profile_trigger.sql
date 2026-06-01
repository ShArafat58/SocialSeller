-- 20260601000001_profile_trigger.sql
-- Auto‑create a profile row when a new auth user is inserted

create or replace function public.create_profile()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, name, phone, role, created_at, updated_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    '',
    'seller',
    now(),
    now()
  )
  on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.create_profile();

-- Backfill missing profiles for existing auth users
insert into public.profiles (id, name, phone, role, created_at, updated_at)
select u.id,
       coalesce(u.raw_user_meta_data->>'full_name', ''),
       '',
       'seller',
       now(),
       now()
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);
