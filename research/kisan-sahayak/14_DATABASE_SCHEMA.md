# Database Schema

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file defines the backend data model for a synthetic Kisan Sahayak prototype. It is an ER-style schema contract only, not executable DDL. It stores synthetic cases, normalized mock PM-KISAN records, workflow events, tasks, evidence packet metadata, API idempotency, SMS simulator events, observability fields, and rule/source provenance.

The schema must not store real Aadhaar, PAN, OTP, password, bank account, IFSC plus account, phone number, PM-KISAN registration number, beneficiary ID, payment reference, land survey number, grievance ID, full name, real village-level identifier, or real document text.

## Design Principles

- Use `05_PMKISAN_STATE_MACHINE.md` as the canonical source for states, actors, events, timers, and confidence labels.
- Use `06_FAILURE_MODE_DATABASE.md` as the canonical source for `PMK-F001` through `PMK-F015`.
- Keep `PMK_LIFECYCLE_*`, `KS_CASE_*`, and `KS_SMS_*` separated in storage.
- Treat event log as the source of history and current-state columns as query accelerators.
- Store hashes and redacted summaries for payloads; do not preserve prohibited raw user data.
- Make every synthetic/mock/future boundary queryable with a `data_label` or `adapter_label`.
- Enforce idempotency at API, workflow, adapter, and SMS webhook boundaries.

## Logical ER Diagram

```mermaid
erDiagram
    kisan_sahayak_cases ||--o{ synthetic_pmk_records : links
    kisan_sahayak_cases ||--o{ pmk_status_snapshots : has
    kisan_sahayak_cases ||--o{ case_failures : classifies
    kisan_sahayak_cases ||--o{ case_tasks : creates
    kisan_sahayak_cases ||--o{ workflow_events : records
    kisan_sahayak_cases ||--o{ evidence_items : references
    kisan_sahayak_cases ||--o{ query_packets : drafts
    kisan_sahayak_cases ||--o{ ai_explanations : produces
    synthetic_pmk_records ||--o{ pmk_installments : includes
    workflow_events ||--o{ mock_adapter_calls : caused_by
    case_tasks ||--o{ task_status_history : changes
    sms_contacts ||--o{ sms_sessions : starts
    sms_sessions ||--o{ sms_messages : exchanges
    sms_messages ||--o{ sms_webhook_events : receives
    rule_versions ||--o{ rule_evaluations : applies
    kisan_sahayak_cases ||--o{ rule_evaluations : has
    source_claim_refs ||--o{ rule_evaluations : cites
```

## Enumerations

Enums are stored as constrained text values so new values require explicit migration and review.

### Core State Enums

