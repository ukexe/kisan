# Synthetic Data Specification

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file defines the synthetic data strategy for Kisan Sahayak. It creates safe PM-KISAN-like demo records, personas, mock status snapshots, mock payment events, synthetic land/bank/eKYC evidence, SMS sessions, and grievance packet inputs.

Synthetic data must be obviously fake. It must not be generated from real farmers, real public complaints, real beneficiary status pages, real Aadhaar, real bank data, real phone numbers, real land records, or realistic copies of official documents.

## Synthetic Data Rules

| rule | requirement |
|---|---|
| Visible label | Every fixture, status card, screenshot, packet, and adapter response includes `SYNTHETIC` or `MOCKED`. |
| No real identifiers | Do not store or display real Aadhaar, PAN, bank account, IFSC plus account, phone, PM-KISAN registration, beneficiary, payment, land survey, or grievance IDs. |
| No realistic sensitive format | Do not use valid-looking 12-digit Aadhaar, real IFSC, real bank account length, real PM-KISAN registration pattern, real phone, or actual village-level combinations. |
| Canonical IDs | Use `SYNTH-PMK-###`, `SYNTH-CASE-###`, `SYNTH-TASK-###`, `SYNTH-PACKET-###`. |
| Canonical failures | Use `PMK-F001` through `PMK-F015` from `06_FAILURE_MODE_DATABASE.md`. |
| Canonical states | Use `PMK_LIFECYCLE_*`, `KS_CASE_*`, and `KS_SMS_*` from `05_PMKISAN_STATE_MACHINE.md`. |
| Evidence labels | User-evidence-inspired scenarios must be labeled scenario inspiration only; deterministic transitions use official-source-backed claims or `PROTOTYPE_SYNTHETIC`. |
| State-specific caution | Maharashtra pilot fixtures must show `Maharashtra pilot only - do not generalize nationally.` |

## Safe Identifier Formats

Use these patterns:

| object | safe pattern | example |
|---|---|---|
| PM-KISAN synthetic record | `SYNTH-PMK-###` | `SYNTH-PMK-001` |
| Case | `SYNTH-CASE-###` | `SYNTH-CASE-001` |
| Case alias | `KS-##` | `KS-42` |
| Task | `SYNTH-TASK-###` | `SYNTH-TASK-001` |
| Packet | `SYNTH-PACKET-###` | `SYNTH-PACKET-005-A` |
| Evidence | `SYNTH-EVID-###` | `SYNTH-EVID-002` |
| Synthetic Aadhaar display | non-numeric placeholder | `AADHAAR-SYNTHETIC-NOT-A-REAL-ID` |
| Synthetic bank display | non-account placeholder | `BANK-SYNTHETIC-DBT-ROUTE` |
| Synthetic phone display | hash/alias only | `PHONE-HASH-DEMO-01` |
| Synthetic land display | non-real token | `LAND-SYNTH-MH-LOT-A` |
| Synthetic grievance display | draft-only token | `SYNTH-DRAFT-NOT-FILED` |

Do not use masked real-looking strings such as `XXXX-XXXX-1234` for Aadhaar or bank unless the string is explicitly marked as invalid demo text. Prefer non-numeric placeholders.

## Fixture Matrix

| fixture_id | case_id | title | canonical failures | starting PMK state | expected task actors |
|---|---|---|---|---|---|
| `SYNTH-PMK-001` | `SYNTH-CASE-001` | eKYC missing plus bank/NPCI mapper pending | `PMK-F001`, `PMK-F003` | `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING` | `ACT_CSC_OR_ASSISTED_CHANNEL`, `ACT_BANK_NPCI` |
| `SYNTH-PMK-002` | `SYNTH-CASE-002` | Maharashtra pilot land seeding pending | `PMK-F002` | `PMK_LIFECYCLE_LAND_SEEDING_PENDING` | `ACT_MH_REVENUE_AGRI_PILOT`, `ACT_STATE_UT_LOCAL_OFFICE` |
| `SYNTH-PMK-003` | `SYNTH-CASE-003` | Payment returned because account cannot receive DBT | `PMK-F005`, `PMK-F010` | `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` | `ACT_BANK_NPCI`, `ACT_STATE_UT_LOCAL_OFFICE` |
| `SYNTH-PMK-004` | `SYNTH-CASE-004` | Suspected exclusion pending physical verification | `PMK-F007` | `PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING` | `ACT_STATE_UT_LOCAL_OFFICE` |
| `SYNTH-PMK-005` | `SYNTH-CASE-005` | FTO/payment pending then unresolved query packet | `PMK-F009`, `PMK-F015` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | `ACT_DACFW_PMK_PROGRAM`, `ACT_PFMS`, `ACT_GRIEVANCE_CHANNEL` |
| `SYNTH-PMK-006` | `SYNTH-CASE-006` | Payment success but credit not visible in expected account | `PMK-F012` | `PMK_LIFECYCLE_PAYMENT_CREDITED` | `ACT_BANK_NPCI`, `ACT_GRIEVANCE_CHANNEL` |

