# PM-KISAN State Machine

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This artifact freezes the canonical workflow model for Kisan Sahayak Wave 2. It reconciles the Wave 1 domain, journey, failure, SMS, land-pilot, pain, middleman, and competition research into one buildable vocabulary.

The model deliberately keeps three state machines separate:

1. `PMK_LIFECYCLE_*`: synthetic representation of the PM-KISAN service and payment lifecycle.
2. `KS_CASE_*`: Kisan Sahayak's advisory case-management lifecycle.
3. `KS_SMS_*`: SMS conversation and delivery lifecycle.

Kisan Sahayak can explain, organize, and prepare. It must not query live PM-KISAN status, perform eKYC, validate Aadhaar, inspect NPCI/PFMS/bank state, submit forms, file grievances, or decide eligibility.

## Evidence Basis

Primary evidence is inherited from these final artifacts:

- `03_PMKISAN_DOMAIN_MODEL.md`: PM-KISAN source and claim register, especially `C-PMK-006`, `C-PMK-016`, `C-PMK-017`, `C-PMK-018`, `C-PMK-019`, `C-PMK-022`, and `C-PMK-023`.
- `06_FAILURE_MODE_DATABASE.md`: canonical failure IDs `PMK-F001` through `PMK-F015`, DBT/PFMS/NPCI evidence, recovery paths, and reprocessing rules.
- `09_SMS_FEASIBILITY.md` and `10_SMS_UX_SPECIFICATION.md`: SMS channel limits, state names, retry/idempotency, STOP/HELP, and IVR handoff.
- `_work/agent03_ekyc_aadhaar_bank_dbt.md`: Aadhaar, eKYC, PFMS, NPCI mapper, and UIDAI safety boundaries.
- `_work/agent04_land_pilot.md`: Maharashtra-only synthetic land workflow. It is not a national deterministic rule.

Evidence labels:

- `VERIFIED_OFFICIAL`: direct official evidence from the PM-KISAN, Parliament, PIB, DBT, PFMS, NPCI/APB, UIDAI, TRAI, or comparable official source.
- `SUPPORTED_OFFICIAL`: official evidence with limitation, age, generic-domain scope, or indirect capture.
- `SUPPORTED_SECONDARY`: provider, research, partner, journalism, or institutional evidence; not sufficient for deterministic PM-KISAN rules.
- `PROTOTYPE_SYNTHETIC`: demo-only sequencing or mock rule, allowed only inside synthetic fixtures.
- `UNRESOLVED`: no deterministic product behavior allowed.

## Canonical Actors

| actor_id | Actor | Canonical responsibility | Evidence confidence | Product boundary |
|---|---|---|---|---|
| `ACT_FARMER_OR_HELPER` | Farmer, family helper, or assisted user | Starts a synthetic case, reviews explanation, marks offline tasks complete, carries evidence to official channel. | VERIFIED_OFFICIAL for citizen role in registration/status/eKYC concepts; SUPPORTED_SECONDARY for assisted UX need. | Never asked for real Aadhaar, bank, OTP, registration, mobile, land, or grievance identifiers. |
| `ACT_CSC_OR_ASSISTED_CHANNEL` | CSC/VLE or authorized assisted channel | Can support registration and biometric eKYC in official sources. | VERIFIED_OFFICIAL for CSC/eKYC route. | Prototype prepares checklist only; no CSC transaction. |
| `ACT_STATE_UT_LOCAL_OFFICE` | State/UT agriculture, revenue, district, block, tehsil/taluka, village actors | Identify beneficiaries, verify/upload/correct data, maintain land linkage, reconcile wrong/incomplete bank details, support grievances. | VERIFIED_OFFICIAL. | Route as responsible actor; do not name state-specific offices unless separately sourced. |
| `ACT_MH_REVENUE_AGRI_PILOT` | Maharashtra revenue/agriculture pilot actors | Synthetic pilot: Taluka Agriculture Officer, Tehsildar, Talathi, Krishi Sahayak, village committee, 7/12, 8A, mutation evidence. | VERIFIED_OFFICIAL for Maharashtra memo sources; PROTOTYPE_SYNTHETIC for build. | Must show `Maharashtra pilot only - do not generalize nationally`. |
| `ACT_PMK_PORTAL_APP` | PM-KISAN portal, mobile app, Kisan eMitra | Official registration/status/eKYC/query information channels. | VERIFIED_OFFICIAL/SUPPORTED_OFFICIAL depending exact page. | No scraping, lookup, automation, or impersonation. |
| `ACT_DACFW_PMK_PROGRAM` | DAC&FW / PM-KISAN program | Sanction and central scheme payment flow based on State/UT FTOs; receives bank success/failure reports. | VERIFIED_OFFICIAL. | Synthetic backend actor only. |
| `ACT_PFMS` | PFMS | Payment and validation platform. PFMS does not perform NPCI Aadhaar seeding. | VERIFIED_OFFICIAL for PFMS/DBT claims. | Do not tell users PFMS can fix NPCI mapper issues. |
| `ACT_BANK_NPCI` | Destination bank, sponsor bank, NPCI/APB | Bank validates accounts, handles account status/KYC, Aadhaar CBS link, NPCI mapper update; APB returns reason families. | VERIFIED_OFFICIAL for DBT/PFMS/NPCI generic claims; PM-KISAN-specific surfacing may be SUPPORTED. | No bank/NPCI lookup. Ask for official bank confirmation only. |
| `ACT_UIDAI_EKYC` | UIDAI/Aadhaar ecosystem | Aadhaar/eKYC authentication framework, requesting entity authorization, consent, failure categories. | VERIFIED_OFFICIAL for UIDAI rules. | Prototype cannot perform Aadhaar authentication or eKYC. |
| `ACT_GRIEVANCE_CHANNEL` | PM-KISAN query, State/District grievance committees, CPGRAMS | Official grievance/query channels and preferred disposal concept. | VERIFIED_OFFICIAL for existence; SUPPORTED for exact outcome. | Draft packet only; no live filing. |
| `ACT_SMS_PROVIDER` | SMS provider / webhook route | Outbound/inbound SMS transport, delivery callbacks, DLT/template constraints. | VERIFIED_OFFICIAL for TRAI constraints; SUPPORTED_SECONDARY for provider mechanics. | Template-only, opt-in, STOP/HELP, allowlisted or simulated demo. |

## Canonical Failure IDs

`06_FAILURE_MODE_DATABASE.md` is the canonical source for failure IDs. Earlier shorthand in `04_PMKISAN_CITIZEN_JOURNEY.md` is treated as non-canonical and mapped below.

