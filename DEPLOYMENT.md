# Deployment

## Architecture

One Cloudflare Worker serves:

- Vite/React static assets;
- Hono API routes;
- security headers;
- PostgreSQL access through Hyperdrive.

The deployment does not require Pages, D1, R2, KV, Queues, Durable Objects or a
second backend.

## Current resources

- Worker: `kisan-sahayak`
- Hyperdrive: `kisan-sahayak-postgres`
- URL: <https://kisan-sahayak.ukexe06.workers.dev>
- Final validated Worker version: `94fc844c-c98b-4083-b7c9-41ce8871c543`

## Required secrets

- `DEMO_ADMIN_SECRET`
- `DEMO_SESSION_SECRET`
- `KS_REVIEWER_PASSWORD`
- `OPENAI_API_KEY` only if live AI is intentionally enabled

Live SMS only:

- `SMS_ACCOUNT_ID`
- `SMS_API_SECRET`
- `SMS_WEBHOOK_SECRET`
- `SMS_DEMO_PHONE_E164`
- `SMS_PHONE_HASH_SECRET`

Secrets must be set with Wrangler and never committed.

## Pre-deployment

```powershell
pnpm cf:typegen
pnpm exec wrangler types --check
pnpm check
pnpm test:e2e
pnpm audit --prod
```

If schema changed:

```powershell
pnpm db:migrate
```

Do not run `pnpm db:seed` against the public database unless an intentional full
synthetic reset is required.

## Deploy

```powershell
pnpm deploy:cloudflare
```

## Smoke test

1. Open `/ready`.
2. Open `/health`.
3. Open `/`.
4. Click the CTA and sign in at `/login`.
5. Run the complete `KS-42` journey.
6. Run the `KS-93` packet fallback.
7. Verify mobile 360px behavior.
8. Verify light and dark themes.
9. Verify login fields are empty and manual.
10. Verify no dashboard is required.
11. Verify `/v1/sms/live-feed` says `SYNTHETIC_DEMO` unless the phone gate passed.

## Rollback

```powershell
pnpm exec wrangler versions list
pnpm exec wrangler rollback
```

Record the last known good version in `FINAL_VALIDATION.md`.

## Environment separation

Use distinct development, preview and production values for database, AI, SMS
and secrets. `wrangler.jsonc` keeps live SMS disabled and contains no provider
credential.

Changing `SMS_PROVIDER`/`SMS_LIVE_ENABLED` is a release decision, not a frontend
toggle. Follow `SMS_LIVE_INTEGRATION.md` and `LIVE_SMS_DEMO.md`.

## Database credential blocker

The database was claimed and is currently connected through Hyperdrive. A
previous role credential was exposed outside the repository and must be rotated
in the database provider, then updated in Hyperdrive. Neon management access was
authenticated and the correct project/schema was verified on 2026-08-23. The
owner explicitly chose to defer the coordinated role-password/Hyperdrive
rotation, so it remains a documented release blocker.

