# Mock Government System

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file defines the synthetic PM-KISAN backend and mock government-adjacent adapters for the Kisan Sahayak prototype. It is a design contract only. It does not authorize live PM-KISAN, UIDAI, PFMS, NPCI, bank, land-record, CSC, Mobile Seva, Kisan eMitra, CPGRAMS, or government API access.

Every component in this file is explicitly one of:

| label | meaning |
|---|---|
| `SYNTHETIC` | Demo-only data created for the prototype, never copied from a real person or official record. |
| `MOCKED` | Local adapter/service that imitates high-level behavior for demo and tests only. |
| `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | A hypothetical production adapter that may exist only after formal authorization, legal review, consent, security review, and official onboarding. |

## Canonical IDs Used

Use the canonical freeze from `05_PMKISAN_STATE_MACHINE.md` and `12_WORKFLOW_ENGINE.md`.

| namespace | canonical source | notes |
|---|---|---|
| `PMK_LIFECYCLE_*` | `05_PMKISAN_STATE_MACHINE.md` | Synthetic PM-KISAN service/payment lifecycle. |
| `KS_CASE_*` | `05_PMKISAN_STATE_MACHINE.md` | Kisan Sahayak advisory case lifecycle. |
| `KS_SMS_*` | `05_PMKISAN_STATE_MACHINE.md`, `10_SMS_UX_SPECIFICATION.md` | SMS conversation lifecycle. |
| `PMK-F001` through `PMK-F015` | `06_FAILURE_MODE_DATABASE.md` | Canonical failure IDs. |
| `ACT_*` | `05_PMKISAN_STATE_MACHINE.md` | Canonical actor IDs. |
| events | `05_PMKISAN_STATE_MACHINE.md`, `12_WORKFLOW_ENGINE.md` | Upper snake case only. |
| `SYNTH-PMK-###`, `SYNTH-CASE-###` | research protocol | Synthetic records only. |
| `KS_ERR_*` | research protocol and `15_API_SPECIFICATION.md` | API error namespace. |

## Mock System Boundary

```mermaid
flowchart TD
    UI[Web / Assisted UI / SMS Simulator] --> API[Kisan Sahayak API]
    API --> Safety[Safety and Redaction Gate]
    Safety --> Rules[Rules Engine]
    Rules --> CaseSM[KS_CASE State Machine]
    Rules --> PmkSM[PMK_LIFECYCLE State Machine]
    API --> MockPmk[MOCKED PM-KISAN Status Adapter]
    API --> MockEkyc[MOCKED eKYC Adapter]
    API --> MockLand[MOCKED Land Adapter]
    API --> MockBank[MOCKED Bank / NPCI Adapter]
    API --> MockPfms[MOCKED PFMS / Payment Adapter]
    API --> MockGrievance[MOCKED Grievance Packet Adapter]
    API --> MockSms[MOCKED SMS / IVR Adapter]
    CaseSM --> Audit[Append-only Audit Event Log]
    PmkSM --> Audit
    MockPmk --> Audit
    MockEkyc --> Audit
    MockLand --> Audit
    MockBank --> Audit
    MockPfms --> Audit
    MockGrievance --> Audit
    MockSms --> Audit
```

No arrow in this diagram points to a live government system.

## Adapter Catalog

| adapter_id | label | actor_id | responsibility | never does |
|---|---|---|---|---|
| `mockPmkisanStatus` | `MOCKED` | `ACT_PMK_PORTAL_APP` | Serves normalized synthetic PM-KISAN-like status snapshots. | No portal lookup, scraping, form fill, OTP, CAPTCHA, or beneficiary status query. |
| `mockEkyc` | `MOCKED` | `ACT_UIDAI_EKYC`, `ACT_CSC_OR_ASSISTED_CHANNEL` | Advances synthetic eKYC flags after a user-marked offline task. | No Aadhaar authentication, OTP, biometric, face scan, or UIDAI call. |
| `mockLandRecord` | `MOCKED` | `ACT_STATE_UT_LOCAL_OFFICE`, `ACT_MH_REVENUE_AGRI_PILOT` | Serves national generic land-seeding states and Maharashtra pilot states. | No land-record lookup, survey-number storage, mutation filing, or state portal access. |
| `mockBankMapper` | `MOCKED` | `ACT_BANK_NPCI` | Serves synthetic Aadhaar-bank/NPCI mapper and bank-account return states. | No bank/NPCI/PFMS lookup, account validation, IFSC/account storage, or payment tracing. |
| `mockPfmsPayment` | `MOCKED` | `ACT_PFMS`, `ACT_DACFW_PMK_PROGRAM`, `ACT_BANK_NPCI` | Simulates FTO, sanction, payment processing, bank response, failed transaction, and reprocessing transitions. | No PFMS integration, payment initiation, payment polling, or bank instruction. |
| `mockGrievancePacket` | `MOCKED` | `ACT_GRIEVANCE_CHANNEL` | Builds a draft query/grievance packet from synthetic facts. | No PM-KISAN query filing, CPGRAMS submission, grievance tracking, or real complaint ID collection. |
| `mockSmsIvr` | `MOCKED` | `ACT_SMS_PROVIDER` | Simulates template SMS, inbound commands, delivery callbacks, and IVR handoff. | No government sender ID, no Mobile Seva use, no messages to real farmers. |

