# 29 Final Architecture

## Final Demo Architecture

```mermaid
flowchart TD
  Consumer[CitizenOrJudge] --> Channel[SMSFirstEntry]
  Channel --> Web[MobileRecoveryPage]
  Web --> API[CloudflareWorkerHonoAPI]
  API --> Safety[SafetyAndDisclosureGate]
  Safety --> AI[BoundedAIUnderstandExplain]
  Safety --> Domain[CanonicalDomainRules]
  Domain --> Workflow[CaseSmsMockWorkflow]
  Workflow --> MockServices[MockGovernmentLikeAdapters]
  Workflow --> Database[PostgreSQLViaHyperdrive]
  MockServices --> Database
```

## Consumer Layer

What the citizen/judge experiences:

- public explanation website;
- one SMS-style complaint;
- two blocker/action cards;
- self-report;
- mocked recheck;
- synthetic outcome or packet.

No dashboards, enum names, database, API, or terminals.

## Channel Layer

Implemented:

- SMS simulator.
- template messages.
- STOP/HELP/CALL/DONE/YES.

Target:

- add `CHECK`;
- use SMS for entry, confirmation, and reminders;
- mobile recovery page for details.

## AI Layer

Implemented:

- OpenAI Responses API structured-output path;
- deterministic fallback;
- intent, explanation, synthetic evidence.

Target:

- AI affects safe bounded routing only after deterministic commands fail;
- live proof or honest fallback-only submission;
- no control command goes to AI.

## Domain Layer

Implemented:

- canonical failure IDs;
- actors;
- status flags;
- deterministic rules;
- tasks.

Target:

- truthful dependency summary;
- no hidden active blocker under "clear";
- consumer-friendly labels.

## Workflow Layer

Implemented:

- case state;
- SMS state;
- mocked PM-KISAN-like lifecycle;
- events.

Target:

- first-message causality;
- `YES` self-report only;
- `CHECK` mocked recheck;
- packet readiness.

## Mock Services Layer

Implemented:

- eKYC;
- land;
- bank mapper;
- PFMS/payment;
- grievance packet;
- SMS provider.

Target:

- keep all mocked and internal;
- only expose "mocked recheck" to judge.

## Database Layer

Implemented:

- PostgreSQL via Hyperdrive;
- projections and relational mirrors;
- idempotency.

Target:

- keep schema;
- add run scope via projection or minimal fields;
- rotate credential;
- avoid raw text public projections.

## Current Prototype vs Future Production

| Layer | Current Prototype | Future Production |
|---|---|---|
| Identity | None; synthetic run only | Auth, consent, revocation, RBAC |
| Data | Synthetic fixtures | Real user data only with authorization |
| Government systems | Mocked | Authorized APIs only |
| SMS | Simulator | DLT/provider-approved messages |
| AI | Optional/fallback | Governed, logged, human review for risky cases |
| Payments | Synthetic lifecycle | No payment initiation by app unless officially authorized |
| Grievance | Draft only | User-reviewed official submission if authorized |
| Database | Postgres/Hyperdrive | Hardened retention, backups, audits |
| Dashboard | Internal proof | Authenticated operator system |

## Public URL Architecture

Recommended:

```text
https://kisan-sahayak.ukexe06.workers.dev/
  -> public explanation website

https://kisan-sahayak.ukexe06.workers.dev/app
  -> consumer product

https://kisan-sahayak.ukexe06.workers.dev/reviewer
  -> reviewer/presenter controls

https://kisan-sahayak.ukexe06.workers.dev/internal/*
  -> optional technical proof
```

Existing `workers.dev` URL is acceptable for submission. A custom domain is optional only if already owned.

## Architecture Boundaries

- Browser never receives secrets.
- API never calls live government systems.
- AI never mutates state.
- User self-report never changes mocked PMK state.
- Mocked recheck never implies official truth.
- Packet never files.