| enum | allowed values |
|---|---|
| `pmk_lifecycle_state` | `PMK_LIFECYCLE_NOT_REGISTERED`, `PMK_LIFECYCLE_REGISTRATION_STARTED`, `PMK_LIFECYCLE_PENDING_STATE_VERIFICATION`, `PMK_LIFECYCLE_BENEFICIARY_UPLOADED`, `PMK_LIFECYCLE_LAND_SEEDING_PENDING`, `PMK_LIFECYCLE_EKYC_PENDING`, `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING`, `PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING`, `PMK_LIFECYCLE_PREREQUISITES_VERIFIED`, `PMK_LIFECYCLE_FTO_PENDING`, `PMK_LIFECYCLE_FTO_SIGNED_BY_STATE`, `PMK_LIFECYCLE_SANCTION_ORDER_ISSUED`, `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING`, `PMK_LIFECYCLE_BANK_RESPONSE_PENDING`, `PMK_LIFECYCLE_PAYMENT_CREDITED`, `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED`, `PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING`, `PMK_LIFECYCLE_GRIEVANCE_QUERY_READY`, `PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION`, `PMK_LIFECYCLE_CLOSED` |
| `ks_case_state` | `KS_CASE_NEW`, `KS_CASE_DISCLOSURE_ACCEPTED`, `KS_CASE_SYNTHETIC_STATUS_IMPORTED`, `KS_CASE_DIAGNOSING`, `KS_CASE_NEEDS_CLARIFICATION`, `KS_CASE_BLOCKER_CLASSIFIED`, `KS_CASE_TASKS_CREATED`, `KS_CASE_WAITING_USER_OFFICIAL_ACTION`, `KS_CASE_TASK_MARKED_DONE`, `KS_CASE_RECHECK_NEEDED`, `KS_CASE_WAITING_OFFICIAL_PROCESSING`, `KS_CASE_QUERY_PACKET_READY`, `KS_CASE_USER_REVIEW_REQUIRED`, `KS_CASE_NO_RECOVERY_RULE`, `KS_CASE_CLOSED_OUTSIDE_PROTOTYPE` |
| `ks_sms_state` | `KS_SMS_NEW`, `KS_SMS_DISCLOSURE_SENT`, `KS_SMS_AWAITING_CONSENT`, `KS_SMS_ACTIVE`, `KS_SMS_AWAITING_CASE_SELECTION`, `KS_SMS_AWAITING_INTENT`, `KS_SMS_AWAITING_CONFIRMATION`, `KS_SMS_TASK_MARKED`, `KS_SMS_HELP_REQUESTED`, `KS_SMS_HANDOFF_IVR`, `KS_SMS_STOPPED`, `KS_SMS_EXPIRED`, `KS_SMS_ABUSE_LOCKED` |
| `evidence_confidence` | `VERIFIED_OFFICIAL`, `SUPPORTED_OFFICIAL`, `SUPPORTED_SECONDARY`, `PROTOTYPE_SYNTHETIC`, `UNRESOLVED` |
| `data_label` | `SYNTHETIC`, `MOCKED`, `FUTURE_AUTHORIZED_PLACEHOLDER` |
| `redaction_status` | `NOT_NEEDED`, `REDACTED`, `BLOCKED` |

### Domain Flag Enums

| field group | allowed values |
|---|---|
| `installment_period` | `APR_JUL`, `AUG_NOV`, `DEC_MAR` |
| `registration_status` | `NOT_REGISTERED`, `STARTED`, `SUBMITTED`, `BENEFICIARY_UPLOADED`, `REJECTED_SYNTHETIC` |
| `state_verification_status` | `NOT_STARTED`, `PENDING`, `APPROVED`, `DELAYED`, `REJECTED_EXCLUSION_SYNTHETIC` |
| `land_seeding_status` | `SEEDED`, `NOT_SEEDED`, `PENDING`, `FAILED`, `UNKNOWN` |
| `e_kyc_status` | `DONE`, `NOT_DONE`, `PENDING`, `FAILED`, `UNKNOWN` |
| `aadhaar_bank_status` | `MAPPER_ACTIVE`, `MAPPER_PENDING`, `NOT_LINKED`, `FAILED`, `UNKNOWN` |
| `physical_verification_status` | `NOT_REQUIRED`, `PENDING`, `CLEARED_SYNTHETIC`, `EXCLUSION_CONFIRMED_SYNTHETIC`, `UNKNOWN` |
| `payment_status` | `NOT_STARTED`, `FTO_PENDING`, `FTO_SIGNED`, `SANCTION_ISSUED`, `PFMS_PROCESSING`, `BANK_RESPONSE_PENDING`, `CREDITED_SYNTHETIC`, `RETURNED`, `REJECTED`, `FAILED`, `UNKNOWN` |

## Core Tables

### `kisan_sahayak_cases`

Case workspace owned by the prototype.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `case_id` | text | no | Primary key. Format `SYNTH-CASE-###`. |
| `case_alias` | text | no | Short non-sensitive alias such as `KS-42`. Unique. |
| `data_label` | text | no | Check equals `SYNTHETIC` for prototype. |
| `current_case_state` | text | no | Check in `ks_case_state`. |
| `linked_pmk_record_id` | text | yes | FK to `synthetic_pmk_records.pmk_record_id`. |
| `language_code` | text | no | `en`, `hi-Latn`, or reviewed future language code. |
| `disclosure_version` | text | yes | Required before `KS_CASE_DISCLOSURE_ACCEPTED`. |
| `disclosure_accepted_at` | timestamptz | yes | Null until accepted. |
| `active_failure_ids` | text[] | no | Values must exist in `failure_catalog`. |
| `unresolved_issue_ids` | text[] | no | E.g. `U-CANON-001`. |
| `current_rule_version` | text | no | FK to `rule_versions.rule_version`. |
| `created_at` | timestamptz | no | Server generated. |
| `updated_at` | timestamptz | no | Server generated. |
| `closed_at` | timestamptz | yes | Set for closed state. |