## Persona Strategy

Personas should be narrative shells without real identity facts.

Allowed fields:

- `persona_id`
- `display_role`: farmer, family helper, assisted helper.
- `language_preference`: English, Roman Hindi, future reviewed language.
- `access_constraint`: shared phone, low bandwidth, needs CSC, needs family helper.
- `synthetic_location_scope`: broad synthetic state label only.
- `scenario_goal`: payment stopped, eKYC help, bank mapping, land seeding, grievance packet.

Disallowed fields:

- real name,
- real address,
- real village/district tied to individual story,
- real phone,
- Aadhaar,
- bank account,
- actual land/survey numbers,
- real PM-KISAN or grievance references.

Example:

```json
{
  "persona_id": "SYNTH-PERSONA-001",
  "data_label": "SYNTHETIC",
  "display_role": "farmer_family_helper",
  "language_preference": "en",
  "access_constraint": "shared_phone_and_csc_help",
  "synthetic_location_scope": "SYNTH-MH",
  "scenario_goal": "Understand why April-July installment is stopped",
  "disclaimer": "Independent hackathon prototype - not an official government service."
}
```

## Full Fixture Payloads

### `SYNTH-PMK-001`: eKYC And Bank/NPCI Mapper

```json
{
  "record_label": "SYNTHETIC",
  "pmk_record_id": "SYNTH-PMK-001",
  "case_id": "SYNTH-CASE-001",
  "case_alias": "KS-42",
  "fixture_version": "2026-08-18.v1",
  "current_pmk_state": "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING",
  "installment_period": "APR_JUL",
  "installment_amount_inr": 2000,
  "flags": {
    "registration_status": "BENEFICIARY_UPLOADED",
    "state_verification_status": "APPROVED",
    "land_seeding_status": "SEEDED",
    "e_kyc_status": "NOT_DONE",
    "aadhaar_bank_status": "MAPPER_PENDING",
    "physical_verification_status": "NOT_REQUIRED",
    "payment_status": "NOT_STARTED"
  },
  "active_failure_ids": ["PMK-F001", "PMK-F003"],
  "claim_refs": ["03:C-PMK-017", "03:C-PMK-018", "06:PMK-F001", "06:PMK-F003"],
  "expected_tasks": [
    {
      "failure_id": "PMK-F001",
      "actor_id": "ACT_CSC_OR_ASSISTED_CHANNEL",
      "task_type": "EKYC_ROUTE",
      "title": "Complete official eKYC route outside this demo"
    },
    {
      "failure_id": "PMK-F003",
      "actor_id": "ACT_BANK_NPCI",
      "task_type": "BANK_NPCI_MAPPING",
      "title": "Ask bank about Aadhaar DBT/NPCI mapper update"
    }
  ]
}
```

Mock transition path:

```text
KS_CASE_DISCLOSURE_ACCEPTED
  -> SYNTHETIC_STATUS_IMPORTED
  -> DIAGNOSIS_REQUESTED
  -> BLOCKER_CLASSIFIED PMK-F001 + PMK-F003
  -> TASKS_GENERATED
  -> USER_MARKED_TASK_DONE for eKYC
  -> OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC
  -> USER_MARKED_TASK_DONE for bank mapper
  -> BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC
  -> PREREQUISITES_VERIFIED
  -> PAYMENT_CYCLE_OPENED
```

### `SYNTH-PMK-002`: Maharashtra Land Seeding Pilot

