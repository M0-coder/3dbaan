# 3dbaan commercial architecture

## Objective

Evolve the editor into a commercial application without making the core 3D workflow depend on an external service. The editor must remain usable when authentication, cloud storage, or billing is unavailable.

## Delivery phases

### Phase 1 — portable local projects

Implemented in this pull request:

- versioned `3dbaan-project` document format;
- local browser repository with storage limits and validation;
- save, overwrite, copy, load, delete, import, and export operations;
- editable restoration of the 16×16 pixel grid;
- deployment environment example for the services already used.

A project file is the canonical synchronization unit. Cloud storage must store this document rather than duplicating editor state across unrelated columns.

### Phase 2 — accounts and cloud synchronization

Planned provider: Supabase using its SSR package for cookie-based Next.js sessions.

Responsibilities:

- email or OAuth authentication;
- Postgres ownership records and project metadata;
- Row Level Security so users can access only their own projects;
- object storage for optional large assets and previews;
- conflict-safe synchronization using `updated_at` and project schema version.

Planned public environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

Any service-role credential must remain server-only and must never use the `NEXT_PUBLIC_` prefix.

### Phase 3 — subscriptions

Planned provider: Stripe Checkout and Stripe Billing.

Responsibilities:

- server-created Checkout Sessions;
- verified webhook processing;
- customer and subscription identifiers stored against the authenticated user;
- plan entitlements derived on the server;
- customer portal access for billing management.

The application will not collect or store raw payment-card details.

## Proposed data model

### `profiles`

- `id` — UUID matching the authenticated user;
- `display_name`;
- `created_at` and `updated_at`.

### `projects`

- `id` — UUID;
- `owner_id` — authenticated user UUID;
- `name`;
- `document` — validated JSON project document;
- `schema_version`;
- `created_at` and `updated_at`;
- optional `preview_path`.

### `subscriptions`

- `user_id`;
- `stripe_customer_id`;
- `stripe_subscription_id`;
- `status`;
- `price_id`;
- `current_period_end`;
- `updated_at`.

## Security constraints

- Local projects never leave the browser unless the user explicitly imports, exports, or enables cloud sync.
- Project documents are validated before storage or loading.
- Supabase Row Level Security is mandatory before cloud writes are enabled.
- Stripe webhook signatures must be verified before subscription state changes.
- Server secrets are read only in route handlers or server modules.
- Billing state is not trusted from client-provided values.
- Existing quality gates remain required for every commercial phase.

## Migration rule

New schema versions must include deterministic migration functions. Existing project files must never be silently discarded because the editor was upgraded.
