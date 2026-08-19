# Tech Stack Decision

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file records the recommended technical stack and Architecture Decision Records for the Kisan Sahayak backend package. It is a design artifact only. It does not create application code or authorize live integrations.

## Decision Summary

Recommended stack:

| layer | decision | rationale |
|---|---|---|
| Language | TypeScript | Shared contracts across API, rules, UI, tests, and adapters. |
| API runtime | Fastify or equivalent TypeScript HTTP service | Lightweight, schema-friendly, fast enough for webhooks and API. |
| API contract | OpenAPI 3.1 plus Zod-style runtime validation | Request/response schemas must be explicit and testable. |
| Database | PostgreSQL | Relational case/workflow schema, JSONB snapshots, indexes, constraints. |
| ORM/query | Drizzle or Prisma | Type-safe schema access; final choice can follow repo preference. |
| Queue/cache | Redis-compatible queue | SMS/webhook retries, packet jobs, adapter jobs, reminders. |
| Object storage | S3-compatible bucket or local static fixtures for demo | Synthetic screenshots and packet artifacts. |
| Rules | Deterministic rules module backed by versioned config | Rules must cite claims and avoid LLM-only decisions. |
| AI | Provider-agnostic LLM adapter behind safety gate | Only redacted/synthetic input; no deterministic authority. |
| Observability | OpenTelemetry traces, structured logs, metrics endpoint | Needed for safety, idempotency, adapter and workflow visibility. |
| Deployment | Containerized API plus managed Postgres | Works for local, hackathon, and later production. |

## ADR-001: Use TypeScript For Backend Contracts

Status: Proposed for build

Decision:

Use TypeScript for API contracts, domain types, rules, adapters, and test fixtures.

Context:

Kisan Sahayak needs consistent identifiers across `PMK_LIFECYCLE_*`, `KS_CASE_*`, `KS_SMS_*`, `PMK-F###`, `ACT_*`, and `KS_ERR_*`. The frontend, backend, SMS simulator, and fixture loader benefit from shared schema definitions.

Consequences:

- Shared enum definitions reduce drift.
- OpenAPI generation and runtime validation are straightforward.
- Future official adapters can reuse the same boundary types.
- Avoid duplicating canonical IDs in multiple languages for MVP.

Alternatives considered:

| option | why not chosen |
|---|---|
| Python API | Strong for AI/data work, but less convenient for shared web/API contracts in a small TypeScript app. |
| Go API | Strong reliability, but slower iteration for hackathon and schema-heavy UI contracts. |
| Next.js API only | Good for MVP, but a dedicated backend service better isolates webhooks, queues, adapters, and observability. |

## ADR-002: PostgreSQL As System Of Record

Status: Proposed for build

Decision:

Use PostgreSQL as the primary database for cases, synthetic PM-KISAN records, tasks, events, rule evaluations, idempotency, packets, and SMS ledgers.

Context:

The product is a workflow system with relational integrity and append-only events. JSONB is useful for normalized synthetic status snapshots, but the core entities need constraints and indexes.

Consequences:

- Foreign keys enforce case/task/event relationships.
- Check constraints can guard canonical enum values.
- JSONB can store normalized synthetic status payloads without losing relational queryability.
- Partial indexes support active tasks and open cases.

Alternatives considered:

| option | why not chosen |
|---|---|
| SQLite only | Fine for local demo, less representative of production webhooks and concurrent idempotency. |
| Document database | Flexible, but weaker for relational constraints and event/task queries. |
| Event store only | Good history model, but more complexity than needed; current-state tables are practical. |

## ADR-003: Append-Only Events Plus Current-State Tables

Status: Proposed for build

Decision:

Store every workflow transition in `workflow_events`; also store current state in case, PM-KISAN, task, and SMS tables for fast reads.

Context:

The canonical workflow requires auditability: user-marked task done must not be confused with official status completion, SMS callbacks can be out of order, and packet drafts must be traceable to source claims.

Consequences:

- Case timeline is reconstructable.
- Debugging idempotency and duplicate webhooks is easier.
- UI can load current state without replaying all events.
- Migrations must preserve event immutability.

Alternatives considered:

| option | why not chosen |
|---|---|
| Current state only | Loses evidence and transition history. |
| Full event sourcing only | More implementation burden than the hackathon requires. |

## ADR-004: Mock Adapters Behind Explicit Ports

Status: Accepted for prototype

Decision:

All PM-KISAN, eKYC, land, bank/NPCI, PFMS, grievance, SMS, and IVR integrations are represented as adapter ports. Prototype implementations are `MOCKED`; production adapters remain `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.

Context:

The research protocol prohibits live government interaction, real PII, form submission, API calls, scraping, and official-looking behavior. Still, the demo needs backend depth.

Consequences:

- Mock backend can show realistic transitions without live calls.
- Future integration shape is documented without implying access.
- Tests can assert no live adapter is configured in prototype mode.
- Adapter call ledger captures label, idempotency, and source provenance.

Alternatives considered:

| option | why not chosen |
|---|---|
| Hard-code fixture transitions in UI | Reduces backend credibility and hides adapter boundaries. |
| Build unofficial portal scrapers | Prohibited by protocol and unsafe. |
| Use real public forms manually | Prohibited by boundary and incompatible with no PII. |

## ADR-005: Deterministic Rule Engine First, AI Second

Status: Accepted for prototype

Decision:

Classify blockers with deterministic, versioned rules tied to claim IDs. Use AI only for explanation, summarization, translation drafts, and packet drafting from already-classified synthetic facts.

Context:

The hypothesis-to-rule firewall requires deterministic rules to trace to verified official claims. AI cannot decide eligibility, infer hidden official status, or invent next actions.

Consequences:

- `PMK-F###` classifications are explainable and testable.
- AI outputs must include claim refs and confidence.
- Ambiguous statuses can route to clarification instead of hallucinated diagnosis.
- Rule updates require a version bump and regression tests.

Alternatives considered:

| option | why not chosen |
|---|---|
| LLM-only status classifier | Too risky for public-service eligibility/payment context. |
| Static copy only | Less useful for multi-blocker explanation and packet drafting. |

## ADR-006: OpenAPI Contract With Runtime Validation

Status: Proposed for build

Decision:

Publish the API contract as OpenAPI 3.1 and enforce request/response validation at runtime.

Context:

The backend has strict labels, idempotency, safe schemas, and canonical enums. Drift between docs, frontend, backend, and tests would create safety bugs.

Consequences:

- Request/response schemas become test fixtures.
- `KS_ERR_*` errors can be documented and verified.
- Frontend and simulator can generate typed clients.
- Validation rejects live/unsafe input before workflow processing.

Alternatives considered:

| option | why not chosen |
|---|---|
| Ad hoc REST JSON | Too easy to drift from protocol constraints. |
| GraphQL | Strong typing but unnecessary for a small workflow API and webhook endpoints. |

## ADR-007: Queue Webhooks And Side Effects

Status: Proposed for build

Decision:

Use a Redis-compatible queue for SMS webhooks, delivery callbacks, packet generation, notification sends, and future adapter calls.

Context:

SMS providers retry webhooks, delivery callbacks arrive out of order, packet drafting may be slower than normal API responses, and future official adapters would require controlled retry policies.

Consequences:

- Webhooks can acknowledge quickly.
- Retries can be idempotent.
- Dead-letter queues reveal integration problems.
- Background work can be scaled separately.

Alternatives considered:

| option | why not chosen |
|---|---|
| Synchronous processing only | Risky for webhooks and packet generation. |
| Heavy workflow orchestrator | Overkill for initial scope. |

## ADR-008: Template-Only SMS

Status: Accepted for prototype and production direction

Decision:

Outbound SMS uses a fixed template catalog with bounded non-sensitive variables. The LLM must not generate freeform SMS for sending.

Context:

`09_SMS_FEASIBILITY.md` and `10_SMS_UX_SPECIFICATION.md` show that production India SMS needs DLT/template/consent design, and SMS is unsafe for detailed or sensitive freeform data.

Consequences:

- Safer on shared phones.
- Compatible with production DLT review.
- Easier to test STOP/HELP/CALL and segment limits.
- Limits multilingual copy risk.

Alternatives considered:

