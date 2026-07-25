begin;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 80),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.projects (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null check (char_length(id) between 1 and 200),
  name text not null check (char_length(name) between 1 and 80),
  schema_version smallint not null default 1 check (schema_version = 1),
  document jsonb not null check (
    jsonb_typeof(document) = 'object'
    and document @> '{"kind":"3dbaan-project","schemaVersion":1}'::jsonb
    and document ->> 'id' = id
    and document ->> 'name' = name
    and pg_column_size(document) <= 2000000
  ),
  revision bigint not null default 1 check (revision > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists projects_user_updated_idx
  on public.projects (user_id, updated_at desc);

create table if not exists public.project_versions (
  version_id bigint generated always as identity primary key,
  user_id uuid not null,
  project_id text not null,
  revision bigint not null check (revision > 0),
  name text not null check (char_length(name) between 1 and 80),
  schema_version smallint not null check (schema_version = 1),
  document jsonb not null check (pg_column_size(document) <= 2000000),
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, project_id, revision),
  foreign key (user_id, project_id)
    references public.projects(user_id, id)
    on delete cascade
);

create index if not exists project_versions_owner_project_idx
  on public.project_versions (user_id, project_id, revision desc);

create table if not exists public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  status text not null default 'active' check (status in ('active', 'trialing', 'past_due', 'canceled')),
  current_period_end timestamptz,
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '')
  )
  on conflict (user_id) do nothing;

  insert into public.entitlements (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (user_id, display_name)
select
  id,
  nullif(trim(coalesce(raw_user_meta_data ->> 'display_name', '')), '')
from auth.users
on conflict (user_id) do nothing;

insert into public.entitlements (user_id)
select id from auth.users
on conflict (user_id) do nothing;

create or replace function public.capture_project_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.project_versions (
    user_id,
    project_id,
    revision,
    name,
    schema_version,
    document,
    created_at
  ) values (
    new.user_id,
    new.id,
    new.revision,
    new.name,
    new.schema_version,
    new.document,
    new.updated_at
  );
  return new;
end;
$$;

drop trigger if exists capture_project_version on public.projects;
create trigger capture_project_version
after insert or update of name, document on public.projects
for each row execute function public.capture_project_version();

create or replace function public.save_project(
  p_project_id text,
  p_expected_revision bigint,
  p_name text,
  p_document jsonb
)
returns public.projects
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_project_id text := trim(p_project_id);
  v_name text := trim(p_name);
  v_project public.projects;
begin
  if v_user_id is null then
    raise exception 'authentication_required' using errcode = '28000';
  end if;

  if char_length(v_project_id) not between 1 and 200 then
    raise exception 'invalid_project_id' using errcode = '22023';
  end if;

  if char_length(v_name) not between 1 and 80 then
    raise exception 'invalid_project_name' using errcode = '22023';
  end if;

  if jsonb_typeof(p_document) <> 'object'
     or not (p_document @> '{"kind":"3dbaan-project","schemaVersion":1}'::jsonb)
     or p_document ->> 'id' <> v_project_id
     or p_document ->> 'name' <> v_name
     or pg_column_size(p_document) > 2000000 then
    raise exception 'invalid_project_document' using errcode = '22023';
  end if;

  select *
    into v_project
    from public.projects
   where user_id = v_user_id
     and id = v_project_id
   for update;

  if found then
    if p_expected_revision is null or p_expected_revision <> v_project.revision then
      raise exception 'project_conflict' using errcode = '40001';
    end if;

    update public.projects
       set name = v_name,
           document = p_document,
           schema_version = 1,
           revision = revision + 1,
           updated_at = timezone('utc', now())
     where user_id = v_user_id
       and id = v_project_id
     returning * into v_project;
  else
    if coalesce(p_expected_revision, 0) <> 0 then
      raise exception 'project_conflict' using errcode = '40001';
    end if;

    insert into public.projects (
      user_id,
      id,
      name,
      schema_version,
      document,
      revision
    ) values (
      v_user_id,
      v_project_id,
      v_name,
      1,
      p_document,
      1
    )
    returning * into v_project;
  end if;

  return v_project;
end;
$$;

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_versions enable row level security;
alter table public.entitlements enable row level security;

create policy "profiles_select_own"
on public.profiles for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "profiles_update_own"
on public.profiles for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "projects_select_own"
on public.projects for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "projects_insert_own"
on public.projects for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "projects_update_own"
on public.projects for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "projects_delete_own"
on public.projects for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy "project_versions_select_own"
on public.project_versions for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "entitlements_select_own"
on public.entitlements for select
to authenticated
using ((select auth.uid()) = user_id);

revoke all on public.profiles from anon;
revoke all on public.projects from anon;
revoke all on public.project_versions from anon;
revoke all on public.entitlements from anon;

revoke insert, update, delete on public.project_versions from authenticated;
revoke insert, update, delete on public.entitlements from authenticated;
revoke insert, update on public.projects from authenticated;

grant select, update on public.profiles to authenticated;
grant select, delete on public.projects to authenticated;
grant select on public.project_versions to authenticated;
grant select on public.entitlements to authenticated;

revoke all on function public.save_project(text, bigint, text, jsonb) from public, anon;
grant execute on function public.save_project(text, bigint, text, jsonb) to authenticated;

commit;