Indexes:

- Primary key: `case_id`.
- Unique: `case_alias`.
- B-tree: `(current_case_state, updated_at)`.
- GIN: `active_failure_ids`.
- Partial: `(updated_at) WHERE closed_at IS NULL`.

Constraints:

- `data_label = 'SYNTHETIC'`.
- `disclosure_accepted_at IS NOT NULL` when `current_case_state != 'KS_CASE_NEW'`.
- `closed_at IS NOT NULL` only when `current_case_state IN ('KS_CASE_CLOSED_OUTSIDE_PROTOTYPE')`.

### `synthetic_pmk_records`

Synthetic PM-KISAN-like service record.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `pmk_record_id` | text | no | Primary key. Format `SYNTH-PMK-###`. |
| `data_label` | text | no | `SYNTHETIC`. |
| `fixture_id` | text | no | Usually same as `pmk_record_id`. |
| `fixture_version` | text | no | E.g. `2026-08-18.v1`. |
| `current_pmk_state` | text | no | Check in `pmk_lifecycle_state`. |
| `state_code` | text | yes | Synthetic code such as `SYNTH-MH`; never real district/village PII. |
| `state_pilot` | text | yes | `MH` only when Maharashtra pilot is explicitly used. |
| `pilot_warning` | text | yes | Required when `state_pilot = 'MH'`. |
| `registration_status` | text | no | Domain flag enum. |
| `state_verification_status` | text | no | Domain flag enum. |
| `land_seeding_status` | text | no | Domain flag enum. |
| `e_kyc_status` | text | no | Domain flag enum. |
| `aadhaar_bank_status` | text | no | Domain flag enum. |
| `physical_verification_status` | text | no | Domain flag enum. |
| `payment_status` | text | no | Domain flag enum. |
| `synthetic_persona_id` | text | no | FK to `synthetic_personas.persona_id`. |
| `created_at` | timestamptz | no | Server generated. |
| `updated_at` | timestamptz | no | Server generated. |

Indexes:

- Primary key: `pmk_record_id`.
- Unique: `(fixture_id, fixture_version)`.
- B-tree: `(current_pmk_state)`.
- B-tree: `(state_pilot)`.

Constraints:

- No columns for Aadhaar, bank account, real phone, real land parcel, or real registration ID.
- `pilot_warning = 'Maharashtra pilot only - do not generalize nationally.'` when `state_pilot = 'MH'`.

### `synthetic_personas`

Synthetic persona metadata for demo fixtures. This table stores scenario design only; it must not represent real people or copied complaint narratives.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `persona_id` | text | no | Primary key. Format `SYNTH-PERSONA-###`. |
| `data_label` | text | no | Check equals `SYNTHETIC`. |
| `display_role` | text | no | Example: `feature-phone farmer`, `family helper`, `CSC-assisted farmer`. |
| `language_code` | text | no | `en`, `hi-Latn`, or reviewed future language code. |
| `access_constraint` | text | yes | Plain-language synthetic constraint such as `feature phone only`. |
| `synthetic_location_scope` | text | yes | Coarse demo scope only, e.g. `SYNTH-MH-PILOT`; no real village-level identifier. |
| `scenario_goal` | text | no | What the fixture demonstrates, e.g. `understand missing installment blocker`. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- Primary key: `persona_id`.
- B-tree: `(language_code)`.
- B-tree: `(data_label)`.

### `pmk_installments`

