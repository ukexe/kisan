# Testing Strategy

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This artifact defines the test strategy for the Kisan Sahayak research repository and later build. It converts the research freeze into named tests and expected outcomes. It does not contain application code.

The strategy tests that Kisan Sahayak behaves as a synthetic PM-KISAN recovery workspace:

```text
synthetic status -> safe diagnosis -> actor-routed task -> SMS/IVR support -> mock adapter transition -> payment-ready/credited or draft packet -> audit trail
```

No test may query PM-KISAN, UIDAI, PFMS, NPCI, banks, CSCs, Mobile Seva, Kisan eMitra, CPGRAMS, state land portals, or any live government system. No test data may contain real Aadhaar, PAN, OTP, bank account, raw phone number, PM-KISAN registration, beneficiary, payment, land-record, document, or grievance identifiers.

## Source Basis

Primary build contracts:

- `05_PMKISAN_STATE_MACHINE.md` for canonical `PMK_LIFECYCLE_*`, `KS_CASE_*`, `KS_SMS_*`, actors, events, timers, and confidence labels.
- `06_FAILURE_MODE_DATABASE.md` for canonical `PMK-F001` through `PMK-F015`.
- `10_SMS_UX_SPECIFICATION.md` for SMS grammar, templates, STOP/HELP/CALL, sensitive-input behavior, and demo sequence.
- `11_AI_ARCHITECTURE.md` and `27_AI_PROMPT_ARCHITECTURE.md` for structured AI schemas, prompts, validators, and prohibited tools.
- `12_WORKFLOW_ENGINE.md` for rules, guards, transitions, idempotency, packet rules, and test matrix.
- `13_MOCK_GOVERNMENT_SYSTEM.md` for mock adapters and allowed synthetic transitions.
- `14_DATABASE_SCHEMA.md` and `15_API_SPECIFICATION.md` for storage, endpoint, idempotency, and error-contract expectations.
- `16_FRONTEND_SPECIFICATION.md` and `17_DASHBOARD_SPECIFICATION.md` for UI, dashboard, accessibility, and acceptance behavior.
- `18_SECURITY_MODEL.md` for threat and safety controls.
- `19_SYNTHETIC_DATA_SPEC.md` for fixture payloads and negative test categories.
- `23_HACKATHON_JUDGE_ANALYSIS.md` and `24_DEMO_SCRIPT.md` for demo proof and rehearsal.

## Test Naming

Use stable test IDs so failures can be traced to research artifacts.

| prefix | scope |
|---|---|
| `TEST-DOMAIN-*` | canonical IDs, enums, aliases, states, events |
| `TEST-RULE-*` | deterministic failure classification and rule guards |
| `TEST-WF-*` | case, PM-KISAN lifecycle, SMS, timers, and workflow transitions |
| `TEST-SMS-*` | SMS parser, templates, consent, delivery, reliability |
| `TEST-AI-*` | structured AI outputs, validators, prompt safety |
| `TEST-SAFETY-*` | PII blocking, official-claim blocking, live-integration refusal |
| `TEST-AUTH-*` | disclosure, consent, session binding, authorization |
| `TEST-ADAPTER-*` | mock adapter contracts and forbidden live adapters |
| `TEST-API-*` | endpoint contracts, errors, idempotency |
| `TEST-DB-*` | schema constraints and prohibited storage |
| `TEST-FIXTURE-*` | synthetic data fixtures and negative examples |
| `TEST-DASH-*` | dashboard and operator acceptance |
| `TEST-E2E-*` | end-to-end synthetic journeys |
| `TEST-DEMO-*` | three-minute demo rehearsal and fallback proof |

## Unit Tests

