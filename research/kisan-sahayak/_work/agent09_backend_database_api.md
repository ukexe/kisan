# Agent 09 Backend, Database, And API Memo

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Assignment

Wave 3 Agent 09 designed the technical backend package for Kisan Sahayak:

- synthetic PM-KISAN backend,
- mock government adapters,
- database schema,
- API contract,
- synthetic data strategy,
- production architecture,
- stack decision,
- repository architecture,
- observability,
- deployment,
- hypothetical authorized adapters.

No application code was written. No plan file was edited.

## Boundary Followed

The work followed `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`.

Boundary observed:

- Passive reading of existing research artifacts only.
- No live PM-KISAN interaction.
- No beneficiary lookup.
- No forms submitted.
- No authentication.
- No government API calls.
- No scraping or portal automation.
- No real Aadhaar, PAN, bank, OTP, phone, beneficiary, registration, payment, land, document, or grievance identifiers.
- All integration surfaces are labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.

## Inputs Read

Protocol and seed:

- `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`
- `research/india-public-digital-services-decision-brief.md`

Final artifacts:

- `03_PMKISAN_DOMAIN_MODEL.md`
- `04_PMKISAN_CITIZEN_JOURNEY.md`
- `05_PMKISAN_STATE_MACHINE.md`
- `06_FAILURE_MODE_DATABASE.md`
- `07_CITIZEN_PAIN_POINTS.md`
- `08_MIDDLEMAN_ANALYSIS.md`
- `09_SMS_FEASIBILITY.md`
- `10_SMS_UX_SPECIFICATION.md`
- `12_WORKFLOW_ENGINE.md`
- `22_COMPETITIVE_ANALYSIS.md`

Work memos:

- `_work/agent01_official_domain.md`
- `_work/agent02_payment_failures.md`
- `_work/agent03_ekyc_aadhaar_bank_dbt.md`
- `_work/agent04_land_pilot.md`
- `_work/agent05_citizen_pain_middlemen.md`
- `_work/agent06_sms_feasibility_ux.md`
- `_work/agent08_canonical_workflow.md`
- `_work/agent12_competition.md`

Note: no `11_*.md` artifact was present in the directory during this pass.

## Files Created

- `13_MOCK_GOVERNMENT_SYSTEM.md`
- `14_DATABASE_SCHEMA.md`
- `15_API_SPECIFICATION.md`
- `19_SYNTHETIC_DATA_SPEC.md`
- `21_PRODUCTION_ARCHITECTURE.md`
- `25_TECH_STACK_DECISION.md`
- `26_REPOSITORY_ARCHITECTURE.md`
- `_work/agent09_backend_database_api.md`

## Canonical Decisions Applied

### 1. Source Of Truth

Use:

- `05_PMKISAN_STATE_MACHINE.md` for state machines, actors, events, timers, confidence labels, unresolved issues.
- `06_FAILURE_MODE_DATABASE.md` for canonical `PMK-F001` through `PMK-F015`.
- `12_WORKFLOW_ENGINE.md` for rule pipeline, guards, transition tables, idempotency, and engine modules.

### 2. Separate State Machines

The backend package keeps three state machines separate:

- `PMK_LIFECYCLE_*`: synthetic PM-KISAN service/payment state.
- `KS_CASE_*`: Kisan Sahayak advisory case state.
- `KS_SMS_*`: SMS conversation state.

User actions such as `DONE` or `USER_MARKED_TASK_DONE` do not automatically change the PM-KISAN lifecycle. A PM-KISAN synthetic state changes only through fixture/mock adapter events.

### 3. Mock Adapters Only

The mock system defines:

- `mockPmkisanStatus`
- `mockEkyc`
- `mockLandRecord`
- `mockBankMapper`
- `mockPfmsPayment`
- `mockGrievancePacket`
- `mockSmsIvr`

Each mock adapter has request/response schemas, idempotency expectations, error handling, and explicit `MOCKED` labels.

### 4. Future Authorized Integration Placeholders

Future adapters are documented but not enabled:

- PM-KISAN status/query adapter.
- UIDAI/eKYC adapter.
- Bank/NPCI/PFMS adapter.
- State land-record adapter.
- CPGRAMS/PM-KISAN grievance adapter.
- Mobile Seva/SMS adapter.

Each requires formal authorization, consent, legal/security review, and audit. Browser automation or unofficial scraping is not an acceptable substitute.

### 5. Synthetic Fixtures

The backend package uses the Agent 08 fixture set:

| fixture | blockers | purpose |
|---|---|---|
| `SYNTH-PMK-001` | `PMK-F001`, `PMK-F003` | Separate eKYC and bank/NPCI tasks. |
| `SYNTH-PMK-002` | `PMK-F002` | Maharashtra land pilot with warning. |
| `SYNTH-PMK-003` | `PMK-F005`, `PMK-F010` | Bank/account return and reprocessing. |
| `SYNTH-PMK-004` | `PMK-F007` | Physical verification, no eligibility decision. |
| `SYNTH-PMK-005` | `PMK-F009`, `PMK-F015` | Wait vs grievance/query packet. |
| `SYNTH-PMK-006` | `PMK-F012` | Success-but-not-found uncertainty. |

## Output File Summary

### `13_MOCK_GOVERNMENT_SYSTEM.md`

Defines:

- mock system boundary,
- adapter catalog,
- normalized synthetic status schema,
- request/response schemas for each adapter,
- mock transition matrix,
- fixture profiles,
- idempotency keys,
- mock error codes,
- future authorized adapter boundaries.

### `14_DATABASE_SCHEMA.md`

