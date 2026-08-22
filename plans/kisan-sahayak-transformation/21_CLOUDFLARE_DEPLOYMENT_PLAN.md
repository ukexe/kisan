# 21 Cloudflare Deployment Plan

## Target Architecture

Keep the existing architecture:

```text
Cloudflare Worker
  -> serves React static assets
  -> handles Hono API routes
  -> connects to PostgreSQL through Hyperdrive
  -> uses optional OpenAI secret
  -> SMS simulator only
```

Do not migrate to Pages, D1, KV, R2, Queues, Durable Objects, Workflows, or a separate backend before submission.

## Current Resources

- Worker: `kisan-sahayak`
- Hyperdrive: `kisan-sahayak-postgres`
- Live URL: `https://kisan-sahayak.ukexe06.workers.dev`
- R2: not used.
- D1: not used.
- OpenAI secret: not configured in current health.

## Domain Strategy

P0:

- Use existing `workers.dev` URL.

Stretch:

- Use a short owned subdomain only if the zone already exists and can be configured without purchase.

Do not purchase a domain or assume DNS ownership.

## Routes

```text
/                 public explanation website
/app              consumer product
/case/:caseAlias  recovery page
/reviewer         reviewer/demo route if added
/internal/*       optional hidden proof routes
/health           raw health
/ready            readiness
/v1/*             API
```

## Environment Variables

Keep in `wrangler.jsonc`:

```text
KS_MODE=prototype
KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS=false
KS_ALLOW_REAL_PII=false
KS_SMS_MODE=simulator
KS_REQUIRE_DISCLOSURE=true
KS_PACKET_FILING_ENABLED=false
OPENAI_MODEL
OPENAI_TIMEOUT_MS
CORS_ORIGINS
```

Secrets:

```text
OPENAI_API_KEY
DEMO_ADMIN_SECRET
```

Do not put database URLs or credentials in source or client variables.

## Required Release Gates

1. Rotate the previously exposed Neon/Postgres role password.
2. Update Hyperdrive origin password/connection.
3. Verify `/ready`.
4. Verify `/health` shows `ready:true`.
5. Run database migration only if schema changed.
6. Seed only if intentionally resetting synthetic demo.
7. Run `pnpm check`.
8. Run production E2E with `PLAYWRIGHT_BASE_URL`.
9. Run mobile canonical E2E.
10. Run deployed smoke checklist.

## Deployment Commands

```powershell
pnpm check
pnpm deploy:cloudflare
```

After deploy:

```powershell
# URLs to inspect manually or through smoke tests
https://kisan-sahayak.ukexe06.workers.dev/ready
https://kisan-sahayak.ukexe06.workers.dev/health
https://kisan-sahayak.ukexe06.workers.dev/
https://kisan-sahayak.ukexe06.workers.dev/app
```

## Smoke Tests

P0:

- `/ready` returns ready.
- `/health` returns prototype, simulator, live adapters false, packet filing false.
- public site loads.
- `/app` loads without dashboard dependency.
- canonical message returns two blockers.
- self-report does not recheck.
- recheck updates one blocker.
- packet fallback works.
- no real identifier entered.

## Rollback

Use Wrangler versions:

```powershell
pnpm exec wrangler versions list
pnpm exec wrangler rollback
```

Record the last known good version after final rehearsal.

## Cloudflare Best Practices

- Keep `wrangler.jsonc`.
- Keep recent compatibility date and `nodejs_compat`.
- Keep Hyperdrive for Postgres.
- Use per-request DB clients as Cloudflare Hyperdrive docs recommend; do not store request-scoped DB state globally.
- Keep secrets in Wrangler, not source.
- Run `wrangler types --check` in CI after config changes.
- Keep static asset security headers.

## What Not To Add

- Cloudflare Browser Rendering.
- Queues or Workflows.
- R2 for packets.
- D1 migration.
- Tail/analytics dashboards.
- Real SMS provider setup.
- Extra Workers.