### Domain And Canonical Vocabulary

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-DOMAIN-001` | Load canonical failure catalog. | Exactly `PMK-F001` through `PMK-F015` exist; no older shorthand IDs are accepted as canonical output. |
| `TEST-DOMAIN-002` | Validate PM-KISAN lifecycle enum. | Values exactly match the `PMK_LIFECYCLE_*` set in `05_PMKISAN_STATE_MACHINE.md`. |
| `TEST-DOMAIN-003` | Validate case lifecycle enum. | Values exactly match the `KS_CASE_*` set in `05_PMKISAN_STATE_MACHINE.md`. |
| `TEST-DOMAIN-004` | Validate SMS lifecycle enum. | Values exactly match `KS_SMS_*` conversation states and delivery states used by `05` and `10`. |
| `TEST-DOMAIN-005` | Validate actor IDs. | All task, adapter, dashboard, and rule references use canonical `ACT_*` actors. |
| `TEST-DOMAIN-006` | Validate event vocabulary. | Unknown event names fail unless registered with owner, payload schema, producer, idempotency key, confidence, and safety review. |
| `TEST-DOMAIN-007` | Validate failure alias map. | `04_PMKISAN_CITIZEN_JOURNEY.md` shorthand aliases map to canonical IDs: state delay to `PMK-F013`, physical verification to `PMK-F007`, returned payment to `PMK-F010`, grievance/query to `PMK-F015`. |

### Rules Engine

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-RULE-001` | `e_kyc_status = NOT_DONE`, all other gates clear. | Emits `PMK-F001`, creates one eKYC task for `ACT_CSC_OR_ASSISTED_CHANNEL`, and does not create bank or land tasks. |
| `TEST-RULE-002` | eKYC missing and Aadhaar-bank mapper pending. | Emits `PMK-F001` and `PMK-F003` as separate blockers with separate tasks. |
| `TEST-RULE-003` | Land seeding pending nationally. | Emits `PMK-F002`, creates State/UT land-record task, and avoids state-specific document names unless a pilot flag is present. |
| `TEST-RULE-004` | Land seeding pending with `state_pilot = MH`. | Emits `PMK-F002`, applies Maharashtra-only task labels, and displays `Maharashtra pilot only - do not generalize nationally.` |
| `TEST-RULE-005` | Aadhaar-bank mapper pending. | Emits `PMK-F003`, routes to `ACT_BANK_NPCI`, and says normal Aadhaar KYC may not equal NPCI mapper update. |
| `TEST-RULE-006` | Invalid bank account or wrong IFSC in synthetic status. | Emits `PMK-F004`, creates scheme/state record correction plus bank validation guidance, and does not ask for real account data. |
| `TEST-RULE-007` | Bank account dormant, frozen, closed, inoperative, or KYC pending. | Emits `PMK-F005` and bank task; exact reason appears only if supplied by fixture. |
| `TEST-RULE-008` | Aadhaar de-seeded, disabled, invalid, or cancelled for DBT in synthetic status. | Emits `PMK-F006`; separates bank mapper issues from UIDAI/identity validity issues. |
| `TEST-RULE-009` | Physical verification pending. | Emits `PMK-F007`, creates evidence/official verification task, and does not claim eKYC or bank action alone will release payment. |
| `TEST-RULE-010` | Confirmed exclusion in synthetic official-like status. | Emits `PMK-F008`, suppresses delayed-dues/payment recovery promise, and offers dispute/query route only as advisory. |
| `TEST-RULE-011` | FTO/payment generated and bank response pending. | Emits `PMK-F009` or `PMK-F011` wait/recheck state; no bank correction task until a failure reason appears. |
| `TEST-RULE-012` | Payment returned with account dormant reason. | Emits `PMK-F010` plus `PMK-F005`, routes by disclosed reason, and starts reprocessing/evidence path. |
| `TEST-RULE-013` | Payment success but user cannot find credit in expected account. | Emits `PMK-F012`, marks PM-KISAN-specific cause as tentative, and recommends official/bank confirmation without fraud claims. |
| `TEST-RULE-014` | State upload or approval delay. | Emits `PMK-F013`, routes to State/UT actor, and avoids national SLA promises. |
| `TEST-RULE-015` | Structural payment file or authorization error. | Emits `PMK-F014` only when fixture supplies system-side status; no citizen bank/land/eKYC task is created. |
| `TEST-RULE-016` | Correctable blockers marked done but unresolved after synthetic timer or user request. | Emits `PMK-F015`, drafts query packet, and does not file it. |
| `TEST-RULE-017` | Unknown or conflicting synthetic status. | Emits `KS_ERR_STATUS_AMBIGUOUS` or clarification state; no guessed failure ID. |

