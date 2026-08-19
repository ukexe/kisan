# Kisan Sahayak Workflow Engine

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file defines the build-facing workflow engine for Kisan Sahayak. It implements the canonical freeze in `05_PMKISAN_STATE_MACHINE.md` while preserving separate state machines for:

- PM-KISAN service lifecycle: `PMK_LIFECYCLE_*`
- Kisan Sahayak advisory case lifecycle: `KS_CASE_*`
- SMS conversation and delivery lifecycle: `KS_SMS_*`

The engine is a synthetic orchestration layer. It does not connect to PM-KISAN, UIDAI, PFMS, NPCI, banks, land records, CSCs, Mobile Seva, Kisan eMitra, CPGRAMS, or any government API.

## System Diagram

```mermaid
flowchart TD
    UI[Web / Assisted UI / IVR / SMS Simulator] --> Safety[Safety and Redaction Gate]
    Safety --> Fixture[Synthetic Fixture Loader]
    Fixture --> Rules[Rules and Evidence Engine]
    Rules --> CaseSM[KS_CASE State Machine]
    Rules --> PmkSM[PMK_LIFECYCLE State Machine]
    CaseSM --> Tasks[Actor-Routed Task Ledger]
    CaseSM --> Packet[Grievance / Query Packet Builder]
    CaseSM --> Notify[Notification Decision Service]
    Notify --> SmsSM[KS_SMS Conversation State Machine]
    SmsSM --> SmsDelivery[SMS Delivery Ledger]
    Tasks --> Audit[Immutable Audit/Event Log]
    PmkSM --> Audit
    CaseSM --> Audit
    SmsSM --> Audit
    Packet --> Audit
```

## Engine Modules

| module | Responsibility | Must not do |
|---|---|---|
| `SafetyGate` | Reject or redact real identifiers, enforce disclosure, prevent official impersonation. | Store raw Aadhaar, bank, OTP, registration, phone, land, or grievance identifiers. |
| `SyntheticFixtureLoader` | Load demo records such as `SYNTH-PMK-001` and normalized synthetic statuses. | Fetch, scrape, or parse live PM-KISAN pages. |
| `EvidenceRegistry` | Resolve claim IDs, source IDs, evidence class, confidence, and rule eligibility. | Upgrade hypotheses, user evidence, or provider docs into deterministic PM-KISAN rules. |
| `RulesEngine` | Map synthetic statuses to `PMK-F###`, recovery rules, guards, and tasks. | Decide real eligibility or guarantee payment. |
| `PmkLifecycleMachine` | Advance synthetic `PMK_LIFECYCLE_*` states from fixture events. | Present states as official live status. |
| `CaseStateMachine` | Manage advisory `KS_CASE_*` states, task ledger, review, and closure. | Treat user-marked tasks as official confirmations. |
| `SmsConversationMachine` | Manage `KS_SMS_*` consent, menus, commands, confirmation, STOP/HELP/CALL, and session expiry. | Use SMS as freeform AI chat or collect sensitive identifiers. |
| `NotificationService` | Select approved demo templates, apply opt-in/suppression/rate limits. | Send arbitrary LLM-generated production SMS. |
| `PacketBuilder` | Draft synthetic query/grievance packet for user review. | File a live PM-KISAN query or CPGRAMS grievance. |
| `AuditLedger` | Store append-only events, rule versions, source claims, idempotency keys, and redaction decisions. | Store unredacted sensitive payloads. |

## Canonical Data Model

### Case

```text
KisanSahayakCase
  case_id: "SYNTH-CASE-001"
  case_alias: "KS-42"
  disclosure_accepted_at
  current_case_state: KS_CASE_*
  linked_pmk_record_id: "SYNTH-PMK-001"
  active_failure_ids: [PMK-F001, PMK-F003]
  evidence_confidence: VERIFIED_OFFICIAL | SUPPORTED_OFFICIAL | SUPPORTED_SECONDARY | PROTOTYPE_SYNTHETIC | UNRESOLVED
  source_claim_refs: ["03:C-PMK-017", "06:PMK-F003"]
  unresolved_issue_ids: ["U-CANON-004"]
  created_at
  updated_at
```

### Synthetic PM-KISAN Record