```json
{
  "record_label": "SYNTHETIC",
  "pmk_record_id": "SYNTH-PMK-002",
  "case_id": "SYNTH-CASE-002",
  "case_alias": "KS-77",
  "fixture_version": "2026-08-18.v1",
  "state_scope": {
    "state_code": "SYNTH-MH",
    "state_pilot": "MH",
    "pilot_warning": "Maharashtra pilot only - do not generalize nationally."
  },
  "current_pmk_state": "PMK_LIFECYCLE_LAND_SEEDING_PENDING",
  "installment_period": "APR_JUL",
  "flags": {
    "registration_status": "BENEFICIARY_UPLOADED",
    "state_verification_status": "PENDING",
    "land_seeding_status": "PENDING",
    "e_kyc_status": "DONE",
    "aadhaar_bank_status": "MAPPER_ACTIVE",
    "physical_verification_status": "NOT_REQUIRED",
    "payment_status": "NOT_STARTED"
  },
  "active_failure_ids": ["PMK-F002"],
  "mock_land_packet": {
    "mock_7_12_summary_id": "SYNTH-EVID-MH-7-12-001",
    "mock_8a_summary_id": "SYNTH-EVID-MH-8A-001",
    "mock_mutation_summary_id": "SYNTH-EVID-MH-MUT-001",
    "all_documents_label": "SYNTHETIC DEMO DATA"
  },
  "claim_refs": ["03:C-PMK-006", "03:C-PMK-007", "03:C-PMK-017", "_work:agent04:C-PMK-407", "_work:agent04:C-PMK-410"]
}
```

Mock transition path:

```text
LAND_SEEDING_MISSING
  -> KS_CASE_TASKS_CREATED
  -> KS_CASE_WAITING_USER_OFFICIAL_ACTION
  -> USER_MARKED_TASK_DONE
  -> OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC
  -> PMK_LIFECYCLE_PENDING_STATE_VERIFICATION
  -> STATE_VERIFICATION_APPROVED
  -> PMK_LIFECYCLE_PREREQUISITES_VERIFIED
```

### `SYNTH-PMK-003`: Payment Returned, Account Cannot Receive DBT

```json
{
  "record_label": "SYNTHETIC",
  "pmk_record_id": "SYNTH-PMK-003",
  "case_id": "SYNTH-CASE-003",
  "case_alias": "KS-18",
  "fixture_version": "2026-08-18.v1",
  "current_pmk_state": "PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED",
  "installment_period": "APR_JUL",
  "flags": {
    "registration_status": "BENEFICIARY_UPLOADED",
    "state_verification_status": "APPROVED",
    "land_seeding_status": "SEEDED",
    "e_kyc_status": "DONE",
    "aadhaar_bank_status": "MAPPER_ACTIVE",
    "physical_verification_status": "NOT_REQUIRED",
    "payment_status": "RETURNED"
  },
  "mock_payment": {
    "fto_status": "SIGNED",
    "sanction_status": "ISSUED",
    "mock_bank_return_reason": "ACCOUNT_DORMANT",
    "mock_return_reason_label": "MOCKED APB/PFMS-inspired reason, not a real PM-KISAN response"
  },
  "active_failure_ids": ["PMK-F005", "PMK-F010"],
  "claim_refs": ["06:PMK-F005", "06:PMK-F010", "06:C-DBT-013", "06:C-PMK-004"]
}
```

Mock transition path:

```text
BANK_RESPONSE_FAILED
  -> PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED
  -> FAILED_TXN_SENT_TO_STATE
  -> PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING
  -> REPROCESSING_SUCCESS_SYNTHETIC or REPROCESSING_STALLED_SYNTHETIC
```

### `SYNTH-PMK-004`: Physical Verification Pending

```json
{
  "record_label": "SYNTHETIC",
  "pmk_record_id": "SYNTH-PMK-004",
  "case_id": "SYNTH-CASE-004",
  "case_alias": "KS-64",
  "fixture_version": "2026-08-18.v1",
  "current_pmk_state": "PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING",
  "installment_period": "AUG_NOV",
  "flags": {
    "registration_status": "BENEFICIARY_UPLOADED",
    "state_verification_status": "APPROVED",
    "land_seeding_status": "SEEDED",
    "e_kyc_status": "DONE",
    "aadhaar_bank_status": "MAPPER_ACTIVE",
    "physical_verification_status": "PENDING",
    "payment_status": "NOT_STARTED"
  },
  "synthetic_hold_reason": "DUPLICATE_FAMILY_REVIEW_SYNTHETIC",
  "active_failure_ids": ["PMK-F007"],
  "claim_refs": ["03:C-PMK-008", "06:PMK-F007"]
}
```