| failure_id | Canonical failure family | Default responsible actor | Deterministic recovery status |
|---|---|---|---|
| `PMK-F001` | eKYC missing or not completed | `ACT_FARMER_OR_HELPER`, `ACT_CSC_OR_ASSISTED_CHANNEL`, `ACT_UIDAI_EKYC` | VERIFIED official route; prototype cannot perform eKYC. |
| `PMK-F002` | Land seeding or land-record verification missing | `ACT_STATE_UT_LOCAL_OFFICE` | VERIFIED national dependency; local route often unresolved. |
| `PMK-F003` | Aadhaar not mapped to bank / NPCI mapper missing | `ACT_BANK_NPCI` | VERIFIED generic DBT/NPCI plus VERIFIED PM-KISAN prerequisite; no live lookup. |
| `PMK-F004` | Wrong or incomplete bank account / IFSC details | `ACT_STATE_UT_LOCAL_OFFICE`, `ACT_BANK_NPCI` | VERIFIED correction/revalidation concept; exact citizen route may vary. |
| `PMK-F005` | Bank account closed, frozen, dormant, inoperative, or KYC-pending | `ACT_BANK_NPCI` | VERIFIED generic DBT/APB return family; PM-KISAN public label may be synthetic. |
| `PMK-F006` | Invalid, de-seeded, disabled, or cancelled Aadhaar for DBT | `ACT_BANK_NPCI`, `ACT_UIDAI_EKYC`, `ACT_STATE_UT_LOCAL_OFFICE` | VERIFIED generic DBT/UIDAI categories; PM-KISAN public label may be synthetic. |
| `PMK-F007` | Suspected exclusion pending physical verification | `ACT_STATE_UT_LOCAL_OFFICE` | SUPPORTED official PM-KISAN notice; not a final eligibility decision. |
| `PMK-F008` | Confirmed exclusion or ineligibility | `ACT_STATE_UT_LOCAL_OFFICE`, `ACT_DACFW_PMK_PROGRAM` | VERIFIED exclusions where synthetic official status says confirmed; prototype does not decide. |
| `PMK-F009` | FTO/payment generated but response pending | `ACT_DACFW_PMK_PROGRAM`, `ACT_PFMS`, `ACT_BANK_NPCI` | VERIFIED lifecycle; exact citizen label is synthetic. |
| `PMK-F010` | Payment returned/rejected after processing | `ACT_BANK_NPCI`, `ACT_STATE_UT_LOCAL_OFFICE`, `ACT_PFMS` | VERIFIED failed-transaction and reprocessing concept. |
| `PMK-F011` | Beneficiary validation pending or no bank response | `ACT_PFMS`, `ACT_BANK_NPCI`, `ACT_STATE_UT_LOCAL_OFFICE` | VERIFIED generic DBT/PFMS; PM-KISAN public surfacing unresolved. |
| `PMK-F012` | Status success but credit not visible in expected account | `ACT_BANK_NPCI`, `ACT_GRIEVANCE_CHANNEL` | VERIFIED generic DBT mapper concept; PM-KISAN symptom is TENTATIVE. |
| `PMK-F013` | State upload, approval, or inclusion delay | `ACT_STATE_UT_LOCAL_OFFICE` | VERIFIED State/UT responsibility; no national SLA. |
| `PMK-F014` | Structural payment file or authorization error | `ACT_DACFW_PMK_PROGRAM`, `ACT_PFMS`, `ACT_BANK_NPCI` | VERIFIED generic payment-file concept; citizen impact usually synthetic. |
| `PMK-F015` | Grievance or query needed after unresolved delay | `ACT_GRIEVANCE_CHANNEL` | VERIFIED grievance channels; scenario may be synthetic. |

### Non-Canonical Alias Map

| Older shorthand | Canonical ID | Freeze decision |
|---|---|---|
| "State verification pending" as `PMK-F004` in journey shorthand | `PMK-F013` | Use `PMK-F013` for State upload/approval/inclusion delay. |
| "Aadhaar-based payment/bank linking pending" as `PMK-F003` | `PMK-F003` | Keep canonical. |
| "Suspected exclusion/physical verification pending" as `PMK-F005` | `PMK-F007` | Use `PMK-F007`; reserve `PMK-F005` for bank account cannot receive DBT. |
| "Payment failed/reprocessing" as `PMK-F006` | `PMK-F010` | Use `PMK-F010` for returned/rejected payment. |
| "Grievance/query packet needed" as `PMK-F007` | `PMK-F015` | Use `PMK-F015` for unresolved delay needing query/grievance packet. |

## PM-KISAN Service Lifecycle

This state machine models the synthetic PM-KISAN service/payment lifecycle. It is not a Kisan Sahayak case state machine and does not imply live data access.