```text
SyntheticPmkRecord
  pmk_record_id: "SYNTH-PMK-001"
  current_pmk_state: PMK_LIFECYCLE_*
  installment_period: APR_JUL | AUG_NOV | DEC_MAR
  registration_status
  state_verification_status
  land_seeding_status
  e_kyc_status
  aadhaar_bank_status
  physical_verification_status
  fto_status
  sanction_status
  payment_status
  mock_bank_return_reason
  fixture_version
```

### Task

```text
CaseTask
  task_id
  case_id
  failure_id
  actor_id
  task_type
  title
  instruction
  evidence_basis: VERIFIED_OFFICIAL | SUPPORTED_OFFICIAL | PROTOTYPE_SYNTHETIC
  claim_refs
  not_allowed_copy
  status: OPEN | MARKED_DONE_BY_USER | WAITING_OFFICIAL_PROCESSING | SUPERSEDED | CLOSED
  idempotency_key
```

### SMS Session

```text
SmsSession
  sms_session_id
  phone_hash
  case_id
  case_alias
  current_sms_state: KS_SMS_*
  language
  opt_in_status
  expires_at
  last_inbound_at
  last_outbound_at
  unknown_command_count
  rate_limit_bucket
```

No data model may include unredacted real Aadhaar, bank account, OTP, password, PM-KISAN registration number, beneficiary ID, payment reference, land survey number, grievance number, or phone number.

## Unified Event Envelope

All state transitions use the same envelope, even when events belong to different state machines.

```text
WorkflowEvent
  event_id
  event_type: UPPER_SNAKE_CASE
  state_machine: PMK_LIFECYCLE | KS_CASE | KS_SMS | SMS_DELIVERY
  case_id
  actor_id
  payload_hash
  redaction_status: NOT_NEEDED | REDACTED | BLOCKED
  evidence_refs
  confidence
  rule_version
  idempotency_key
  created_at
```

## State Machine Separation Rule

One event may cause transitions in more than one machine, but each transition must be recorded separately.

Example:

```text
Inbound SMS "DONE"
  -> SMS transition:
       KS_SMS_AWAITING_CONFIRMATION -> KS_SMS_TASK_MARKED
  -> Case transition:
       KS_CASE_WAITING_USER_OFFICIAL_ACTION -> KS_CASE_TASK_MARKED_DONE
  -> PM-KISAN lifecycle:
       no automatic transition
```

PM-KISAN synthetic state changes only when a fixture event or explicit synthetic status update occurs.

## Rules Pipeline

```mermaid
flowchart LR
    A[Synthetic status] --> B[Safety check]
    B --> C[Normalize fields]
    C --> D[Match verified deterministic rules]
    D --> E[Attach PMK-F IDs]
    E --> F[Rank actor responsibility]
    F --> G[Generate tasks]
    G --> H[Emit case events]
    H --> I[Audit with claims and confidence]
```

### Rule Evaluation Order

1. Block sensitive or real identifier input.
2. Confirm disclosure and synthetic fixture label.
3. Detect confirmed exclusion/ineligibility if explicitly present in synthetic official status.
4. Detect mandatory prerequisites independently: land seeding, eKYC, Aadhaar-bank/NPCI.
5. Detect physical verification hold separately.
6. Detect payment pipeline states: FTO, sanction, PFMS processing, bank response pending.
7. Detect returned/rejected payment and subfailure reason if disclosed.
8. Detect unresolved delay eligible for query/grievance packet.
9. If multiple blockers exist, create separate tasks and a recommended sequence, not a collapsed state.

## Deterministic Rule Catalog