## Normalized Synthetic Status

The mock PM-KISAN status adapter returns a normalized object. Field names are product-owned and synthetic; they are not claimed to be official PM-KISAN API fields.

```json
{
  "record_label": "SYNTHETIC",
  "pmk_record_id": "SYNTH-PMK-001",
  "fixture_version": "2026-08-18.v1",
  "current_pmk_state": "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING",
  "installment_period": "APR_JUL",
  "installment_amount_inr": 2000,
  "state_scope": {
    "state_code": "SYNTH-MH",
    "pilot_label": "Maharashtra pilot only - do not generalize nationally"
  },
  "flags": {
    "registration_status": "BENEFICIARY_UPLOADED",
    "state_verification_status": "APPROVED",
    "land_seeding_status": "SEEDED",
    "e_kyc_status": "NOT_DONE",
    "aadhaar_bank_status": "MAPPER_PENDING",
    "physical_verification_status": "NOT_REQUIRED",
    "fto_status": "NOT_READY",
    "sanction_status": "NOT_ISSUED",
    "payment_status": "NOT_STARTED"
  },
  "active_failure_ids": ["PMK-F001", "PMK-F003"],
  "source_claim_refs": ["03:C-PMK-017", "03:C-PMK-018", "06:PMK-F003"],
  "unresolved_issue_ids": ["U-CANON-001", "U-CANON-002"],
  "disclaimer": "Independent hackathon prototype - not an official government service."
}
```

## Adapter Request And Response Schemas

These schemas are API contracts, not application code.

### `mockPmkisanStatus.getStatus`

Request:

```json
{
  "request_label": "SYNTHETIC",
  "fixture_id": "SYNTH-PMK-001",
  "case_id": "SYNTH-CASE-001",
  "idempotency_key": "SYNTH-CASE-001:SYNTH-PMK-001:2026-08-18.v1:getStatus"
}
```

Response:

```json
{
  "adapter_id": "mockPmkisanStatus",
  "adapter_label": "MOCKED",
  "status": "ok",
  "status_snapshot": {
    "pmk_record_id": "SYNTH-PMK-001",
    "current_pmk_state": "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING",
    "active_failure_ids": ["PMK-F001", "PMK-F003"]
  },
  "event_type": "SYNTHETIC_STATUS_IMPORTED",
  "confidence": "PROTOTYPE_SYNTHETIC"
}
```

### `mockEkyc.markComplete`

Request:

```json
{
  "request_label": "SYNTHETIC",
  "case_id": "SYNTH-CASE-001",
  "pmk_record_id": "SYNTH-PMK-001",
  "reported_channel": "OFFICIAL_CHANNEL_SELF_REPORTED",
  "reported_route": "CSC_BIOMETRIC_OR_PORTAL_OTP_OR_APP_FACE_AUTH",
  "idempotency_key": "SYNTH-CASE-001:PMK-F001:OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC"
}
```

Response:

```json
{
  "adapter_id": "mockEkyc",
  "adapter_label": "MOCKED",
  "status": "accepted",
  "event_type": "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC",
  "new_flags": {
    "e_kyc_status": "DONE"
  },
  "cannot_confirm": "This means the user marked an offline task done in the synthetic case. It is not official eKYC confirmation."
}
```

### `mockLandRecord.markPilotVerified`

Request:

```json
{
  "request_label": "SYNTHETIC",
  "case_id": "SYNTH-CASE-002",
  "pmk_record_id": "SYNTH-PMK-002",
  "state_pilot": "MH",
  "synthetic_packet": {
    "has_mock_7_12_summary": true,
    "has_mock_8a_summary": true,
    "has_mock_mutation_summary": true
  },
  "idempotency_key": "SYNTH-CASE-002:PMK-F002:OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC"
}
```