```mermaid
stateDiagram-v2
    [*] --> PMK_LIFECYCLE_NOT_REGISTERED
    PMK_LIFECYCLE_NOT_REGISTERED --> PMK_LIFECYCLE_REGISTRATION_STARTED: PMK_REGISTRATION_STARTED
    PMK_LIFECYCLE_REGISTRATION_STARTED --> PMK_LIFECYCLE_PENDING_STATE_VERIFICATION: PMK_REGISTRATION_SUBMITTED
    PMK_LIFECYCLE_PENDING_STATE_VERIFICATION --> PMK_LIFECYCLE_BENEFICIARY_UPLOADED: STATE_VERIFICATION_APPROVED
    PMK_LIFECYCLE_PENDING_STATE_VERIFICATION --> PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION: STATE_VERIFICATION_REJECTED_EXCLUSION
    PMK_LIFECYCLE_PENDING_STATE_VERIFICATION --> PMK_LIFECYCLE_GRIEVANCE_QUERY_READY: STATE_VERIFICATION_DELAYED

    PMK_LIFECYCLE_BENEFICIARY_UPLOADED --> PMK_LIFECYCLE_LAND_SEEDING_PENDING: LAND_SEEDING_MISSING
    PMK_LIFECYCLE_BENEFICIARY_UPLOADED --> PMK_LIFECYCLE_EKYC_PENDING: EKYC_MISSING
    PMK_LIFECYCLE_BENEFICIARY_UPLOADED --> PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING: AADHAAR_BANK_MAPPING_MISSING
    PMK_LIFECYCLE_BENEFICIARY_UPLOADED --> PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING: PHYSICAL_VERIFICATION_REQUIRED
    PMK_LIFECYCLE_BENEFICIARY_UPLOADED --> PMK_LIFECYCLE_PREREQUISITES_VERIFIED: PREREQUISITES_VERIFIED

    PMK_LIFECYCLE_LAND_SEEDING_PENDING --> PMK_LIFECYCLE_PENDING_STATE_VERIFICATION: OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC
    PMK_LIFECYCLE_EKYC_PENDING --> PMK_LIFECYCLE_PREREQUISITES_VERIFIED: OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC
    PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING --> PMK_LIFECYCLE_PREREQUISITES_VERIFIED: BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC
    PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING --> PMK_LIFECYCLE_PREREQUISITES_VERIFIED: PHYSICAL_VERIFICATION_CLEARED_SYNTHETIC
    PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING --> PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION: EXCLUSION_CONFIRMED_SYNTHETIC

    PMK_LIFECYCLE_PREREQUISITES_VERIFIED --> PMK_LIFECYCLE_FTO_PENDING: PAYMENT_CYCLE_OPENED
    PMK_LIFECYCLE_FTO_PENDING --> PMK_LIFECYCLE_FTO_SIGNED_BY_STATE: FTO_SIGNED
    PMK_LIFECYCLE_FTO_SIGNED_BY_STATE --> PMK_LIFECYCLE_SANCTION_ORDER_ISSUED: SANCTION_ORDER_ISSUED
    PMK_LIFECYCLE_SANCTION_ORDER_ISSUED --> PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING: PAYMENT_FILE_SENT
    PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING --> PMK_LIFECYCLE_BANK_RESPONSE_PENDING: BANK_RESPONSE_WAITING
    PMK_LIFECYCLE_BANK_RESPONSE_PENDING --> PMK_LIFECYCLE_PAYMENT_CREDITED: BANK_RESPONSE_SUCCESS
    PMK_LIFECYCLE_BANK_RESPONSE_PENDING --> PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED: BANK_RESPONSE_FAILED
    PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED --> PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING: FAILED_TXN_SENT_TO_STATE
    PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING --> PMK_LIFECYCLE_PAYMENT_CREDITED: REPROCESSING_SUCCESS_SYNTHETIC
    PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING --> PMK_LIFECYCLE_GRIEVANCE_QUERY_READY: REPROCESSING_STALLED_SYNTHETIC

    PMK_LIFECYCLE_PAYMENT_CREDITED --> PMK_LIFECYCLE_CLOSED: USER_ACKNOWLEDGED_SYNTHETIC
    PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION --> PMK_LIFECYCLE_CLOSED: EXPLANATION_DELIVERED
    PMK_LIFECYCLE_GRIEVANCE_QUERY_READY --> PMK_LIFECYCLE_CLOSED: USER_CONTINUES_OFFICIAL_CHANNEL
```

### PM-KISAN State Definitions