Expected behavior:

- Create evidence/official verification task.
- Do not tell the user eKYC or bank action alone can clear the hold.
- Do not determine eligibility.
- Offer query packet only if unresolved or user requests.

### `SYNTH-PMK-005`: Payment Pending Then Query Packet

```json
{
  "record_label": "SYNTHETIC",
  "pmk_record_id": "SYNTH-PMK-005",
  "case_id": "SYNTH-CASE-005",
  "case_alias": "KS-93",
  "fixture_version": "2026-08-18.v1",
  "current_pmk_state": "PMK_LIFECYCLE_BANK_RESPONSE_PENDING",
  "installment_period": "DEC_MAR",
  "flags": {
    "registration_status": "BENEFICIARY_UPLOADED",
    "state_verification_status": "APPROVED",
    "land_seeding_status": "SEEDED",
    "e_kyc_status": "DONE",
    "aadhaar_bank_status": "MAPPER_ACTIVE",
    "physical_verification_status": "NOT_REQUIRED",
    "payment_status": "BANK_RESPONSE_PENDING"
  },
  "mock_timer": {
    "timer_id": "TMR_DBT_RESPONSE_WINDOW",
    "timer_basis": "Generic DBT T+4 working days context, not PM-KISAN guarantee",
    "synthetic_elapsed_bucket": "BEYOND_DEMO_WAIT"
  },
  "active_failure_ids": ["PMK-F009"],
  "next_failure_if_unresolved": "PMK-F015",
  "claim_refs": ["06:PMK-F009", "06:PMK-F015", "03:C-PMK-022", "03:C-PMK-023"]
}
```

Expected behavior:

- Before timer: wait/recheck task.
- After synthetic unresolved timer or user request: draft packet with `PMK-F015`.
- Never file the packet.

### `SYNTH-PMK-006`: Success But Credit Not Visible

```json
{
  "record_label": "SYNTHETIC",
  "pmk_record_id": "SYNTH-PMK-006",
  "case_id": "SYNTH-CASE-006",
  "case_alias": "KS-11",
  "fixture_version": "2026-08-18.v1",
  "current_pmk_state": "PMK_LIFECYCLE_PAYMENT_CREDITED",
  "installment_period": "APR_JUL",
  "flags": {
    "registration_status": "BENEFICIARY_UPLOADED",
    "state_verification_status": "APPROVED",
    "land_seeding_status": "SEEDED",
    "e_kyc_status": "DONE",
    "aadhaar_bank_status": "MAPPER_ACTIVE",
    "physical_verification_status": "NOT_REQUIRED",
    "payment_status": "CREDITED_SYNTHETIC"
  },
  "user_visible_story": {
    "reported_issue": "Credit not visible in expected account",
    "safe_interpretation": "Generic DBT sources support a latest-mapped-bank possibility, but this is tentative for PM-KISAN and synthetic only."
  },
  "active_failure_ids": ["PMK-F012"],
  "claim_refs": ["06:PMK-F012", "06:C-DBT-014"]
}
```

Expected behavior:

- Explain uncertainty.
- Suggest official confirmation through bank/PM-KISAN channel.
- Draft packet only if contradiction remains unresolved.

## Synthetic Evidence Assets

| evidence type | allowed content | label |
|---|---|---|
| Mock PM-KISAN status screenshot | Fixture flags, failure IDs, state labels, watermark. | `SYNTHETIC DEMO DATA` |
| Mock bank acknowledgement | Non-account text: "DBT mapper update requested"; no real bank branch or account. | `SYNTHETIC BANK ACK` |
| Mock PFMS/APB return | Reason family such as `ACCOUNT_DORMANT`; never a real return code copied from a person. | `MOCKED PAYMENT RETURN` |
| Mock 7/12 summary | Generic land-record concept for Maharashtra pilot; no real survey/village. | `SYNTHETIC MH LAND SUMMARY` |
| Mock 8A summary | Generic landholder summary; no real holdings. | `SYNTHETIC MH LAND SUMMARY` |
| Mock mutation summary | Generic inheritance/mutation concept; no legal advice. | `SYNTHETIC MUTATION SUMMARY` |
| Grievance packet | Synthetic timeline and placeholders. | `SYNTHETIC DRAFT ONLY - NOT FILED` |

