# Kisan Sahayak Architecture

## Design goal

The system is a complete synthetic PM-KISAN citizen-service redesign with an embedded
recovery engine for stopped-installment journeys. It is not a status scraper, official
portal integration, or LLM-controlled government assistant.

The controlling principle is:

> **Rules decide. AI understands and explains. Adapters make every external
> boundary explicit.**

## Runtime topology

```mermaid
flowchart TD
  U[Citizen / judge] --> AUTH[Synthetic reviewer access]
  U --> PUBLIC[Public task-first service hub]
  AUTH --> SMS[SMS simulator]
  AUTH --> PORTAL[Citizen account and service pages]
  U --> LIVE[Allowlisted live SMS if provisioned]
  PUBLIC --> SEARCH[Natural-language service routing]
  PORTAL --> SEARCH
  SMS --> API[Hono API on Cloudflare Worker]
  LIVE --> VERIFY[Provider signature / replay / allowlist]
  VERIFY --> API
  SEARCH --> API
  API --> SAFE[SafetyGate]
  API --> CITIZEN[CitizenPortalService]
  CITIZEN --> REQUESTS[Generic synthetic service requests]
  CITIZEN --> CATALOG[Services knowledge geography resources]
  SAFE --> CONV[Conversation engine]
  CONV --> AI[OpenAI structured-output adapter]
  CONV --> CASE[Case service]
  CASE --> RULES[Deterministic rules engine]
  RULES --> WF[Workflow state machines]
  WF --> PORTS[Adapter ports]
  PORTS --> MOCK[MOCKED PM-KISAN / eKYC / land / bank / PFMS]
  CASE --> PACKET[Draft-only packet builder]
  CASE --> DB[(PostgreSQL)]
  REQUESTS --> DB
  CATALOG --> FIXTURES[Versioned synthetic fixtures]
  DB --> HD[Cloudflare Hyperdrive]
  WF --> AUDIT[Append-only events]
```

The Worker also serves the Vite/React static assets. Static asset responses receive
security headers and immutable caching for fingerprinted assets.

## Layer boundaries

| Layer | Owns | Must not own |
|---|---|---|
| Channel | SMS/web, verified webhook, delivery status | PM-KISAN rules |
| Conversation | Session, expected reply, command context | Payment state mutation |
| AI | Intent, language, explanation, synthetic extraction | Eligibility, payment or workflow authority |
| Domain | Canonical IDs and data types | HTTP or storage |
| Citizen service | Account projection, catalog, generic requests, receipts, route context | Official filing or identity verification |
| Rules | Dependency diagnosis and task facts | Free-form model decisions |
| Workflow | Guarded state transitions and side effects | Hidden external calls |
| Case | Problem, tasks, evidence, messages, timeline | Government authority |
| Adapters | Mock external behavior behind ports | Live unofficial integrations |
| Persistence | PostgreSQL records and projections | Business decisions |
| Presentation | Public hub, consumer service pages, map/list, simulator and recovery cards | Business rules |

## Package map

- `@ks/domain`: single source of truth for states, failures, actors, events,
  confidence labels and system interfaces.
- `@ks/api-contract`: Zod schemas and response envelopes.
- `@ks/rules-engine`: deterministic `StatusFlags → RecoveryOutput[]`.
- `@ks/safety`: sensitive input, live-request, generated-copy and config gates.
- `@ks/adapter-ports`: explicit status, eKYC, land, bank, payment, grievance and
  SMS contracts.
- `@ks/mock-adapters`: network-free synthetic adapter implementations.
- `@ks/sms`: fixed template catalog, parser, session resolution, providers and
  delivery monotonicity.
- `@ks/ai-orchestration`: OpenAI Responses structured-output calls, validation,
  claim firewall, timeout/retry and fallback.
- `@ks/packet-builder`: safe packet from structured case facts.
- `@ks/db-schema`: Drizzle tables and migrations.
- `@ks/observability`: safe logs, hashes, metrics and workflow events.

## Citizen portal layer

`CitizenPortalService` bootstraps one deterministic account per signed reviewer run.
It exposes:

- 19 PM-KISAN service definitions and multilingual search phrases;
- six-installment synthetic payment history;
- source-dated knowledge and resource catalogs;
- fictional State → District → Sub-District → Block → Village aggregates;
- synthetic points of contact;
- one discriminated service-request model for registration, corrections, grievance,
  eKYC, refund, surrender, revocation and narrow State/District location correction.

Every request is stored with `SUBMITTED_TO_DEMO`,
`NOT_FILED_IN_PROTOTYPE`, a demo receipt, timeline, audit history, optimistic version
and reviewer-run ownership. Static catalogs stay in versioned fixtures; mutable account
and request projections use PostgreSQL tables added by migration `0004`.

## State-machine separation

### Synthetic PM-KISAN lifecycle

`PMK_LIFECYCLE_*` represents the external service/payment journey in synthetic
data. Only mock adapter events can change it.

### Advisory case lifecycle

`KS_CASE_*` represents what Kisan Sahayak knows and what the user needs to do.
`USER_MARKED_TASK_DONE` means self-report only.

### SMS lifecycle

`KS_SMS_*` represents consent, command context, confirmation, help, IVR handoff,
stop and expiry.

### Delivery lifecycle

Delivery state is independent from case state. A late callback cannot downgrade
`DELIVERED`.