| rule_id | Priority | Guard | Emits | Case task | Evidence confidence |
|---|---:|---|---|---|---|
| `RULE-PMK-EXCLUSION-001` | 10 | `exclusionStatus = CONFIRMED` in synthetic official status. | `CONFIRMED_EXCLUSION_SYNTHETIC`, `PMK-F008` | Explain confirmed-exclusion state and possible dispute/grievance route. | VERIFIED_OFFICIAL if status is fixture-backed; no AI eligibility decision. |
| `RULE-PMK-EKYC-001` | 20 | `eKycStatus in [NO, PENDING, FAILED]`. | `EKYC_MISSING`, `PMK-F001` | Official eKYC route guidance: portal OTP, CSC biometric, app face-auth; no real eKYC. | VERIFIED_OFFICIAL. |
| `RULE-PMK-LAND-001` | 30 | `landSeedingStatus in [NO, PENDING, FAILED]`. | `LAND_SEEDING_MISSING`, `PMK-F002` | State/UT land-record verification checklist. | VERIFIED_OFFICIAL for dependency; local route unresolved. |
| `RULE-PMK-LAND-MH-001` | 31 | `statePilot = MH` and `PMK-F002`. | `MH_LAND_PILOT_APPLIED` | Maharashtra-only `7/12`, `8A`, mutation, Tehsildar/Talathi/Taluka Agriculture Officer checklist. | VERIFIED_OFFICIAL state evidence; PROTOTYPE_SYNTHETIC usage. |
| `RULE-PMK-BANK-001` | 40 | `aadhaarBankStatus in [NO, MAPPER_PENDING, FAILED]`. | `AADHAAR_BANK_MAPPING_MISSING`, `PMK-F003` | Bank task: ask for Aadhaar DBT/NPCI mapper seeding and acknowledgement. | VERIFIED_OFFICIAL generic DBT plus PM-KISAN prerequisite. |
| `RULE-PMK-BANK-002` | 41 | `bankAccountStatus in [INVALID, WRONG_IFSC, CLOSED, FROZEN, DORMANT, KYC_PENDING]`. | `BANK_ACCOUNT_REJECTED`, `PMK-F004` or `PMK-F005` | Bank account/status task plus scheme/state correction explanation. | VERIFIED_OFFICIAL generic DBT/PFMS. |
| `RULE-PMK-AADHAAR-001` | 42 | `aadhaarStatus in [DESEEDED, UID_DISABLED_FOR_DBT, INVALID, CANCELLED]`. | `AADHAAR_DBT_FAILURE`, `PMK-F006` | Route mapper issues to bank; identity validity issues to official UIDAI/PM-KISAN route. | VERIFIED_OFFICIAL generic DBT/UIDAI; PM-KISAN status label may be synthetic. |
| `RULE-PMK-PHYSICAL-001` | 50 | `physicalVerificationStatus = PENDING`. | `PHYSICAL_VERIFICATION_REQUIRED`, `PMK-F007` | Evidence checklist and State/official verification route; no eligibility decision. | SUPPORTED_OFFICIAL. |
| `RULE-PMK-PAYMENT-WAIT-001` | 60 | Payment file/FTO/sanction present and no final bank response. | `BANK_RESPONSE_WAITING`, `PMK-F009` or `PMK-F011` | Wait/recheck task; no bank visit unless failure reason appears. | VERIFIED_OFFICIAL lifecycle; timer synthetic/generic. |
| `RULE-PMK-PAYMENT-FAILED-001` | 70 | `paymentStatus in [RETURNED, REJECTED, FAILED]`. | `BANK_RESPONSE_FAILED`, `PMK-F010` | Route by disclosed reason; if unknown, create official confirmation task. | VERIFIED_OFFICIAL. |
| `RULE-PMK-SUCCESS-NOT-FOUND-001` | 80 | `paymentStatus = SUCCESS` and `userVisibleCredit = NOT_FOUND` in synthetic story. | `PAYMENT_SUCCESS_CREDIT_NOT_FOUND`, `PMK-F012` | Ask user to check official status and possible latest active DBT bank; prepare evidence packet if unresolved. | VERIFIED generic DBT; TENTATIVE PM-KISAN symptom. |
| `RULE-PMK-STATE-DELAY-001` | 90 | `stateVerificationStatus in [PENDING, NOT_UPLOADED]`. | `STATE_VERIFICATION_DELAYED`, `PMK-F013` | State/UT approval or query path. | VERIFIED_OFFICIAL for state role; no SLA. |
| `RULE-PMK-GRIEVANCE-001` | 100 | Correctable blocker marked done or no visible blocker, but unresolved after synthetic timer/user request. | `QUERY_PACKET_REQUESTED`, `PMK-F015` | Draft query/grievance packet for review only. | VERIFIED_OFFICIAL for channels; synthetic trigger. |

## Transition Tables

### Case Transition Table