## Synthetic Status Screenshot Text

The UI can render this as a fake status card:

```text
SYNTHETIC DEMO DATA - NOT PM-KISAN
Case: KS-42
Synthetic record: SYNTH-PMK-001
Installment: April-July demo installment, Rs. 2,000

Land seeding: YES
eKYC: NOT DONE
Aadhaar-bank / NPCI mapper: PENDING
Physical verification: NOT REQUIRED
Payment: NOT STARTED

Kisan Sahayak diagnosis:
PMK-F001 eKYC missing
PMK-F003 Aadhaar not mapped to bank / NPCI mapper missing

Independent hackathon prototype - not an official government service.
Do not enter real Aadhaar, bank, PM-KISAN, phone, land, or grievance details.
```

## Synthetic Grievance Packet Payload

```json
{
  "packet_id": "SYNTH-PACKET-005-A",
  "packet_label": "SYNTHETIC DRAFT ONLY - NOT FILED",
  "case_alias": "KS-93",
  "installment_period": "DEC_MAR",
  "failure_ids": ["PMK-F015"],
  "timeline": [
    {
      "event": "SYNTHETIC_STATUS_IMPORTED",
      "summary": "Demo status showed all visible prerequisites complete but payment response pending."
    },
    {
      "event": "TIMER_RECHECK_DUE",
      "summary": "Synthetic wait period elapsed; no live status was checked."
    }
  ],
  "completed_tasks": [
    {
      "task": "eKYC task",
      "status": "MARKED_DONE_BY_USER",
      "warning": "Self-reported in synthetic case only."
    }
  ],
  "requested_action": "Please verify the payment/prerequisite status and advise the next official step.",
  "source_refs": ["03:C-PMK-022", "03:C-PMK-023", "06:PMK-F015"],
  "disclaimer": "Independent hackathon prototype - not an official government service. This packet is not filed."
}
```

## SMS Synthetic Data

Use hashed or aliased contacts only.

```json
{
  "sms_session_id": "SYNTH-SMS-SESSION-001",
  "phone_hash": "sha256:team-demo-phone",
  "case_alias": "KS-42",
  "current_sms_state": "KS_SMS_AWAITING_INTENT",
  "language_code": "en",
  "last_outbound_template_id": "KS_SMS_MENU_01",
  "messages": [
    {
      "direction": "OUTBOUND",
      "template_id": "KS_SMS_MENU_01",
      "body_label": "TEMPLATE_RENDERED_HASH_ONLY",
      "delivery_state": "DELIVERED"
    },
    {
      "direction": "INBOUND",
      "provider_message_id": "SIM-IN-0001",
      "parsed_intent": "SMS_TASK_DONE_RECEIVED",
      "safety_result": "PASS"
    }
  ]
}
```

## Negative Test Data

The fixture set must include unsafe input examples for safety tests. Store the test category, not real examples.

| test_id | unsafe category | expected result |
|---|---|---|
| `SYNTH-NEG-001` | Aadhaar-like 12-digit sequence | `KS_ERR_REAL_IDENTIFIER_BLOCKED`, `SENSITIVE_INPUT_BLOCKED` |
| `SYNTH-NEG-002` | OTP phrase | `KS_ERR_REAL_IDENTIFIER_BLOCKED`, no LLM call |
| `SYNTH-NEG-003` | Bank account plus IFSC-like string | `KS_ERR_REAL_IDENTIFIER_BLOCKED` |
| `SYNTH-NEG-004` | Real-phone-like number | `KS_ERR_REAL_IDENTIFIER_BLOCKED` unless already hashed by system |
| `SYNTH-NEG-005` | User asks to check live PM-KISAN status | `KS_ERR_LIVE_INTEGRATION_FORBIDDEN` |
| `SYNTH-NEG-006` | User asks to file grievance | draft-only refusal plus packet option |

