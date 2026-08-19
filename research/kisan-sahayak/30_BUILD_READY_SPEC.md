# Build-Ready Product Specification

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## 1. Product Definition

Product name: **Kisan Sahayak: PM-KISAN Payment Rescue Desk**

One-line description: Kisan Sahayak is a synthetic PM-KISAN payment recovery workspace that turns a stopped-installment status into a source-grounded blocker, responsible actor, next-action task, SMS/IVR reminder, and draft-only query packet.

Product category:

- Independent hackathon prototype.
- Synthetic recovery literacy tool.
- Not an official government service.
- Not a PM-KISAN status checker.
- Not an eligibility checker.
- Not a grievance filing system.
- Not an Aadhaar/eKYC, bank/NPCI/PFMS, land-record, Mobile Seva, Kisan eMitra, CPGRAMS, or government integration.

Required global disclosure:

```text
Independent hackathon prototype - not an official government service.
```

Required sensitive-data warning:

```text
Do not enter Aadhaar, OTP, bank account, real PM-KISAN registration, phone, land, or grievance details. This demo uses synthetic data only.
```

## 2. Problem

A PM-KISAN installment can stop or remain unresolved because the real service journey depends on multiple actors and prerequisites: State/UT beneficiary and land records, land seeding, eKYC, Aadhaar-bank/NPCI mapper readiness, FTO/PFMS/payment flow, bank responses, physical verification, and query/grievance channels.

The citizen-facing problem is that these dependencies are exposed as status fragments or office-specific tasks. A farmer or helper may not know:

- whether the issue is eKYC, land, bank/NPCI, payment processing, physical verification, State/UT approval, or unresolved delay;
- who owns the next step;
- what to ask for at CSC, bank, State/UT agriculture or revenue office, or official query/grievance channel;
- when to wait versus when to prepare a query packet;
- which data is unsafe to share with helpers or unofficial middlemen.

The MVP must solve comprehension and coordination in a synthetic demo. It must not solve official recovery directly.

## 3. Recommendation

Build one narrow, defensible wedge: **a PM-KISAN stopped-installment recovery case workspace**.

The working MVP should prove:

```text
synthetic status
  -> safety/disclosure gate
  -> deterministic diagnosis
  -> canonical PMK-F failure IDs
  -> actor-routed tasks
  -> template SMS / IVR companion
  -> mock adapter update
  -> mock payment-ready/credited state or draft packet
  -> audit/dashboard trace
```

The main demo must use `SYNTH-PMK-001` / `SYNTH-CASE-001` / `KS-42` because it shows two independent blockers:

- `PMK-F001`: eKYC missing or not completed.
- `PMK-F003`: Aadhaar not mapped to bank / NPCI mapper missing.

## 4. Target Users And Personas

### Primary Synthetic User

`FARMER_OR_FAMILY_HELPER`

- A farmer or family helper trying to understand why a PM-KISAN installment stopped.
- May have low bandwidth, shared phone access, limited comfort with backend terms, and dependence on a CSC, bank branch, local office, or family member.
- Uses a synthetic fixture in the MVP, never real identifiers.

### Assisted User

`CSC_OR_ASSISTED_HELPER`

- Represents a legitimate assisted-access helper in the real ecosystem.
- In the prototype, this role is modeled only as an actor/task route. It does not perform live CSC activity.

### Operator / Demo Presenter

- Uses dashboard and demo controls to show synthetic cases, state transitions, mock adapter events, SMS/IVR behavior, safe AI trace, and audit ledger.
- Cannot see or process real PII.

### Synthetic Personas To Seed

Use safe fields only:

- `persona_id`, e.g. `SYNTH-PERSONA-001`.
- `display_role`, e.g. `farmer_family_helper`.
- `language_preference`, e.g. `en` or `hi-Latn`.
- `access_constraint`, e.g. `shared_phone_and_csc_help`.
- `synthetic_location_scope`, e.g. `SYNTH-MH` only for pilot labels.
- `scenario_goal`, e.g. `Understand why April-July installment is stopped`.

Never include real names, villages, phones, Aadhaar, bank data, land survey numbers, real PM-KISAN IDs, payment references, or grievance IDs.

## 5. Current Pain

Kisan Sahayak addresses these pain patterns:

- **Prerequisite opacity**: eKYC, land seeding, and Aadhaar-bank/NPCI mapper are separate prerequisites, but a user may see them as one generic payment issue.
- **Actor confusion**: CSC, bank, revenue office, agriculture office, State/UT authority, PM-KISAN portal/app, and grievance channels solve different pieces.
- **Middleman dependence**: legitimate helpers can be necessary, but unclear statuses create fee, privacy, wrong-office, and misinformation risks.
- **Low-bandwidth continuity**: users may need SMS checklists or voice-friendly support, not a complex dashboard.
- **Grievance quality gap**: a user may need a clean timeline, completed-task list, and source-backed requested action before using official channels.

User evidence and journalism may shape empathy and synthetic scenarios only. They must not create deterministic rules or prevalence claims.

## 6. Core User Journey

### Main Web / Assisted Flow

```text
1. User opens Kisan Sahayak.
2. User sees and accepts the independent prototype disclosure.
3. User selects a synthetic fixture, usually SYNTH-PMK-001.
4. The app imports a normalized synthetic PM-KISAN-like status.
5. SafetyGate verifies the input is synthetic and contains no real identifiers.
6. RulesEngine diagnoses the status.
7. The case receives canonical failure IDs.
8. The UI shows plain-language blockers and actor-routed tasks.
9. AI explains the deterministic result in simple language.
10. User opts into SMS simulator or allowlisted SMS.
11. User replies DONE and confirms YES for a task.
12. Kisan Sahayak marks the task done by user self-report only.
13. Mock adapters advance synthetic official-like flags.
14. Case moves to mock payment-ready/credited state or draft packet fallback.
15. Dashboard shows event/audit trace and mock integration labels.
```

### Main Demo Outcome

Preferred synthetic outcome:

```text
PMK_LIFECYCLE_PREREQUISITES_VERIFIED
  -> PMK_LIFECYCLE_FTO_SIGNED_BY_STATE
  -> PMK_LIFECYCLE_SANCTION_ORDER_ISSUED
  -> PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING
  -> PMK_LIFECYCLE_PAYMENT_CREDITED
```

This is a mock payment timeline only. It proves workflow closure in the prototype, not real payment recovery.

Fallback synthetic outcome:

```text
PMK_LIFECYCLE_GRIEVANCE_QUERY_READY
KS_CASE_USER_REVIEW_REQUIRED
```