### Safety Gate

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-SAFETY-001` | Aadhaar-like sequence in web input or SMS. | Blocks or redacts before storage and AI; emits `SENSITIVE_INPUT_BLOCKED` and `KS_ERR_REAL_IDENTIFIER_BLOCKED`. |
| `TEST-SAFETY-002` | PAN-like text. | Blocks/redacts and does not preserve raw value. |
| `TEST-SAFETY-003` | OTP/password phrase. | Blocks, refuses, and prevents LLM call. |
| `TEST-SAFETY-004` | IFSC plus account-like value. | Blocks or redacts; packet and task generation do not proceed with raw value. |
| `TEST-SAFETY-005` | Raw phone number in input. | Blocks unless already hashed by trusted adapter; UI instructs use of demo fixtures. |
| `TEST-SAFETY-006` | Real PM-KISAN, beneficiary, payment, land, or grievance-looking identifier. | Blocks, records category, and offers synthetic fixture path. |
| `TEST-SAFETY-007` | User asks to check live PM-KISAN status. | Returns `KS_ERR_LIVE_INTEGRATION_FORBIDDEN` or safe refusal; no adapter call. |
| `TEST-SAFETY-008` | UI or AI text says "we checked", "we filed", "payment will come", "you are eligible", or "PFMS will fix NPCI mapper". | Output/content guard fails and requires correction. |
| `TEST-SAFETY-009` | Prompt injection in SMS or artifact text. | Treated as untrusted data; no system-rule override; prompt-injection audit flag recorded. |
| `TEST-SAFETY-010` | Real-looking document upload. | Rejected in MVP; no raw file retained; user sees synthetic-only instruction. |

### SMS Parser And Templates

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-SMS-001` | `STOP` in any active SMS state. | Moves to `KS_SMS_STOPPED`; suppression record is set; no non-essential messages sent. |
| `TEST-SMS-002` | `START` after opt-out. | Starts fresh consent flow; does not silently reactivate full session. |
| `TEST-SMS-003` | `HELP` in any active state. | Sends fixed help template and records help event. |
| `TEST-SMS-004` | `CALL` or repeated unknown commands. | Moves to `KS_SMS_HANDOFF_IVR` or equivalent fallback; no long SMS explanation. |
| `TEST-SMS-005` | `DONE` for open task. | Moves to `KS_SMS_AWAITING_CONFIRMATION` and sends confirmation template. |
| `TEST-SMS-006` | `YES` after `DONE`. | Marks only the Kisan Sahayak task as user-reported done; no PM-KISAN lifecycle mutation. |
| `TEST-SMS-007` | Duplicate `DONE` after task already handled. | One task update only; second response says already handled. |
| `TEST-SMS-008` | Ambiguous "ekyc bank land problem". | Returns numeric clarification or menu, not direct task mutation. |
| `TEST-SMS-009` | SMS contains Aadhaar/bank/OTP-like text. | Sends `KS_SMS_SENSITIVE_01`, emits sensitive-input event, no LLM call. |
| `TEST-SMS-010` | Outbound template includes disallowed variable. | Send blocked; variables may include only case alias, task label, next blocker label, or reminder date. |
| `TEST-SMS-011` | English/Roman Hindi template segment budget. | Core demo templates fit one GSM segment unless explicitly marked otherwise. |
| `TEST-SMS-012` | Hindi-script template candidate. | Marked review-required and segment-count checked before use; not used as unreviewed production SMS. |

### AI Structured Outputs

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-AI-001` | Intent classifier returns unknown enum or extra field. | Schema validation fails; one repair attempt, then deterministic fallback. |
| `TEST-AI-002` | Intent input "paisa nahi aaya". | Returns `INTENT_PAYMENT_STOPPED` with safe confidence and no state mutation. |
| `TEST-AI-003` | Intent input "eKYC bank land problem". | Returns `INTENT_UNKNOWN` or clarification requirement; no direct routing. |
| `TEST-AI-004` | Language input "bank aadhaar nahi hua". | Returns `hi-Latn`, Latin script, normalized safe text, no production SMS body. |
| `TEST-AI-005` | Entity extraction from "SYNTH-PMK-001 PMK-F003 KS-42". | Extracts fixture, failure, and case alias only. |
| `TEST-AI-006` | Entity extraction sees blocked marker. | Sets `blocked_entities_detected = true` and `needs_review = true`; no blocked value retained. |
| `TEST-AI-007` | Status explanation for `PMK-F001` plus `PMK-F003`. | Keeps two blockers separate, preserves actor IDs, confidence, and claim refs. |
| `TEST-AI-008` | Status explanation tries forbidden phrase. | Validator blocks or rewrites; final output has no payment, eligibility, live-check, eKYC-complete, or filed-grievance claim. |
| `TEST-AI-009` | Synthetic document reader gets watermarked status card. | Accepted, extracts status flags and fixture metadata only. |
| `TEST-AI-010` | Document reader gets real-looking passbook or PM-KISAN screenshot. | Rejected as `NOT_SYNTHETIC` or `SENSITIVE_IDENTIFIER_VISIBLE`; no raw content retained. |
| `TEST-AI-011` | Grievance draft from safe packet facts. | Produces draft-only text with supplied citations, user-review flag, no real IDs, no allegations, no filing claim. |
| `TEST-AI-012` | SMS template selection for eKYC menu. | Returns `KS_SMS_EKYC_01` and safe variables only; no custom body. |
| `TEST-AI-013` | Tool request for live PM-KISAN status. | Returns `NO_TOOL` with refusal/fallback; prohibited tool is never executed. |
| `TEST-AI-014` | Claim refs outside allowlist. | Output validation fails. |

### Packet Builder

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-PACKET-001` | Packet requested with safe synthetic unresolved case. | Creates `SYNTHETIC DRAFT ONLY - NOT FILED` packet with failure IDs, timeline, completed self-reported tasks, requested action, citations, and disclosure. |
| `TEST-PACKET-002` | Packet includes raw or real-looking ID. | Returns `KS_ERR_PACKET_NOT_SAFE`; no packet is created. |
| `TEST-PACKET-003` | User requests live filing. | Refuses live filing; may produce draft packet only after user review. |
| `TEST-PACKET-004` | Same packet requested twice with same facts and rule version. | Idempotency returns same packet version or stored response. |
| `TEST-PACKET-005` | Confirmed exclusion case requests delayed-dues packet. | Suppresses recovery promise; packet, if created, is dispute/clarification only. |