Response:

```json
{
  "adapter_id": "mockLandRecord",
  "adapter_label": "MOCKED",
  "status": "accepted",
  "event_type": "OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC",
  "new_pmk_state": "PMK_LIFECYCLE_PENDING_STATE_VERIFICATION",
  "pilot_warning": "Maharashtra pilot only - do not generalize nationally."
}
```

### `mockBankMapper.markMapped`

Request:

```json
{
  "request_label": "SYNTHETIC",
  "case_id": "SYNTH-CASE-001",
  "pmk_record_id": "SYNTH-PMK-001",
  "self_reported_bank_task": "BANK_CONFIRMED_NPCI_MAPPER_UPDATE",
  "idempotency_key": "SYNTH-CASE-001:PMK-F003:BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC"
}
```

Response:

```json
{
  "adapter_id": "mockBankMapper",
  "adapter_label": "MOCKED",
  "status": "accepted",
  "event_type": "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC",
  "new_flags": {
    "aadhaar_bank_status": "MAPPER_ACTIVE"
  },
  "cannot_confirm": "No real bank, NPCI mapper, Aadhaar, PFMS, or account status was checked."
}
```

### `mockPfmsPayment.emitBankResponse`

Request:

```json
{
  "request_label": "SYNTHETIC",
  "case_id": "SYNTH-CASE-003",
  "pmk_record_id": "SYNTH-PMK-003",
  "installment_period": "APR_JUL",
  "mock_response": "RETURNED",
  "mock_return_reason": "ACCOUNT_DORMANT",
  "mapped_failure_ids": ["PMK-F005", "PMK-F010"],
  "idempotency_key": "SYNTH-CASE-003:APR_JUL:BANK_RESPONSE_FAILED:ACCOUNT_DORMANT"
}
```

Response:

```json
{
  "adapter_id": "mockPfmsPayment",
  "adapter_label": "MOCKED",
  "status": "accepted",
  "event_type": "BANK_RESPONSE_FAILED",
  "new_pmk_state": "PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED",
  "active_failure_ids": ["PMK-F005", "PMK-F010"],
  "next_event_allowed": "FAILED_TXN_SENT_TO_STATE"
}
```

### `mockGrievancePacket.createDraft`

Request:

```json
{
  "request_label": "SYNTHETIC",
  "case_id": "SYNTH-CASE-005",
  "case_alias": "KS-42",
  "failure_ids": ["PMK-F015"],
  "evidence_hash": "sha256:synthetic-evidence-hash",
  "idempotency_key": "SYNTH-CASE-005:packet:v1:sha256:synthetic-evidence-hash"
}
```

Response:

```json
{
  "adapter_id": "mockGrievancePacket",
  "adapter_label": "MOCKED",
  "status": "draft_created",
  "event_type": "PACKET_DRAFTED",
  "packet_id": "SYNTH-PACKET-005-A",
  "packet_label": "SYNTHETIC DRAFT ONLY - NOT FILED",
  "requires_user_review": true,
  "cannot_file": "The prototype does not submit PM-KISAN queries or CPGRAMS grievances."
}
```

### `mockSmsIvr.receiveInbound`

Request:

```json
{
  "request_label": "SYNTHETIC_SMS_SIMULATOR",
  "provider": "simulator",
  "provider_message_id": "SIM-IN-0001",
  "phone_hash": "sha256:demo-phone-only",
  "body": "DONE",
  "idempotency_key": "simulator:SIM-IN-0001:inbound"
}
```

Response:

```json
{
  "adapter_id": "mockSmsIvr",
  "adapter_label": "MOCKED",
  "status": "parsed",
  "event_type": "SMS_TASK_DONE_RECEIVED",
  "current_sms_state": "KS_SMS_AWAITING_CONFIRMATION",
  "reply_template_id": "KS_SMS_CONFIRM_01"
}
```

## Mock Transition Matrix

The table below defines allowed fixture transitions. Transitions may update `PMK_LIFECYCLE_*`, `KS_CASE_*`, or `KS_SMS_*`, but each state-machine transition is recorded as a separate event.

