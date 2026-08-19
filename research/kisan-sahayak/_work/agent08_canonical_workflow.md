# Agent 08 Canonical Workflow Freeze Memo

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Assignment

Wave 2 Agent 08 implemented the canonical freeze for Kisan Sahayak across:

- PM-KISAN service lifecycle,
- Kisan Sahayak case lifecycle,
- SMS conversation lifecycle,
- actors,
- failure IDs,
- recovery rules,
- event vocabulary,
- timers,
- retry/idempotency,
- evidence confidence,
- unresolved issues.

Files created:

- `research/kisan-sahayak/05_PMKISAN_STATE_MACHINE.md`
- `research/kisan-sahayak/12_WORKFLOW_ENGINE.md`
- `research/kisan-sahayak/_work/agent08_canonical_workflow.md`

No plan file was edited.

## Protocol Compliance

The work followed `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`.

Boundary observed:

- Passive reading of existing research artifacts only.
- No live PM-KISAN interaction.
- No beneficiary lookup.
- No forms submitted.
- No authentication.
- No government APIs.
- No scraping.
- No real Aadhaar, bank, OTP, phone, beneficiary, registration, payment, land, or grievance identifiers.

Deterministic rules were limited to verified official claims where available. Rules that rely on generic DBT/PFMS/NPCI evidence, state-specific evidence, search-captured portal text, provider evidence, or synthetic sequencing are marked with limitations or `PROTOTYPE_SYNTHETIC`.

## Inputs Read

Final artifacts:

- `03_PMKISAN_DOMAIN_MODEL.md`
- `04_PMKISAN_CITIZEN_JOURNEY.md`
- `06_FAILURE_MODE_DATABASE.md`
- `07_CITIZEN_PAIN_POINTS.md`
- `08_MIDDLEMAN_ANALYSIS.md`
- `09_SMS_FEASIBILITY.md`
- `10_SMS_UX_SPECIFICATION.md`
- `22_COMPETITIVE_ANALYSIS.md`

Wave 1 work memos:

- `_work/agent01_official_domain.md`
- `_work/agent02_payment_failures.md`
- `_work/agent03_ekyc_aadhaar_bank_dbt.md`
- `_work/agent04_land_pilot.md`
- `_work/agent05_citizen_pain_middlemen.md`
- `_work/agent06_sms_feasibility_ux.md`
- `_work/agent12_competition.md`

Seed brief:

- `research/india-public-digital-services-decision-brief.md`, especially the PM-KISAN recommendation and evidence notes.

## Canonical Freeze Decisions

### 1. Keep three state machines separate

The canonical model does not collapse official-service status, product case status, and SMS status into one lifecycle.

```mermaid
flowchart LR
    PMK[PMK_LIFECYCLE_*] -->|source status facts and mock payment events| Rules[Rules Engine]
    Rules --> Case[KS_CASE_*]
    SMS[KS_SMS_*] -->|user commands only| Case
    Case -->|user-marked task done does not mutate official status| PMK
```

Meaning:

- `PMK_LIFECYCLE_*` tracks a synthetic PM-KISAN service/payment state.
- `KS_CASE_*` tracks the Kisan Sahayak advisory workspace.
- `KS_SMS_*` tracks consent, menu, commands, confirmation, STOP/HELP/CALL, and delivery.
- A user replying `DONE` over SMS marks a Kisan Sahayak task as done by the user. It does not prove official PM-KISAN state changed.

### 2. Use `06_FAILURE_MODE_DATABASE.md` as canonical for failure IDs

`06_FAILURE_MODE_DATABASE.md` contains 15 final failure records and is the most complete failure taxonomy.

Canonical failure IDs:

| failure_id | Canonical family |
|---|---|
| `PMK-F001` | eKYC missing or not completed |
| `PMK-F002` | Land seeding or land-record verification missing |
| `PMK-F003` | Aadhaar not mapped to bank / NPCI mapper missing |
| `PMK-F004` | Wrong or incomplete bank account / IFSC details |
| `PMK-F005` | Bank account closed/frozen/dormant/inoperative/KYC pending |
| `PMK-F006` | Invalid, de-seeded, disabled, or cancelled Aadhaar for DBT |
| `PMK-F007` | Suspected exclusion pending physical verification |
| `PMK-F008` | Confirmed exclusion or ineligibility |
| `PMK-F009` | FTO/payment generated but response pending |
| `PMK-F010` | Payment returned/rejected after processing |
| `PMK-F011` | Beneficiary validation pending or no bank response |
| `PMK-F012` | Success reported but credit not visible in expected account |
| `PMK-F013` | State upload, approval, or inclusion delay |
| `PMK-F014` | Structural payment file or authorization error |
| `PMK-F015` | Grievance or query needed after unresolved delay |

### 3. Reconcile older shorthand aliases

`04_PMKISAN_CITIZEN_JOURNEY.md` used early shorthand IDs for a smaller failure set. The freeze preserves the source file but defines a canonical alias map in `05_PMKISAN_STATE_MACHINE.md`.

Important alias decisions:

- State verification pending is canonical `PMK-F013`, not `PMK-F004`.
- Suspected exclusion / physical verification is canonical `PMK-F007`, not `PMK-F005`.
- Payment returned/rejected is canonical `PMK-F010`, not `PMK-F006`.
- Query/grievance packet needed is canonical `PMK-F015`, not `PMK-F007`.

### 4. Keep mandatory prerequisites independent

Land seeding, eKYC, and Aadhaar-bank/NPCI mapping remain separate gates. Completing one does not imply the others.

Evidence basis:

- PM-KISAN official sources and Parliament answers support the current mandatory conditions: land seeding, eKYC, and Aadhaar-bank linking.
- DBT/PFMS/NPCI sources support the bank/NPCI mapper distinction.
- UIDAI sources support the eKYC/authentication boundary.

Product consequence:

- A synthetic status with both eKYC pending and bank/NPCI pending creates two tasks.
- The engine can recommend task sequencing, but cannot collapse the case into one "payment stopped" state.

### 5. Use Maharashtra land workflow only as a labeled pilot

The Maharashtra land pilot from `_work/agent04_land_pilot.md` is strong enough for a synthetic pilot because it has official state evidence for actor-level responsibilities and land artifacts such as `7/12`, `8A`, and mutation records.

It is not a national rule.

Required label:

```text
Maharashtra pilot only - do not generalize nationally.
```

### 6. Treat SMS as a companion channel

SMS is a command/checklist/reminder channel. It is not the primary diagnostic surface and not a freeform AI chat channel.

Canonical SMS decisions:

- Explicit opt-in and disclosure before active session.
- STOP, START, HELP, MENU, CALL supported.
- Numeric commands first.
- Sensitive input blocked and redacted.
- `DONE` requires confirmation.
- Delivery callbacks are monotonic and idempotent.
- Production SMS must be template-catalog driven; demo may be simulated or allowlisted.

## Canonical Actor Model

Actor categories frozen in `05_PMKISAN_STATE_MACHINE.md`:

| actor_id | Use |
|---|---|
| `ACT_FARMER_OR_HELPER` | Farmer/family/assisted user tasks and review. |
| `ACT_CSC_OR_ASSISTED_CHANNEL` | Official assisted route, especially biometric eKYC. |
| `ACT_STATE_UT_LOCAL_OFFICE` | State/UT, agriculture, revenue, district/block/tehsil/taluka, local verification. |
| `ACT_MH_REVENUE_AGRI_PILOT` | Maharashtra-only synthetic land pilot actors. |
| `ACT_PMK_PORTAL_APP` | Official portal/app/Kisan eMitra concept, no automation. |
| `ACT_DACFW_PMK_PROGRAM` | Central PM-KISAN payment/sanction actor in synthetic lifecycle. |
| `ACT_PFMS` | Payment platform and validation rails; not NPCI seeding actor. |
| `ACT_BANK_NPCI` | Bank account, KYC/account status, Aadhaar CBS link, NPCI mapper. |
| `ACT_UIDAI_EKYC` | Aadhaar/eKYC ecosystem boundary. |
| `ACT_GRIEVANCE_CHANNEL` | PM-KISAN query, State/District grievance, CPGRAMS concepts. |
| `ACT_SMS_PROVIDER` | SMS/webhook/DLT route. |

## Recovery Rule Confidence

The freeze uses these confidence labels:

| confidence | Meaning |
|---|---|
| `VERIFIED_OFFICIAL` | Direct competent official source. Eligible for deterministic rules if exceptions and boundaries are encoded. |
| `SUPPORTED_OFFICIAL` | Official source with limitation, indirect capture, age, or narrow scope. Use advisory or carefully scoped rule. |
| `SUPPORTED_SECONDARY` | Provider, institutional, journalism, partner, or user research evidence. Not enough for deterministic PM-KISAN rules. |
| `PROTOTYPE_SYNTHETIC` | Demo-only sequence or fixture behavior. |
| `UNRESOLVED` | No product rule except clarification/refusal/escalation. |

## Rule Freeze Summary

| rule | Deterministic? | Basis |
|---|---|---|
| eKYC pending -> official eKYC route task | Yes, for synthetic status | Verified PM-KISAN sources. |
| land seeding pending -> State/UT land-record task | Yes, for dependency; local details unresolved | Verified PM-KISAN sources. |
| Aadhaar-bank/NPCI pending -> bank mapper task | Yes, with generic DBT/PFMS/NPCI limitation | Verified PM-KISAN prerequisite plus official DBT/PFMS/NPCI sources. |
| payment returned with disclosed reason -> route by reason | Yes, if synthetic fixture discloses reason | PM-KISAN failed transaction workflow plus DBT/APB return families. |
| physical verification pending -> evidence/official verification route | Advisory | Supported official PM-KISAN portal notice; not final eligibility. |
| confirmed exclusion -> no delayed-dues recovery promise | Yes, if synthetic official status says confirmed exclusion | Verified exclusion and delayed-dues exception. |
| FTO/payment pending -> wait/recheck | Advisory with generic DBT timer | PM-KISAN payment lifecycle plus generic DBT response window. |
| unresolved after correction -> draft query packet | Yes for packet preparation only | Verified PM-KISAN/query/grievance channels; synthetic trigger. |
| Maharashtra 7/12/8A/mutation path | Prototype-specific deterministic rule | Verified Maharashtra source, labeled pilot only. |