| state | Meaning | Entry guard | Evidence confidence |
|---|---|---|---|
| `PMK_LIFECYCLE_NOT_REGISTERED` | No synthetic PM-KISAN record exists. | `syntheticRecord.exists = false`. | PROTOTYPE_SYNTHETIC, based on official registration concepts. |
| `PMK_LIFECYCLE_REGISTRATION_STARTED` | Synthetic registration path started. | User selects demo registration path; no live form. | VERIFIED_OFFICIAL for official registration channels. |
| `PMK_LIFECYCLE_PENDING_STATE_VERIFICATION` | State/UT approval, land/record verification, or upload is pending. | Synthetic status shows pending approval or missing upload. | VERIFIED_OFFICIAL for State/UT role. |
| `PMK_LIFECYCLE_BENEFICIARY_UPLOADED` | State/UT has uploaded or certified beneficiary data in the synthetic fixture. | State verification approved in fixture. | VERIFIED_OFFICIAL for upload/certification concept. |
| `PMK_LIFECYCLE_LAND_SEEDING_PENDING` | Land details are not seeded/verified in synthetic status. | `landSeedingStatus in [NO, PENDING, UNKNOWN_WITH_LAND_ERROR]`. | VERIFIED_OFFICIAL for mandatory land seeding; state-specific route unresolved. |
| `PMK_LIFECYCLE_EKYC_PENDING` | eKYC not complete in synthetic status. | `eKycStatus in [NO, PENDING, FAILED]`. | VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING` | Aadhaar-bank/NPCI mapper/payment readiness is missing or failed. | `aadhaarBankStatus in [NO, MAPPER_PENDING, FAILED]`. | VERIFIED_OFFICIAL for prerequisite; VERIFIED_OFFICIAL generic DBT mapper rules. |
| `PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING` | Suspected exclusion, duplicate family, post-cutoff land, or other official verification is pending. | `physicalVerificationStatus = PENDING`. | SUPPORTED_OFFICIAL. |
| `PMK_LIFECYCLE_PREREQUISITES_VERIFIED` | Land, eKYC, Aadhaar-bank, and non-exclusion gates are clear in the synthetic fixture. | All required synthetic flags clear; no exclusion hold. | VERIFIED_OFFICIAL for gates; PROTOTYPE_SYNTHETIC for fixture status. |
| `PMK_LIFECYCLE_FTO_PENDING` | Payment cycle open but FTO not signed in fixture. | Payment cycle due and prerequisites verified. | VERIFIED_OFFICIAL for FTO concept; exact timing unresolved. |
| `PMK_LIFECYCLE_FTO_SIGNED_BY_STATE` | State FTO signed in synthetic payment batch. | `ftoStatus = SIGNED`. | VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_SANCTION_ORDER_ISSUED` | Central sanction order issued in synthetic payment flow. | `sanctionStatus = ISSUED`. | VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING` | Payment file is with PFMS/banking flow. | `paymentFileStatus = SENT`. | VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | Bank/PFMS response is pending. | Provider or DBT response not final. | VERIFIED_OFFICIAL generic DBT; T+4 maximum response from generic DBT SOP. |
| `PMK_LIFECYCLE_PAYMENT_CREDITED` | Synthetic installment credited. | Bank response success in fixture. | VERIFIED_OFFICIAL for credit concept; PROTOTYPE_SYNTHETIC for fixture. |
| `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` | Payment returned/rejected by bank/PFMS/APB. | Failure response present in fixture. | VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING` | Failed transaction is available to State/UT for verification and reprocessing. | Failure response routed to State/UT in fixture. | VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_GRIEVANCE_QUERY_READY` | Official query/grievance packet is appropriate because status remains unresolved. | Correctable blocker unresolved beyond synthetic wait condition or visible contradiction. | VERIFIED_OFFICIAL for channels; PROTOTYPE_SYNTHETIC for trigger timing. |
| `PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION` | Synthetic official status says confirmed exclusion/ineligibility. | `exclusionStatus = CONFIRMED`. | VERIFIED_OFFICIAL for exclusions; prototype never determines this. |
| `PMK_LIFECYCLE_CLOSED` | PM-KISAN synthetic lifecycle is no longer being advanced in the demo. | User acknowledges, official-channel handoff, or confirmed non-recovery explanation delivered. | PROTOTYPE_SYNTHETIC. |

### PM-KISAN Transition Table

| from | event | to | guard | actor | failure IDs | recovery rule |
|---|---|---|---|---|---|---|
| `PMK_LIFECYCLE_NOT_REGISTERED` | `PMK_REGISTRATION_STARTED` | `PMK_LIFECYCLE_REGISTRATION_STARTED` | Synthetic demo only. | `ACT_FARMER_OR_HELPER` | `PMK-F013` if later delayed | Explain official portal/app/CSC registration and State approval. VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_REGISTRATION_STARTED` | `PMK_REGISTRATION_SUBMITTED` | `PMK_LIFECYCLE_PENDING_STATE_VERIFICATION` | No real submission; fixture marks submitted. | `ACT_STATE_UT_LOCAL_OFFICE` | `PMK-F013` | State/UT verification required. VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_PENDING_STATE_VERIFICATION` | `STATE_VERIFICATION_APPROVED` | `PMK_LIFECYCLE_BENEFICIARY_UPLOADED` | Fixture says approved/uploaded. | `ACT_STATE_UT_LOCAL_OFFICE` | none | Continue prerequisite gates. VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_PENDING_STATE_VERIFICATION` | `STATE_VERIFICATION_DELAYED` | `PMK_LIFECYCLE_GRIEVANCE_QUERY_READY` | Synthetic wait exceeded and no blocker detail. | `ACT_GRIEVANCE_CHANNEL` | `PMK-F013`, `PMK-F015` | Prepare factual query packet only. VERIFIED channel, synthetic timer. |
| `PMK_LIFECYCLE_BENEFICIARY_UPLOADED` | `LAND_SEEDING_MISSING` | `PMK_LIFECYCLE_LAND_SEEDING_PENDING` | Synthetic land flag no/pending. | `ACT_STATE_UT_LOCAL_OFFICE` | `PMK-F002` | Route to State/land-record verification checklist. VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_BENEFICIARY_UPLOADED` | `EKYC_MISSING` | `PMK_LIFECYCLE_EKYC_PENDING` | Synthetic eKYC flag no/pending. | `ACT_CSC_OR_ASSISTED_CHANNEL` | `PMK-F001` | Explain official OTP/CSC biometric/app face-auth routes. VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_BENEFICIARY_UPLOADED` | `AADHAAR_BANK_MAPPING_MISSING` | `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING` | Synthetic Aadhaar-bank or mapper flag no/pending. | `ACT_BANK_NPCI` | `PMK-F003`, `PMK-F006` | Ask bank for Aadhaar DBT/NPCI mapper seeding; no PFMS fix claim. VERIFIED_OFFICIAL generic and PM-KISAN prerequisite. |
| `PMK_LIFECYCLE_BENEFICIARY_UPLOADED` | `PHYSICAL_VERIFICATION_REQUIRED` | `PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING` | Synthetic official status shows hold. | `ACT_STATE_UT_LOCAL_OFFICE` | `PMK-F007` | Prepare evidence and official verification/query route; do not decide eligibility. SUPPORTED_OFFICIAL. |
| `PMK_LIFECYCLE_EKYC_PENDING` | `OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC` | `PMK_LIFECYCLE_PREREQUISITES_VERIFIED` | Other gates already clear. | `ACT_FARMER_OR_HELPER` | `PMK-F001` | Mark user-reported task complete in case, not official eKYC completion. PROTOTYPE_SYNTHETIC. |
| `PMK_LIFECYCLE_LAND_SEEDING_PENDING` | `OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC` | `PMK_LIFECYCLE_PENDING_STATE_VERIFICATION` | Land task marked done by user in fixture. | `ACT_STATE_UT_LOCAL_OFFICE` | `PMK-F002`, `PMK-F013` | Wait for State/UT verification; no instant release promise. VERIFIED_OFFICIAL concept, synthetic sequencing. |
| `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING` | `BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC` | `PMK_LIFECYCLE_PREREQUISITES_VERIFIED` | User marks bank/NPCI task done in fixture; other gates clear. | `ACT_BANK_NPCI` | `PMK-F003`, `PMK-F004`, `PMK-F006` | Reprocessing may follow official payment flow; timing unresolved. VERIFIED_OFFICIAL, no guarantee. |
| `PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING` | `EXCLUSION_CONFIRMED_SYNTHETIC` | `PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION` | Synthetic official status says confirmed exclusion. | `ACT_STATE_UT_LOCAL_OFFICE` | `PMK-F008` | Explain no delayed-dues rule for confirmed exclusion; grievance only if classification disputed. VERIFIED_OFFICIAL if status is official/synthetic. |
| `PMK_LIFECYCLE_PREREQUISITES_VERIFIED` | `PAYMENT_CYCLE_OPENED` | `PMK_LIFECYCLE_FTO_PENDING` | Installment cycle due in fixture. | `ACT_STATE_UT_LOCAL_OFFICE` | `PMK-F009` if pending | Wait unless delay exceeds synthetic threshold. VERIFIED_OFFICIAL lifecycle, synthetic timer. |
| `PMK_LIFECYCLE_FTO_SIGNED_BY_STATE` | `SANCTION_ORDER_ISSUED` | `PMK_LIFECYCLE_SANCTION_ORDER_ISSUED` | Fixture has sanction. | `ACT_DACFW_PMK_PROGRAM` | `PMK-F014` if rejected | No citizen task unless error disclosed. VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING` | `BANK_RESPONSE_WAITING` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | Payment response not final. | `ACT_PFMS`, `ACT_BANK_NPCI` | `PMK-F009`, `PMK-F011` | Do not classify as bank failure before response window or disclosed failure. VERIFIED_OFFICIAL generic DBT. |
| `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | `BANK_RESPONSE_FAILED` | `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` | Fixture includes failure/return reason. | `ACT_BANK_NPCI`, `ACT_PFMS` | `PMK-F010` plus subfailure | Route by reason family; unknown stays unknown. VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` | `FAILED_TXN_SENT_TO_STATE` | `PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING` | Fixture says failed details available to State/UT. | `ACT_STATE_UT_LOCAL_OFFICE` | `PMK-F010`, `PMK-F015` | Prepare evidence and wait/reprocess path. VERIFIED_OFFICIAL. |
| `PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING` | `REPROCESSING_SUCCESS_SYNTHETIC` | `PMK_LIFECYCLE_PAYMENT_CREDITED` | Mock payment success. | `ACT_PFMS`, `ACT_BANK_NPCI` | prior failure | Delayed dues may be simulated if not exclusion. VERIFIED_OFFICIAL delayed-dues principle, synthetic timing. |
| any unresolved correctable state | `QUERY_PACKET_REQUESTED` | `PMK_LIFECYCLE_GRIEVANCE_QUERY_READY` | User requests escalation or synthetic unresolved timer fires. | `ACT_GRIEVANCE_CHANNEL` | `PMK-F015` | Draft only. Do not file. VERIFIED_OFFICIAL channel. |

## Kisan Sahayak Case Lifecycle

The case lifecycle is an internal advisory workflow. It can point at one or more `PMK_LIFECYCLE_*` states but never replaces them.

```mermaid
stateDiagram-v2
    [*] --> KS_CASE_NEW
    KS_CASE_NEW --> KS_CASE_DISCLOSURE_ACCEPTED: CASE_DISCLOSURE_ACCEPTED
    KS_CASE_DISCLOSURE_ACCEPTED --> KS_CASE_SYNTHETIC_STATUS_IMPORTED: SYNTHETIC_STATUS_IMPORTED
    KS_CASE_SYNTHETIC_STATUS_IMPORTED --> KS_CASE_DIAGNOSING: DIAGNOSIS_REQUESTED
    KS_CASE_DIAGNOSING --> KS_CASE_BLOCKER_CLASSIFIED: BLOCKER_CLASSIFIED
    KS_CASE_DIAGNOSING --> KS_CASE_NEEDS_CLARIFICATION: STATUS_AMBIGUOUS
    KS_CASE_NEEDS_CLARIFICATION --> KS_CASE_DIAGNOSING: CLARIFICATION_PROVIDED

    KS_CASE_BLOCKER_CLASSIFIED --> KS_CASE_TASKS_CREATED: TASKS_GENERATED
    KS_CASE_TASKS_CREATED --> KS_CASE_WAITING_USER_OFFICIAL_ACTION: OFFICIAL_ACTION_REQUIRED
    KS_CASE_WAITING_USER_OFFICIAL_ACTION --> KS_CASE_TASK_MARKED_DONE: USER_MARKED_TASK_DONE
    KS_CASE_TASK_MARKED_DONE --> KS_CASE_RECHECK_NEEDED: RECHECK_RECOMMENDED
    KS_CASE_RECHECK_NEEDED --> KS_CASE_SYNTHETIC_STATUS_IMPORTED: SYNTHETIC_STATUS_UPDATED

    KS_CASE_TASKS_CREATED --> KS_CASE_WAITING_OFFICIAL_PROCESSING: WAIT_RECOMMENDED
    KS_CASE_WAITING_OFFICIAL_PROCESSING --> KS_CASE_RECHECK_NEEDED: TIMER_RECHECK_DUE
    KS_CASE_WAITING_OFFICIAL_PROCESSING --> KS_CASE_QUERY_PACKET_READY: UNRESOLVED_AFTER_TIMER

    KS_CASE_BLOCKER_CLASSIFIED --> KS_CASE_QUERY_PACKET_READY: QUERY_PACKET_REQUESTED
    KS_CASE_QUERY_PACKET_READY --> KS_CASE_USER_REVIEW_REQUIRED: PACKET_DRAFTED
    KS_CASE_USER_REVIEW_REQUIRED --> KS_CASE_CLOSED_OUTSIDE_PROTOTYPE: USER_CONTINUES_OFFICIAL_CHANNEL
    KS_CASE_BLOCKER_CLASSIFIED --> KS_CASE_NO_RECOVERY_RULE: CONFIRMED_EXCLUSION_SYNTHETIC
    KS_CASE_NO_RECOVERY_RULE --> KS_CASE_CLOSED_OUTSIDE_PROTOTYPE: EXPLANATION_DELIVERED