Defines:

- ER-style diagram,
- case, synthetic PM-KISAN, installment, status snapshot, failure, task, event, adapter, evidence, packet, AI, SMS, rule, source, and idempotency tables,
- indexes,
- constraints,
- prohibited storage fields,
- retention posture.

### `15_API_SPECIFICATION.md`

Defines:

- common headers,
- response and error envelopes,
- `KS_ERR_*` error catalog,
- idempotency rules,
- endpoints for fixtures, cases, status import, diagnosis, task generation, mark-done, mock transitions, packet drafting, safety scan, SMS sessions, inbound SMS, and delivery callbacks,
- future authorized placeholder endpoints that must reject in prototype.

### `19_SYNTHETIC_DATA_SPEC.md`

Defines:

- safe identifier formats,
- fixture matrix,
- full example payloads for `SYNTH-PMK-001` through `SYNTH-PMK-006`,
- synthetic evidence assets,
- synthetic packet payload,
- SMS synthetic data,
- negative safety tests,
- generator strategy,
- fixture quality gates.

### `21_PRODUCTION_ARCHITECTURE.md`

Defines:

- architecture modes,
- service diagram,
- core services,
- synthetic diagnosis flow,
- future authorized integration flow,
- deployment architecture,
- authorized adapter architecture,
- queues,
- observability metrics/logs/traces,
- alerts,
- security and AI safety,
- reliability, DR, and deployment gates.

### `25_TECH_STACK_DECISION.md`

Records ADRs:

- TypeScript backend contracts.
- PostgreSQL system of record.
- Append-only events plus current-state tables.
- Mock adapters behind explicit ports.
- Deterministic rules before AI.
- OpenAPI with runtime validation.
- Queue webhooks and side effects.
- Template-only SMS.
- Local-first synthetic fixtures.
- OpenTelemetry observability.
- One backend service for MVP.
- Production authorization gates.

### `26_REPOSITORY_ARCHITECTURE.md`

Defines:

- proposed monorepo layout,
- package responsibilities,
- app boundaries,
- prototype and future config architecture,
- test architecture,
- release gate tests,
- naming conventions,
- repository guardrails.

## API Error Namespace

Created `KS_ERR_*` backend error set:

- `KS_ERR_SYNTHETIC_ONLY`
- `KS_ERR_REAL_IDENTIFIER_BLOCKED`
- `KS_ERR_DISCLOSURE_REQUIRED`
- `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`
- `KS_ERR_FIXTURE_NOT_FOUND`
- `KS_ERR_CASE_NOT_FOUND`
- `KS_ERR_TASK_NOT_FOUND`
- `KS_ERR_INVALID_STATE`
- `KS_ERR_INVALID_TRANSITION`
- `KS_ERR_DUPLICATE_IDEMPOTENCY_KEY`
- `KS_ERR_STATUS_AMBIGUOUS`
- `KS_ERR_PACKET_NOT_SAFE`
- `KS_ERR_SMS_STOPPED`
- `KS_ERR_RATE_LIMITED`
- `KS_ERR_INTERNAL_SYNTHETIC_FAILURE`

## Observability Decisions

Metrics specified:

- API request totals and latency.
- Safety blocks.
- Rule evaluations.
- Case transitions.
- Failure classifications.
- Mock adapter calls.
- Idempotency replays.
- Packet drafts.
- SMS inbound/delivery states.

Trace spans specified:

- `api.request`
- `safety.scan`
- `fixture.load`
- `rules.evaluate`
- `case.transition`
- `task.create`
- `adapter.mock_call`
- `packet.draft`
- `sms.parse`
- `sms.delivery_callback`

Logging rule:

Structured logs use case IDs, event types, failure IDs, adapter IDs, data labels, redaction status, idempotency key hashes, and error codes. They do not include raw sensitive payloads.

## Open Risks

| risk | handling |
|---|---|
| No official public PM-KISAN status-code dictionary. | Build only normalized synthetic statuses; unknown statuses route to clarification. |
| No reviewed third-party API authorization. | Mock adapters only; future adapters documented as disabled placeholders. |
| PM-KISAN may not expose PFMS/APB return codes to citizens. | Use exact reason only when synthetic fixture supplies it. |
| Reprocessing cadence after correction is not public. | No date promises; user-selected reminders only. |
| State land workflows vary. | Generic national route; Maharashtra pilot only where labeled. |
| Kisan eMitra overlap may be broader than public sources show. | Position as independent synthetic recovery workspace, not official chatbot. |
| SMS production legality/provider capability unresolved. | Simulator or allowlisted route only; production requires DLT/legal review. |

## Safety Copy To Preserve

Use:

```text
Independent hackathon prototype - not an official government service.
This demo uses synthetic PM-KISAN-like data only.
Do not enter Aadhaar, OTP, bank account, real PM-KISAN registration, phone, land, or grievance details.
Confirm official actions only through official PM-KISAN, CSC, bank, State/UT, or grievance channels.
```

Avoid:

```text
We checked your PM-KISAN status.
We completed your eKYC.
Your payment will come.
You are eligible.
Enter Aadhaar or OTP.
We filed your grievance.
PFMS will fix NPCI mapper.
This is connected to PM-KISAN.
```

## Final Handoff

The Wave 3 backend package is build-ready as a documentation set. It supports a credible synthetic backend with database, API, mock adapters, fixtures, architecture, observability, and repository planning. It does not support live official integration, eligibility adjudication, beneficiary lookup, Aadhaar/eKYC, bank/NPCI/PFMS checks, land-record verification, payment recovery, or grievance filing.