Synthetic installment/payment cycle rows.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `installment_id` | text | no | Primary key. Format `SYNTH-INST-###`. |
| `pmk_record_id` | text | no | FK to `synthetic_pmk_records`. |
| `installment_period` | text | no | `APR_JUL`, `AUG_NOV`, `DEC_MAR`. |
| `benefit_year` | integer | no | Synthetic display year. |
| `amount_inr` | integer | no | Check equals `2000` for PM-KISAN fixture. |
| `payment_status` | text | no | Domain flag enum. |
| `fto_status` | text | no | `NOT_READY`, `PENDING`, `SIGNED`. |
| `sanction_status` | text | no | `NOT_ISSUED`, `ISSUED`. |
| `mock_bank_return_reason` | text | yes | E.g. `ACCOUNT_DORMANT`; only if `payment_status` is failed/returned. |
| `credited_at` | timestamptz | yes | Synthetic only. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- Unique: `(pmk_record_id, benefit_year, installment_period)`.
- B-tree: `(payment_status, created_at)`.

### `pmk_status_snapshots`

Immutable normalized status snapshots.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `snapshot_id` | text | no | Primary key. |
| `case_id` | text | no | FK to `kisan_sahayak_cases`. |
| `pmk_record_id` | text | no | FK to `synthetic_pmk_records`. |
| `snapshot_label` | text | no | `SYNTHETIC`. |
| `status_hash` | text | no | Hash of normalized status payload. |
| `normalized_payload` | jsonb | no | Contains synthetic status only. |
| `redaction_status` | text | no | Usually `NOT_NEEDED`; `BLOCKED` for rejected input. |
| `source_adapter_id` | text | no | `mockPmkisanStatus` or fixture loader. |
| `captured_at` | timestamptz | no | Server generated. |

Indexes:

- Unique: `(case_id, status_hash)`.
- B-tree: `(pmk_record_id, captured_at DESC)`.
- GIN: `normalized_payload`.

Constraints:

- JSON must include `record_label = "SYNTHETIC"`.
- Raw OCR text from real screenshots is not allowed. Store only redacted/synthetic normalized payload.

### `failure_catalog`

Canonical failure metadata copied from `06_FAILURE_MODE_DATABASE.md`.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `failure_id` | text | no | Primary key. `PMK-F001` through `PMK-F015`. |
| `failure_name` | text | no | Canonical name. |
| `default_actor_id` | text | no | Canonical `ACT_*`. |
| `evidence_confidence` | text | no | Check in confidence enum. |
| `canonical_source_file` | text | no | `06_FAILURE_MODE_DATABASE.md`. |
| `claim_refs` | text[] | no | Claim IDs such as `03:C-PMK-017`. |
| `allowed_for_deterministic_rule` | boolean | no | True only where source firewall allows. |

Indexes:

- Primary key: `failure_id`.
- B-tree: `(default_actor_id)`.

### `case_failures`

Many-to-many link between a case and its active or historical failures.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `case_failure_id` | text | no | Primary key. |
| `case_id` | text | no | FK. |
| `failure_id` | text | no | FK to `failure_catalog`. |
| `status` | text | no | `ACTIVE`, `RESOLVED_SYNTHETIC`, `SUPERSEDED`, `EXPLAINED_NO_RECOVERY`. |
| `confidence` | text | no | Evidence confidence. |
| `source_snapshot_id` | text | yes | FK to snapshot that caused classification. |
| `rule_id` | text | no | Rule that emitted classification. |
| `created_at` | timestamptz | no | Server generated. |
| `resolved_at` | timestamptz | yes | Synthetic resolution time. |

Indexes:

- Unique active: `(case_id, failure_id) WHERE status = 'ACTIVE'`.
- B-tree: `(failure_id, status)`.

### `case_tasks`

Actor-routed task ledger.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `task_id` | text | no | Primary key. |
| `case_id` | text | no | FK. |
| `failure_id` | text | no | FK. |
| `actor_id` | text | no | Canonical `ACT_*`. |
| `task_type` | text | no | `EKYC_ROUTE`, `BANK_NPCI_MAPPING`, `LAND_SEEDING`, `PAYMENT_WAIT`, `GRIEVANCE_PACKET`, etc. |
| `title` | text | no | Safe display text. |
| `instruction` | text | no | Must include boundary/cannot-do copy. |
| `evidence_basis` | text | no | Confidence enum. |
| `claim_refs` | text[] | no | Source traceability. |
| `not_allowed_copy` | text | no | Explicit forbidden implication. |
| `status` | text | no | `OPEN`, `MARKED_DONE_BY_USER`, `WAITING_OFFICIAL_PROCESSING`, `SUPERSEDED`, `CLOSED`. |
| `task_revision` | integer | no | Starts at 1. |
| `idempotency_key` | text | no | Unique semantic key. |
| `created_at` | timestamptz | no | Server generated. |
| `updated_at` | timestamptz | no | Server generated. |