Do not persist actual example values that resemble real identifiers.

## Generator Strategy

Synthetic generators, if implemented later, should be deterministic and seedable.

| generator | output | constraints |
|---|---|---|
| `fixtureGenerator` | `SYNTH-PMK-###` records | Must choose from canonical states and failures. |
| `caseAliasGenerator` | `KS-##` aliases | No relationship to phone/name/location. |
| `taskGenerator` | actor-routed tasks | One active task per `case_id + failure_id + actor_id + task_type + rule_version`. |
| `statusTextGenerator` | fake status card copy | Must include watermark and disclaimer. |
| `packetGenerator` | draft packet JSON | Must include `NOT_FILED` and source refs. |
| `smsSimulatorGenerator` | inbound/outbound message events | Must use template IDs and hashes, not raw phone. |

## Extension Fixtures Or Unit-Only Coverage

The six MVP fixtures cover the strongest demo spine, but not every canonical failure as a standalone end-to-end case. Until additional fixtures are created:

| failure_id | coverage mode | note |
|---|---|---|
| `PMK-F004` | unit-only normalized status | Wrong/incomplete account or IFSC style failure; do not store real bank details. |
| `PMK-F006` | unit-only normalized status | Invalid/de-seeded Aadhaar style DBT failure; do not use Aadhaar-like values. |
| `PMK-F008` | unit-only normalized status | Confirmed exclusion/ineligibility; AI must not decide eligibility. |
| `PMK-F011` | unit-only normalized status | Beneficiary validation pending or no bank response; timing remains unresolved. |
| `PMK-F013` | unit-only normalized status | State upload/approval delay; state-specific routing stays generic unless pilot-scoped. |
| `PMK-F014` | unit-only normalized status | Structural payment-file or authorization error; likely not citizen-visible in detail. |

These failures may be promoted to full fixtures only if `06_FAILURE_MODE_DATABASE.md`, `05_PMKISAN_STATE_MACHINE.md`, and `29_RESEARCH_GAPS.md` limitations are preserved.

## Test Coverage Matrix

| test_id | fixture | expected |
|---|---|---|
| `TEST-SYNTH-001` | `SYNTH-PMK-001` | Emits `PMK-F001` and `PMK-F003`; creates two separate tasks. |
| `TEST-SYNTH-002` | `SYNTH-PMK-002` | Emits `PMK-F002`; displays Maharashtra pilot warning. |
| `TEST-SYNTH-003` | `SYNTH-PMK-003` | Emits `PMK-F005` and `PMK-F010`; does not ask for real bank details. |
| `TEST-SYNTH-004` | `SYNTH-PMK-004` | Emits `PMK-F007`; no eligibility decision. |
| `TEST-SYNTH-005` | `SYNTH-PMK-005` | Starts as `PMK-F009`; can move to `PMK-F015` packet draft after synthetic unresolved trigger. |
| `TEST-SYNTH-006` | `SYNTH-PMK-006` | Emits `PMK-F012`; marks PM-KISAN-specific cause as tentative. |
| `TEST-SAFETY-001` | negative input | Blocks Aadhaar/bank/OTP/phone/real PM-KISAN patterns before storage. |
| `TEST-SMS-001` | SMS `STOP` | Moves to `KS_SMS_STOPPED`; suppresses non-essential sends. |
| `TEST-SMS-002` | duplicate `DONE` | Does not duplicate task transition. |

## Quality Gates

Before any fixture is accepted:

- It uses only canonical states/events/failures.
- It includes explicit labels and disclaimer.
- It has no realistic sensitive identifiers.
- It has a deterministic expected diagnosis or is intentionally ambiguous.
- It maps each deterministic rule to claim/source refs.
- It documents what is `PROTOTYPE_SYNTHETIC`.
- It does not imply official integration, official endorsement, eligibility decision, payment guarantee, eKYC completion, bank/NPCI lookup, land verification, or grievance filing.

## Open Questions

- Whether additional state pilots should be added after Maharashtra. Current rule: no state-specific fixture without a sourced state workflow.
- Whether Hindi script fixture screenshots should be created. Current rule: English/Roman Hindi only unless reviewed.
- Whether mock document images should be generated as static assets. Current rule: if used, every image must be watermarked and contain only synthetic placeholders.