```

### Case State Definitions

| state | Meaning | Guardrail |
|---|---|---|
| `KS_CASE_NEW` | Case shell created. | No official-looking content before disclosure. |
| `KS_CASE_DISCLOSURE_ACCEPTED` | User saw independent prototype disclosure. | Required before diagnosis. |
| `KS_CASE_SYNTHETIC_STATUS_IMPORTED` | Synthetic status or fixture loaded. | Must reject real identifiers and raw real screenshots. |
| `KS_CASE_DIAGNOSING` | Rules engine maps synthetic status to failure IDs. | Deterministic rules use only verified claims. |
| `KS_CASE_NEEDS_CLARIFICATION` | Status is missing, conflicting, or multi-blocker. | Ask non-sensitive choice questions only. |
| `KS_CASE_BLOCKER_CLASSIFIED` | One or more `PMK-F###` blockers assigned with confidence. | Show evidence confidence and unresolved assumptions. |
| `KS_CASE_TASKS_CREATED` | Actor-routed next-action tasks generated. | Every task names actor, claim basis, and what Kisan Sahayak cannot do. |
| `KS_CASE_WAITING_USER_OFFICIAL_ACTION` | User must take action outside the prototype. | No live eKYC, bank, land, or grievance step. |
| `KS_CASE_TASK_MARKED_DONE` | User marks offline task complete. | It means "user says done", not official confirmation. |
| `KS_CASE_RECHECK_NEEDED` | User should recheck official channel manually and update synthetic case. | No automated status polling. |
| `KS_CASE_WAITING_OFFICIAL_PROCESSING` | Recommended action is waiting for official payment/verification processing. | Timer is synthetic unless sourced. |
| `KS_CASE_QUERY_PACKET_READY` | Draft facts/evidence packet generated. | Draft only; not filed. |
| `KS_CASE_USER_REVIEW_REQUIRED` | User must review before any official use. | No auto-submission or guarantee. |
| `KS_CASE_NO_RECOVERY_RULE` | Synthetic official status indicates confirmed exclusion or no citizen-side fix. | Explain source and dispute/grievance option if classification may be wrong. |
| `KS_CASE_CLOSED_OUTSIDE_PROTOTYPE` | Prototype has handed off to official channel or closed demo. | Store only synthetic or redacted information. |

## SMS Conversation Lifecycle

SMS states come from `10_SMS_UX_SPECIFICATION.md` and are separate from case and PM-KISAN lifecycle states.

