begin;

-- Supabase applies broad default privileges to API roles. RLS protects row-level
-- access, but privileges such as TRUNCATE are not governed by RLS. Reset the
-- grants and expose only the operations used by the application.
revoke all privileges on table public.profiles from public, anon, authenticated;
revoke all privileges on table public.projects from public, anon, authenticated;
revoke all privileges on table public.project_versions from public, anon, authenticated;
revoke all privileges on table public.entitlements from public, anon, authenticated;

-- Profile creation and entitlement creation are handled by handle_new_user().
-- Users may read their profile and change only the display name.
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

-- Project writes use save_project() so revision conflict checks cannot be skipped.
grant select, delete on table public.projects to authenticated;
grant select on table public.project_versions to authenticated;
grant select on table public.entitlements to authenticated;

-- The version identity sequence is used only by the internal trigger function.
revoke all privileges on sequence public.project_versions_version_id_seq
  from public, anon, authenticated;

-- Preserve the single authenticated write RPC and keep internal trigger helpers private.
revoke all on function public.save_project(text, bigint, text, jsonb) from public, anon;
grant execute on function public.save_project(text, bigint, text, jsonb) to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.capture_project_version() from public, anon, authenticated;

commit;