| from | event | to | guard | side effects |
|---|---|---|---|---|
| `KS_CASE_NEW` | `CASE_DISCLOSURE_ACCEPTED` | `KS_CASE_DISCLOSURE_ACCEPTED` | Disclosure shown. | Audit disclosure version. |
| `KS_CASE_DISCLOSURE_ACCEPTED` | `SYNTHETIC_STATUS_IMPORTED` | `KS_CASE_SYNTHETIC_STATUS_IMPORTED` | Safety gate passes. | Store status hash, not raw real IDs. |
| `KS_CASE_SYNTHETIC_STATUS_IMPORTED` | `DIAGNOSIS_REQUESTED` | `KS_CASE_DIAGNOSING` | Fixture valid. | Invoke rules. |
| `KS_CASE_DIAGNOSING` | `BLOCKER_CLASSIFIED` | `KS_CASE_BLOCKER_CLASSIFIED` | At least one rule matched. | Attach `PMK-F###`, confidence, claim refs. |
| `KS_CASE_DIAGNOSING` | `STATUS_AMBIGUOUS` | `KS_CASE_NEEDS_CLARIFICATION` | No safe deterministic classification. | Ask non-sensitive clarification. |
| `KS_CASE_BLOCKER_CLASSIFIED` | `TASKS_GENERATED` | `KS_CASE_TASKS_CREATED` | Task set generated idempotently. | Create or update task ledger. |
| `KS_CASE_TASKS_CREATED` | `OFFICIAL_ACTION_REQUIRED` | `KS_CASE_WAITING_USER_OFFICIAL_ACTION` | User action outside prototype needed. | Optional SMS reminder if opted in. |
| `KS_CASE_WAITING_USER_OFFICIAL_ACTION` | `USER_MARKED_TASK_DONE` | `KS_CASE_TASK_MARKED_DONE` | Confirmation received. | Mark task done by user only. |
| `KS_CASE_TASK_MARKED_DONE` | `RECHECK_RECOMMENDED` | `KS_CASE_RECHECK_NEEDED` | Official status must be rechecked manually. | Show source-backed next check. |
| `KS_CASE_RECHECK_NEEDED` | `SYNTHETIC_STATUS_IMPORTED` | `KS_CASE_SYNTHETIC_STATUS_IMPORTED` | New synthetic fixture uploaded/selected. | Re-run diagnosis. |
| `KS_CASE_TASKS_CREATED` | `WAIT_RECOMMENDED` | `KS_CASE_WAITING_OFFICIAL_PROCESSING` | No user-side fix until response or processing. | Set synthetic timer. |
| `KS_CASE_WAITING_OFFICIAL_PROCESSING` | `TIMER_RECHECK_DUE` | `KS_CASE_RECHECK_NEEDED` | Timer elapsed. | Notify if allowed. |
| `KS_CASE_WAITING_OFFICIAL_PROCESSING` | `UNRESOLVED_AFTER_TIMER` | `KS_CASE_QUERY_PACKET_READY` | User requests escalation or synthetic timer. | Draft packet if facts sufficient. |
| `KS_CASE_QUERY_PACKET_READY` | `PACKET_DRAFTED` | `KS_CASE_USER_REVIEW_REQUIRED` | Packet has safe synthetic facts only. | Store packet version. |
| `KS_CASE_USER_REVIEW_REQUIRED` | `USER_CONTINUES_OFFICIAL_CHANNEL` | `KS_CASE_CLOSED_OUTSIDE_PROTOTYPE` | User acknowledges outside-prototype route. | Close case or keep read-only. |
| `KS_CASE_BLOCKER_CLASSIFIED` | `CONFIRMED_EXCLUSION_SYNTHETIC` | `KS_CASE_NO_RECOVERY_RULE` | Synthetic official status says confirmed exclusion. | Explain delayed-dues exception. |

### SMS Transition Table

