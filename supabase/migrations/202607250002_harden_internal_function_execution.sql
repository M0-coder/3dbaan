begin;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.capture_project_version() from public, anon, authenticated;

commit;