Indexes:

- Unique: `idempotency_key`.
- Unique active semantic: `(case_id, failure_id, actor_id, task_type, task_revision)`.
- B-tree: `(case_id, status)`.
- B-tree: `(actor_id, status)`.

Constraints:

- A task with `status = MARKED_DONE_BY_USER` is not official confirmation.
- No task instruction may ask for prohibited identifiers.

### `task_status_history`

Audit trail for task status changes.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `task_history_id` | text | no | Primary key. |
| `task_id` | text | no | FK. |
| `from_status` | text | yes | Null for first status. |
| `to_status` | text | no | New task status. |
| `event_id` | text | no | FK to `workflow_events`. |
| `changed_by_actor_id` | text | no | Usually `ACT_FARMER_OR_HELPER` or system. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- B-tree: `(task_id, created_at)`.

### `workflow_events`

Append-only event ledger for all state machines.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `event_id` | text | no | Primary key. |
| `case_id` | text | yes | FK where applicable. |
| `event_type` | text | no | Registered upper snake case. |
| `state_machine` | text | no | `PMK_LIFECYCLE`, `KS_CASE`, `KS_SMS`, `SMS_DELIVERY`, `ADAPTER`, `SAFETY`. |
| `from_state` | text | yes | State before event. |
| `to_state` | text | yes | State after event. |
| `actor_id` | text | no | Canonical actor or `SYSTEM`. |
| `payload_hash` | text | no | Hash of redacted payload. |
| `payload_redacted` | jsonb | yes | Redacted/synthetic payload. |
| `redaction_status` | text | no | `NOT_NEEDED`, `REDACTED`, or `BLOCKED`. |
| `evidence_refs` | text[] | no | Claim/source refs. |
| `confidence` | text | no | Confidence enum. |
| `rule_version` | text | yes | FK. |
| `idempotency_key` | text | no | Unique if event should be exactly-once. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- Primary key: `event_id`.
- Unique: `idempotency_key`.
- B-tree: `(case_id, created_at)`.
- B-tree: `(event_type, created_at)`.
- B-tree: `(state_machine, created_at)`.
- GIN: `evidence_refs`.

Constraints:

- Append-only. No updates except a narrow operational column like processing metadata if added later.
- `payload_redacted` cannot contain prohibited raw identifiers.

### `mock_adapter_calls`

Adapter call audit with idempotency and synthetic/future labeling.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `adapter_call_id` | text | no | Primary key. |
| `case_id` | text | yes | FK. |
| `adapter_id` | text | no | `mockPmkisanStatus`, `mockEkyc`, etc. |
| `adapter_label` | text | no | `MOCKED` or `FUTURE_AUTHORIZED_PLACEHOLDER`. |
| `operation` | text | no | e.g. `getStatus`, `markComplete`. |
| `request_hash` | text | no | Hash only. |
| `response_hash` | text | yes | Hash only. |
| `idempotency_key` | text | no | Unique. |
| `result_status` | text | no | `OK`, `REPLAYED`, `BLOCKED`, `FAILED_SYNTHETIC`. |
| `error_code` | text | yes | `KS_ERR_*`. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- Unique: `idempotency_key`.
- B-tree: `(adapter_id, created_at)`.
- B-tree: `(result_status, created_at)`.

## Evidence And Packet Tables

### `evidence_items`

Synthetic evidence metadata only.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `evidence_id` | text | no | Primary key. |
| `case_id` | text | no | FK. |
| `data_label` | text | no | `SYNTHETIC`. |
| `evidence_type` | text | no | `STATUS_SCREENSHOT_SYNTHETIC`, `BANK_ACK_SYNTHETIC`, `LAND_7_12_SUMMARY_SYNTHETIC`, `LAND_8A_SUMMARY_SYNTHETIC`, `MUTATION_SUMMARY_SYNTHETIC`, `USER_NOTE_REDACTED`. |
| `storage_uri` | text | yes | Only for synthetic assets. |
| `content_hash` | text | no | Hash of redacted/synthetic content. |
| `redaction_status` | text | no | Must not be `NOT_NEEDED` if input came from user text. |
| `ai_readability_score` | numeric | yes | Synthetic doc OCR confidence if used. |
| `summary_redacted` | text | yes | No real identifiers. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- B-tree: `(case_id, evidence_type)`.
- Unique: `(case_id, content_hash)`.

