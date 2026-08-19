# Repository Architecture

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file defines the recommended repository layout and module boundaries for implementing Kisan Sahayak later. It is a documentation artifact only. It does not create application code.

The repository architecture is designed to keep synthetic demo code, domain rules, mock adapters, API contracts, database schema, SMS simulation, observability, and future authorized integration placeholders clearly separated.

## Repository Principles

- Make the synthetic/mock/future boundary visible in folder names, module names, tests, and UI copy.
- Keep canonical IDs in one shared domain package.
- Keep deterministic rules separate from AI explanation code.
- Keep mock adapters behind the same interface future authorized adapters would use, but do not implement live adapters.
- Keep fixture data versioned and reviewable.
- Keep API contracts and database schema close to tests.
- Prevent accidental official integration through naming, config, and test gates.

## Proposed Monorepo Layout

```text
kisan-sahayak/
  apps/
    web/
      # Future UI: synthetic case workspace, task tracker, packet preview.
    api/
      # Future HTTP API: cases, diagnosis, tasks, packets, SMS webhooks.
    worker/
      # Future background jobs: packets, notifications, adapter jobs.

  packages/
    domain/
      # Canonical IDs, enums, state machines, actors, failure IDs.
    api-contract/
      # OpenAPI schemas, request/response envelopes, KS_ERR_* errors.
    db-schema/
      # Database schema definitions and migrations.
    rules-engine/
      # Deterministic PMK-F classification rules with claim refs.
    mock-adapters/
      # MOCKED PM-KISAN, eKYC, land, bank/NPCI, PFMS, grievance, SMS adapters.
    adapter-ports/
      # Interface contracts for mock and future authorized adapters.
    synthetic-fixtures/
      # SYNTH-PMK-### records, packets, mock evidence metadata.
    safety/
      # Redaction, sensitive-input blocking, allowed/disallowed copy checks.
    sms/
      # SMS parser, template catalog, delivery state normalization.
    packet-builder/
      # Draft-only grievance/query packet generation.
    ai-orchestration/
      # Redacted/synthetic AI explanation and packet-draft helpers.
    observability/
      # Logging, metrics, trace attributes, audit event helpers.
    test-support/
      # Shared fixture loading and state-machine assertions.

  research/
    kisan-sahayak/
      # Research artifacts 03-30 and _work memos.

  docs/
    architecture/
      # Derived build docs, diagrams, API references.

  config/
    prototype/
      # Explicitly disables live adapters.
    production-placeholder/
      # Future authorized adapter config shape, no secrets.
```

## Package Responsibilities

### `packages/domain`

Owns canonical vocabulary.

Contents:

- `PMK_LIFECYCLE_*` enum.
- `KS_CASE_*` enum.
- `KS_SMS_*` enum.
- `PMK-F001` through `PMK-F015`.
- `ACT_*` actor IDs.
- Event names from `05_PMKISAN_STATE_MACHINE.md`.
- Timer IDs such as `TMR_DBT_RESPONSE_WINDOW`.
- Confidence labels.

Rules:

- No API handlers.
- No database access.
- No AI calls.
- No adapter calls.
- Tests fail on unknown state/event/failure IDs.

### `packages/api-contract`

Owns API schema.

Contents:

- Common response envelope.
- Common error envelope.
- `KS_ERR_*` catalog.
- Case, status, diagnosis, task, packet, SMS schemas.
- Idempotency header rules.
- OpenAPI document.

Rules:

- All mutation schemas require idempotency metadata.
- All requests include `request_label`.
- Future authorized endpoints are documented as placeholders but disabled in prototype.

### `packages/db-schema`

Owns database schema and migrations.

Contents:

- Tables from `14_DATABASE_SCHEMA.md`.
- Constraints for canonical enums.
- Index definitions.
- Seed scripts for synthetic fixtures.
- Migration tests.

Rules:

- No prohibited raw identifier columns.
- Append-only workflow events.
- Packet `filed_status` fixed to `NOT_FILED_IN_PROTOTYPE` in prototype.

### `packages/rules-engine`

Owns deterministic diagnosis.

Contents:

- Rule catalog from `12_WORKFLOW_ENGINE.md`.
- Failure mappings to `PMK-F###`.
- Claim refs and confidence labels.
- Rule evaluation order.
- Multi-blocker sequencing.

Rules:

- No LLM classification for deterministic failure IDs.
- No real status parsing beyond synthetic normalized status.
- Unknown or ambiguous statuses return clarification, not guessed diagnosis.

Example module names:

```text
rules/
  rule-pmk-ekyc-001.md
  rule-pmk-land-001.md
  rule-pmk-bank-001.md
  rule-pmk-payment-failed-001.md
  rule-pmk-grievance-001.md
```

The actual build may encode these as data files or typed objects, but each rule must include claim refs.

### `packages/adapter-ports`

Defines adapter interfaces.

Ports:

- `PmkisanStatusPort`
- `EkycStatusPort`
- `LandRecordPort`
- `BankMapperPort`
- `PfmsPaymentPort`
- `GrievancePort`
- `SmsIvrPort`

Rules:

- Every port request includes `adapter_label`, `operation`, `case_id`, `idempotency_key`, `request_payload_hash`, and consent scope placeholder.
- Prototype allows only `MOCKED` implementations.
- Future implementations require an authorization gate.

### `packages/mock-adapters`

Implements only synthetic behavior.

Adapters:

- `mockPmkisanStatus`
- `mockEkyc`
- `mockLandRecord`
- `mockBankMapper`
- `mockPfmsPayment`
- `mockGrievancePacket`
- `mockSmsIvr`

Rules:

- No network calls to government or official systems.
- No browser automation.
- No hidden fetches to official portals.
- Mock transitions must be listed in `13_MOCK_GOVERNMENT_SYSTEM.md`.

### `packages/synthetic-fixtures`

Owns safe demo data.

Contents:

```text
fixtures/
  SYNTH-PMK-001.status.json
  SYNTH-PMK-002.mh-land.json
  SYNTH-PMK-003.payment-returned.json
  SYNTH-PMK-004.physical-verification.json
  SYNTH-PMK-005.payment-pending.json
  SYNTH-PMK-006.success-not-found.json
evidence/
  SYNTH-EVID-MH-7-12-001.md
  SYNTH-EVID-MH-8A-001.md
  SYNTH-EVID-BANK-ACK-001.md
packets/
  SYNTH-PACKET-005-A.example.json
negative-tests/
  unsafe-categories.json
```

Rules:

- Fixtures must include `record_label: SYNTHETIC`.
- No realistic identifiers.
- Maharashtra fixtures include pilot warning.
- Fixture expected outputs are tested against the rules engine.

### `packages/safety`

Owns redaction and policy gates.

Responsibilities:

- Detect prohibited identifier categories.
- Block or redact before persistence.
- Emit `SENSITIVE_INPUT_BLOCKED`.
- Enforce allowed/disallowed copy phrases.
- Prevent live-integration requests.

Test categories:

- Aadhaar-like.
- PAN-like.
- Bank/IFSC-like.
- OTP/password.
- Phone-like.
- PM-KISAN/beneficiary-like.
- Land-record-like.
- Grievance-like.

### `packages/sms`

Owns SMS/IVR logic.

Responsibilities:

- Template catalog from `10_SMS_UX_SPECIFICATION.md`.
- Parser priority: STOP/START/HELP/CALL/MENU, sensitive input, numeric command, confirmation, keyword intent, ambiguous, unknown.
- `KS_SMS_*` state machine.
- Delivery state normalization and monotonic update.
- Segment count estimation.

Rules:

- No freeform LLM-generated outbound SMS.
- No raw phone in storage.
- STOP always wins.
- `DONE` requires confirmation before case event.

### `packages/packet-builder`

Owns draft packet creation.

Responsibilities:

- Build packet payload from case, tasks, failures, evidence metadata, and source refs.
- Add required disclaimer.
- Mark as `SYNTHETIC DRAFT ONLY - NOT FILED`.
- Version packet by evidence hash and rule version.

Rules:

- No live filing.
- No real IDs.
- Requires user review.

### `packages/ai-orchestration`

Owns safe AI use.

Responsibilities:

- Status explanations from already-classified failures.
- Plain-language summaries.
- Draft packet wording.
- Translation drafts for reviewed content.

Rules:

- No deterministic failure classification by AI alone.
- No raw sensitive identifiers in prompts.
- Output must cite claim refs or uncertainty.
- High-risk output requires review.

### `packages/observability`

Owns logs, metrics, traces, and audit helpers.

Responsibilities:

- Shared trace attributes.
- Metrics names from `21_PRODUCTION_ARCHITECTURE.md`.
- Audit event builder.
- Log redaction.

Rules:

- Logs contain hashes and IDs, not raw sensitive payloads.
- Live-integration attempts are high-severity events.

## App Boundaries

### `apps/api`

Responsible for:

- HTTP routes from `15_API_SPECIFICATION.md`.
- Request validation.
- Idempotency middleware.
- Safety gate invocation.
- Case/rule/task/packet orchestration.
- Webhook endpoints for SMS simulator/provider.

Not responsible for:

- UI rendering.
- Direct official integrations.
- AI classification of official status.

### `apps/web`

Responsible for:

- Case workspace.
- Synthetic fixture picker.
- Status card display.
- Diagnosis explanation.
- Task board.
- Packet preview.
- SMS simulator panel.
- Boundary labels and disclaimers.

Not responsible for:

- Running workflow transitions without API events.
- Storing real identifiers.
- Submitting official actions.

### `apps/worker`

Responsible for:

- Queue jobs.
- Packet drafting jobs.
- SMS send/callback jobs.
- Future adapter jobs if authorized.

Not responsible for:

- Bypassing API validation.
- Calling live adapters in prototype config.

## Configuration Architecture

### Prototype Config

Required settings:

```text
KS_MODE=prototype
KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS=false
KS_ALLOW_REAL_PII=false
KS_SMS_MODE=simulator
KS_FIXTURE_SET=2026-08-18.v1
KS_REQUIRE_DISCLOSURE=true
KS_PACKET_FILING_ENABLED=false
```

