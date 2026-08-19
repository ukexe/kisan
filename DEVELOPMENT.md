# Development Guide

## Prerequisites

- Node.js 22.12+ recommended
- pnpm
- PostgreSQL 15+
- Cloudflare Wrangler authentication only for remote deployment

The current machine used Node 22.11 successfully, but Vite reports that 22.12 or
newer is the supported Node 22 line.

## Install

```bash
pnpm install
```

Do not install dependencies without checking whether an existing package already
solves the problem. Production licenses can be reviewed with:

```bash
pnpm licenses list --prod
pnpm audit --prod
```

## Environment

Copy `.env.example` to `.env`. `.env` is ignored.

Safety values are release invariants and must not be changed:

```env
KS_MODE=prototype
KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS=false
KS_ALLOW_REAL_PII=false
KS_SMS_MODE=simulator
KS_PACKET_FILING_ENABLED=false
```

Private:

- `DATABASE_URL`
- `OPENAI_API_KEY`
- SMS provider credentials
- Cloudflare credentials

Public metadata must not include any private variable. Vite only exposes explicit
`VITE_*` values; this project does not use a client database or model key.

## PostgreSQL

Generate a migration after a deliberate schema change:

```bash
pnpm db:generate
```

Apply and seed:

```bash
pnpm db:migrate
pnpm db:seed
```

The seed truncates prototype tables and restores the six deterministic fixtures.
Do not run it against a database containing non-prototype data.

### Temporary database

For short-lived development only, Claimable Postgres can create a database:

```bash
npx neon-new@latest --yes --ref agent-skills --env .env
```

Unclaimed databases expire after 72 hours. Claim the generated URL or replace it
with a normal managed PostgreSQL project before relying on a public demo.

## Hyperdrive

Production Worker access uses the `HYPERDRIVE` binding in `wrangler.jsonc`.

Create one without writing the URL into config:

```bash
wrangler hyperdrive create kisan-sahayak-postgres --connection-string="<private URL>"
```

Store the returned binding ID in `wrangler.jsonc`.

For local Worker emulation, set this in the ignored `.env`:

```env
CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE=<private URL>
```

Then regenerate types:

```bash
pnpm cf:typegen
```

## Run

Build assets:

```bash
pnpm --filter @ks/web build
```

Start the combined Worker:

```bash
pnpm dev:api
```

Open `http://127.0.0.1:8787`.

For frontend-only iteration:

```bash
pnpm dev
```

Vite proxies API routes to port 8787, so run the Worker in a second terminal.

## Tests

Fast suite:

```bash
pnpm test
```

The PostgreSQL test is skipped unless `DATABASE_URL` is injected:

```bash
node --env-file=.env node_modules/vitest/vitest.mjs run \
  apps/api/tests/postgres.integration.test.ts
```

Browser suite:

```bash
pnpm exec playwright install chromium
pnpm test:e2e
```

Quality gate:

```bash
pnpm check
```

`check` runs the synthetic-only release gate, lint, type check, tests and Worker
dry-run build.

## Code conventions

- Domain constants are `as const` arrays with derived union types.
- Unknown events or failure IDs are rejected.
- Rules return complete `RecoveryOutput`.
- React renders backend state; it does not own PM-KISAN logic.
- Model calls accept structured safe facts and return validated schemas.
- Every mutation has a semantic idempotency key.
- Logs contain IDs/hashes, not raw private values.
- Every mock/future boundary is visible in naming and UI.

## Adding a fixture

1. Confirm the scenario is traceable to research.
2. Use only canonical states, failures and actors.
3. Use obviously synthetic identifiers.
4. Add a fixture JSON file and schema validation.
5. Add expected rule and task tests.
6. Preserve uncertainty and State-specific limitations.
7. Update demo documentation only if it serves the primary journey.

## Adding a real provider

Do not add a production government adapter to this prototype.

A commercial SMS provider can be added only after provider capability, DLT,
sender identity, template, consent, allowlist and webhook-signature reviews.
Keep the simulator fully functional.

## Deploy

```bash
pnpm check
pnpm deploy:cloudflare
```

Set secrets with Wrangler:

```bash
wrangler secret put OPENAI_API_KEY
wrangler secret put DEMO_ADMIN_SECRET
```

Do not put secrets in `wrangler.jsonc`. After deployment, test the public URL,
`/app`, `/health`, SMS journey, reset, payment cycle and packet fallback.

Current deployment: <https://kisan-sahayak.ukexe06.workers.dev>

The verified account-provided `workers.dev` hostname is used. No domain was
purchased, and no unverified custom zone or DNS record was assumed.