| fixture event | allowed from | to | adapter | mapped failures | rule basis |
|---|---|---|---|---|---|
| `SYNTHETIC_STATUS_IMPORTED` | `KS_CASE_DISCLOSURE_ACCEPTED` | `KS_CASE_SYNTHETIC_STATUS_IMPORTED` | `mockPmkisanStatus` | fixture-specific | `12_WORKFLOW_ENGINE.md` |
| `DIAGNOSIS_REQUESTED` | `KS_CASE_SYNTHETIC_STATUS_IMPORTED` | `KS_CASE_DIAGNOSING` | rules engine | none yet | `12_WORKFLOW_ENGINE.md` |
| `BLOCKER_CLASSIFIED` | `KS_CASE_DIAGNOSING` | `KS_CASE_BLOCKER_CLASSIFIED` | rules engine | `PMK-F###` | `06_FAILURE_MODE_DATABASE.md` |
| `TASKS_GENERATED` | `KS_CASE_BLOCKER_CLASSIFIED` | `KS_CASE_TASKS_CREATED` | task ledger | `PMK-F###` | canonical rule catalog |
| `OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC` | `PMK_LIFECYCLE_EKYC_PENDING` | `PMK_LIFECYCLE_PREREQUISITES_VERIFIED` if other gates clear | `mockEkyc` | `PMK-F001` resolved | user self-report only |
| `OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC` | `PMK_LIFECYCLE_LAND_SEEDING_PENDING` | `PMK_LIFECYCLE_PENDING_STATE_VERIFICATION` | `mockLandRecord` | `PMK-F002` pending verification | state role remains external |
| `BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC` | `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING` | `PMK_LIFECYCLE_PREREQUISITES_VERIFIED` if other gates clear | `mockBankMapper` | `PMK-F003` resolved | user self-report only |
| `FTO_SIGNED` | `PMK_LIFECYCLE_FTO_PENDING` | `PMK_LIFECYCLE_FTO_SIGNED_BY_STATE` | `mockPfmsPayment` | `PMK-F009` if pending | synthetic payment fixture |
| `SANCTION_ORDER_ISSUED` | `PMK_LIFECYCLE_FTO_SIGNED_BY_STATE` | `PMK_LIFECYCLE_SANCTION_ORDER_ISSUED` | `mockPfmsPayment` | none | synthetic payment fixture |
| `PAYMENT_FILE_SENT` | `PMK_LIFECYCLE_SANCTION_ORDER_ISSUED` | `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING` | `mockPfmsPayment` | none | synthetic payment fixture |
| `BANK_RESPONSE_WAITING` | `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | `mockPfmsPayment` | `PMK-F009` or `PMK-F011` | generic DBT wait context |
| `BANK_RESPONSE_SUCCESS` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | `PMK_LIFECYCLE_PAYMENT_CREDITED` | `mockPfmsPayment` | none | synthetic success |
| `BANK_RESPONSE_FAILED` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` | `mockPfmsPayment` | `PMK-F010` plus subfailure | reason must be fixture-supplied |
| `FAILED_TXN_SENT_TO_STATE` | `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` | `PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING` | `mockPfmsPayment` | `PMK-F010`, maybe `PMK-F015` | PM-KISAN failed-transaction concept |
| `REPROCESSING_SUCCESS_SYNTHETIC` | `PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING` | `PMK_LIFECYCLE_PAYMENT_CREDITED` | `mockPfmsPayment` | prior correctable failure resolved | no timing guarantee |
| `QUERY_PACKET_REQUESTED` | any unresolved correctable state | `KS_CASE_QUERY_PACKET_READY` | `mockGrievancePacket` | `PMK-F015` | draft only |
| `PACKET_DRAFTED` | `KS_CASE_QUERY_PACKET_READY` | `KS_CASE_USER_REVIEW_REQUIRED` | `mockGrievancePacket` | `PMK-F015` | no live filing |

## Fixture Profiles

| fixture_id | case_id | primary blockers | starting PMK state | target demo |
|---|---|---|---|---|
| `SYNTH-PMK-001` | `SYNTH-CASE-001` | `PMK-F001`, `PMK-F003` | `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING` | Separate eKYC and bank/NPCI tasks. |
| `SYNTH-PMK-002` | `SYNTH-CASE-002` | `PMK-F002` | `PMK_LIFECYCLE_LAND_SEEDING_PENDING` | Maharashtra-only land verification path. |
| `SYNTH-PMK-003` | `SYNTH-CASE-003` | `PMK-F005`, `PMK-F010` | `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` | Bank account cannot receive DBT; reprocessing path. |
| `SYNTH-PMK-004` | `SYNTH-CASE-004` | `PMK-F007` | `PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING` | Physical verification, not eligibility decision. |
| `SYNTH-PMK-005` | `SYNTH-CASE-005` | `PMK-F009`, then `PMK-F015` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | Wait vs query packet. |
| `SYNTH-PMK-006` | `SYNTH-CASE-006` | `PMK-F012` | `PMK_LIFECYCLE_PAYMENT_CREDITED` | Success shown but credit not found uncertainty. |