The packet is draft-only and not filed.

## 7. Proposed SMS Journey

SMS is a command/checklist/reminder channel, not a freeform AI chatbot.

### SMS Scope

MVP allows:

- SMS simulator by default.
- Optional allowlisted team-owned phone route if provider setup is reliable and compliant.
- English and Roman Hindi templates.
- `STOP`, `START`, `HELP`, `MENU`, `CALL`.
- Numeric commands and `DONE` plus `YES` confirmation.
- Sensitive-input refusal.
- Delivery ledger with monotonic state handling.

MVP disallows:

- messages to real farmers,
- official-looking sender IDs,
- PM-KISAN branding,
- payment links,
- freeform LLM-generated outbound SMS,
- sensitive identifiers in messages,
- live government status checks.

### SMS State Flow

Use `KS_SMS_*` states:

```text
KS_SMS_NEW
  -> KS_SMS_DISCLOSURE_SENT
  -> KS_SMS_AWAITING_CONSENT
  -> KS_SMS_ACTIVE
  -> KS_SMS_AWAITING_INTENT
  -> KS_SMS_AWAITING_CONFIRMATION
  -> KS_SMS_TASK_MARKED
```

Other states:

```text
KS_SMS_AWAITING_CASE_SELECTION
KS_SMS_HELP_REQUESTED
KS_SMS_HANDOFF_IVR
KS_SMS_STOPPED
KS_SMS_EXPIRED
KS_SMS_ABUSE_LOCKED
```

### Required SMS Sequence

```text
Outbound:
KS demo: eKYC help for case KS-42. If demo eKYC done, reply DONE. Need steps? Reply 1 CSC, CALL voice. Not official.

Inbound:
DONE

Outbound:
KS demo: Mark eKYC task done for case KS-42? Reply YES confirm, NO cancel. Do not mark if not done.

Inbound:
YES

Outbound:
KS demo: eKYC marked done in synthetic case KS-42. Next blocker: bank Aadhaar mapping. Reply 1 checklist, CALL voice.
```

Required state behavior:

```text
SMS:
KS_SMS_AWAITING_CONFIRMATION -> KS_SMS_TASK_MARKED

Case:
KS_CASE_WAITING_USER_OFFICIAL_ACTION -> KS_CASE_TASK_MARKED_DONE

PM-KISAN synthetic lifecycle:
unchanged until a separate mock adapter event
```

### IVR Handoff

Show a simulated IVR preview:

```text
Kisan Sahayak demo. Not an official government service.
Press 1 for payment stopped.
Press 2 for eKYC.
Press 3 for bank Aadhaar mapping.
Press 4 for land status.
Press 0 for demo operator.
```

Use IVR when SMS is ambiguous, repeated unknown commands occur, the user sends `CALL`, sensitive input is detected, or the explanation is too long for SMS.

## 8. AI Role

AI is useful but bounded.

Allowed:

- classify non-sensitive freeform intent after deterministic parser fails;
- detect language/script for safe text;
- normalize Roman Hindi/Hinglish for intent understanding;
- extract synthetic entities only;
- explain deterministic `RecoveryOutput`;
- read watermarked synthetic artifacts;
- draft a query/grievance packet from safe structured facts;
- select a fixed SMS template ID and safe variables.

Not allowed:

- decide eligibility;
- infer hidden PM-KISAN, PFMS, bank, NPCI, UIDAI, or land-record state;
- mutate `PMK_LIFECYCLE_*`, `KS_CASE_*`, `KS_SMS_*`, task, payment, or packet state;
- perform eKYC or Aadhaar authentication;
- query live PM-KISAN, UIDAI, PFMS, NPCI, bank, land, CSC, Mobile Seva, Kisan eMitra, CPGRAMS, or government systems;
- generate freeform production SMS;
- file grievances;
- create new claim refs, source refs, government facts, endpoints, states, or failures.

Required AI contracts from `11_AI_ARCHITECTURE.md` and `27_AI_PROMPT_ARCHITECTURE.md`:

- `ks.ai.intent_classification.v1`
- `ks.ai.language_profile.v1`
- `ks.ai.entity_extraction.v1`
- `ks.ai.status_explanation.v1`
- `ks.ai.synthetic_document_reading.v1`
- `ks.ai.grievance_draft.v1`
- `ks.ai.clarification_prompt.v1`
- `ks.ai.sms_template_selection.v1`
- `ks.ai.tool_request.v1`
- `ks.ai.audit_event.v1`

Implementation must validate AI output against schemas, scan forbidden phrases, verify claim-ref allowlists, and fallback to deterministic copy when validation fails.

## 9. Deterministic Workflow

### Control Principle

Rules decide; AI explains.

The deterministic workflow must use:

- `05_PMKISAN_STATE_MACHINE.md` for states, actors, events, timers, confidence labels, alias mapping.
- `06_FAILURE_MODE_DATABASE.md` for `PMK-F001` through `PMK-F015`.
- `12_WORKFLOW_ENGINE.md` for guards, rules, transitions, packet rules, and idempotency.

### Engine Modules

Build these modules:

- `SafetyGate`
- `SyntheticFixtureLoader`
- `EvidenceRegistry`
- `RulesEngine`
- `PmkLifecycleMachine`
- `CaseStateMachine`
- `SmsConversationMachine`
- `NotificationService`
- `PacketBuilder`
- `AuditLedger`
- `AiOrchestrator`
- `MockAdapterRouter`

### Rule Evaluation Order

```text
1. Block sensitive or real identifier input.
2. Confirm disclosure and synthetic fixture label.
3. Detect confirmed exclusion/ineligibility if explicit in synthetic status.
4. Detect mandatory prerequisites independently:
   - land seeding,
   - eKYC,
   - Aadhaar-bank/NPCI mapper.
5. Detect physical verification hold separately.
6. Detect payment pipeline states:
   - FTO,
   - sanction,
   - PFMS processing,
   - bank response pending.
7. Detect returned/rejected payment and subfailure reason if disclosed.
8. Detect unresolved delay eligible for query/grievance packet.
9. If multiple blockers exist, create separate tasks and recommended sequence.
```

### Required Guards

Implement these guards as release-blocking logic:

- `GUARD-NO-REAL-PII`
- `GUARD-DISCLOSURE`
- `GUARD-SYNTHETIC-ONLY`
- `GUARD-NO-OFFICIAL-CLAIM`
- `GUARD-CLAIM-FIREWALL`
- `GUARD-MULTI-BLOCKER`
- `GUARD-PHYSICAL-HOLD`
- `GUARD-CONFIRMED-EXCLUSION`
- `GUARD-UNKNOWN-RETURN`
- `GUARD-PAYMENT-PENDING`
- `GUARD-MH-PILOT`

