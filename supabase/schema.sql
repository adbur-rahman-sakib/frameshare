-- FrameShare schema. Run this once in the Supabase SQL editor
-- (Project -> SQL Editor -> New query -> paste -> Run).

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user, holds the display name collected at signup
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null default '',
  is_admin boolean not null default false,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own row"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: update own row"
  on public.profiles for update
  using (auth.uid() = id);

-- Admin-only helper: security definer so the lookup inside it isn't itself
-- blocked by RLS (avoids recursive-policy issues), stable so the planner can
-- cache it within a statement.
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

-- Auto-create a profile row whenever a new auth user signs up. The email in
-- ADMIN_EMAILS below is granted admin automatically on signup; grant more
-- admins later with: update public.profiles set is_admin = true where email = '...';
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- campaigns
-- ---------------------------------------------------------------------------
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  ribbon_url text not null,
  created_at timestamptz not null default now(),
  views integer not null default 0,
  downloads integer not null default 0
);

create index if not exists campaigns_user_id_idx on public.campaigns (user_id);

alter table public.campaigns enable row level security;

-- Public share links need anyone (including signed-out visitors) to read a
-- campaign by id. Only non-sensitive columns live on this table, so a public
-- select policy is safe.
create policy "campaigns: public read"
  on public.campaigns for select
  using (true);

create policy "campaigns: owner insert"
  on public.campaigns for insert
  with check (auth.uid() = user_id and not public.is_suspended());

create policy "campaigns: owner update"
  on public.campaigns for update
  using (auth.uid() = user_id and not public.is_suspended())
  with check (auth.uid() = user_id and not public.is_suspended());

create policy "campaigns: owner delete"
  on public.campaigns for delete
  using (auth.uid() = user_id);

create policy "campaigns: admin delete"
  on public.campaigns for delete
  using (public.is_admin());

-- Anonymous visitors need to bump view/download counters without gaining
-- general update rights on the row, hence security-definer RPCs instead of
-- an update policy open to everyone.
create or replace function public.increment_campaign_views(campaign_id uuid)
returns void
language sql
security definer set search_path = public
as $$
  update public.campaigns set views = views + 1 where id = campaign_id;
$$;

create or replace function public.increment_campaign_downloads(campaign_id uuid)
returns void
language sql
security definer set search_path = public
as $$
  update public.campaigns set downloads = downloads + 1 where id = campaign_id;
$$;

grant execute on function public.increment_campaign_views(uuid) to anon, authenticated;
grant execute on function public.increment_campaign_downloads(uuid) to anon, authenticated;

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

-- ---------------------------------------------------------------------------
-- Storage: run after creating a public bucket named "ribbons" in
-- Project -> Storage -> New bucket (toggle "Public bucket" on).
-- Ribbon files are uploaded to `{user_id}/{campaign_id}.png`, so a user can
-- only write inside their own folder; everyone can read (bucket is public).
-- ---------------------------------------------------------------------------
create policy "ribbons: public read"
  on storage.objects for select
  using (bucket_id = 'ribbons');

create policy "ribbons: owner upload"
  on storage.objects for insert
  with check (
    bucket_id = 'ribbons'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "ribbons: owner update"
  on storage.objects for update
  using (
    bucket_id = 'ribbons'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "ribbons: owner delete"
  on storage.objects for delete
  using (
    bucket_id = 'ribbons'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