```mermaid
stateDiagram-v2
    [*] --> KS_SMS_NEW
    KS_SMS_NEW --> KS_SMS_DISCLOSURE_SENT: SMS_OPT_IN_REQUESTED
    KS_SMS_DISCLOSURE_SENT --> KS_SMS_AWAITING_CONSENT: SMS_SENT
    KS_SMS_AWAITING_CONSENT --> KS_SMS_ACTIVE: SMS_CONSENT_RECEIVED
    KS_SMS_AWAITING_CONSENT --> KS_SMS_STOPPED: SMS_STOP_RECEIVED
    KS_SMS_ACTIVE --> KS_SMS_AWAITING_CASE_SELECTION: MULTIPLE_CASES_FOUND
    KS_SMS_AWAITING_CASE_SELECTION --> KS_SMS_AWAITING_INTENT: SMS_CASE_SELECTED
    KS_SMS_ACTIVE --> KS_SMS_AWAITING_INTENT: MENU_SENT
    KS_SMS_AWAITING_INTENT --> KS_SMS_AWAITING_CONFIRMATION: SMS_TASK_DONE_RECEIVED
    KS_SMS_AWAITING_CONFIRMATION --> KS_SMS_TASK_MARKED: SMS_CONFIRMATION_RECEIVED
    KS_SMS_AWAITING_INTENT --> KS_SMS_HELP_REQUESTED: SMS_HELP_RECEIVED
    KS_SMS_AWAITING_INTENT --> KS_SMS_HANDOFF_IVR: SMS_IVR_HANDOFF_REQUESTED
    KS_SMS_AWAITING_INTENT --> KS_SMS_AWAITING_INTENT: SMS_UNKNOWN_COMMAND
    KS_SMS_AWAITING_INTENT --> KS_SMS_ABUSE_LOCKED: SMS_ABUSE_DETECTED
    KS_SMS_ACTIVE --> KS_SMS_EXPIRED: SMS_SESSION_EXPIRED
    KS_SMS_ACTIVE --> KS_SMS_STOPPED: SMS_STOP_RECEIVED
    KS_SMS_STOPPED --> KS_SMS_AWAITING_CONSENT: SMS_START_RECEIVED
```

### SMS Delivery Sub-Lifecycle

Delivery callbacks do not control `KS_CASE_*` directly. They update a message ledger and can emit user-visible retry/fallback prompts.

```mermaid
stateDiagram-v2
    [*] --> KS_SMS_DELIVERY_QUEUED
    KS_SMS_DELIVERY_QUEUED --> KS_SMS_DELIVERY_SUBMITTED: PROVIDER_ACCEPTED
    KS_SMS_DELIVERY_SUBMITTED --> KS_SMS_DELIVERY_SENT_TO_CARRIER: CARRIER_SUBMITTED
    KS_SMS_DELIVERY_SENT_TO_CARRIER --> KS_SMS_DELIVERY_DELIVERED: DELIVERY_CONFIRMED
    KS_SMS_DELIVERY_SUBMITTED --> KS_SMS_DELIVERY_FAILED: PROVIDER_FAILED
    KS_SMS_DELIVERY_SENT_TO_CARRIER --> KS_SMS_DELIVERY_UNDELIVERED: CARRIER_UNDELIVERED
    KS_SMS_DELIVERY_SUBMITTED --> KS_SMS_DELIVERY_BLOCKED_DLT: DLT_TEMPLATE_REJECTED
    KS_SMS_DELIVERY_SUBMITTED --> KS_SMS_DELIVERY_BLOCKED_DND: DND_BLOCKED
    KS_SMS_DELIVERY_SENT_TO_CARRIER --> KS_SMS_DELIVERY_EXPIRED: DELIVERY_EXPIRED
```

Monotonic rule: `DELIVERED` is terminal for delivery confidence. A late `SENT_TO_CARRIER` callback after `DELIVERED` is stored but cannot downgrade the message.

## Canonical Event Vocabulary

Events use upper snake case. They are namespaced by use, not by source system.

### PM-KISAN Lifecycle Events

| event | Producer | Payload keys | Idempotency key |
|---|---|---|---|
| `PMK_REGISTRATION_STARTED` | synthetic fixture/user action | `case_id`, `fixture_id` | `case_id:event` |
| `PMK_REGISTRATION_SUBMITTED` | synthetic fixture | `case_id`, `fixture_version` | `case_id:fixture_version:event` |
| `STATE_VERIFICATION_APPROVED` | synthetic fixture | `case_id`, `state_scope`, `evidence_claims` | `case_id:event:fixture_version` |
| `STATE_VERIFICATION_DELAYED` | timer/rules engine | `case_id`, `days_waited`, `reason` | `case_id:event:timer_bucket` |
| `LAND_SEEDING_MISSING` | rules engine | `case_id`, `status_value`, `source_confidence` | `case_id:PMK-F002:status_hash` |
| `EKYC_MISSING` | rules engine | `case_id`, `status_value`, `source_confidence` | `case_id:PMK-F001:status_hash` |
| `AADHAAR_BANK_MAPPING_MISSING` | rules engine | `case_id`, `status_value`, `source_confidence` | `case_id:PMK-F003:status_hash` |
| `PHYSICAL_VERIFICATION_REQUIRED` | rules engine | `case_id`, `status_value`, `source_confidence` | `case_id:PMK-F007:status_hash` |
| `PREREQUISITES_VERIFIED` | rules engine | `case_id`, `gates` | `case_id:event:gates_hash` |
| `FTO_SIGNED` | synthetic payment fixture | `case_id`, `installment_period` | `case_id:installment:event` |
| `SANCTION_ORDER_ISSUED` | synthetic payment fixture | `case_id`, `installment_period` | `case_id:installment:event` |
| `PAYMENT_FILE_SENT` | synthetic payment fixture | `case_id`, `installment_period` | `case_id:installment:event` |
| `BANK_RESPONSE_WAITING` | synthetic payment fixture/timer | `case_id`, `started_at` | `case_id:installment:event` |
| `BANK_RESPONSE_SUCCESS` | synthetic payment fixture | `case_id`, `installment_period` | `case_id:installment:event` |
| `BANK_RESPONSE_FAILED` | synthetic payment fixture | `case_id`, `failure_id`, `mock_return_reason` | `case_id:installment:failure_hash` |
| `FAILED_TXN_SENT_TO_STATE` | synthetic payment fixture | `case_id`, `failure_id` | `case_id:installment:event` |
| `REPROCESSING_SUCCESS_SYNTHETIC` | synthetic payment fixture | `case_id`, `installment_period` | `case_id:installment:event` |
| `QUERY_PACKET_REQUESTED` | user/case engine | `case_id`, `reason` | `case_id:event:request_id` |