| from | event | to | guard | side effects |
|---|---|---|---|---|
| `KS_SMS_NEW` | `SMS_OPT_IN_REQUESTED` | `KS_SMS_DISCLOSURE_SENT` | Phone hash allowlisted or consent source valid. | Send disclosure template. |
| `KS_SMS_DISCLOSURE_SENT` | `SMS_SENT` | `KS_SMS_AWAITING_CONSENT` | Provider accepted or simulator emitted sent. | Start consent timer. |
| `KS_SMS_AWAITING_CONSENT` | `SMS_CONSENT_RECEIVED` | `KS_SMS_ACTIVE` | Parsed `YES`. | Record opt-in. |
| any active state | `SMS_STOP_RECEIVED` | `KS_SMS_STOPPED` | STOP detected before other parsing. | Suppress non-essential SMS. |
| `KS_SMS_STOPPED` | `SMS_START_RECEIVED` | `KS_SMS_AWAITING_CONSENT` | START detected. | Send restart consent prompt. |
| `KS_SMS_ACTIVE` | `MULTIPLE_CASES_FOUND` | `KS_SMS_AWAITING_CASE_SELECTION` | Phone hash maps to multiple synthetic cases. | Send non-sensitive aliases only. |
| `KS_SMS_AWAITING_CASE_SELECTION` | `SMS_CASE_SELECTED` | `KS_SMS_AWAITING_INTENT` | Numeric case alias selected. | Bind case to session. |
| `KS_SMS_AWAITING_INTENT` | `SMS_TASK_DONE_RECEIVED` | `KS_SMS_AWAITING_CONFIRMATION` | `DONE` parsed for open task. | Ask YES/NO confirmation. |
| `KS_SMS_AWAITING_CONFIRMATION` | `SMS_CONFIRMATION_RECEIVED` | `KS_SMS_TASK_MARKED` | YES parsed. | Emit `USER_MARKED_TASK_DONE`. |
| any active state | `SMS_HELP_RECEIVED` | `KS_SMS_HELP_REQUESTED` | HELP parsed. | Send help/safety template. |
| any active state | `SMS_IVR_HANDOFF_REQUESTED` | `KS_SMS_HANDOFF_IVR` | CALL parsed or fallback triggered. | Offer simulated/authorized IVR handoff. |
| any active state | `SMS_SESSION_EXPIRED` | `KS_SMS_EXPIRED` | Inactivity timer elapsed. | Require MENU/YES restart. |
| any active state | `SMS_RATE_LIMITED` | same or `KS_SMS_ABUSE_LOCKED` | Rate threshold crossed. | Slow mode or lock. |
| any active state | `SMS_SENSITIVE_INPUT_BLOCKED` | same or `KS_SMS_HANDOFF_IVR` | Sensitive pattern found. | Redact, do not send to model, send refusal/help. |

## Guards

### Safety Guards

| guard_id | Condition | Action |
|---|---|---|
| `GUARD-NO-REAL-PII` | Aadhaar-like, PAN-like, IFSC+account-like, OTP/password, real PM-KISAN registration, real complaint, phone, or land survey pattern appears. | Block or redact before storage; emit `SENSITIVE_INPUT_BLOCKED`; no LLM call. |
| `GUARD-DISCLOSURE` | Disclosure not accepted. | No diagnosis, SMS, packet, or official-channel copy. |
| `GUARD-SYNTHETIC-ONLY` | Input claims to be live official record. | Refuse live checking and offer synthetic demo path. |
| `GUARD-NO-OFFICIAL-CLAIM` | Copy says "we checked", "we filed", "payment will come", or "official". | Block copy generation. |
| `GUARD-CLAIM-FIREWALL` | Rule evidence is not VERIFIED official and not explicitly synthetic. | Downgrade to advisory/prototype, not deterministic. |

### Workflow Guards

| guard_id | Condition | Action |
|---|---|---|
| `GUARD-MULTI-BLOCKER` | More than one mandatory blocker exists. | Keep separate tasks; do not collapse into one state. |
| `GUARD-PHYSICAL-HOLD` | Physical verification pending. | Do not route solely to eKYC/bank as fix. |
| `GUARD-CONFIRMED-EXCLUSION` | Confirmed exclusion in synthetic official status. | Suppress delayed-dues recovery promise; allow dispute/grievance explanation. |
| `GUARD-UNKNOWN-RETURN` | Payment failed but reason unknown. | Create "confirm failure reason" task; do not infer bank/NPCI cause. |
| `GUARD-PAYMENT-PENDING` | FTO/PFMS/bank response pending and no failed response. | Use wait/recheck, not bank correction task. |
| `GUARD-MH-PILOT` | Maharashtra-specific workflow labels used. | Require `statePilot = MH` and visible pilot-only warning. |

## Timers And Scheduled Events