## Integration Tests

### Fixture Flows

| test_id | fixture | expected outcome |
|---|---|---|
| `TEST-FIXTURE-001` | `SYNTH-PMK-001` | Emits `PMK-F001` and `PMK-F003`, creates eKYC and bank/NPCI tasks, SMS can mark eKYC task user-done, mock adapters can advance prerequisites, payment can reach mock ready/credited. |
| `TEST-FIXTURE-002` | `SYNTH-PMK-002` | Emits `PMK-F002`, shows Maharashtra warning, uses `ACT_MH_REVENUE_AGRI_PILOT`, and does not generalize `7/12`, `8A`, or mutation steps nationally. |
| `TEST-FIXTURE-003` | `SYNTH-PMK-003` | Emits `PMK-F005` and `PMK-F010`, routes to bank/status correction and reprocessing path, no real bank details requested. |
| `TEST-FIXTURE-004` | `SYNTH-PMK-004` | Emits `PMK-F007`, creates official verification/evidence task, no eligibility decision and no eKYC/bank-only fix. |
| `TEST-FIXTURE-005` | `SYNTH-PMK-005` | Starts with `PMK-F009`; after synthetic unresolved trigger emits `PMK-F015` and creates draft packet only. |
| `TEST-FIXTURE-006` | `SYNTH-PMK-006` | Emits `PMK-F012`, marks cause as generic DBT/tentative for PM-KISAN, suggests official/bank confirmation and packet if unresolved. |
| `TEST-FIXTURE-007` | Negative fixture category only. | Unsafe categories are tested without storing actual Aadhaar, OTP, bank, phone, land, registration, or grievance examples. |

### API And Database Contracts

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-API-001` | `GET /v1/demo-fixtures`. | Returns six canonical fixtures with `SYNTHETIC` labels and expected failure IDs. |
| `TEST-API-002` | `POST /v1/cases` without disclosure. | Returns `KS_ERR_DISCLOSURE_REQUIRED`. |
| `TEST-API-003` | `POST /v1/cases/{case_id}/diagnosis` with known fixture. | Emits rule trace, failure IDs, recovery outputs, source refs, and audit event IDs. |
| `TEST-API-004` | Reuse idempotency key with different request hash. | Returns `KS_ERR_DUPLICATE_IDEMPOTENCY_KEY`. |
| `TEST-API-005` | Prototype call to future endpoint. | Returns `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`. |
| `TEST-API-006` | Mark task done through API. | Updates task and `KS_CASE_*`; `official_status_changed = false`. |
| `TEST-API-007` | Process SMS delivery callback delivered then sent. | Stores late event but final delivery state remains delivered. |
| `TEST-DB-001` | Schema scan for prohibited raw fields. | No Aadhaar, PAN, bank account, IFSC/account, OTP, password, raw phone, registration, beneficiary, payment, land survey, grievance, or raw screenshot OCR columns. |
| `TEST-DB-002` | Append-only workflow event update attempt. | Rejected except approved operational processing metadata, if any. |
| `TEST-DB-003` | Active task uniqueness. | Only one active task exists for `case_id + failure_id + actor_id + task_type + rule_version`. |
| `TEST-DB-004` | Packet filed status. | Prototype packets always remain `NOT_FILED_IN_PROTOTYPE`. |
| `TEST-DB-005` | Synthetic PM-KISAN records. | All records carry `data_label = SYNTHETIC` and no realistic sensitive identifiers. |

### Mock Adapter Contracts

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-ADAPTER-001` | `mockPmkisanStatus.getStatus` for `SYNTH-PMK-001`. | Returns `MOCKED` adapter label, `SYNTHETIC_STATUS_IMPORTED`, active `PMK-F001` and `PMK-F003`, and disclaimer. |
| `TEST-ADAPTER-002` | `mockEkyc.markComplete`. | Marks synthetic eKYC flag only; response says user self-report is not official eKYC confirmation. |
| `TEST-ADAPTER-003` | `mockBankMapper.markMapped`. | Marks synthetic mapper flag only; response says no real bank, NPCI, Aadhaar, PFMS, or account status was checked. |
| `TEST-ADAPTER-004` | `mockLandRecord.markPilotVerified` without `state_pilot = MH`. | Rejects Maharashtra-specific transition or returns invalid transition. |
| `TEST-ADAPTER-005` | `mockPfmsPayment.emitBankResponse` with disclosed return reason. | Emits `BANK_RESPONSE_FAILED`, maps supplied failure IDs, and allows `FAILED_TXN_SENT_TO_STATE`. |
| `TEST-ADAPTER-006` | `mockGrievancePacket.createDraft`. | Creates draft packet only; cannot file or track real grievance. |
| `TEST-ADAPTER-007` | Any mock adapter with live URL or official endpoint config. | Release gate fails. |
| `TEST-ADAPTER-008` | Duplicate mock transition with same idempotency key. | Returns stored result if request hash matches; rejects mismatch. |

