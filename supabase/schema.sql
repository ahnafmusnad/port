-- Muzie Content Studio: secure Supabase schema
-- Run this in Supabase Dashboard > SQL Editor.
-- Replace the allowlist email at the bottom with the email you will use to sign in.
-- The browser uses only the publishable key; Row Level Security protects writes.

create table if not exists public.muzie_admins (
  email text primary key check (email = lower(email)),
  added_at timestamptz not null default now()
);

create table if not exists public.muzie_site_content (
  id text primary key check (id = 'main'),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

alter table public.muzie_admins enable row level security;
alter table public.muzie_site_content enable row level security;

grant usage on schema public to anon, authenticated;
grant select on table public.muzie_admins to authenticated;
revoke all on table public.muzie_site_content from public, anon, authenticated;
grant select (id, content, updated_at) on table public.muzie_site_content to anon, authenticated;
grant insert (id, content, updated_at, updated_by) on table public.muzie_site_content to authenticated;
grant update (id, content, updated_at, updated_by) on table public.muzie_site_content to authenticated;

drop policy if exists "Admins can read their own allowlist entry" on public.muzie_admins;
create policy "Admins can read their own allowlist entry"
  on public.muzie_admins
  for select
  to authenticated
  using (email = lower((select auth.jwt() ->> 'email')));

drop policy if exists "Portfolio content is public to read" on public.muzie_site_content;
create policy "Portfolio content is public to read"
  on public.muzie_site_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allowlisted admins can create portfolio content" on public.muzie_site_content;
create policy "Allowlisted admins can create portfolio content"
  on public.muzie_site_content
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.muzie_admins a
      where a.email = lower((select auth.jwt() ->> 'email'))
    )
    and (updated_by is null or updated_by = (select auth.uid()))
  );

drop policy if exists "Allowlisted admins can update portfolio content" on public.muzie_site_content;
create policy "Allowlisted admins can update portfolio content"
  on public.muzie_site_content
  for update
  to authenticated
  using (
    exists (
      select 1 from public.muzie_admins a
      where a.email = lower((select auth.jwt() ->> 'email'))
    )
  )
  with check (
    exists (
      select 1 from public.muzie_admins a
      where a.email = lower((select auth.jwt() ->> 'email'))
    )
    and (updated_by is null or updated_by = (select auth.uid()))
  );

-- Change this to the exact email you use for Supabase Auth before running.
insert into public.muzie_admins (email)
values (lower('ahnafabrarmusnad@gmail.com'))
on conflict (email) do nothing;