## Idempotency

Every mock adapter request must include an idempotency key. The mock backend returns the previous response for a repeated key and records a duplicate-safe audit event.

| operation | idempotency key |
|---|---|
| Load fixture status | `case_id + fixture_id + fixture_version + status_hash` |
| Diagnose status | `case_id + status_hash + rule_version` |
| Create task | `case_id + failure_id + actor_id + task_type + rule_version` |
| Mark task done | `task_id + task_revision + confirmation_event_id` |
| Mock adapter transition | `case_id + adapter_id + event_type + fixture_version` |
| Payment bank response | `case_id + installment_period + event_type + mock_return_reason` |
| Draft packet | `case_id + evidence_hash + packet_template_version + rule_version` |
| Inbound SMS | `provider + provider_message_id + direction` |
| Delivery callback | `provider + provider_event_id + provider_message_id + status` |

## Mock Error Codes

| error code | HTTP equivalent | meaning | example recovery |
|---|---:|---|---|
| `KS_ERR_SYNTHETIC_ONLY` | 400 | Request did not declare a synthetic/mock label. | Reject and ask user to select demo fixture. |
| `KS_ERR_REAL_IDENTIFIER_BLOCKED` | 400 | Aadhaar-like, bank-like, phone-like, OTP, real PM-KISAN, land, or grievance identifier detected. | Redact/block before storage. |
| `KS_ERR_FIXTURE_NOT_FOUND` | 404 | Unknown synthetic fixture ID. | Offer known `SYNTH-PMK-###` fixtures. |
| `KS_ERR_INVALID_TRANSITION` | 409 | Event is not allowed from current state. | Return current state and allowed transitions. |
| `KS_ERR_DUPLICATE_IDEMPOTENCY_KEY` | 200 or 409 | Key already processed. | Return stored result if payload hash matches; reject if payload differs. |
| `KS_ERR_UNSUPPORTED_ACTOR` | 400 | Adapter was asked to perform an actor's job it cannot perform. | Route to correct mock adapter. |
| `KS_ERR_PACKET_NOT_SAFE` | 422 | Packet contains real or unredacted sensitive content. | Redact or recreate from synthetic facts. |
| `KS_ERR_LIVE_INTEGRATION_FORBIDDEN` | 403 | Request attempts live government/system interaction. | Block and explain boundary. |

## Future Authorized Adapter Boundaries

These are not part of the prototype. They are design placeholders only.

| future adapter | label | minimum authorization requirements | notes |
|---|---|---|---|
| PM-KISAN status adapter | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | Department-approved API/channel, user consent, security review, audit logs, no scraping. | No such access is assumed. |
| UIDAI/eKYC adapter | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | UIDAI AUA/KUA/ASA ecosystem onboarding, consent, compliant devices/logs, regulated data handling. | Prototype remains mock-only. |
| Bank/NPCI/PFMS adapter | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | Scheme/bank/PFMS authorization, consent, lawful purpose, reconciliation controls. | Do not represent PFMS as NPCI mapper updater. |
| Land-record adapter | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | State/UT agreement, jurisdiction-specific data policy, consent, official API. | State-specific; Maharashtra pilot is synthetic. |
| CPGRAMS/PM-KISAN query adapter | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | Official grievance API authorization, explicit user review before submit, idempotency and receipt handling. | Draft-only in prototype. |
| Mobile Seva/SMS adapter | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | Departmental authorization or legal DLT route, registered templates, consent and STOP/HELP support. | Hackathon may use simulator or allowlisted provider route only. |

## Build Guardrails

- Keep mock adapters as ports around synthetic fixtures, not hidden clients for real portals.
- Never generate official-looking IDs, receipts, status pages, sender IDs, or documents.
- Never store real Aadhaar, bank account, IFSC plus account, OTP, phone, registration, payment reference, land survey number, grievance number, or raw official screenshot.
- If a user supplies real data, block or redact and emit `SENSITIVE_INPUT_BLOCKED`.
- Mock payment success is a demo state, not a guarantee that real delayed dues would be released.
- Physical verification is advisory and evidence-preparation only; the prototype never determines eligibility.
- Maharashtra labels require the visible warning: `Maharashtra pilot only - do not generalize nationally.`