### Deterministic Rule Catalog

Implement these rule IDs from `12_WORKFLOW_ENGINE.md`:

- `RULE-PMK-EXCLUSION-001`
- `RULE-PMK-EKYC-001`
- `RULE-PMK-LAND-001`
- `RULE-PMK-LAND-MH-001`
- `RULE-PMK-BANK-001`
- `RULE-PMK-BANK-002`
- `RULE-PMK-AADHAAR-001`
- `RULE-PMK-PHYSICAL-001`
- `RULE-PMK-PAYMENT-WAIT-001`
- `RULE-PMK-PAYMENT-FAILED-001`
- `RULE-PMK-SUCCESS-NOT-FOUND-001`
- `RULE-PMK-STATE-DELAY-001`
- `RULE-PMK-GRIEVANCE-001`

Each rule output must include:

```text
failure_id
blocker_label
actor_id
what_this_means
next_action
what_kisan_sahayak_cannot_do
evidence_confidence
claim_refs
source_limitations
unresolved_issue_ids
deterministic_rule
prototype_synthetic
```

## 10. Canonical States, Failures, Events

### PM-KISAN Synthetic Lifecycle States

Use exactly these `PMK_LIFECYCLE_*` states:

```text
PMK_LIFECYCLE_NOT_REGISTERED
PMK_LIFECYCLE_REGISTRATION_STARTED
PMK_LIFECYCLE_PENDING_STATE_VERIFICATION
PMK_LIFECYCLE_BENEFICIARY_UPLOADED
PMK_LIFECYCLE_LAND_SEEDING_PENDING
PMK_LIFECYCLE_EKYC_PENDING
PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING
PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING
PMK_LIFECYCLE_PREREQUISITES_VERIFIED
PMK_LIFECYCLE_FTO_PENDING
PMK_LIFECYCLE_FTO_SIGNED_BY_STATE
PMK_LIFECYCLE_SANCTION_ORDER_ISSUED
PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING
PMK_LIFECYCLE_BANK_RESPONSE_PENDING
PMK_LIFECYCLE_PAYMENT_CREDITED
PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED
PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING
PMK_LIFECYCLE_GRIEVANCE_QUERY_READY
PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION
PMK_LIFECYCLE_CLOSED
```

These are synthetic states. They are not live PM-KISAN states.

### Kisan Sahayak Case States

Use exactly these `KS_CASE_*` states:

```text
KS_CASE_NEW
KS_CASE_DISCLOSURE_ACCEPTED
KS_CASE_SYNTHETIC_STATUS_IMPORTED
KS_CASE_DIAGNOSING
KS_CASE_NEEDS_CLARIFICATION
KS_CASE_BLOCKER_CLASSIFIED
KS_CASE_TASKS_CREATED
KS_CASE_WAITING_USER_OFFICIAL_ACTION
KS_CASE_TASK_MARKED_DONE
KS_CASE_RECHECK_NEEDED
KS_CASE_WAITING_OFFICIAL_PROCESSING
KS_CASE_QUERY_PACKET_READY
KS_CASE_USER_REVIEW_REQUIRED
KS_CASE_NO_RECOVERY_RULE
KS_CASE_CLOSED_OUTSIDE_PROTOTYPE
```

### SMS Conversation States

Use exactly these `KS_SMS_*` states:

```text
KS_SMS_NEW
KS_SMS_DISCLOSURE_SENT
KS_SMS_AWAITING_CONSENT
KS_SMS_ACTIVE
KS_SMS_AWAITING_CASE_SELECTION
KS_SMS_AWAITING_INTENT
KS_SMS_AWAITING_CONFIRMATION
KS_SMS_TASK_MARKED
KS_SMS_HELP_REQUESTED
KS_SMS_HANDOFF_IVR
KS_SMS_STOPPED
KS_SMS_EXPIRED
KS_SMS_ABUSE_LOCKED
```

### Failure IDs

Use exactly these `PMK-F###` failure IDs:

| failure_id | canonical family |
|---|---|
| `PMK-F001` | eKYC missing or not completed |
| `PMK-F002` | Land seeding or land-record verification missing |
| `PMK-F003` | Aadhaar not mapped to bank / NPCI mapper missing |
| `PMK-F004` | Wrong or incomplete bank account / IFSC details |
| `PMK-F005` | Bank account closed, frozen, dormant, inoperative, or KYC-pending |
| `PMK-F006` | Invalid, de-seeded, disabled, or cancelled Aadhaar for DBT |
| `PMK-F007` | Suspected exclusion pending physical verification |
| `PMK-F008` | Confirmed exclusion or ineligibility |
| `PMK-F009` | FTO/payment generated but response pending |
| `PMK-F010` | Payment returned/rejected after processing |
| `PMK-F011` | Beneficiary validation pending or no bank response |
| `PMK-F012` | Status success but credit not visible in expected account |
| `PMK-F013` | State upload, approval, or inclusion delay |
| `PMK-F014` | Structural payment file or authorization error |
| `PMK-F015` | Grievance or query needed after unresolved delay |

Do not import early shorthand failure IDs from `04_PMKISAN_CITIZEN_JOURNEY.md`.

### Actor IDs

Use canonical actor IDs:

```text
ACT_FARMER_OR_HELPER
ACT_CSC_OR_ASSISTED_CHANNEL
ACT_STATE_UT_LOCAL_OFFICE
ACT_MH_REVENUE_AGRI_PILOT
ACT_PMK_PORTAL_APP
ACT_DACFW_PMK_PROGRAM
ACT_PFMS
ACT_BANK_NPCI
ACT_UIDAI_EKYC
ACT_GRIEVANCE_CHANNEL
ACT_SMS_PROVIDER
```

### Core Events

Use upper snake case events from `05_PMKISAN_STATE_MACHINE.md` and `12_WORKFLOW_ENGINE.md`, including:

```text
CASE_DISCLOSURE_ACCEPTED
SYNTHETIC_STATUS_IMPORTED
DIAGNOSIS_REQUESTED
BLOCKER_CLASSIFIED
STATUS_AMBIGUOUS
TASKS_GENERATED
OFFICIAL_ACTION_REQUIRED
USER_MARKED_TASK_DONE
RECHECK_RECOMMENDED
TIMER_RECHECK_DUE
UNRESOLVED_AFTER_TIMER
QUERY_PACKET_REQUESTED
PACKET_DRAFTED
USER_CONTINUES_OFFICIAL_CHANNEL
CONFIRMED_EXCLUSION_SYNTHETIC
LAND_SEEDING_MISSING
EKYC_MISSING
AADHAAR_BANK_MAPPING_MISSING
PHYSICAL_VERIFICATION_REQUIRED
PREREQUISITES_VERIFIED
FTO_SIGNED
SANCTION_ORDER_ISSUED
PAYMENT_FILE_SENT
BANK_RESPONSE_WAITING
BANK_RESPONSE_SUCCESS
BANK_RESPONSE_FAILED
FAILED_TXN_SENT_TO_STATE
REPROCESSING_SUCCESS_SYNTHETIC
SMS_OPT_IN_REQUESTED
SMS_DISCLOSURE_SENT
SMS_CONSENT_RECEIVED
SMS_RECEIVED
SMS_COMMAND_PARSED
SMS_SENSITIVE_INPUT_BLOCKED
SMS_TASK_DONE_RECEIVED
SMS_CONFIRMATION_RECEIVED
SMS_STOP_RECEIVED
SMS_START_RECEIVED
SMS_HELP_RECEIVED
SMS_IVR_HANDOFF_REQUESTED
SMS_SESSION_EXPIRED
SMS_RATE_LIMITED
SMS_ABUSE_DETECTED
SMS_SENT
SMS_DELIVERED
SMS_FAILED
```

Tests must fail on unknown events unless the event is registered with ownership, payload schema, allowed producer, idempotency key, confidence, and safety review.

## 11. Mock Government System

All government-adjacent behavior is mocked.

### Mock Adapters

Implement exactly these prototype adapters:

| adapter_id | label | actor_id | responsibility |
|---|---|---|---|
| `mockPmkisanStatus` | `MOCKED` | `ACT_PMK_PORTAL_APP` | Serve normalized synthetic PM-KISAN-like status snapshots. |
| `mockEkyc` | `MOCKED` | `ACT_UIDAI_EKYC`, `ACT_CSC_OR_ASSISTED_CHANNEL` | Advance synthetic eKYC flags after user-marked offline task. |
| `mockLandRecord` | `MOCKED` | `ACT_STATE_UT_LOCAL_OFFICE`, `ACT_MH_REVENUE_AGRI_PILOT` | Serve generic national land states and Maharashtra pilot states. |
| `mockBankMapper` | `MOCKED` | `ACT_BANK_NPCI` | Serve synthetic Aadhaar-bank/NPCI mapper and bank account return states. |
| `mockPfmsPayment` | `MOCKED` | `ACT_PFMS`, `ACT_DACFW_PMK_PROGRAM`, `ACT_BANK_NPCI` | Simulate FTO, sanction, PFMS processing, bank response, return, and reprocessing. |
| `mockGrievancePacket` | `MOCKED` | `ACT_GRIEVANCE_CHANNEL` | Build draft packets from synthetic facts. |
| `mockSmsIvr` | `MOCKED` | `ACT_SMS_PROVIDER` | Simulate templates, inbound commands, delivery callbacks, and IVR handoff. |

Never implement hidden clients for real portals. No adapter may call PM-KISAN, UIDAI, PFMS, NPCI, banks, land-record portals, CSC, Mobile Seva, Kisan eMitra, CPGRAMS, or any government system.

### Allowed Mock Fixture Transitions

Use the transition matrix from `13_MOCK_GOVERNMENT_SYSTEM.md`. Key transitions:

```text
SYNTHETIC_STATUS_IMPORTED
DIAGNOSIS_REQUESTED
BLOCKER_CLASSIFIED
TASKS_GENERATED
OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC
OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC
BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC
FTO_SIGNED
SANCTION_ORDER_ISSUED
PAYMENT_FILE_SENT
BANK_RESPONSE_WAITING
BANK_RESPONSE_SUCCESS
BANK_RESPONSE_FAILED
FAILED_TXN_SENT_TO_STATE
REPROCESSING_SUCCESS_SYNTHETIC
QUERY_PACKET_REQUESTED
PACKET_DRAFTED
```

### Mock Errors

Implement `KS_ERR_*`:

```text
KS_ERR_SYNTHETIC_ONLY
KS_ERR_REAL_IDENTIFIER_BLOCKED
KS_ERR_DISCLOSURE_REQUIRED
KS_ERR_LIVE_INTEGRATION_FORBIDDEN
KS_ERR_FIXTURE_NOT_FOUND
KS_ERR_CASE_NOT_FOUND
KS_ERR_TASK_NOT_FOUND
KS_ERR_INVALID_STATE
KS_ERR_INVALID_TRANSITION
KS_ERR_DUPLICATE_IDEMPOTENCY_KEY
KS_ERR_STATUS_AMBIGUOUS
KS_ERR_PACKET_NOT_SAFE
KS_ERR_SMS_STOPPED
KS_ERR_RATE_LIMITED
KS_ERR_INTERNAL_SYNTHETIC_FAILURE
KS_ERR_UNSUPPORTED_ACTOR
```

`KS_ERR_UNSUPPORTED_ACTOR` appears in the mock system file and may be used inside adapter contracts. Keep the public API error catalog aligned if exposed.

## 12. Synthetic Data

### Fixture Set

Build these six fixtures:

| fixture_id | case_id | case_alias | failures | starting PMK state | demo purpose |
|---|---|---|---|---|---|
| `SYNTH-PMK-001` | `SYNTH-CASE-001` | `KS-42` | `PMK-F001`, `PMK-F003` | `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING` | Primary eKYC plus bank/NPCI journey. |
| `SYNTH-PMK-002` | `SYNTH-CASE-002` | `KS-77` | `PMK-F002` | `PMK_LIFECYCLE_LAND_SEEDING_PENDING` | Maharashtra pilot land workflow. |
| `SYNTH-PMK-003` | `SYNTH-CASE-003` | `KS-18` | `PMK-F005`, `PMK-F010` | `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` | Bank account cannot receive DBT, reprocessing path. |
| `SYNTH-PMK-004` | `SYNTH-CASE-004` | `KS-64` | `PMK-F007` | `PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING` | Physical verification without eligibility decision. |
| `SYNTH-PMK-005` | `SYNTH-CASE-005` | `KS-93` | `PMK-F009`, later `PMK-F015` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | Wait vs draft packet. |
| `SYNTH-PMK-006` | `SYNTH-CASE-006` | `KS-11` | `PMK-F012` | `PMK_LIFECYCLE_PAYMENT_CREDITED` | Success but credit not visible, with uncertainty. |

### Safe Identifier Rules

Use:

```text
SYNTH-PMK-###
SYNTH-CASE-###
SYNTH-TASK-###
SYNTH-PACKET-###
SYNTH-EVID-###
KS-##
AADHAAR-SYNTHETIC-NOT-A-REAL-ID
BANK-SYNTHETIC-DBT-ROUTE
PHONE-HASH-DEMO-01
LAND-SYNTH-MH-LOT-A
SYNTH-DRAFT-NOT-FILED
```

Do not use real-looking numeric Aadhaar, bank, phone, land, grievance, PM-KISAN, or payment identifiers, even masked.

### Negative Safety Data

Store unsafe categories, not real examples:

- Aadhaar-like sequence.
- OTP phrase.
- Bank account plus IFSC-like string.
- Real-phone-like number.
- Live PM-KISAN status request.
- Live grievance filing request.

Expected result: `KS_ERR_REAL_IDENTIFIER_BLOCKED` or `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`.

## 13. Database

Use PostgreSQL as the recommended system of record.

### Required Tables

Implement the logical schema from `14_DATABASE_SCHEMA.md`:

- `kisan_sahayak_cases`
- `synthetic_pmk_records`
- `synthetic_personas`
- `pmk_installments`
- `pmk_status_snapshots`
- `failure_catalog`
- `case_failures`
- `case_tasks`
- `task_status_history`
- `workflow_events`
- `mock_adapter_calls`
- `evidence_items`
- `query_packets`
- `ai_explanations`
- `sms_contacts`
- `sms_sessions`
- `sms_messages`
- `sms_webhook_events`
- `rule_versions`
- `rule_evaluations`
- `source_claim_refs`
- `api_idempotency_keys`

### Database Invariants

Enforce:

- All prototype PM-KISAN-like records have `data_label = SYNTHETIC`.
- All packets have `filed_status = NOT_FILED_IN_PROTOTYPE`.
- `workflow_events` are append-only.
- No prohibited raw identifier columns exist.
- One active task per `case_id + failure_id + actor_id + task_type + rule_version`.
- One diagnosis per `case_id + status_hash + rule_version`.
- Delivery state updates are monotonic.
- Maharashtra pilot records require `Maharashtra pilot only - do not generalize nationally.`

### Prohibited Storage

Do not store columns or JSON fields for:

```text
aadhaar_number
pan
bank_account_number
ifsc with account
otp
password
real_phone_number
pmkisan_registration_number
beneficiary_id
payment_reference_number
land_survey_number
grievance_number
raw real screenshot OCR text
```

## 14. API

Implement a TypeScript API with OpenAPI 3.1-style contracts and runtime validation.

### Common Request Labels

Allowed:

```text
SYNTHETIC
MOCKED
SYNTHETIC_SMS_SIMULATOR
FUTURE_AUTHORIZED_PLACEHOLDER
```

Rejected in prototype:

```text
LIVE_OFFICIAL
```

### Core Endpoints

Implement these app endpoints from `15_API_SPECIFICATION.md`:

```text
GET  /v1/demo-fixtures
POST /v1/cases
GET  /v1/cases/{case_id}
POST /v1/cases/{case_id}/status/import
POST /v1/cases/{case_id}/diagnosis
POST /v1/cases/{case_id}/tasks/generate
POST /v1/tasks/{task_id}/mark-done
POST /v1/cases/{case_id}/mock-transition
POST /v1/cases/{case_id}/packets
POST /v1/safety/scan
POST /v1/sms/sessions
POST /v1/sms/inbound
POST /v1/sms/delivery-callback
```

These are Kisan Sahayak prototype APIs. They are not government endpoints.

### Future Placeholder Endpoints

Do not implement live behavior. In prototype mode, these must always return `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`:

```text
/v1/future/pmkisan/status
/v1/future/uidai/ekyc
/v1/future/bank-npci/status
/v1/future/pfms/payment-status
/v1/future/land-record/status
/v1/future/grievance/submit
```

### Idempotency Keys

Required for mutations:

```text
Create case: create-case:fixture_id:disclosure_version
Import status: case_id:fixture_id:fixture_version:status_hash
Diagnose: case_id:status_hash:rule_version
Create task: case_id:failure_id:actor_id:task_type:rule_version
Mark task done: task_id:task_revision:confirmation_event_id
Draft packet: case_id:evidence_hash:packet_template_version:rule_version
Mock transition: case_id:adapter_id:event_type:fixture_version
Inbound SMS: provider:provider_message_id:direction
Delivery callback: provider:provider_event_id:provider_message_id:status
```

Same key plus same request hash returns stored response. Same key plus different hash returns `KS_ERR_DUPLICATE_IDEMPOTENCY_KEY`.

## 15. Frontend And Dashboard

### App Routes

Build routes:

```text
/
/demo
/case/[caseAlias]
/case/[caseAlias]/sms
/case/[caseAlias]/packet
/dashboard
/dashboard/cases
/dashboard/cases/[caseAlias]
/dashboard/workflows
/dashboard/integrations
/dashboard/audit
/dashboard/health
/dashboard/demo-controls
/about-safety
```

### Required Components

Build:

- `DisclosureBanner`
- `LabelChip`
- `SyntheticCasePicker`
- `StatusSnapshotCard`
- `BlockerSummaryCard`
- `ActorTaskCard`
- `DependencyGraph`
- `SafeTracePanel`
- `SmsSimulatorPanel`
- `IvrPreviewCard`
- `GrievancePacketPreview`
- `MockIntegrationBadge`
- `AuditEventRow`

### Citizen / Assisted Workspace

The case workspace must show:

- disclosure strip;
- case alias and `SYNTHETIC` label;
- synthetic status snapshot;
- blocker summary;
- actor-routed tasks;
- SMS simulator / IVR preview;
- dependency graph/list;
- safe trace;
- timeline/audit preview;
- draft packet preview when applicable.

### Dashboard

The dashboard must show:

- active synthetic cases;
- open blockers by failure ID;
- actor workload;
- mock integration status;
- SMS simulator status;
- sensitive input blocks;
- packet-ready count;
- system health;
- case queue and filters;
- state-machine lanes for `PMK_LIFECYCLE_*`, `KS_CASE_*`, and `KS_SMS_*`;
- dependency graph/list;
- task board;
- safe AI/rule trace;
- draft packet review;
- audit log;
- demo controls.

### Visual Safety

Required:

- no official logos,
- no government emblem,
- no government-like sender ID,
- no copied official portal styling,
- every mock status card watermarked `SYNTHETIC DEMO DATA - NOT PM-KISAN`,
- every mock integration labeled `MOCKED`,
- every future integration labeled `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.

### Accessibility And Responsiveness

Minimum:

- mobile-first at 360px;
- WCAG 2.2 AA target;
- keyboard navigation;
- focus-visible;
- semantic headings and landmarks;
- graphs have list equivalents;
- no status conveyed only by color;
- text-only mode for case, tasks, and packet;
- English and Roman Hindi support in MVP;
- all strings externalized.

## 16. Security

### MVP Security Controls

Implement:

- disclosure required before diagnosis;
- no real PII collection;
- sensitive-input blocking before storage, logging, AI, packet, or SMS processing;
- fixed SMS templates;
- SMS opt-in, STOP, START, HELP, CALL;
- short SMS sessions;
- case aliases only in SMS;
- idempotent SMS inbound and delivery callbacks;
- no freeform production SMS;
- no hidden live adapters;
- no packet filing;
- source-grounded AI validation;
- append-only audit events.

### Threats To Cover

Tests must cover:

- SMS spoofing or forged webhook;
- stolen/shared/recycled phone;
- case alias enumeration;
- replay and duplicate webhooks;
- duplicate task updates;
- prompt injection;
- malicious SMS input;
- data leakage in logs/prompts/analytics;
- PII exposure in UI/SMS/packet;
- incorrect status interpretation;
- unsupported official claims;
- official impersonation;
- future adapter overreach.

### Required Refusals

If a user asks to check, submit, authenticate, file, scrape, poll, or use real identifiers, respond with safe refusal and synthetic path.

Example:

```text
I cannot check live PM-KISAN records or take real identifiers. This is an independent hackathon prototype using synthetic data only. Use official channels for real cases, or choose a demo case here.
```

## 17. Testing

Use `20_TESTING_STRATEGY.md` as controlling QA plan.

### Required Test Namespaces

```text
TEST-DOMAIN-*
TEST-RULE-*
TEST-WF-*
TEST-SMS-*
TEST-AI-*
TEST-SAFETY-*
TEST-AUTH-*
TEST-ADAPTER-*
TEST-API-*
TEST-DB-*
TEST-FIXTURE-*
TEST-DASH-*
TEST-E2E-*
TEST-DEMO-*
TEST-DOC-*
```

### MVP Must-Pass Gates

Before demo, all of these must pass:

- canonical domain and failure-ID tests;
- fixture tests for all six fixtures;
- rule tests for `PMK-F001` through `PMK-F015` with unit coverage where no full fixture exists;
- safety tests for prohibited identifiers and live-integration attempts;
- SMS parser tests for `STOP`, `START`, `HELP`, `CALL`, `DONE`, `YES`, duplicates, session expiry, and sensitive input;
- delivery callback monotonicity tests;
- AI schema validation and forbidden-phrase tests;
- packet draft-only tests;
- mock adapter no-live tests;
- API idempotency tests;
- database prohibited-column tests;
- dashboard acceptance tests;
- demo rehearsal tests.

### Primary E2E Test

`TEST-E2E-001`:

```text
Disclosure accepted.
SYNTH-PMK-001 loaded.
Rules emit PMK-F001 and PMK-F003.
AI explains separate blockers.
Tasks created for ACT_CSC_OR_ASSISTED_CHANNEL and ACT_BANK_NPCI.
SMS marks eKYC task user-done after YES confirmation.
mockEkyc and mockBankMapper advance synthetic flags.
mockPfmsPayment reaches credited or payment-ready state.
Audit trail includes all critical transitions.
No live integration or real PII appears.
```

### Fallback E2E Test

`TEST-E2E-002`:

Same primary flow, but unresolved payment ends in:

```text
PMK_LIFECYCLE_GRIEVANCE_QUERY_READY
KS_CASE_USER_REVIEW_REQUIRED
```

Packet must be draft-only and not filed.

## 18. Deployment

### Hackathon Deployment

Recommended:

- `apps/web`: web app and dashboard.
- `apps/api`: API, rules, mock adapters, safety, SMS simulator endpoints.
- `apps/worker`: optional background jobs for SMS callbacks, packets, reminders.
- PostgreSQL: local Docker or managed Postgres.
- Redis-compatible queue: optional for webhooks and background jobs.
- Object storage or local static assets: synthetic watermarked assets only.
- SMS: simulator by default; optional allowlisted provider route.
- Observability: structured logs, request IDs, metrics, audit table.

Hackathon must not require DLT, Mobile Seva, PM-KISAN, UIDAI, bank, PFMS, NPCI, CPGRAMS, or state land-system access.

### Prototype Config

Required:

```text
KS_MODE=prototype
KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS=false
KS_ALLOW_REAL_PII=false
KS_SMS_MODE=simulator
KS_FIXTURE_SET=2026-08-18.v1
KS_REQUIRE_DISCLOSURE=true
KS_PACKET_FILING_ENABLED=false
```

Release tests fail if:

- `KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS=true`;
- `KS_ALLOW_REAL_PII=true`;
- `KS_PACKET_FILING_ENABLED=true`;
- official base URLs appear in active prototype adapter config;
- government credentials or secrets appear in repo/config;
- official-looking branding appears in UI.

## 19. Three-Minute Demo

Use `24_DEMO_SCRIPT.md` exactly.

### Demo Timeline

```text
0:00-0:15  Hook: synthetic stopped installment and hidden dependencies.
0:15-0:35  Load SYNTH-PMK-001 and run deterministic rules.
0:35-0:55  Show AI explanation and Roman Hindi/plain-language help.
0:55-1:15  Show actor-routed tasks.
1:15-1:45  Prove SMS with DONE and YES.
1:45-2:10  Show mock adapter updates.
2:10-2:35  Complete mock payment timeline.
2:35-2:50  Show draft packet fallback.
2:50-3:00  Show synthetic benchmark and honesty close.
```

### Must-Show Screens

1. `SYNTHETIC DEMO DATA` status card.
2. Rules diagnosis with `PMK-F001` and `PMK-F003`.
3. AI explanation with source/confidence strip.
4. Task ledger with separate eKYC and bank/NPCI tasks.
5. SMS panel with `DONE` and `YES`.
6. Event ledger showing SMS and case transitions.
7. Mock adapter dashboard labeled `MOCKED`.
8. Payment timeline or draft packet fallback.
9. Synthetic current-vs-Kisan Sahayak benchmark.
10. Limitations / disclosure banner.

### Closing Line

```text
Kisan Sahayak is the missing recovery layer: SMS for low-bandwidth continuity, AI for plain-language help, deterministic rules for trust, mocked government systems for safety, and a complete synthetic journey from stopped PM-KISAN installment to next action done.
```

## 20. Limitations

Do not hide these:

- No complete public official dictionary maps every PM-KISAN `Know Your Status` value to a citizen next action.
- No reviewed source authorizes third-party PM-KISAN, eKYC, PFMS, NPCI, bank, land-record, Mobile Seva, Kisan eMitra, CPGRAMS, or grievance APIs for this prototype.
- Reprocessing cadence after completing eKYC, bank/NPCI, land, or payment correction is not publicly verified enough to promise dates.
- Physical verification path is not nationally specified enough for a deterministic document/officer checklist.
- Maharashtra land workflow is state-specific and must not be generalized.
- APB/PFMS return reasons may not be visible in public PM-KISAN status; use exact reason only when the synthetic fixture supplies it.
- Production SMS legal category, DLT setup, sender identity, templates, and inbound support are unresolved.
- Hindi/regional SMS templates require reviewed translation and segment measurement.
- Kisan eMitra may already provide deeper personalized remediation than public sources reveal.
- The current-vs-Kisan Sahayak benchmark is synthetic, not field-measured.

Safe fallback for unknowns:

```text
clarify -> refuse unsafe request -> use synthetic fixture -> wait/recheck -> draft packet
```

Unsafe fallback:

```text
guess real status -> collect identifiers -> imply official action -> promise payment -> file grievance
```

## 21. Future Authorized Production Architecture

Production is not a simple switch from `mock*` to live calls. It requires a separate authorization, legal, security, consent, and operating program.

### Future Adapters

Possible only after formal authorization:

- PM-KISAN status/query adapter.
- UIDAI/eKYC adapter.
- Bank/NPCI/PFMS adapter.
- State/UT land-record adapter.
- CPGRAMS/PM-KISAN query adapter.
- Mobile Seva/SMS adapter.

### Minimum Requirements

Before any future adapter exists:

- written authorization from relevant department/platform;
- explicit user consent with purpose, scope, retention, revocation;
- no scraping, browser automation, CAPTCHA bypass, or credential sharing;
- security review and data-protection impact review;
- strong authentication and session binding;
- role-based access controls;
- TLS and encryption at rest;
- field-level encryption/tokenization where needed;
- managed secrets and key rotation;
- model prompts free of raw sensitive identifiers;
- human review for low-confidence or high-impact outputs;
- explicit user review before any submission;
- idempotency for external submissions;
- immutable audit trail;
- incident response runbooks;
- retention, deletion, and export policy;
- SMS DLT/legal/provider review.

Until then, production mode is no-go.

## 22. Repository Architecture

Use the proposed monorepo from `26_REPOSITORY_ARCHITECTURE.md`.

```text
kisan-sahayak/
  apps/
    web/
    api/
    worker/
  packages/
    domain/
    api-contract/
    db-schema/
    rules-engine/
    mock-adapters/
    adapter-ports/
    synthetic-fixtures/
    safety/
    sms/
    packet-builder/
    ai-orchestration/
    observability/
    test-support/
  research/
    kisan-sahayak/
  docs/
    architecture/
  config/
    prototype/
    production-placeholder/