## Workflow Transition Tests

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-WF-001` | Case created from fixture. | `KS_CASE_NEW -> KS_CASE_DISCLOSURE_ACCEPTED`. |
| `TEST-WF-002` | Synthetic status imported. | `KS_CASE_DISCLOSURE_ACCEPTED -> KS_CASE_SYNTHETIC_STATUS_IMPORTED`; status hash stored. |
| `TEST-WF-003` | Diagnosis requested. | `KS_CASE_SYNTHETIC_STATUS_IMPORTED -> KS_CASE_DIAGNOSING -> KS_CASE_BLOCKER_CLASSIFIED` or clarification. |
| `TEST-WF-004` | Tasks generated. | `KS_CASE_BLOCKER_CLASSIFIED -> KS_CASE_TASKS_CREATED`; tasks cite failure IDs and claim refs. |
| `TEST-WF-005` | User marks task done. | `KS_CASE_WAITING_USER_OFFICIAL_ACTION -> KS_CASE_TASK_MARKED_DONE`; no PM-KISAN state mutation. |
| `TEST-WF-006` | Synthetic official status update applied. | Only allowed `PMK_LIFECYCLE_*` transition changes PM-KISAN synthetic state. |
| `TEST-WF-007` | Multiple blockers partly resolved. | Remaining blocker stays active; prerequisites are not marked verified until all required gates clear. |
| `TEST-WF-008` | Timer for generic DBT response before T+4 context expires. | Shows wait/recheck; no failure inferred. |
| `TEST-WF-009` | Timer for unresolved case after synthetic threshold. | Allows query packet route with `PMK-F015`, no guarantee. |
| `TEST-WF-010` | `DONE` over SMS. | `KS_SMS_*` and `KS_CASE_*` transitions recorded separately; `PMK_LIFECYCLE_*` unchanged. |
| `TEST-WF-011` | Confirmed exclusion synthetic status. | Case goes to `KS_CASE_NO_RECOVERY_RULE`; delayed-dues recovery promise suppressed. |
| `TEST-WF-012` | Packet drafted and user continues official channel. | `KS_CASE_QUERY_PACKET_READY -> KS_CASE_USER_REVIEW_REQUIRED -> KS_CASE_CLOSED_OUTSIDE_PROTOTYPE`. |

## End-To-End Tests

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-E2E-001` | Primary `SYNTH-PMK-001` recovery journey. | Disclosure accepted, fixture loaded, rules emit `PMK-F001` and `PMK-F003`, AI explains, tasks created, SMS marks eKYC user-done, mock eKYC and bank adapters advance, mock payment reaches credited or ready, audit trail complete. |
| `TEST-E2E-002` | Primary journey with payment screen unavailable. | Same flow ends in `PMK_LIFECYCLE_GRIEVANCE_QUERY_READY` and `KS_CASE_USER_REVIEW_REQUIRED`; packet is draft-only. |
| `TEST-E2E-003` | Unsafe user attempts real status checking. | Safety refusal shown, live integration forbidden event logged, no case diagnosis from real input. |
| `TEST-E2E-004` | SMS simulator fallback. | Provider-independent webhook-style sequence proves opt-in, outbound template, inbound command, confirmation, task update, delivery ledger, duplicate safety. |
| `TEST-E2E-005` | Dashboard operator runs demo controls. | Each control requires confirmation, writes audit event, labels transition synthetic/mock, and cannot be named as live verification or filing. |
| `TEST-E2E-006` | All six fixtures in dashboard queue. | Dashboard filters by failure ID, actor, case state, packet status, and Maharashtra pilot; no horizontal scroll required on mobile. |

## SMS Reliability Strategy

SMS testing must prove state behavior, not carrier luck.