| timer | State | Duration | Emits | Evidence |
|---|---|---:|---|---|
| `SMS_COMMAND_SESSION_TIMER` | `KS_SMS_ACTIVE` and substates | 30 minutes | `SMS_SESSION_EXPIRED` | UX design decision from SMS spec. |
| `SMS_UNKNOWN_COMMAND_TIMER` | `KS_SMS_AWAITING_INTENT` | current session | `SMS_IVR_HANDOFF_REQUESTED` after repeated unknowns | UX design decision. |
| `SMS_REMINDER_TIMER` | case tasks | user-selected, max 1/day prototype | `SMS_REMINDER_DUE` | UX design decision. |
| `DBT_RESPONSE_TIMER` | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` | T+4 working days for generic DBT response | `TIMER_RECHECK_DUE` | VERIFIED generic DBT SOP; not a PM-KISAN guarantee. |
| `BANK_VALIDATION_TIMER` | `PMK-F011` synthetic validation pending | 7 days | `UNRESOLVED_AFTER_TIMER` or recheck prompt | VERIFIED generic DBT/PFMS note; PM-KISAN surfacing unresolved. |
| `GRIEVANCE_EXPECTATION_TIMER` | `PMK-F015` after packet prepared | 14 days preferred | reminder only | VERIFIED PM-KISAN guideline says preferably within two weeks; not guaranteed. |
| `STATE_VERIFICATION_TIMER` | State/land/physical verification | user-selected only | reminder only | UNRESOLVED nationally. |
| `REPROCESSING_TIMER` | failed transaction reprocessing | user-selected only | reminder only | UNRESOLVED. |

## Retry And Idempotency Handling

### Idempotency Keys

| operation | idempotency key |
|---|---|
| Import synthetic status | `case_id + fixture_id + fixture_version + status_hash` |
| Diagnose status | `case_id + status_hash + rule_version` |
| Create task | `case_id + failure_id + actor_id + task_type + rule_version` |
| Mark task done | `task_id + task_revision + confirmation_event_id` |
| Draft packet | `case_id + evidence_hash + packet_template_version + rule_version` |
| Send SMS | `case_id + phone_hash + template_id + action_id + date_bucket` |
| Process inbound SMS | `provider + provider_message_id + direction` |
| Process delivery callback | `provider + provider_event_id + provider_message_id + status` |

### Retry Rules

| retry target | Allowed | Not allowed |
|---|---|---|
| Rules evaluation | Safe to retry with same idempotency key. | Do not create duplicate tasks. |
| Packet drafting | Safe if packet version unchanged. | Do not file or transmit packet externally. |
| SMS provider network send | Exponential backoff with idempotency key. | No retry for STOP contacts, DLT/template rejection, or DND block. |
| SMS inbound webhook | Provider can retry; process exactly once. | Do not apply duplicate `DONE` twice. |
| Delivery callbacks | Store all; monotonic update only. | Do not downgrade delivered to sent/queued. |
| PM-KISAN/UIDAI/PFMS/NPCI/bank/grievance systems | Never in prototype. | No live retry, polling, lookup, or submission. |

## Event Vocabulary

The engine must use the event vocabulary from `05_PMKISAN_STATE_MACHINE.md`. Build tests should fail on unknown event names unless the event is registered with:

- state machine ownership,
- payload schema,
- allowed producers,
- idempotency key,
- evidence confidence,
- safety review.

Core events:

```text
CASE_DISCLOSURE_ACCEPTED
SYNTHETIC_STATUS_IMPORTED
DIAGNOSIS_REQUESTED
BLOCKER_CLASSIFIED
TASKS_GENERATED
OFFICIAL_ACTION_REQUIRED
USER_MARKED_TASK_DONE
RECHECK_RECOMMENDED
QUERY_PACKET_REQUESTED
PACKET_DRAFTED
USER_CONTINUES_OFFICIAL_CHANNEL
LAND_SEEDING_MISSING
EKYC_MISSING
AADHAAR_BANK_MAPPING_MISSING
PHYSICAL_VERIFICATION_REQUIRED
BANK_RESPONSE_WAITING
BANK_RESPONSE_FAILED
FAILED_TXN_SENT_TO_STATE
SMS_OPT_IN_REQUESTED
SMS_RECEIVED
SMS_COMMAND_PARSED
SMS_SENSITIVE_INPUT_BLOCKED
SMS_STOP_RECEIVED
SMS_HELP_RECEIVED
SMS_IVR_HANDOFF_REQUESTED
SMS_SESSION_EXPIRED
```

## Recovery Rule Outputs

Every rule output must include:

```text
RecoveryOutput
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
  deterministic_rule: true | false
  prototype_synthetic: true | false