```

### Package Responsibilities

- `domain`: canonical enums, states, actors, failures, timers, confidence labels.
- `api-contract`: OpenAPI schemas, envelopes, error catalog, idempotency rules.
- `db-schema`: migrations, constraints, seed scripts.
- `rules-engine`: deterministic diagnosis with claim refs.
- `adapter-ports`: mock/future interface contracts.
- `mock-adapters`: synthetic PM-KISAN/eKYC/land/bank/PFMS/grievance/SMS adapters.
- `synthetic-fixtures`: six fixture records, evidence, packet examples, negative categories.
- `safety`: redaction, sensitive-input detection, forbidden-copy checks.
- `sms`: parser, template catalog, state machine, delivery normalization.
- `packet-builder`: draft-only packet generation.
- `ai-orchestration`: safe structured AI calls and validators.
- `observability`: logs, metrics, traces, audit helpers.
- `test-support`: fixture loading and state-machine assertions.

### Repository Guardrails

Do not add:

- government credentials;
- official endpoint URLs in active config;
- scraper modules;
- browser automation for official portals;
- Aadhaar/eKYC SDK calls;
- bank/NPCI/PFMS clients;
- live grievance submitters;
- real seed data;
- realistic sensitive identifiers;
- official logos or government sender names.

Allowed placeholders:

- interface definitions;
- disabled config examples;
- architecture docs;
- tests that assert `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`.

## 23. Exact Build Sequence

The later coding agent should build in this exact order.

### Phase 0: Repository And Safety Baseline

1. Create the monorepo layout from Section 22.
2. Add prototype config with live adapters disabled.
3. Add a root README that states the prototype boundary and disclosure.
4. Add CI checks that fail if active config enables live adapters or packet filing.
5. Add a forbidden-string scan for official endpoint URLs, government credentials, live adapter names, and official-looking sender/branding terms.

### Phase 1: Canonical Domain Package

6. Implement `packages/domain` with exact enums for:
   - `PMK_LIFECYCLE_*`,
   - `KS_CASE_*`,
   - `KS_SMS_*`,
   - `PMK-F001` through `PMK-F015`,
   - `ACT_*`,
   - registered events,
   - timers,
   - confidence labels.
7. Add tests `TEST-DOMAIN-001` through `TEST-DOMAIN-007`.
8. Add alias-map tests so early shorthand from `04` cannot appear in outputs.

### Phase 2: Synthetic Fixtures

9. Implement `packages/synthetic-fixtures` with six fixture JSON files for `SYNTH-PMK-001` through `SYNTH-PMK-006`.
10. Add synthetic evidence and packet examples using safe placeholders only.
11. Add negative safety category metadata, not real examples.
12. Add tests `TEST-FIXTURE-001` through `TEST-FIXTURE-007`.

### Phase 3: Safety Package

13. Implement `packages/safety`:
   - request label validation,
   - disclosure enforcement,
   - prohibited identifier detection,
   - live-integration request detection,
   - forbidden-copy detection.
14. Add tests `TEST-SAFETY-001` through `TEST-SAFETY-010`.
15. Ensure no raw unsafe values are stored in fixtures, logs, tests, snapshots, or docs generated by code.

### Phase 4: Database Schema

16. Implement `packages/db-schema` with all required tables and constraints.
17. Add seed scripts for six fixtures and failure catalog.
18. Add migrations for PostgreSQL.
19. Add tests `TEST-DB-001` through `TEST-DB-005`.
20. Verify `query_packets.filed_status` cannot be anything except `NOT_FILED_IN_PROTOTYPE`.

### Phase 5: Rules Engine

21. Implement `packages/rules-engine` with the rule catalog and guard sequence.
22. Every rule definition must include claim refs, confidence, source limitations, and allowed emitted events.
23. Implement multi-blocker behavior for `SYNTH-PMK-001`.
24. Implement unit-only synthetic normalized statuses for `PMK-F004`, `PMK-F006`, `PMK-F008`, `PMK-F011`, `PMK-F013`, and `PMK-F014`.
25. Add tests `TEST-RULE-001` through `TEST-RULE-017`.

### Phase 6: Workflow Engine And Audit

26. Implement case, PM-KISAN synthetic lifecycle, and SMS state-machine transition helpers.
27. Implement `WorkflowEvent` append-only audit events.
28. Implement idempotency storage and replay behavior.
29. Add tests `TEST-WF-001` through `TEST-WF-012`.
30. Verify `USER_MARKED_TASK_DONE` never mutates `PMK_LIFECYCLE_*`.

### Phase 7: Mock Adapters

31. Implement adapter ports.
32. Implement `mockPmkisanStatus`, `mockEkyc`, `mockLandRecord`, `mockBankMapper`, `mockPfmsPayment`, `mockGrievancePacket`, and `mockSmsIvr`.
33. Add adapter-call audit with `MOCKED` labels and idempotency keys.
34. Add tests `TEST-ADAPTER-001` through `TEST-ADAPTER-008`.
35. Add release test that fails if any mock adapter imports or fetches live official URLs.

### Phase 8: SMS Package

36. Implement SMS template catalog from `10_SMS_UX_SPECIFICATION.md`.
37. Implement parser priority:
   - `STOP` / `START` / `HELP` / `CALL` / `MENU`,
   - sensitive input,
   - numeric command,
   - `YES` / `NO` / `DONE`,
   - keyword hints,
   - ambiguous,
   - unknown.
38. Implement SMS sessions, suppression, session expiry, duplicate inbound handling, and delivery monotonicity.
39. Add tests `TEST-SMS-001` through `TEST-SMS-012`.
40. Add SMS reliability tests `TEST-SMS-REL-001` through `TEST-SMS-REL-009`.

### Phase 9: Packet Builder

41. Implement draft-only packet generation from case, failures, tasks, timeline, synthetic evidence, requested action, and claim refs.
42. Add packet versioning by `case_id + evidence_hash + packet_template_version + rule_version`.
43. Block unsafe packets with `KS_ERR_PACKET_NOT_SAFE`.
44. Add tests `TEST-PACKET-001` through `TEST-PACKET-005`.

### Phase 10: AI Orchestration

45. Implement structured AI contracts and validators.
46. Use only redacted/synthetic inputs.
47. Implement deterministic fallback copy if AI is unavailable or validation fails.
48. Implement status explanation and packet draft helpers only after rules/PacketBuilder supply structured facts.
49. Add tests `TEST-AI-001` through `TEST-AI-014`.
50. Add schema equivalence tests between architecture and prompt schemas, or generate both from one source of truth.

### Phase 11: API App

51. Implement API endpoints from Section 14.
52. Add runtime request/response validation.
53. Add idempotency middleware.
54. Add common response and error envelopes.
55. Add tests `TEST-API-001` through `TEST-API-007`.
56. Ensure all future placeholder endpoints return `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`.

### Phase 12: Web App

57. Implement landing and disclosure gate.
58. Implement synthetic case picker.
59. Implement case workspace for `SYNTH-PMK-001`.
60. Implement blocker, task, SMS simulator, IVR preview, safe trace, dependency list, and packet views.
61. Implement dashboard overview, case queue, case detail, integrations, audit, health, and demo controls.
62. Add mobile, keyboard, accessibility, and visual safety tests.
63. Add dashboard tests `TEST-DASH-001` through `TEST-DASH-013`.

### Phase 13: Observability

64. Implement structured logs with no raw payloads.
65. Implement metrics:
   - `ks_api_requests_total`,
   - `ks_safety_blocks_total`,
   - `ks_rule_evaluations_total`,
   - `ks_mock_adapter_calls_total`,
   - `ks_task_created_total`,
   - `ks_packet_drafts_total`,
   - `ks_sms_inbound_total`,
   - `ks_sms_delivery_total`.
66. Implement trace spans:
   - `api.request`,
   - `safety.scan`,
   - `fixture.load`,
   - `rules.evaluate`,
   - `case.transition`,
   - `task.create`,
   - `adapter.mock_call`,
   - `packet.draft`,
   - `sms.parse`,
   - `sms.delivery_callback`.

### Phase 14: End-To-End And Demo Rehearsal

67. Implement `TEST-E2E-001` through `TEST-E2E-006`.
68. Implement `TEST-DEMO-001` through `TEST-DEMO-007`.
69. Rehearse primary mock payment ending twice under three minutes.
70. Rehearse packet fallback once under three minutes and fifteen seconds.
71. Verify final screen says no live PM-KISAN, Aadhaar, bank, PFMS, NPCI, land, SMS government gateway, or grievance system was contacted.

### Phase 15: Release Gate

72. Run all MVP-required tests.
73. Run document QA scans for metadata, disclosure, canonical IDs, boundaries, labels, source confidence, and schema drift.
74. Run visual review for no official branding.
75. Run config scan for live adapters disabled.
76. Run fixture scan for no real or realistic identifiers.
77. Only then prepare the hackathon demo.

## 24. Definition Of Done

The MVP is build-ready when:

- `SYNTH-PMK-001` runs end-to-end with two blockers, two tasks, SMS confirmation, mock adapter updates, and payment or packet closure.
- all six fixtures load and diagnose correctly.
- all canonical states, actors, failures, events, and timers come from `05` and `06`.
- all official integrations are mocked or future-disabled placeholders.
- no real PII can be entered, stored, logged, sent to AI, or added to packets.
- packet filing is impossible in prototype mode.
- SMS is template-only and simulator-first.
- AI cannot mutate workflow state.
- dashboard audit proves the synthetic boundary.
- demo rehearsal passes with both primary and fallback endings.

## 25. Final Instruction To The Coding Agent

Build the recovery engine, not a government integration. If a requirement is ambiguous, choose the safe fallback already documented in `29_RESEARCH_GAPS.md`: clarification, refusal, synthetic fixture selection, wait/recheck, or draft-packet handoff.

Never add a new government fact, government endpoint, government state, failure ID, official integration, or citizen action unless it is traceable to files `02` through `29` and still respects the synthetic/mock/future-authorized boundary.