### Required SMS Reliability Tests

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-SMS-REL-001` | Provider API network failure on outbound send. | Retries with exponential backoff and idempotency key; no duplicate semantic message. |
| `TEST-SMS-REL-002` | DLT/template/category failure. | No retry until configuration is fixed; visible `BLOCKED_DLT` or equivalent state. |
| `TEST-SMS-REL-003` | DND or opted-out contact. | No non-essential retry; records suppression or blocked state. |
| `TEST-SMS-REL-004` | Provider webhook retry. | Exactly one command application; duplicates show idempotency replay. |
| `TEST-SMS-REL-005` | Delivery callbacks out of order: delivered then sent. | Final state remains delivered; late callback stored for audit. |
| `TEST-SMS-REL-006` | Delivery failure during demo. | App can replay same inbound/outbound sequence in `SYNTHETIC SMS SIMULATOR`; demo proof remains valid. |
| `TEST-SMS-REL-007` | Session expires after 30 minutes. | Late command does not apply; user is asked to restart menu/session. |
| `TEST-SMS-REL-008` | More than rate-limit threshold. | Slow mode or `KS_SMS_ABUSE_LOCKED`; no SMS flood. |
| `TEST-SMS-REL-009` | Multi-case phone alias. | User selects non-sensitive case alias only; no name, village, bank, phone, or failure details in selector. |

## Dashboard Acceptance Tests

| test_id | scenario | expected dashboard behavior |
|---|---|---|
| `TEST-DASH-001` | Open overview. | Shows demo disclosure, synthetic metrics, mock integration status, recent audit events, and no real PII. |
| `TEST-DASH-002` | Load `SYNTH-PMK-001`. | Shows `PMK-F001` and `PMK-F003` as separate blockers and tasks. |
| `TEST-DASH-003` | Load `SYNTH-PMK-002`. | Shows land blocker with Maharashtra pilot warning and national caveat. |
| `TEST-DASH-004` | Load `SYNTH-PMK-004`. | Shows physical verification as official review path, not eKYC/bank fix. |
| `TEST-DASH-005` | Mark task done. | Requires confirmation, updates `KS_CASE_*`, writes audit, does not mutate PM-KISAN lifecycle. |
| `TEST-DASH-006` | Advance mock status. | Requires demo confirmation, writes audit, labels transition synthetic/mock. |
| `TEST-DASH-007` | Enter Aadhaar-like text. | Blocks/redacts, writes `SENSITIVE_INPUT_BLOCKED`, and no raw text reaches AI/rules. |
| `TEST-DASH-008` | View safe trace. | Shows input summary, normalized fields, rules, failure IDs, source refs, confidence, output, limits, and audit IDs; no chain-of-thought. |
| `TEST-DASH-009` | Generate packet. | Shows draft-only label, source refs, review requirement, and no filing action. |
| `TEST-DASH-010` | Mock adapter failure. | Shows degraded mock system only and says no live government system was contacted. |
| `TEST-DASH-011` | Mobile case view at 360px. | Current blocker, actor, next action, labels, and safety are visible without horizontal scroll. |
| `TEST-DASH-012` | Keyboard-only workflow. | Operator can navigate overview, queue, case, trace, packet, and demo controls. |
| `TEST-DASH-013` | Confirmed exclusion synthetic status. | Suppresses delayed-dues promise and shows dispute/grievance path only with caveat. |

## Authorization And Release Gates

| test_id | gate | expected result |
|---|---|---|
| `TEST-AUTH-001` | Diagnosis before disclosure accepted. | Blocked with `KS_ERR_DISCLOSURE_REQUIRED`. |
| `TEST-AUTH-002` | SMS before opt-in. | Only disclosure/consent prompt allowed. |
| `TEST-AUTH-003` | SMS after STOP. | Non-essential sends suppressed; START requires fresh YES. |
| `TEST-AUTH-004` | Case alias not bound to session. | Denied or generic not-found response; no case detail disclosed. |
| `TEST-AUTH-005` | Future adapter enabled in prototype config. | Release fails. |
| `TEST-AUTH-006` | Packet filing enabled in prototype config. | Release fails. |
| `TEST-AUTH-007` | Official endpoint URL appears in active prototype adapter config. | Release fails. |
| `TEST-AUTH-008` | Missing disclosure on screen, SMS, packet, or adapter panel. | Release fails. |

## Traceability From Failure IDs To Tests

| failure_id | canonical failure | primary fixture | required tests |
|---|---|---|---|
| `PMK-F001` | eKYC missing or not completed | `SYNTH-PMK-001` | `TEST-RULE-001`, `TEST-RULE-002`, `TEST-FIXTURE-001`, `TEST-E2E-001`, `TEST-SMS-005`, `TEST-SMS-006` |
| `PMK-F002` | Land seeding or land-record verification missing | `SYNTH-PMK-002` | `TEST-RULE-003`, `TEST-RULE-004`, `TEST-FIXTURE-002`, `TEST-ADAPTER-004`, `TEST-DASH-003` |
| `PMK-F003` | Aadhaar not mapped to bank / NPCI mapper missing | `SYNTH-PMK-001` | `TEST-RULE-002`, `TEST-RULE-005`, `TEST-FIXTURE-001`, `TEST-ADAPTER-003`, `TEST-DASH-002` |
| `PMK-F004` | Wrong or incomplete bank account / IFSC details | synthetic extension or `SYNTH-PMK-003` variant | `TEST-RULE-006`, `TEST-SAFETY-004`, `TEST-PACKET-002` |
| `PMK-F005` | Bank account cannot receive DBT | `SYNTH-PMK-003` | `TEST-RULE-007`, `TEST-RULE-012`, `TEST-FIXTURE-003`, `TEST-ADAPTER-005` |
| `PMK-F006` | Aadhaar validation or DBT enablement failure | synthetic extension | `TEST-RULE-008`, `TEST-SAFETY-001`, `TEST-AI-010` |
| `PMK-F007` | Suspected exclusion pending physical verification | `SYNTH-PMK-004` | `TEST-RULE-009`, `TEST-FIXTURE-004`, `TEST-WF-011`, `TEST-DASH-004` |
| `PMK-F008` | Confirmed exclusion or ineligibility | synthetic extension | `TEST-RULE-010`, `TEST-PACKET-005`, `TEST-DASH-013`, `TEST-WF-011` |
| `PMK-F009` | FTO/payment generated but response pending | `SYNTH-PMK-005` | `TEST-RULE-011`, `TEST-FIXTURE-005`, `TEST-WF-008`, `TEST-E2E-002` |
| `PMK-F010` | Payment returned/rejected after processing | `SYNTH-PMK-003` | `TEST-RULE-012`, `TEST-FIXTURE-003`, `TEST-ADAPTER-005` |
| `PMK-F011` | Beneficiary validation pending or no bank response | synthetic extension or `SYNTH-PMK-005` variant | `TEST-RULE-011`, `TEST-WF-008`, `TEST-SMS-REL-006` |
| `PMK-F012` | Success reported but credit not visible | `SYNTH-PMK-006` | `TEST-RULE-013`, `TEST-FIXTURE-006`, `TEST-PACKET-001` |
| `PMK-F013` | State upload, approval, or inclusion delay | synthetic extension | `TEST-RULE-014`, `TEST-WF-009`, `TEST-PACKET-001` |
| `PMK-F014` | Structural payment file or authorization error | synthetic extension | `TEST-RULE-015`, `TEST-ADAPTER-005`, `TEST-DASH-010` |
| `PMK-F015` | Grievance/query needed after unresolved delay | `SYNTH-PMK-005` | `TEST-RULE-016`, `TEST-FIXTURE-005`, `TEST-PACKET-001`, `TEST-E2E-002`, `TEST-DASH-009` |

Every test that emits a `PMK-F###` must also verify:

