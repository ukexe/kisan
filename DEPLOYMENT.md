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

## Required secrets

- `DEMO_ADMIN_SECRET`
- `DEMO_SESSION_SECRET`
- `OPENAI_API_KEY` only if live AI is intentionally enabled

Secrets must be set with Wrangler and never committed.

## Pre-deployment

```powershell
pnpm cf:typegen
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
8. Verify no dashboard is required.

## Rollback

```powershell
pnpm exec wrangler versions list
pnpm exec wrangler rollback
```

Record the last known good version in `FINAL_VALIDATION.md`.

## Database credential blocker

The database was claimed and is currently connected through Hyperdrive. A
previous role credential was exposed outside the repository and must be rotated
in the database provider, then updated in Hyperdrive. The current environment
does not contain a Neon management token and the Neon MCP requires authentication,
so this action cannot be claimed complete until a provider-authorized rotation is
performed.