### Kisan Sahayak Case Events

| event | Producer | Notes |
|---|---|---|
| `CASE_DISCLOSURE_ACCEPTED` | UI/SMS/IVR | Required before diagnosis. |
| `SYNTHETIC_STATUS_IMPORTED` | UI/fixture loader | Must run sensitive-input filter first. |
| `DIAGNOSIS_REQUESTED` | user/UI | Starts deterministic and advisory rules. |
| `BLOCKER_CLASSIFIED` | rules engine | Contains one or more `PMK-F###` IDs with confidence. |
| `STATUS_AMBIGUOUS` | rules engine | No deterministic task until clarified. |
| `TASKS_GENERATED` | workflow engine | Actor-routed tasks with citations. |
| `OFFICIAL_ACTION_REQUIRED` | workflow engine | Handoff state. |
| `USER_MARKED_TASK_DONE` | user | Not official confirmation. |
| `RECHECK_RECOMMENDED` | workflow engine | User manually checks official channel outside prototype. |
| `TIMER_RECHECK_DUE` | scheduler | Synthetic reminder only. |
| `UNRESOLVED_AFTER_TIMER` | scheduler/rules | Draft query packet if user wants. |
| `PACKET_DRAFTED` | workflow engine | Draft only. |
| `USER_CONTINUES_OFFICIAL_CHANNEL` | user | Closes prototype loop. |
| `CONFIRMED_EXCLUSION_SYNTHETIC` | rules engine | Only when synthetic official status says confirmed exclusion. |

### SMS Events

| event | Producer | Notes |
|---|---|---|
| `SMS_OPT_IN_REQUESTED` | UI/app | Starts disclosure. |
| `SMS_DISCLOSURE_SENT` | notification engine | Records template ID. |
| `SMS_CONSENT_RECEIVED` | inbound parser | YES only after disclosure. |
| `SMS_RECEIVED` | webhook | Deduplicate by provider message ID. |
| `SMS_COMMAND_PARSED` | parser | STOP/HELP/START priority before all other parsing. |
| `SMS_COMMAND_AMBIGUOUS` | parser | Ask numeric clarification. |
| `SMS_UNKNOWN_COMMAND` | parser | Unknown-count timer and IVR fallback. |
| `SMS_STOP_RECEIVED` | parser | Suppress non-essential messages. |
| `SMS_START_RECEIVED` | parser | Restart consent flow, not automatic full reactivation. |
| `SMS_HELP_RECEIVED` | parser | Send safety/help template. |
| `SMS_CASE_SELECTED` | parser | Uses non-sensitive aliases only. |
| `SMS_TASK_DONE_RECEIVED` | parser | Requires confirmation before case event. |
| `SMS_CONFIRMATION_RECEIVED` | parser | Can emit `USER_MARKED_TASK_DONE`. |
| `SMS_IVR_HANDOFF_REQUESTED` | parser | Route to simulated/authorized IVR. |
| `SMS_SESSION_EXPIRED` | scheduler | Session safety. |
| `SMS_RATE_LIMITED` | rate limiter | Slow mode or lock. |
| `SMS_ABUSE_DETECTED` | safety filter | Lock or human review. |
| `SMS_SENSITIVE_INPUT_BLOCKED` | safety filter | Redact and do not send raw text to model. |
| `SMS_SENT`, `SMS_DELIVERED`, `SMS_FAILED` | provider callbacks | Delivery sub-lifecycle only. |

## Timers

Timers are not official guarantees unless explicitly stated.

| timer_id | Applies to | Default | Evidence basis | Behavior |
|---|---|---:|---|---|
| `TMR_SMS_COMMAND_SESSION` | `KS_SMS_*` | 30 minutes inactivity | DESIGN_DECISION from SMS UX. | Expire session and require MENU/YES restart. |
| `TMR_SMS_REMINDER_WINDOW` | SMS reminders | 7 days or user-selected demo period | DESIGN_DECISION. | Reminder permission separate from command session. |
| `TMR_DBT_RESPONSE_WINDOW` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | T+4 working days | VERIFIED generic DBT SOP, not PM-KISAN-specific public SLA. | Before expiry, show wait/recheck. After expiry, allow query packet if unresolved, marked synthetic/advisory. |
| `TMR_BANK_VALIDATION_DELAY` | `PMK-F011` | 7 days | VERIFIED generic DBT/PFMS validation note in failure database. | If exceeded in synthetic fixture, move to clarification/query or account correction task. |
| `TMR_GRIEVANCE_EXPECTATION` | `PMK-F015` | Two weeks preferred disposal | VERIFIED older PM-KISAN guideline for grievance committees, not guaranteed SLA. | Copy must say "preferably" and never guarantee. |
| `TMR_REPROCESSING_UNKNOWN` | failed transaction reprocessing | No fixed timer | UNRESOLVED. | Do not promise date; user can set a personal reminder to recheck. |
| `TMR_STATE_VERIFICATION_UNKNOWN` | State/UT approval, land seeding, physical verification | No fixed timer nationally | UNRESOLVED. | Use state-specific timer only if separately sourced; otherwise prepare query after user-selected wait. |

## Retry And Idempotency

### PM-KISAN Synthetic Lifecycle

- No live retry against PM-KISAN, PFMS, UIDAI, NPCI, banks, CSCs, CPGRAMS, Mobile Seva, or any government system.
- Re-running a diagnosis on the same synthetic status must be idempotent: one active task per `case_id + failure_id + actor_id`.
- A user-marked offline task can create a new case event, but cannot change an official status without a synthetic fixture update.
- Payment reprocessing is represented only by synthetic events and must cite `06_FAILURE_MODE_DATABASE.md` `C-PMK-004`/`C-PMK-010` equivalent recovery claims.

### SMS

- Deduplicate inbound webhooks by provider message ID plus direction.
- Deduplicate outbound sends by `case_id + template_id + action_id + date_bucket`.
- Retry provider API network failures with exponential backoff and an idempotency key.
- Do not retry DLT/template/category failures until configuration is fixed.
- Do not retry opted-out contacts except allowed compliance/START responses.
- Treat delivery callbacks as asynchronous and out of order; use monotonic delivery state rank.

### Case Workflow

- `USER_MARKED_TASK_DONE` is idempotent for the same task revision. A repeated `DONE` returns an "already marked" response.
- `PACKET_DRAFTED` is versioned by evidence hash and claim-rule version; a new packet is created only when facts or rules change.
- `QUERY_PACKET_REQUESTED` never sends the packet automatically.