Constraints:

- Reject evidence if `redaction_status = BLOCKED`.
- Real document images are out of scope; the demo uses bundled synthetic assets.

### `query_packets`

Draft packets only; never filed.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `packet_id` | text | no | Primary key. Format `SYNTH-PACKET-###`. |
| `case_id` | text | no | FK. |
| `packet_label` | text | no | Must include `SYNTHETIC DRAFT ONLY - NOT FILED`. |
| `packet_version` | integer | no | Starts at 1. |
| `failure_ids` | text[] | no | Canonical failure IDs. |
| `evidence_hash` | text | no | Hash of included redacted/synthetic facts. |
| `packet_payload` | jsonb | no | Synthetic facts and source refs only. |
| `requires_user_review` | boolean | no | Always true. |
| `filed_status` | text | no | Check equals `NOT_FILED_IN_PROTOTYPE`. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- Unique: `(case_id, packet_version)`.
- Unique: `(case_id, evidence_hash, packet_version)`.

Constraints:

- `filed_status = 'NOT_FILED_IN_PROTOTYPE'`.
- Packet payload must include the independent prototype disclosure.

### `ai_explanations`

LLM or rules-generated explanation audit.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `ai_explanation_id` | text | no | Primary key. |
| `case_id` | text | no | FK. |
| `prompt_type` | text | no | `STATUS_EXPLANATION`, `TASK_EXPLANATION`, `PACKET_DRAFT`, `TRANSLATION_DRAFT`. |
| `input_hash` | text | no | Hash of redacted input. |
| `output_redacted` | text | no | Safe output. |
| `model_label` | text | yes | Model metadata if used. |
| `cited_claim_refs` | text[] | no | Claim/source refs. |
| `confidence` | text | no | Evidence confidence. |
| `review_required` | boolean | no | True for packet and low-confidence outputs. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- B-tree: `(case_id, created_at)`.
- GIN: `cited_claim_refs`.

Constraints:

- No raw sensitive input in prompt/output fields.
- AI output cannot be the sole source for deterministic `PMK-F###` classification.

## SMS Simulator And Notification Tables

### `sms_contacts`

Stores demo contact hashes only.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `phone_hash` | text | no | Primary key. No raw phone. |
| `contact_label` | text | no | `SYNTHETIC_SMS_CONTACT`. |
| `language_code` | text | no | `en`, `hi-Latn`, etc. |
| `opt_in_status` | text | no | `NOT_REQUESTED`, `PENDING`, `OPTED_IN`, `OPTED_OUT`. |
| `opt_in_source` | text | yes | `WEB_DEMO`, `INBOUND_SIMULATOR`, `ALLOWLIST_TEST`. |
| `opt_in_at` | timestamptz | yes | Timestamp. |
| `opt_out_at` | timestamptz | yes | Timestamp. |
| `suppression_reason` | text | yes | `STOP`, `ABUSE`, `CONSENT_REVOKED`. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- Primary key: `phone_hash`.
- B-tree: `(opt_in_status)`.

Constraints:

- No raw phone number.
- Prototype sends only to simulator or team-owned allowlist.

### `sms_sessions`

| column | type | null | constraints / notes |
|---|---|---:|---|
| `sms_session_id` | text | no | Primary key. |
| `phone_hash` | text | no | FK. |
| `case_id` | text | yes | FK. |
| `case_alias` | text | yes | Non-sensitive. |
| `current_sms_state` | text | no | Check in `ks_sms_state`. |
| `expires_at` | timestamptz | no | 30-minute command session default. |
| `last_inbound_at` | timestamptz | yes | Timestamp. |
| `last_outbound_at` | timestamptz | yes | Timestamp. |
| `unknown_command_count` | integer | no | Default 0. |
| `rate_limit_bucket` | text | no | Synthetic bucket key. |