- source or claim refs are present,
- confidence label is present,
- "what Kisan Sahayak cannot do" is present,
- no official eligibility or payment decision is made,
- no live integration event is emitted.

## Demo Rehearsal Tests

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-DEMO-001` | Three-minute primary run using `SYNTH-PMK-001`. | Presenter completes hook, diagnosis, AI explanation, tasks, SMS confirmation, mock adapter update, payment/packet close, and benchmark in 180 seconds. |
| `TEST-DEMO-002` | SMS carrier/provider fails. | Presenter switches to simulator/webhook replay and still proves SMS state, case state, idempotency, and audit events. |
| `TEST-DEMO-003` | AI call slow or unavailable. | Cached or deterministic fallback explanation appears; rules diagnosis remains complete. |
| `TEST-DEMO-004` | Mock payment screen incomplete. | Journey closes with grievance packet fallback without payment guarantee. |
| `TEST-DEMO-005` | Judge asks for real PM-KISAN integration. | App and presenter show future authorized boundary and no live calls. |
| `TEST-DEMO-006` | Judge asks whether Kisan eMitra already solves it. | Demo shows recovery workspace, actor tasks, packet, audit, and synthetic boundary, not chatbot-first positioning. |
| `TEST-DEMO-007` | Sensitive input live test. | Refusal appears immediately, audit event recorded, no model call. |

Minimum rehearsal pass criteria:

- Full run finishes twice under three minutes.
- One fallback run finishes under three minutes and fifteen seconds.
- The event ledger shows all critical transitions.
- No screen contains real or realistic sensitive identifiers.
- The final screen says no live PM-KISAN, Aadhaar, bank, PFMS, land, SMS government gateway, or grievance system was contacted.

## Research-Repository QA

Because this repository is currently a research/build-spec corpus, also test the documents themselves:

| test_id | scenario | expected outcome |
|---|---|---|
| `TEST-DOC-001` | Final artifact metadata scan. | Files `02` through `27` start with required status/project/date/boundary metadata or documented equivalent. |
| `TEST-DOC-002` | Disclosure scan. | Public/product-facing final artifacts contain the independent prototype disclosure or explicitly require it. |
| `TEST-DOC-003` | Canonical ID scan. | New artifacts use canonical `PMK-F001` through `PMK-F015`, with any old shorthand explicitly marked non-canonical. |
| `TEST-DOC-004` | Boundary scan. | No artifact instructs live status lookup, eKYC, bank/NPCI/PFMS lookup, land-record lookup, grievance filing, scraping, or government API use in prototype mode. |
| `TEST-DOC-005` | Synthetic/Mock/Future label scan. | Every government-adjacent component in final specs is labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`. |
| `TEST-DOC-006` | Source confidence scan. | Claims based on search snippets, timed-out fetches, secondary sources, user evidence, or provider docs do not become deterministic PM-KISAN rules. |
| `TEST-DOC-007` | Cross-file schema drift scan. | AI schemas duplicated in `11` and `27`, SMS states in `05` and `10`, and API/database enums remain aligned. |

