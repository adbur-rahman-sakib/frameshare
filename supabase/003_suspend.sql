-- Incremental migration: account suspension for organizers.
-- Paste into SQL Editor -> Run (after 001/schema.sql and 002_admin.sql).

alter table public.profiles add column if not exists is_suspended boolean not null default false;

create policy "profiles: admin update"
  on public.profiles for update
  using (public.is_admin());

create or replace function public.is_suspended()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select coalesce((select is_suspended from public.profiles where id = auth.uid()), false);
$$;

drop policy if exists "campaigns: owner insert" on public.campaigns;
create policy "campaigns: owner insert"
  on public.campaigns for insert
  with check (auth.uid() = user_id and not public.is_suspended());

drop policy if exists "campaigns: owner update" on public.campaigns;
create policy "campaigns: owner update"
  on public.campaigns for update
  using (auth.uid() = user_id and not public.is_suspended())
  with check (auth.uid() = user_id and not public.is_suspended());

-- Lets the public campaign page check whether it should show "Unavailable"
-- without needing a general public-read policy on profiles (which would
-- expose every organizer's email/admin status to anyone).
create or replace function public.is_campaign_owner_suspended(campaign_id uuid)
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select coalesce(
    (select p.is_suspended
     from public.campaigns c
     join public.profiles p on p.id = c.user_id
     where c.id = campaign_id),
    false
  );
$$;

grant execute on function public.is_campaign_owner_suspended(uuid) to anon, authenticated;