Indexes:

- B-tree: `(phone_hash, current_sms_state)`.
- B-tree: `(expires_at)`.

### `sms_messages`

| column | type | null | constraints / notes |
|---|---|---:|---|
| `sms_message_id` | text | no | Primary key. |
| `sms_session_id` | text | no | FK. |
| `provider` | text | no | `simulator`, `exotel_demo`, etc. |
| `provider_message_id` | text | no | Provider/simulator ID. |
| `direction` | text | no | `INBOUND`, `OUTBOUND`. |
| `template_id` | text | yes | Required for outbound. |
| `rendered_body_hash` | text | no | Hash only. |
| `segment_count` | integer | no | Estimate/provider value. |
| `delivery_state` | text | no | `QUEUED`, `SUBMITTED`, `SENT_TO_CARRIER`, `DELIVERED`, `FAILED`, `UNDELIVERED`, `BLOCKED_DLT`, `BLOCKED_DND`, `EXPIRED`. |
| `parsed_intent` | text | yes | Inbound only. |
| `safety_result` | text | no | `PASS`, `REDACTED`, `BLOCKED`. |
| `created_at` | timestamptz | no | Server generated. |
| `updated_at` | timestamptz | no | Server generated. |

Indexes:

- Unique: `(provider, provider_message_id, direction)`.
- B-tree: `(sms_session_id, created_at)`.
- B-tree: `(delivery_state, updated_at)`.

Constraints:

- Outbound messages must reference a template ID.
- Delivery state updates must be monotonic.

### `sms_webhook_events`

| column | type | null | constraints / notes |
|---|---|---:|---|
| `sms_webhook_event_id` | text | no | Primary key. |
| `provider` | text | no | Provider/simulator. |
| `provider_event_id` | text | no | Provider event ID. |
| `provider_message_id` | text | yes | Links to message. |
| `event_type` | text | no | `INBOUND_RECEIVED`, `DELIVERY_CALLBACK`, etc. |
| `raw_payload_hash` | text | no | Hash only. |
| `idempotency_status` | text | no | `PROCESSED`, `DUPLICATE_REPLAYED`, `REJECTED_PAYLOAD_MISMATCH`. |
| `received_at` | timestamptz | no | Server generated. |
| `processed_at` | timestamptz | yes | Set after processing. |

Indexes:

- Unique: `(provider, provider_event_id)`.
- B-tree: `(provider_message_id, received_at)`.

## Rules And Source Provenance

### `rule_versions`

| column | type | null | constraints / notes |
|---|---|---:|---|
| `rule_version` | text | no | Primary key. |
| `source_freeze` | text | no | E.g. `wave3-agent09-2026-08-18`. |
| `based_on_files` | text[] | no | Includes `05`, `06`, `12`. |
| `created_at` | timestamptz | no | Server generated. |
| `is_active` | boolean | no | One active version. |

Indexes:

- Unique partial: `is_active WHERE is_active = true`.

### `rule_evaluations`

| column | type | null | constraints / notes |
|---|---|---:|---|
| `rule_evaluation_id` | text | no | Primary key. |
| `case_id` | text | no | FK. |
| `rule_version` | text | no | FK. |
| `rule_id` | text | no | E.g. `RULE-PMK-EKYC-001`. |
| `status_hash` | text | no | Input snapshot hash. |
| `emitted_failure_ids` | text[] | no | Canonical failures. |
| `emitted_event_types` | text[] | no | Events emitted. |
| `confidence` | text | no | Confidence enum. |
| `claim_refs` | text[] | no | Source refs. |
| `idempotency_key` | text | no | `case_id + status_hash + rule_version`. |
| `created_at` | timestamptz | no | Server generated. |

Indexes:

- Unique: `idempotency_key`.
- B-tree: `(case_id, rule_version)`.
- GIN: `emitted_failure_ids`.

### `source_claim_refs`

Minimal registry for citations used in rules/output.

| column | type | null | constraints / notes |
|---|---|---:|---|
| `claim_ref` | text | no | Primary key, e.g. `03:C-PMK-017`. |
| `claim_class` | text | no | `OFFICIAL_FACT`, `INFERENCE`, `DESIGN_DECISION`, etc. |
| `confidence` | text | no | Protocol confidence. |
| `source_file` | text | no | Artifact file path. |
| `implementation_consequence` | text | no | Summary. |

