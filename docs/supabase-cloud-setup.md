# Supabase cloud setup for 3dbaan

Cloud accounts are optional. When the public Supabase variables are absent, the editor remains in local-only mode and does not initialize Supabase.

## 1. Create the Supabase project

Create a Supabase project and copy these values from the project Connect dialog:

- Project URL
- Publishable key (`sb_publishable_...`)

Do not expose a service-role or secret key in browser variables.

## 2. Apply the database migration

Apply:

```text
supabase/migrations/202607250001_cloud_accounts.sql
```

The migration creates:

- `profiles`
- `projects`
- `project_versions`
- `entitlements`
- the conflict-aware `save_project` RPC
- owner-only Row Level Security policies

Each cloud query also filters by `user_id`; RLS remains the authorization boundary.

## 3. Configure environment variables

Copy `packages/web/.env.example` to `packages/web/.env.local` and set:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

Use the same variables in the deployment platform.

## 4. Configure Auth URLs

In Supabase Auth URL configuration, set the production site URL and allow these redirects:

```text
http://localhost:3000/auth/callback
http://localhost:3000/auth/update-password
https://YOUR_DOMAIN/auth/callback
https://YOUR_DOMAIN/auth/update-password
```

Email confirmation and password recovery use the PKCE callback route.

## 5. Email delivery

Supabase's trial email sender is suitable only for initial testing. Configure production SMTP before public launch and review rate limits, CAPTCHA, and abuse controls.

## 6. Verification checklist

- Create and confirm an account.
- Sign out and sign in again.
- Save a project to cloud.
- Load it in a second browser session.
- Create a conflict by editing the same revision in both sessions; the stale save must be rejected.
- Confirm one account cannot read another account's projects using the Supabase policy tester.
- Confirm the editor still builds and works when both Supabase variables are removed.