```text
Inbound DONE
  → KS_SMS_AWAITING_CONFIRMATION

Inbound YES
  → USER_MARKED_TASK_DONE
  → task = MARKED_DONE_BY_USER
  → PMK lifecycle unchanged

Separate mock adapter event
  → synthetic flag update
  → dependency re-evaluation
```

The SMS demo keeps the two events separate in both the user experience and the
audit ledger. `YES` records self-report only; `CHECK` triggers the mocked status
recheck.

## Deterministic diagnosis

Evaluation order:

1. Safety and disclosure.
2. Explicit synthetic exclusion.
3. Land, eKYC and bank mapper prerequisites independently.
4. Physical-verification hold.
5. FTO/PFMS/bank-response wait.
6. Returned payment and disclosed subfailure.
7. Success-but-not-visible uncertainty.
8. State delay.
9. Explicit unresolved query-packet trigger.

Every `RecoveryOutput` contains:

- canonical failure ID;
- deterministic rule ID and priority;
- responsible actor;
- what happened and why it matters;
- next action, what to carry and what to ask;
- what Kisan Sahayak cannot do;
- evidence confidence;
- claim references and source limitations.

## AI orchestration

The model receives safe, synthetic structured facts only.

Implemented schemas:

- `ks.ai.intent_classification.v1`
- `ks.ai.status_explanation.v1`
- `ks.ai.synthetic_document_reading.v1`

OpenAI call policy:

1. safety and deterministic control commands first;
2. one structured natural-language call when configured;
3. Responses API with strict JSON Schema;
4. eight-second default timeout;
5. one retry after invalid output;
6. Zod validation;
7. allowed failure-ID and claim-ref comparison;
8. forbidden authority-copy scan;
9. deterministic language and explanation fallback.

The API key is Worker-side only. Model output never directly calls storage or a
state mutation.

## Tool authority

The AI package documents explicit tools such as:

- `resolve_service_intent`
- `lookup_beneficiary`
- `get_payment_status`
- `evaluate_dependencies`
- `create_action_plan`
- `record_user_action`
- `update_workflow_state`
- `generate_grievance_packet`
- `send_sms`

Each tool is owned by a deterministic service or mock adapter. There is no raw
database tool available to the model.

## Persistence

PostgreSQL contains the 22 researched tables:

- cases, PM-KISAN-like records, personas, installments and snapshots;
- failure catalog, case failures, tasks and task history;
- workflow events and mock adapter calls;
- evidence, packets and AI explanations;
- SMS contacts, sessions, messages and webhook events;
- rule versions/evaluations, claim refs and API idempotency.

`case_projection` and `session_projection` are safe JSONB current-state
accelerators. Relational tasks, events, messages and evidence remain separately
queryable. No prohibited identifier columns exist.

Important invariants:

- `data_label = SYNTHETIC`;
- packet `filed_status = NOT_FILED_IN_PROTOTYPE`;
- workflow events are insert-only;
- mutation idempotency compares request hashes;
- outbound SMS has a template ID;
- all mock adapters are labeled `MOCKED`.

## Idempotency

Examples:

```text
create case      create-case:fixture:disclosure
diagnosis        case:status-hash:rule-version
task update      task:revision:confirmation-event
mock transition  case:adapter:event:fixture-version
inbound SMS      provider:provider-message-id:INBOUND
packet           case:evidence-hash:template-version:rule-version
```

Same key + same request returns the stored result. Same key + changed request is a
conflict.

## Public demo isolation

The six canonical fixtures remain immutable seed templates. A browser starts an
obviously synthetic run-scoped case, PM-KISAN-like record, evidence IDs, task IDs,
case alias and fixture-specific phone hash. This prevents one visitor's SMS/task
flow from changing another visitor's case. The Worker signs reviewer sessions and
enforces the run ID on case, task and SMS routes. Aggregate dashboard data is
internal and absent from the consumer navigation.

## Live SMS boundary

The Worker enables only the selected Sinch route when every live environment
setting is present. The raw sender is checked against one secret allowlist,
converted to an HMAC hash, and mapped to canonical synthetic `KS-42`.

`GET /v1/sms/live-feed` exposes only redacted messages, stage labels, recovery
actions and coarse delivery state. It never returns the phone/hash, internal IDs,
blocked text, prompts or model reasoning.

The browser uses bounded 1.5-second polling. No queue, Redis, event bus or
WebSocket infrastructure is required for the hackathon.

## Observability

Logs contain request IDs, case IDs, event types, failure IDs, adapter IDs, latency
and error codes. Raw SMS bodies, secrets and sensitive identifiers are excluded.

Metrics include:

- API requests;
- safety blocks;
- rule evaluations;
- mock adapter calls;
- tasks and packet drafts;
- SMS inbound and delivery states.

The dashboard displays concise evidence/rule summaries, never hidden model
chain-of-thought.

## Deployment boundary

Current:

- Cloudflare Worker and static assets;
- Hyperdrive;
- managed PostgreSQL;
- optional OpenAI secret;
- mock SMS transport;
- selected Sinch live adapter, secured webhooks and redacted polling feed;
- live SMS disabled until an India Extended Short Code and DLT/provider gate pass.

Live SMS transport does not enable a government integration. Future government
or production-user adapters require written
authorization, explicit consent, regulated onboarding, security/privacy review,
human escalation, incident response and audited operations. No scraping,
CAPTCHA bypass, credential sharing or undocumented endpoint is an allowed
production path.