## Timers Frozen

| timer_id | Freeze decision |
|---|---|
| `TMR_SMS_COMMAND_SESSION` | 30 minute inactive SMS command session. |
| `TMR_SMS_REMINDER_WINDOW` | Reminder permission separate from command session; prototype max once per case/day. |
| `TMR_DBT_RESPONSE_WINDOW` | Generic DBT T+4 working days can be used as "not final yet" context, not PM-KISAN guarantee. |
| `TMR_BANK_VALIDATION_DELAY` | Generic 7-day validation delay from DBT/PFMS context can trigger synthetic recheck/query. |
| `TMR_GRIEVANCE_EXPECTATION` | Two-week preferred grievance disposal can be cited as "preferably", never guaranteed. |
| `TMR_REPROCESSING_UNKNOWN` | No fixed timer. User-selected reminder only. |
| `TMR_STATE_VERIFICATION_UNKNOWN` | No fixed national timer. User-selected reminder only. |

## Retry And Idempotency Freeze

No external official retries exist in the prototype. All retries are internal only.

```mermaid
flowchart TD
    A[Event received] --> B{Idempotency key seen?}
    B -->|yes| C[Return stored result]
    B -->|no| D[Safety and redaction]
    D --> E[Apply transition]
    E --> F[Persist event and state]
    F --> G[Emit side effects if allowed]
```

Key decisions:

- Diagnosis idempotency key: `case_id + status_hash + rule_version`.
- Task idempotency key: `case_id + failure_id + actor_id + task_type + rule_version`.
- Packet idempotency key: `case_id + evidence_hash + packet_template_version + rule_version`.
- SMS send key: `case_id + phone_hash + template_id + action_id + date_bucket`.
- Inbound SMS key: `provider + provider_message_id + direction`.
- SMS delivery callbacks use monotonic state rank. `DELIVERED` cannot be downgraded by late `SENT`.

## Build Handoff

Implementation should use:

- `05_PMKISAN_STATE_MACHINE.md` for canonical vocabulary, states, actors, events, timers, confidence labels, and unresolved issues.
- `12_WORKFLOW_ENGINE.md` for data model, modules, guard rules, transition tables, rule pipeline, idempotency, and tests.
- `06_FAILURE_MODE_DATABASE.md` for canonical failure IDs and recovery paths.
- `09_SMS_FEASIBILITY.md` and `10_SMS_UX_SPECIFICATION.md` for SMS templates and compliance/UX constraints.

Recommended first build fixtures:

| fixture | Blockers | Why |
|---|---|---|
| `SYNTH-PMK-001` | `PMK-F001` + `PMK-F003` | Demonstrates separate eKYC and bank/NPCI tasks. |
| `SYNTH-PMK-002` | `PMK-F002` with Maharashtra pilot | Demonstrates land workflow and state-specific labeling. |
| `SYNTH-PMK-003` | `PMK-F005` + `PMK-F010` | Demonstrates bank return and reprocessing path. |
| `SYNTH-PMK-004` | `PMK-F007` | Demonstrates physical verification without eligibility decision. |
| `SYNTH-PMK-005` | `PMK-F009` then `PMK-F015` | Demonstrates wait vs grievance packet. |
| `SYNTH-PMK-006` | `PMK-F012` | Demonstrates success-but-not-found uncertainty. |

## Unresolved Issues

| issue_id | Issue | Consequence |
|---|---|---|
| `U-A08-001` | No official public PM-KISAN status-code dictionary was found. | Build normalized synthetic statuses only. |
| `U-A08-002` | No reviewed third-party official API authorization exists. | All official integrations remain mocked or future/authorized. |
| `U-A08-003` | PM-KISAN public UX may not expose PFMS/APB return codes. | Do not infer hidden reasons. |
| `U-A08-004` | Reprocessing cadence after correction is not verified. | No payment-date promise. |
| `U-A08-005` | State land workflows vary nationally. | Generic route nationally, Maharashtra pilot only where labeled. |
| `U-A08-006` | Physical verification documents and path are not nationally specified. | Neutral evidence checklist only. |
| `U-A08-007` | SMS provider capability for inbound India SMS varies. | Keep simulator and provider abstraction. |
| `U-A08-008` | Production SMS DLT/legal category is unresolved. | Demo/sandbox/allowlist only until reviewed. |
| `U-A08-009` | Kisan eMitra may already cover deeper remediation than public sources show. | Position as independent synthetic recovery workspace, not official chatbot. |
| `U-A08-010` | Exact translation/local-language template quality is untested. | English/Roman Hindi only for MVP unless reviewed. |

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

## Final Note

The canonical model supports a buildable recovery assistant: status explanation, actor routing, task tracking, SMS reminders, and draft evidence packet. It does not support live official integration, eligibility adjudication, beneficiary lookup, real eKYC, payment recovery, or grievance filing.