Indexes:

- B-tree: `(confidence, claim_class)`.

## API Idempotency Table

### `api_idempotency_keys`

| column | type | null | constraints / notes |
|---|---|---:|---|
| `idempotency_key` | text | no | Primary key. |
| `operation` | text | no | API operation name. |
| `case_id` | text | yes | FK when available. |
| `request_hash` | text | no | Hash of redacted request. |
| `response_hash` | text | yes | Hash of stored response. |
| `status` | text | no | `IN_PROGRESS`, `COMPLETED`, `FAILED`, `REPLAYED`. |
| `expires_at` | timestamptz | no | Retention window. |
| `created_at` | timestamptz | no | Server generated. |
| `updated_at` | timestamptz | no | Server generated. |

Indexes:

- Primary key: `idempotency_key`.
- B-tree: `(case_id, operation)`.
- B-tree: `(expires_at)`.

Constraint:

- If a repeated key has a different `request_hash`, return `KS_ERR_DUPLICATE_IDEMPOTENCY_KEY`.

## Security And Privacy Constraints

Hard prohibited storage fields:

- `aadhaar_number`
- `pan`
- `bank_account_number`
- `ifsc` combined with account
- `otp`
- `password`
- `real_phone_number`
- `pmkisan_registration_number`
- `beneficiary_id`
- `payment_reference_number`
- `land_survey_number`
- `grievance_number`
- raw real screenshot OCR text

Required data controls:

- Hash phone numbers before persistence if real-phone allowlisted testing is used.
- Store only synthetic assets or redacted summaries for evidence.
- Persist `redaction_status` for every user-provided payload.
- Emit `SENSITIVE_INPUT_BLOCKED` when prohibited patterns are detected.
- Keep audit records append-only.

## Key Constraints Summary

| constraint | table | rationale |
|---|---|---|
| One active task per `case_id + failure_id + actor_id + task_type + rule_version`. | `case_tasks` | Prevent duplicate tasks on repeated diagnosis. |
| One status snapshot per `case_id + status_hash`. | `pmk_status_snapshots` | Idempotent fixture import. |
| One diagnosis per `case_id + status_hash + rule_version`. | `rule_evaluations` | Idempotent rule engine. |
| One packet per `case_id + evidence_hash + packet_template_version + rule_version`. | `query_packets` plus `api_idempotency_keys` | Prevent duplicate packet drafts. |
| One inbound SMS process per provider message ID. | `sms_messages`, `sms_webhook_events` | Exactly-once command application. |
| Delivery state monotonic. | `sms_messages` | Avoid late callbacks downgrading delivered messages. |
| No packet can be marked filed. | `query_packets` | Prototype does not file grievances. |
| All demo PM-KISAN records are synthetic. | `synthetic_pmk_records` | Protocol boundary. |

## Query Patterns

| use case | primary indexes |
|---|---|
| Load active case dashboard | `kisan_sahayak_cases(case_id)`, `case_tasks(case_id,status)`, `case_failures(case_id,status)` |
| Re-run diagnosis safely | `pmk_status_snapshots(case_id,status_hash)`, `rule_evaluations(idempotency_key)` |
| Show case timeline | `workflow_events(case_id,created_at)` |
| Show payment lifecycle | `pmk_installments(pmk_record_id, benefit_year, installment_period)` |
| Find duplicate task attempt | `case_tasks(idempotency_key)` |
| Process SMS inbound replay | `sms_messages(provider,provider_message_id,direction)` |
| Monitor blocked sensitive input | `workflow_events(event_type,created_at)` with `SENSITIVE_INPUT_BLOCKED` |

## Retention

Prototype retention:

- Synthetic fixture data: retain for repository/demo life.
- Workflow events: retain for audit/debugging.
- SMS simulator messages: retain hashes and template IDs; raw body is not needed.
- Blocked sensitive input: retain only event metadata and hash, not raw content.
- Synthetic uploaded files: retain only bundled sample assets or generated mock documents.

Production retention would require legal review, consent, deletion policy, and official integration-specific obligations before any real user data exists.
