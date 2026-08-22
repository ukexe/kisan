# Kisan Sahayak Architecture

## Design goal

The system is a recovery engine for a synthetic stopped-installment journey. It is
not a status scraper and not an LLM-controlled government assistant.

The controlling principle is:

> **Rules decide. AI understands and explains. Adapters make every external
> boundary explicit.**

## Runtime topology

```mermaid
flowchart TD
  U[Citizen / judge] --> AUTH[Synthetic reviewer access]
  AUTH --> SMS[SMS simulator]
  U --> WEB[Assisted web workspace]
  SMS --> API[Hono API on Cloudflare Worker]
  WEB --> API
  API --> SAFE[SafetyGate]
  SAFE --> CONV[Conversation engine]
  CONV --> AI[OpenAI structured-output adapter]
  CONV --> CASE[Case service]
  CASE --> RULES[Deterministic rules engine]
  RULES --> WF[Workflow state machines]
  WF --> PORTS[Adapter ports]
  PORTS --> MOCK[MOCKED PM-KISAN / eKYC / land / bank / PFMS]
  CASE --> PACKET[Draft-only packet builder]
  CASE --> DB[(PostgreSQL)]
  DB --> HD[Cloudflare Hyperdrive]
  WF --> AUDIT[Append-only events]
```

The Worker also serves the Vite/React static assets. Static asset responses receive
security headers and immutable caching for fingerprinted assets.

## Layer boundaries

| Layer | Owns | Must not own |
|---|---|---|
| Channel | SMS simulator, normalized webhook, delivery status | PM-KISAN rules |
| Conversation | Session, expected reply, command context | Payment state mutation |
| AI | Intent, language, explanation, synthetic extraction | Eligibility, payment or workflow authority |
| Domain | Canonical IDs and data types | HTTP or storage |
| Rules | Dependency diagnosis and task facts | Free-form model decisions |
| Workflow | Guarded state transitions and side effects | Hidden external calls |
| Case | Problem, tasks, evidence, messages, timeline | Government authority |
| Adapters | Mock external behavior behind ports | Live unofficial integrations |
| Persistence | PostgreSQL records and projections | Business decisions |
| Presentation | Public story, reviewer access, simulator and recovery cards | Business rules |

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

1. deterministic parser first;
2. safety gate before the request;
3. Responses API with strict JSON Schema;
4. eight-second default timeout;
5. one retry after invalid output;
6. Zod validation;
7. allowed failure-ID and claim-ref comparison;
8. forbidden authority-copy scan;
9. deterministic fallback.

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
- simulator-only SMS.

Future production adapters are documentation-only. They require written
authorization, explicit consent, regulated onboarding, security/privacy review,
human escalation, incident response and audited operations. No scraping,
CAPTCHA bypass, credential sharing or undocumented endpoint is an allowed
production path.