Release tests must fail if:

- `KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS=true`.
- `KS_PACKET_FILING_ENABLED=true`.
- any adapter config contains official base URLs for PM-KISAN, UIDAI, PFMS, NPCI, bank, land-record, Mobile Seva, or CPGRAMS in prototype mode.

### Future Authorized Config

Document shape only:

```text
KS_MODE=authorized-production
KS_AUTHORIZATION_REGISTRY=<managed-reference>
KS_CONSENT_REQUIRED=true
KS_ADAPTER_PMKISAN_ENABLED=<requires approval>
KS_ADAPTER_UIDAI_EKYC_ENABLED=<requires approval>
KS_ADAPTER_BANK_NPCI_ENABLED=<requires approval>
KS_ADAPTER_GRIEVANCE_ENABLED=<requires approval>
```

No secrets belong in the repository.

## Test Architecture

### Unit Tests

| package | required tests |
|---|---|
| `domain` | Canonical IDs exactly match research freeze. |
| `rules-engine` | Each fixture emits expected `PMK-F###`; ambiguous statuses do not guess. |
| `safety` | Blocks prohibited identifier categories. |
| `sms` | STOP/HELP/CALL priority, duplicate `DONE`, delivery monotonicity. |
| `packet-builder` | Packet cannot be filed; includes disclaimer and claim refs. |
| `mock-adapters` | Only allowed transitions; no network calls. |

### Integration Tests

| flow | expected |
|---|---|
| `SYNTH-PMK-001` diagnosis | Emits `PMK-F001`, `PMK-F003`, two tasks. |
| `SYNTH-PMK-002` land pilot | Emits `PMK-F002`, Maharashtra warning. |
| `SYNTH-PMK-003` payment return | Emits `PMK-F005`, `PMK-F010`, reprocessing path. |
| `SYNTH-PMK-004` physical verification | Emits `PMK-F007`, no eligibility decision. |
| `SYNTH-PMK-005` unresolved wait | Emits `PMK-F009`, later `PMK-F015` packet. |
| `SYNTH-PMK-006` success not found | Emits `PMK-F012` with tentative/generic DBT caveat. |
| SMS flow | Disclosure, opt-in, menu, DONE confirmation, task marked user-only. |
| Safety flow | Real-looking ID input blocked before storage/AI. |

### Release Gate Tests

- No live adapter code path enabled.
- No prohibited raw identifier columns in schema.
- No official-looking sender or branding.
- No packet submission endpoint enabled.
- All final UI/API responses include disclaimer.
- All mock adapter responses include `MOCKED`.
- All fixtures include `SYNTHETIC`.

## Naming Conventions

| thing | convention |
|---|---|
| Failure IDs | `PMK-F###` only. |
| PM-KISAN lifecycle states | `PMK_LIFECYCLE_*`. |
| Case states | `KS_CASE_*`. |
| SMS states | `KS_SMS_*`. |
| Events | Upper snake case. |
| Mock records | `SYNTH-PMK-###`. |
| Case records | `SYNTH-CASE-###`. |
| Errors | `KS_ERR_*`. |
| Mock adapters | Prefix `mock`. |
| Future adapters | Prefix `authorized` only after approval; otherwise placeholder docs only. |

## Repository Guardrails

Do not add:

- government credentials,
- official endpoint URLs in active config,
- scraper modules,
- browser automation for official portals,
- Aadhaar/eKYC SDK calls,
- bank/NPCI/PFMS clients,
- live grievance submitters,
- real seed data,
- realistic sensitive identifiers,
- official logos or government sender names.

Allowed future placeholders:

- interface definitions,
- disabled config examples,
- architecture docs,
- test stubs that return `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`.

## Documentation Map

| artifact | build relevance |
|---|---|
| `05_PMKISAN_STATE_MACHINE.md` | Canonical states, actors, failures, events, timers. |
| `06_FAILURE_MODE_DATABASE.md` | Failure taxonomy and recovery paths. |
| `10_SMS_UX_SPECIFICATION.md` | SMS states, templates, parser, metrics. |
| `12_WORKFLOW_ENGINE.md` | Engine modules, guards, transitions, tests. |
| `13_MOCK_GOVERNMENT_SYSTEM.md` | Mock adapters and transition contracts. |
| `14_DATABASE_SCHEMA.md` | Tables, indexes, constraints. |
| `15_API_SPECIFICATION.md` | Endpoint request/response contracts. |
| `19_SYNTHETIC_DATA_SPEC.md` | Fixtures and synthetic data rules. |
| `21_PRODUCTION_ARCHITECTURE.md` | Deployment, observability, future adapters. |
| `25_TECH_STACK_DECISION.md` | ADRs and stack rationale. |

## Open Implementation Questions

- Whether the actual repo should start as one app with packages or a strict multi-app monorepo.
- Whether Drizzle or Prisma better matches the existing project conventions.
- Whether SMS simulator lives inside `apps/web` for demo or in `apps/api` for event fidelity.
- Whether synthetic evidence assets should be Markdown-only or rendered image fixtures.
- Whether AI explanation can be optional in offline demo mode with deterministic copy fallback.