| option | why not chosen |
|---|---|
| Freeform SMS chatbot | Unsafe, hard to template, and too easy to collect sensitive identifiers. |
| No SMS | Misses low-bandwidth reminders and demo accessibility story. |

## ADR-009: Local-First Synthetic Fixtures

Status: Accepted for prototype

Decision:

Seed fixtures from version-controlled synthetic JSON/Markdown assets and load them through the mock adapter layer.

Context:

The demo needs repeatability, safety, and visible labels. Fixtures should be auditable and testable against the canonical workflow.

Consequences:

- Demo can run offline without government dependencies.
- Regression tests can pin expected `PMK-F###` outputs.
- Fixture changes can be reviewed like code.
- Generated assets must still pass safety checks.

Alternatives considered:

| option | why not chosen |
|---|---|
| Generate personas dynamically with an LLM | Risk of realistic identifiers and inconsistent tests. |
| Copy official screenshots | Not allowed and may expose PII or official-looking endorsement. |

## ADR-010: OpenTelemetry For Observability

Status: Proposed for build

Decision:

Instrument API requests, safety scans, rule evaluations, adapter calls, workflow transitions, packet drafts, and SMS processing with OpenTelemetry-style traces and structured logs.

Context:

The backend must prove it is not interacting with live systems, must detect sensitive-input attempts, and must debug idempotency and state transitions.

Consequences:

- Safety and adapter boundaries are observable.
- Demo can show backend credibility.
- Production can add alerts for safety blocks, live-integration attempts, SMS failures, and ambiguous rules.

Alternatives considered:

| option | why not chosen |
|---|---|
| Console logs only | Insufficient for workflow and safety audit. |
| Metrics only | Does not explain individual transition chains. |

## ADR-011: Prefer One Backend Service For MVP

Status: Proposed for build

Decision:

Start with one backend service containing API, rules, mock adapters, and workflow modules, while keeping module boundaries clear enough to split later.

Context:

The solo hackathon timeline favors a compact deployment. The architecture still needs backend credibility and future split points.

Consequences:

- Lower deployment complexity.
- Shared transaction boundaries around cases, tasks, and events.
- Clear package boundaries can later split workers/adapters.
- Avoid premature microservices.

Alternatives considered:

| option | why not chosen |
|---|---|
| Microservices per adapter | Too much overhead for synthetic prototype. |
| Frontend-only state machine | Weakens audit/idempotency/story. |

## ADR-012: Production Must Be Authorization-Gated

Status: Accepted as boundary

Decision:

Production adapters for PM-KISAN, UIDAI/eKYC, bank/NPCI/PFMS, land records, CPGRAMS/PM-KISAN query, Mobile Seva, or official SMS channels must be gated by configuration, legal authorization, consent scope, and security review. They are absent or disabled in prototype.

Context:

Research found no reviewed source authorizing public third-party APIs for the required PM-KISAN recovery actions. UIDAI/eKYC and SMS have regulated onboarding requirements. Bank/NPCI/PFMS and land-record systems require official authorization.

Consequences:

- Prototype cannot accidentally call live systems.
- Future build must prove authorization before integration code is enabled.
- User copy remains honest.

Alternatives considered:

| option | why not chosen |
|---|---|
| Build adapters now and leave credentials empty | Too risky and misleading. |
| Browser automation of official pages | Prohibited and brittle. |

## Stack Risk Register

| risk | mitigation |
|---|---|
| Type/schema drift between docs and code | Generate types from OpenAPI or schema package; test canonical IDs. |
| Rules become uncited | Rule definition requires claim refs and confidence. |
| AI output sounds authoritative | Enforce allowed/disallowed copy guard and review for packets. |
| SMS provider capabilities vary | Keep simulator first; provider adapter swappable. |
| Database event log grows | Partition/archive later; prototype volume tiny. |
| Future integrations blur boundary | Adapter labels, config gates, and release tests block live paths. |

## Final Recommendation

Build the backend as a small TypeScript service with PostgreSQL, a deterministic rules engine, mock adapters, append-only workflow events, strict runtime validation, and template-only SMS simulation. This is enough to demonstrate backend depth without writing unsafe live integration code.
