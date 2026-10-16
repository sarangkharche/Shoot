-- Shoot starter schema. Apply with `supabase db push`, or paste it into the SQL editor of your project.

-- One profile per signed-in user.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  company text not null default '',
  contact_email text not null default '',
  updated_at timestamptz not null default now()
);

-- The example collection the Projects section reads and writes. Copy this pattern for your own tables.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name text not null,
  owner text not null default 'Unassigned',
  status text not null default 'active' check (status in ('active', 'paused', 'archived')),
  revenue numeric not null default 0,
  visits integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists projects_user_idx on public.projects (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;

drop policy if exists "Profiles are private to their owner" on public.profiles;
create policy "Profiles are private to their owner" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Projects are private to their owner" on public.projects;
create policy "Projects are private to their owner" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Creates the profile row when someone signs up, using the name from the sign-up form.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, contact_email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