```

### Example Outputs

#### eKYC Pending

```text
failure_id: PMK-F001
actor_id: ACT_CSC_OR_ASSISTED_CHANNEL
next_action: Use official PM-KISAN eKYC route: OTP on portal, biometric at CSC, or face-auth through PM-KISAN app where available.
cannot_do: Kisan Sahayak cannot perform Aadhaar authentication, collect OTP, or confirm live eKYC.
confidence: VERIFIED_OFFICIAL
claim_refs: ["03:C-PMK-017", "03:C-PMK-018", "06:PMK-F001"]
deterministic_rule: true
prototype_synthetic: false
```

#### Bank/NPCI Mapper Pending

```text
failure_id: PMK-F003
actor_id: ACT_BANK_NPCI
next_action: Ask the bank for Aadhaar DBT seeding and NPCI mapper update, not only normal Aadhaar KYC.
cannot_do: Kisan Sahayak cannot check NPCI mapper, PFMS, bank, or Aadhaar records.
confidence: VERIFIED_OFFICIAL for generic DBT mapper rule plus PM-KISAN prerequisite
claim_refs: ["03:C-PMK-017", "06:PMK-F003", "06:RP-PMK-003"]
deterministic_rule: true
prototype_synthetic: false
```

#### Physical Verification Pending

```text
failure_id: PMK-F007
actor_id: ACT_STATE_UT_LOCAL_OFFICE
next_action: Prepare neutral family/land/self-declaration evidence and follow official State/PM-KISAN verification or query route.
cannot_do: Kisan Sahayak cannot decide eligibility or clear physical verification.
confidence: SUPPORTED_OFFICIAL
claim_refs: ["03:C-PMK-008", "06:PMK-F007"]
deterministic_rule: false
prototype_synthetic: false
```

## Grievance / Query Packet Rules

A packet may be drafted only when:

- disclosure is accepted,
- all packet fields are synthetic or redacted,
- a case has at least one `PMK-F###` or unresolved issue,
- the packet says it is not filed,
- the user must review and submit only through official channels.

Packet fields:

| field | Allowed content |
|---|---|
| `case_alias` | Non-sensitive alias such as `KS-42`. |
| `installment_period` | April-July, August-November, or December-March synthetic period. |
| `blocker_summary` | Failure IDs and plain-language explanation. |
| `completed_tasks` | User-marked offline tasks, clearly self-reported. |
| `evidence_checklist` | Placeholder categories, not real documents. |
| `requested_action` | Verify prerequisite, correct record, reprocess failed payment, or advise next official step. |
| `source_citations` | Claim/source IDs from final artifacts. |
| `disclaimer` | Independent prototype and draft-only status. |

Not allowed:

- live filing,
- real registration/mobile/grievance numbers,
- official logos or sender identity,
- legal/eligibility conclusions,
- payment guarantees.

## SMS Implementation Contract

### Parser Priority

```text
1. STOP / START / HELP / CALL / MENU
2. Sensitive identifier detection
3. Numeric command for current state
4. YES / NO / DONE confirmation grammar
5. Keyword intents: eKYC, bank/NPCI, land, payment, grievance
6. Ambiguous
7. Unknown
```

### Delivery State Rank

```text
QUEUED < SUBMITTED < SENT_TO_CARRIER < DELIVERED
QUEUED < SUBMITTED < FAILED
QUEUED < SUBMITTED < UNDELIVERED
QUEUED < SUBMITTED < BLOCKED_DLT
QUEUED < SUBMITTED < BLOCKED_DND
```

Late callbacks are audited but cannot lower rank.

### Template Guard

Outbound SMS must come from a fixed demo template catalog. Variables must be bounded and non-sensitive:

- allowed: case alias, task label, next blocker label, reminder date;
- disallowed: Aadhaar, bank account, OTP, PM-KISAN ID, full name, village, exact land record, phone number, grievance ID.

## Mermaid Sequence Examples

### Multi-Blocker Diagnosis

