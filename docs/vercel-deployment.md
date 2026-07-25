# Deploy 3dbaan to Vercel

The repository is an npm-workspaces monorepo. The deployable Next.js application is in `packages/web`, while the local `3dsvg` engine package is in `packages/engine`.

## Import settings

Import the private GitHub repository `morimilpabfelon-cell/3dbaan` as a new Vercel project with these settings:

- Project name: `3dbaan`
- Framework preset: Next.js
- Root Directory: `packages/web`
- Include source files outside the Root Directory: enabled
- Node.js version: 22.x

`packages/web/vercel.json` runs installation and build from the monorepo root so the local engine workspace is available:

```json
{
  "framework": "nextjs",
  "installCommand": "cd ../.. && npm ci",
  "buildCommand": "cd ../.. && npm run build"
}
```

Do not override the Output Directory. Vercel should use the Next.js framework output automatically.

## Required environment variables

Configure these variables for Production, Preview, and Development:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Configure this after Vercel assigns the production URL or after a custom domain is connected:

```dotenv
NEXT_PUBLIC_SITE_URL=https://YOUR_PRODUCTION_DOMAIN
```

The publishable Supabase key is allowed in browser code because authorization is enforced by Row Level Security. Never add a service-role or secret key to a `NEXT_PUBLIC_` variable.

## Optional feedback variables

The feedback API remains disabled until these server-only variables are configured:

```dotenv
RESEND_API_KEY=
FREEDBACK_EMAIL_NOTIFICATION=
FREEDBACK_EMAIL_FROM="3dbaan Feedback <feedback@YOUR_DOMAIN>"
ALLOWED_ORIGINS=https://YOUR_PRODUCTION_DOMAIN
```

## Supabase Auth URLs

After the first production deployment, configure the Supabase Auth Site URL to the production origin and add these redirect URLs:

```text
http://localhost:3000/auth/callback
http://localhost:3000/auth/update-password
https://YOUR_PRODUCTION_DOMAIN/auth/callback
https://YOUR_PRODUCTION_DOMAIN/auth/update-password
```

Add preview deployment origins only when authentication needs to be tested on a preview branch.

## Verification

After changing environment variables, redeploy because existing deployments do not receive new values automatically.

Verify:

1. `GET /api/health` returns `status: "ok"` and `cloudMode: "configured"`.
2. Account registration sends a confirmation email.
3. The callback returns to the editor with an authenticated session.
4. A project can be saved to cloud and loaded from a second browser.
5. A stale revision is rejected instead of overwriting the newer project.
6. Local projects continue to work after removing both Supabase variables from a preview deployment.

## Production readiness

Before public launch:

- Configure production SMTP in Supabase Auth.
- Set the production Site URL and redirect allow-list.
- Add a real sender domain for Resend.
- Review Supabase security and performance advisors.
- Confirm the Vercel production deployment uses `main`.
- Add the custom domain and update `NEXT_PUBLIC_SITE_URL` and `ALLOWED_ORIGINS`.
