-- Shoot fresh starter schema. Apply with `supabase db push` or the SQL editor.
-- Existing installations need a separately reviewed upgrade. Replaying this file is not an upgrade.
-- Refuse existing profiles/projects relations, the Shoot private schema, a reserved index name
-- or ANY custom INSERT trigger on auth.users, including disabled hooks. Even an unrelated hook
-- can call another function that writes profiles. Never replace or drop an unknown object.
-- The transaction makes all refusal and creation failures leave the schema unchanged.
begin;

-- Keep trigger installation and its preflight together while signups wait for this transaction.
lock table auth.users in share row exclusive mode;

do $shoot_preflight$
declare
  existing_relations text;
  existing_hooks text;
begin
  -- Report the existing shape for review. Matching columns do not establish Shoot ownership.
  select string_agg(
    format('%I.%I (%s)', n.nspname, c.relname, coalesce((
      select string_agg(format('%I %s', a.attname, pg_catalog.format_type(a.atttypid, a.atttypmod)), ', ' order by a.attnum)
      from pg_catalog.pg_attribute a
      where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    ), 'no columns')),
    '; '
  ) into existing_relations
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname in ('profiles', 'projects', 'shoot_projects_user_idx');

  if existing_relations is not null then
    raise exception using
      message = 'Shoot requires unused public.profiles and public.projects table names and an unused shoot_projects_user_idx index name.',
      detail = existing_relations,
      hint = 'Use a fresh Supabase project or review an upgrade that preserves the existing tables, data, grants, policies and signup hooks. Do not drop them to force this migration.';
  end if;

  if exists (select 1 from pg_catalog.pg_namespace where nspname = 'shoot_private') then
    raise exception using
      message = 'Shoot cannot establish ownership of the existing shoot_private schema.',
      hint = 'Use a fresh Supabase project or review the existing installation before preparing an upgrade.';
  end if;

  select string_agg(format('%I calling %I.%I', t.tgname, n.nspname, p.proname), ', ')
    into existing_hooks
  from pg_catalog.pg_trigger t
  join pg_catalog.pg_proc p on p.oid = t.tgfoid
  join pg_catalog.pg_namespace n on n.oid = p.pronamespace
  where t.tgrelid = 'auth.users'::regclass
    and not t.tgisinternal
    and (t.tgtype::integer & 4) = 4;

  if existing_hooks is not null then
    raise exception using
      message = 'Shoot cannot safely add a signup hook while custom auth.users INSERT triggers exist.',
      detail = existing_hooks,
      hint = 'Review all existing signup hooks and any functions they call for profile writes. Combine their behaviour in a separately reviewed upgrade or use a fresh project. Shoot has not removed any hook.';
  end if;
end;
$shoot_preflight$;

-- One profile per signed in user.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  company text not null default '',
  contact_email text not null default '',
  updated_at timestamptz not null default now()
);

-- The example collection the Projects section reads and writes.
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name text not null,
  owner text not null default 'Unassigned',
  status text not null default 'active' check (status in ('active', 'paused', 'archived')),
  revenue numeric not null default 0,
  visits integer not null default 0,
  created_at timestamptz not null default now()
);

create index shoot_projects_user_idx on public.projects (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;

create policy shoot_profiles_owner on public.profiles
  for all to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy shoot_projects_owner on public.projects
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Explicit privileges work with both old and new Supabase Data API defaults.
revoke all on table public.profiles, public.projects from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.projects to authenticated;

-- Auth needs to create a profile before a browser session exists. Keep this privileged
-- trigger function outside the exposed public schema and revoke direct client access.
create schema shoot_private;
revoke all on schema shoot_private from public, anon, authenticated;

create function shoot_private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $shoot_profile$
begin
  insert into public.profiles (id, display_name, contact_email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), coalesce(new.email, ''));
  return new;
end;
$shoot_profile$;

revoke all on function shoot_private.handle_new_user() from public, anon, authenticated;

create trigger shoot_on_auth_user_created
  after insert on auth.users
  for each row execute function shoot_private.handle_new_user();

commit;
