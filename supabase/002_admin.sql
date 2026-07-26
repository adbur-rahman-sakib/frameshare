-- Incremental migration: adds admin support on top of the original
-- schema.sql (which you've already run). Paste into SQL Editor -> Run.
-- Safe to run once; re-running will error on the `create policy` lines
-- since those aren't idempotent (harmless — everything else already applied).

alter table public.profiles add column if not exists email text not null default '';
alter table public.profiles add column if not exists is_admin boolean not null default false;

-- Backfill email for any profiles created before this column existed.
update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id and p.email = '';

create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create policy "profiles: admin read all"
  on public.profiles for select
  using (public.is_admin());

create policy "campaigns: admin delete"
  on public.campaigns for delete
  using (public.is_admin());

-- Replace the signup trigger so new signups from this email get admin
-- automatically, and store their email on the profile row.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, is_admin)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    new.email,
    new.email = 'cse.sakib@gmail.com'
  );
  return new;
end;
$$;

-- Grant admin to your existing account right now (if you already registered).
update public.profiles p
set is_admin = true
from auth.users u
where u.id = p.id and u.email = 'cse.sakib@gmail.com';
