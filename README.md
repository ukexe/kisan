# Kisan Sahayak

**Tell us what you need. See what to do next.**

[Live project](https://kisan-sahayak.ukexe06.workers.dev/) ·
[Source code](https://github.com/ukexe/kisan)

Kisan Sahayak is an independent hackathon prototype that rebuilds the public PM-KISAN
citizen experience with synthetic data, working mock services, contextual AI, and the
original deterministic payment-recovery engine:

```text
discover a service → complete a synthetic task → understand status → recover a problem
         │                    │                       │                  │
         └──────── task-first PM-KISAN citizen service layer ─────────┘
                                      │
                 contextual AI + deterministic workflow + mock backend
                                      │
                       web experience + alternate SMS channel
```

> **Independent hackathon prototype — not an official government service.**
> Do not send Aadhaar, OTP, PIN, bank password, real PM-KISAN registration, land,
> payment or grievance details. Every beneficiary, identity, government record and
> payment in this repository is synthetic.

## What problem it solves

PM-KISAN already exposes registration, status, correction, beneficiary, grievance,
help, refund, surrender and resource capabilities. The redesigned product reduces the
cognitive work required to find and understand them:

- consumer home, Payment Centre, Profile/Correction Centre, Grievance Centre and Help;
- synthetic registration and self/CSC status;
- fictional aggregate beneficiary hierarchy with accessible map/list views;
- eKYC guidance, refund, surrender/revocation, State/District location correction;
- source-dated FAQ, KCC, mobile-app, PM-KMY, circular and outreach resources;
- English, Hindi and Hinglish navigation with accurate official labels preserved;
- natural-language routing into the actual service context instead of a generic chatbot.

A payment status is not a recovery plan. A citizen still needs to know:

- what is blocking the installment;
- why that dependency matters;
- who owns the next action;
- what to ask and what evidence may help;
- whether to wait or act;
- what changed after an offline task;
- how to prepare a factual query if the case remains unresolved.

Kisan Sahayak models that process as a case with separate PM-KISAN-like, advisory
case, SMS and delivery state machines. Rules decide state. AI understands and
explains.

## Canonical demo

The primary fixture is `SYNTH-PMK-001` / `SYNTH-CASE-001` / `KS-42`.

1. On `/`, type `PM Kisan ka paisa nahi aaya` into **What happened?**
2. See the transparent `You said → Kisan Sahayak understands → service ready` preview.
3. Open the matched service and use the documented synthetic reviewer account.
4. See Payment Centre open with the ₹2,000 status, payment journey, and details on demand.
5. See two independent blockers: `PMK-F001` eKYC and `PMK-F003` bank DBT/NPCI
   mapper readiness.
6. Use **Mark this step done**, then run the separate mocked recheck.
7. Repeat for the bank task; self-report and external-state simulation remain separate.
8. Use **Show the synthetic payment outcome** only after the visible prerequisites clear.
9. Open Registration, Correction, Grievance, Beneficiary Discovery and Manage Benefits
   to show working requests, receipts and status timelines.
10. Open SMS access for the equivalent feature-phone journey.
11. Use `/internal/reviewer` and `KS-93` for the gated draft-only packet fallback.

No database editing, terminal command, real credential or government website is
needed during the demo.

### Synthetic reviewer access

- Username: `reviewer@kisansahayak.demo`
- Password: `KISAN-DEMO-2026`
- These credentials create an isolated synthetic run and have no government,
  bank or production identity authority.

## Architecture

```text
Public service hub / citizen account / SMS
                    │
                    ▼
       Cloudflare Worker / Hono API
                    │
       ┌────────────┴────────────┐
       ▼                         ▼
CitizenPortalService      Recovery case service
service catalog           deterministic rules
generic requests          actor-owned tasks
knowledge/geography       recheck/payment/packet
       └────────────┬────────────┘
                    ▼
        PostgreSQL via Hyperdrive
   synthetic projections + audit history
```

The React SPA and API are deployed as one Cloudflare Worker with static assets.
PostgreSQL is the system of record. Local development may use the in-memory
repository for fast unit tests; managed and deployment paths use the same
migrations and PostgreSQL repository.

See [ARCHITECTURE.md](ARCHITECTURE.md) for module and transition details.

## Technology stack

- TypeScript 7
- React 19 + React Router
- Vite 8
- Hono API on Cloudflare Workers
- PostgreSQL
- Drizzle schema and migrations
- Cloudflare Hyperdrive
- OpenAI Responses API structured outputs with deterministic fallback
- Vitest + Playwright
- Biome

All production dependencies use MIT, Apache-2.0, ISC or Unlicense terms. Run
`pnpm licenses list --prod` for the installed inventory.

## Repository layout

```text
apps/
  api/                 Worker API, service and repositories
  web/                 Public site, consumer UI and reviewer tools
packages/
  domain/              Canonical states, failures, actors and events
  api-contract/        Zod request/output contracts
  db-schema/           Drizzle schema and migrations
  rules-engine/        Deterministic dependency diagnosis
  adapter-ports/       Mock/future integration interfaces
  mock-adapters/       Synthetic integration behavior
  synthetic-fixtures/ Six deterministic personas and cases
  safety/              PII, live-request and authority boundaries
  sms/                 Templates, parser, state and provider adapters
  packet-builder/      Draft-only query packet
  ai-orchestration/    Bounded OpenAI calls and validators
  observability/       Logs, hashes, events and metrics
research/kisan-sahayak/ Source-of-truth research artifacts
research/sms-live-integration/ Current India telecom/provider research
docs/                  Build and AI contribution records
```

## Local development

### Requirements

- Node.js 22.12 or newer recommended
- pnpm
- PostgreSQL 15+ or a managed PostgreSQL connection

### Install

```bash
pnpm install
```

### Configure

Copy `.env.example` to `.env`. Keep the safety settings unchanged:

```env
KS_MODE=prototype
KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS=false
KS_ALLOW_REAL_PII=false
KS_SMS_MODE=simulator
KS_PACKET_FILING_ENABLED=false
```

Set `DATABASE_URL` to a pooled PostgreSQL connection. Use a direct connection for
migrations where your provider recommends it.

### Database

```bash
pnpm db:migrate
pnpm db:seed
```

The seed is deterministic and restores all six synthetic fixtures.

Each browser demo receives a synthetic run suffix and fixture-specific SMS
contact alias, so public visitors do not mutate one another's case or
conversation. A global reset is reserved for release operators and requires a
server-side admin secret.

### Run

```bash
pnpm --filter @ks/web build
pnpm dev:api
```

Open `http://127.0.0.1:8787`.

For local Hyperdrive emulation, set the private local variable documented in
[DEVELOPMENT.md](DEVELOPMENT.md). Never put a database URL in `wrangler.jsonc`.

## OpenAI configuration

When configured, OpenAI is used for:

- one structured natural-language intent interpretation;
- plain-language explanation of deterministic `RecoveryOutput`;
- extraction from visibly watermarked synthetic documents.

Set server-side only:

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.6
OPENAI_TIMEOUT_MS=8000
```

STOP/HELP/YES/DONE/CHECK bypass the model. If the key is absent, times out,
returns invalid JSON, introduces a failure ID or
claim, or crosses an authority boundary, the application uses reviewed
deterministic copy. Core workflow state never depends on model output.

## SMS

The deployed demo uses `MockSmsProvider` through the SMS simulator.

Also included:

- `DevelopmentSimulatorProvider`;
- selected `SinchSmsProvider` live adapter;
- `HttpsmsSmsProvider` for the private two-person hackathon route;
- normalized inbound message contract;
- idempotent provider message IDs;
- monotonic delivery callbacks;
- provider-specific HMAC or HS256 JWT webhook verification;
- a maximum two-phone allowlist and keyed hashing;
- redacted live browser feed;
- an isolated Exotel compatibility scaffold that is not enabled.

No real provider is enabled by the default deployment. The explicit
`wrangler.httpsms-demo.jsonc` configuration can activate one team-owned Android
gateway for the builder and judge; see
[HTTPSMS_HACKATHON_DEMO.md](HTTPSMS_HACKATHON_DEMO.md). The production
same-thread target remains a DLT-approved provider route such as a Sinch India
Extended Short Code. The private Android/SIM route is not production messaging.

## Tests and validation

```bash
pnpm release:gate
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm audit --prod
pnpm check:full
```

The test suite covers:

- all six fixtures and all `PMK-F001`–`PMK-F015` rules;
- Hinglish, commands, sensitive input and delivery monotonicity;
- Hindi-script input, natural follow-ups and two-segment template budgets;
- live provider normalization, signatures, replay, allowlist and delivery callbacks;
- bounded AI structured output and invalid-output fallback;
- adapter and packet boundaries;
- canonical SMS recovery;
- API envelopes and future-endpoint refusals;
- optional live PostgreSQL persistence;
- mobile/desktop launch and browser demo flows.

## Deployment

The Worker deployment includes the public citizen-service hub at `/`, synthetic
reviewer access at `/login`, consumer home at `/app`, Payments, Services, Profile,
Registration, Grievance, Beneficiary Discovery, eKYC, Help, Resources, Manage
Benefits, SMS routes, the `/v1/citizen/*` API, existing recovery APIs and static
assets. Internal dashboards are not part of consumer navigation.

Current Cloudflare deployment:

- [Public project website](https://kisan-sahayak.ukexe06.workers.dev/)
- [Reviewer access](https://kisan-sahayak.ukexe06.workers.dev/login)
- [Health](https://kisan-sahayak.ukexe06.workers.dev/health)

```bash
pnpm check
pnpm deploy:cloudflare
```

`wrangler.jsonc` contains only non-secret prototype settings and binding IDs.
Configure secrets with `wrangler secret put`; never add them to source or
client-side variables.

See [DEVELOPMENT.md](DEVELOPMENT.md) for Hyperdrive setup and
[DEMO.md](DEMO.md) for the presentation runbook.

## Reality map

**REAL**

- application, API, workflow engine, database schema, AI adapter, SMS abstraction,
  secured live webhook architecture, case management, tests and deployment.

**SYNTHETIC**

- people, identities, PM-KISAN-like records, installment/payment records,
  registration/correction/grievance/manage-benefit requests, fictional geography,
  contacts, notifications, evidence and case outcomes.

**MOCKED / CURRENT TRANSPORT**

- PM-KISAN status, eKYC, land, bank/NPCI mapper, PFMS/payment and grievance
  transport; citizen-service verification/review; current SMS transport.

**FUTURE / AUTHORIZED PRODUCTION INTEGRATION**

- department-approved government APIs, regulated identity, bank/NPCI/PFMS,
  State land systems, official telecom routes and grievance submission.

## Limitations

- This is not an eligibility or payment authority.
- No live government or bank integration exists.
- No Indian SMS number/short code is provisioned; live transport remains disabled.
- Synthetic evidence upload accepts text, JSON and Markdown; image/PDF OCR is
  intentionally outside this prototype.
- OpenAI live inference requires a server-side key; deterministic fallback is
  complete without one.
- The hackathon database was claimed and is currently reachable through
  Hyperdrive. A previously exposed role credential is treated as compromised and
  must be rotated before unrestricted release. The owner deferred the coordinated
  Neon/Hyperdrive rotation on 2026-08-23; see `FINAL_VALIDATION.md`.
- Public sources do not provide a complete citizen-facing dictionary for every
  status or a guaranteed reprocessing timeline.
- Maharashtra land guidance is explicitly pilot-scoped.
- The benchmark and all outcomes are synthetic, not field-measured.

## Required reading

- [SECURITY.md](SECURITY.md)
- [HACKATHON_COMPLIANCE.md](HACKATHON_COMPLIANCE.md)
- [SMS_LIVE_INTEGRATION.md](SMS_LIVE_INTEGRATION.md)
- [AI_EXPERIENCE.md](AI_EXPERIENCE.md)
- [UI_REDESIGN.md](UI_REDESIGN.md)
- [MOCK_INTEGRATIONS.md](MOCK_INTEGRATIONS.md)
- [docs/AI_BUILD_LOG.md](docs/AI_BUILD_LOG.md)

## License

Apache License 2.0. See [LICENSE](LICENSE).