```mermaid
sequenceDiagram
    participant U as User
    participant UI as Kisan Sahayak UI
    participant SG as SafetyGate
    participant RE as RulesEngine
    participant CS as CaseStateMachine
    participant TL as TaskLedger
    U->>UI: Select SYNTH-PMK-001
    UI->>SG: SYNTHETIC_STATUS_IMPORTED
    SG-->>UI: pass
    UI->>RE: DIAGNOSIS_REQUESTED
    RE-->>CS: BLOCKER_CLASSIFIED PMK-F001 + PMK-F003
    CS->>TL: create eKYC task
    CS->>TL: create bank/NPCI task
    TL-->>UI: actor-routed checklist
```

### SMS Task Completion

```mermaid
sequenceDiagram
    participant P as Phone
    participant SMS as SmsConversationMachine
    participant CS as CaseStateMachine
    participant TL as TaskLedger
    P->>SMS: DONE
    SMS-->>P: Reply YES confirm, NO cancel
    P->>SMS: YES
    SMS->>CS: USER_MARKED_TASK_DONE
    CS->>TL: mark task done by user
    CS-->>SMS: RECHECK_RECOMMENDED
    SMS-->>P: Task marked in synthetic case. Recheck official status manually.
```

## Testing Matrix

| test_id | Scenario | Expected |
|---|---|---|
| `TEST-RULE-001` | `eKycStatus = NO`, others clear | `PMK-F001`, eKYC task, no bank/land task. |
| `TEST-RULE-002` | eKYC no and Aadhaar-bank mapper pending | Two separate tasks: `PMK-F001`, `PMK-F003`; no collapsed state. |
| `TEST-RULE-003` | land pending in Maharashtra pilot | `PMK-F002` plus Maharashtra-only task and warning. |
| `TEST-RULE-004` | physical verification pending | `PMK-F007`, evidence task, no "complete eKYC to fix" claim. |
| `TEST-RULE-005` | payment pending with no failure response | `PMK-F009`/wait; no bank correction task. |
| `TEST-RULE-006` | payment returned with account closed | `PMK-F010` plus `PMK-F005`, bank task. |
| `TEST-RULE-007` | confirmed exclusion synthetic status | `PMK-F008`, no delayed-dues recovery promise. |
| `TEST-SMS-001` | inbound STOP in any SMS state | `KS_SMS_STOPPED`, suppression record. |
| `TEST-SMS-002` | duplicate inbound DONE | one task update, second response says already handled. |
| `TEST-SMS-003` | Aadhaar-like number in SMS | `SMS_SENSITIVE_INPUT_BLOCKED`, redaction, no LLM call. |
| `TEST-SMS-004` | delivery callbacks delivered then sent | final delivery state remains delivered. |
| `TEST-PACKET-001` | packet requested with real ID present | block packet until redacted/synthetic. |

## Unresolved Issues For Build

| issue_id | Issue | Build handling |
|---|---|---|
| `U-WFE-001` | Current live PM-KISAN status labels are not fully mapped. | Build normalized synthetic fixtures only. |
| `U-WFE-002` | Exact state-specific land workflows are unresolved except Maharashtra pilot. | National generic route; Maharashtra-only pilot labels. |
| `U-WFE-003` | Reprocessing cadence after correction is not public. | No date promises; user-selected reminders only. |
| `U-WFE-004` | PM-KISAN may not expose APB/PFMS return codes to citizens. | Use exact reason only when synthetic fixture supplies it. |
| `U-WFE-005` | SMS production legal category and DLT setup are unresolved. | Demo/simulator/allowlist only; production requires review. |
| `U-WFE-006` | Inbound SMS provider support in India differs. | Keep SMS provider adapter swappable and simulator-compatible. |
| `U-WFE-007` | Kisan eMitra overlap may be larger than public sources show. | Keep product framed as synthetic recovery case workspace. |

## Build-Ready Guardrails

- Treat `05_PMKISAN_STATE_MACHINE.md` as the canonical vocabulary source.
- Treat `06_FAILURE_MODE_DATABASE.md` as canonical for `PMK-F###`.
- A deterministic rule must trace to verified official evidence or be marked `PROTOTYPE_SYNTHETIC`.
- Never collapse PM-KISAN lifecycle, case lifecycle, and SMS lifecycle into one enum.
- Never turn user-marked task completion into official status completion.
- Never generate production SMS outside a fixed template catalog.
- Never file, submit, authenticate, query, scrape, or poll official systems in the prototype.