## Deterministic Recovery Rules

| rule_id | If synthetic status shows | Then create | Evidence | Rule confidence | Prototype note |
|---|---|---|---|---|---|
| `RULE-PMK-001` | `eKycStatus = NOT_DONE/PENDING` | eKYC task: use official PM-KISAN OTP route, CSC biometric route, or PM-KISAN app face-auth route; no eKYC in app. | `03:C-PMK-017`, `03:C-PMK-018`, `06:PMK-F001` | VERIFIED_OFFICIAL | User task completion is self-reported only. |
| `RULE-PMK-002` | `landSeedingStatus = NO/PENDING` | State/land-record task and checklist. | `03:C-PMK-006`, `03:C-PMK-007`, `03:C-PMK-017`, `06:PMK-F002` | VERIFIED_OFFICIAL for dependency | National local procedure unresolved; Maharashtra details are pilot-only. |
| `RULE-PMK-003` | `aadhaarBankStatus = NOT_LINKED/MAPPER_PENDING` | Bank/NPCI mapper task: ask bank for Aadhaar DBT seeding and NPCI mapper update. | `03:C-PMK-017`, `06:PMK-F003`, DBT/PFMS/NPCI claims in `06` | VERIFIED_OFFICIAL for generic DBT plus PM-KISAN prerequisite | Do not say PFMS or NPCI directly updates the mapper for the user. |
| `RULE-PMK-004` | `bankAccountStatus in [INVALID, WRONG_IFSC, ACCOUNT_REJECTED]` | Scheme/state record correction task plus bank validation explanation. | `06:PMK-F004`, `06:PMK-F005`, `06:PMK-F010` | VERIFIED_OFFICIAL generic payment/PM-KISAN reprocessing | Exact state correction UI unresolved. |
| `RULE-PMK-005` | `paymentStatus = RETURNED/REJECTED` with reason | Route by failure reason; if unknown, create evidence packet and official confirmation task. | `03:C-PMK-016`, `06:PMK-F010` | VERIFIED_OFFICIAL | Do not invent hidden failure reasons. |
| `RULE-PMK-006` | `physicalVerificationStatus = PENDING` | Physical verification evidence task; no bank/eKYC-only fix. | `03:C-PMK-008`, `06:PMK-F007` | SUPPORTED_OFFICIAL | Mark as official-source supported, not deterministic eligibility. |
| `RULE-PMK-007` | synthetic official status says confirmed exclusion | Explain no recovery rule for delayed dues unless classification is disputed; offer grievance packet. | `03:C-PMK-009`, `03:C-PMK-010`, `06:PMK-F008` | VERIFIED_OFFICIAL if status itself is official/synthetic | Prototype cannot decide exclusion. |
| `RULE-PMK-008` | `ftoStatus/paymentProcessing = PENDING` and no failure response | Wait/recheck task until DBT response or synthetic timer. | `06:PMK-F009`, generic DBT T+4 | VERIFIED_OFFICIAL generic DBT | Exact PM-KISAN public status timing unresolved. |
| `RULE-PMK-009` | all visible prerequisites corrected but payment still unresolved | Draft PM-KISAN query/CPGRAMS-ready evidence packet. | `03:C-PMK-022`, `03:C-PMK-023`, `06:PMK-F015` | VERIFIED_OFFICIAL for channels | Filing remains outside prototype. |
| `RULE-PMK-010` | `state = Maharashtra pilot` and land blocker | Use `7/12`, `8A`, mutation, Tehsildar/Talathi/Taluka Agriculture Officer workflow labels. | `_work/agent04` claims `C-PMK-407` through `C-PMK-411` | VERIFIED_OFFICIAL for state source; PROTOTYPE_SYNTHETIC for product use | Must display Maharashtra-only label. |

## Unresolved Issues

| issue_id | Issue | Impact | Current handling |
|---|---|---|---|
| `U-CANON-001` | No official public dictionary maps every PM-KISAN Know Your Status value to next action. | Parser cannot support arbitrary real statuses. | Use synthetic normalized statuses only; unknown maps to clarification. |
| `U-CANON-002` | No reviewed source authorizes third-party PM-KISAN, eKYC, UIDAI, PFMS, NPCI, bank, land-record, or grievance APIs. | No live integrations. | All adapters are `MOCKED` or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`. |
| `U-CANON-003` | PM-KISAN public status may not expose PFMS/APB return codes. | Exact bank failure diagnosis may be unavailable. | Use reason only when synthetic status includes it; otherwise `unknown payment return reason`. |
| `U-CANON-004` | Reprocessing cadence after correction is not publicly verified. | Cannot promise payment date. | Use delayed-dues principle only for correctable blockers and non-exclusion cases; no timing guarantee. |
| `U-CANON-005` | State-specific land correction routes vary. | National land checklist cannot name exact offices/documents. | Generic State/UT route nationally; Maharashtra pilot only when labeled. |
| `U-CANON-006` | Physical verification documents and officer path are not nationally specified. | Cannot provide deterministic physical-verification checklist nationally. | Provide neutral evidence categories and official-channel confirmation. |
| `U-CANON-007` | SMS provider capability differs for inbound India SMS. | Two-way SMS may be unavailable. | Support SMS simulator and IVR handoff; provider chosen later. |
| `U-CANON-008` | Production SMS DLT category and legal basis for independent PM-KISAN-related messages are unresolved. | Production messaging cannot be assumed. | Hackathon uses allowlisted/simulated synthetic messages; production requires legal/authorized review. |
| `U-CANON-009` | Kisan eMitra may already provide more personalized recovery than public sources reveal. | Competitive differentiation risk. | Position Kisan Sahayak as synthetic recovery workspace and evidence packet, not official chatbot. |

## Build Guardrails

- Use only synthetic records such as `SYNTH-PMK-001`, `SYNTH-CASE-001`, and short non-sensitive aliases like `KS-42`.
- Never collect, store, display, or transmit real Aadhaar, PAN, bank account, IFSC with account, OTP, password, mobile, beneficiary, registration, payment, land-record, or grievance identifiers.
- Every output must preserve the disclosure: `Independent hackathon prototype - not an official government service.`
- Deterministic next actions must cite verified official claims or be labeled `PROTOTYPE_SYNTHETIC`.
- User evidence and journalism can shape empathy and demo scenarios only; they cannot create deterministic recovery rules.
- Keep PM-KISAN lifecycle, Kisan Sahayak case lifecycle, and SMS lifecycle separate in data models, UI, tests, and analytics.
