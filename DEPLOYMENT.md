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
- Final validated Worker version: `167b255e-9e88-44e1-a24f-a48d6e850f47`

## Required secrets

- `DEMO_ADMIN_SECRET`
- `DEMO_SESSION_SECRET`
- `KS_REVIEWER_PASSWORD`
- `OPENAI_API_KEY` only if live AI is intentionally enabled

Live SMS only:

- `SMS_API_KEY` for httpSMS, or `SMS_ACCOUNT_ID` and `SMS_API_SECRET` for Sinch
- `SMS_WEBHOOK_SECRET`
- `SMS_FROM_NUMBER`
- `SMS_PUBLIC_NUMBER`
- `SMS_DEMO_PHONE_ALLOWLIST` with one or two comma-separated E.164 numbers
- `SMS_PHONE_HASH_SECRET`

Secrets must be set with Wrangler and never committed.

## Pre-deployment

```powershell
pnpm cf:typegen
pnpm exec wrangler types --check
pnpm check:full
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

The private two-person httpSMS demo uses an explicit configuration and must only
be deployed after completing [HTTPSMS_HACKATHON_DEMO.md](HTTPSMS_HACKATHON_DEMO.md):

```powershell
pnpm build:httpsms-demo
pnpm deploy:httpsms-demo
```

Redeploy `pnpm deploy:cloudflare` to return immediately to simulator-only mode.

## Smoke test

1. Open `/ready`.
2. Open `/health`.
3. Open `/`.
4. Click the CTA and sign in at `/login`.
5. Run the complete `KS-42` journey.
6. Run the `KS-93` packet fallback.
7. Verify 320px, 360px and 390px behavior plus the bottom navigation.
8. Verify light and dark themes.
9. Verify English, Hindi and Hinglish headings and service discovery.
10. Verify login fields are empty and manual.
11. Verify `/internal/reviewer` is absent from consumer navigation.
12. Verify no dashboard is required.
13. Verify `/v1/sms/live-feed` says `SYNTHETIC_DEMO` unless the phone gate passed.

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
toggle. Follow `HTTPSMS_HACKATHON_DEMO.md` for the private judging route and
`SMS_LIVE_INTEGRATION.md` for any future production provider.

## Database credential blocker

The database was claimed and is currently connected through Hyperdrive. A
previous role credential was exposed outside the repository and must be rotated
in the database provider, then updated in Hyperdrive. Neon management access was
authenticated and the correct project/schema was verified on 2026-08-23. The
owner explicitly chose to defer the coordinated role-password/Hyperdrive
rotation, so it remains a documented release blocker.