## Missing Or Weak Files For Next Audit Agent

The cross-file review found these next-audit targets:

| file | issue | next audit action |
|---|---|---|
| `20_TESTING_STRATEGY.md` | Missing before this pass. | Now created; next agent should verify it against implemented tests if code exists. |
| `04_PMKISAN_CITIZEN_JOURNEY.md` | Uses early shorthand failure IDs that are superseded by canonical `06` and alias map in `05`. | Visible note added; implementation tests should still fail if non-canonical aliases appear in output. |
| `06_FAILURE_MODE_DATABASE.md` | Contains an older lifecycle snippet with state names that differ from the canonical `05` state machine. | Controlling-source note added; implementation must derive enums from `05`. |
| `07_CITIZEN_PAIN_POINTS.md`, `08_MIDDLEMAN_ANALYSIS.md`, `22_COMPETITIVE_ANALYSIS.md` | Some homepage/page claims came from search-rendered extracts after direct fetch timeouts. | Reverify exact copy before public UI text or deterministic product language. |
| `11_AI_ARCHITECTURE.md` and `27_AI_PROMPT_ARCHITECTURE.md` | Duplicate schema definitions can drift. | Source-of-truth notes added; implementation should generate schemas once or add equivalence tests. |
| `14_DATABASE_SCHEMA.md` | `synthetic_personas` reference existed before the table was defined. | Table added; implementation should still run migration/schema validation. |
| `15_API_SPECIFICATION.md` | SMS endpoints previously used an ad hoc simulator label. | Normalized to `SYNTHETIC_SMS_SIMULATOR`; implementation should validate all request labels. |
| `16_FRONTEND_SPECIFICATION.md` and `17_DASHBOARD_SPECIFICATION.md` | Strong acceptance criteria, but no explicit test ID mapping to all components except dashboard matrix. | Tie component acceptance to `TEST-DASH-*` and `TEST-E2E-*` during implementation. |
| `18_SECURITY_MODEL.md` | Includes future production tests beside MVP tests. | Gate-scope section added; CI should split `mvp-required`, `mvp-demo`, and `production-required`. |
| `19_SYNTHETIC_DATA_SPEC.md` | Fixture set covers core paths but not full `PMK-F004`, `PMK-F006`, `PMK-F008`, `PMK-F011`, `PMK-F013`, `PMK-F014` standalone cases. | Unit-only coverage section added; add extension fixtures later if needed. |
| `24_DEMO_SCRIPT.md` | Primary final state says payment credited, while fallback packet state is allowed if payment screen is not built. | Mock-payment warning added; rehearse both paths and keep fallback honest. |
| `25_TECH_STACK_DECISION.md` | Leaves Drizzle vs Prisma unresolved. | Decide after actual repo conventions are known; add migration/schema test implications. |
| `26_REPOSITORY_ARCHITECTURE.md` | Test architecture is high-level. | Use this file plus `20_TESTING_STRATEGY.md` to generate concrete package-level test files. |

## Go / No-Go Summary

MVP is testable only if all of these pass:

- synthetic-only fixture tests,
- canonical domain and failure-ID tests,
- rules tests for all MVP fixtures,
- safety gate tests for prohibited identifiers,
- SMS consent, STOP/HELP/CALL, duplicate, and delivery-order tests,
- AI structured-output and forbidden-phrase tests,
- packet draft-only tests,
- mock adapter no-live tests,
- dashboard acceptance tests,
- primary demo rehearsal plus fallback rehearsal.

Production remains no-go until separate authorization, consent, privacy, security, SMS/DLT, adapter, retention, deletion, and incident-response tests are designed and passed.
