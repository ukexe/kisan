# Kisan Sahayak Dashboard Specification

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file specifies the Kisan Sahayak dashboard package. The dashboard is not the citizen's primary UI. The citizen-facing channel is SMS/voice-friendly support and assisted web. The dashboard exists for hackathon demonstration, operator case monitoring, workflow visibility, synthetic beneficiary inspection, dependency graph review, safe AI/rule trace, grievance packet review, mock integration visibility, audit log inspection, and system health.

The dashboard must make the hidden workflow visible without becoming an official case-management system. It uses synthetic cases, mocked adapters, and future-integration labels only.

## Product Promise

The dashboard should answer these questions in one minute:

- What synthetic case is active?
- Which PM-KISAN-like blocker is preventing the installment in the demo?
- Who is the next responsible actor: farmer/helper, CSC, bank/NPCI, State/UT office, PFMS/payment system, or grievance channel?
- Which parts are official-source-backed, advisory, synthetic, or unresolved?
- What SMS/IVR messages were sent or simulated?
- What would the grievance/query packet contain?
- Which mock integrations are healthy or failing?
- What audit events prove that the prototype did not call live government systems or store real PII?

## Dashboard Boundary

The dashboard can:

- View and filter synthetic cases.
- Show normalized PM-KISAN-like lifecycle states.
- Show Kisan Sahayak case states and SMS states.
- Advance mock fixture events for demo.
- Review actor-routed tasks.
- Inspect safe reasoning traces without chain-of-thought.
- Preview draft grievance/query packets.
- Inspect mock integration status.
- Inspect audit events, redaction decisions, idempotency keys, and rule versions.
- Monitor synthetic health metrics.

The dashboard cannot:

- Query live PM-KISAN, UIDAI, PFMS, NPCI, bank, land-record, CSC, Mobile Seva, Kisan eMitra, UMANG, CPGRAMS, or government systems.
- Authenticate or perform eKYC.
- File grievances.
- Decide eligibility.
- Store real PII.
- Hide synthetic/mock/future labels.
- Display model chain-of-thought.

## Source Basis

The dashboard implements:

- Actor model, state machines, events, timers, confidence labels, and unresolved issues from `05_PMKISAN_STATE_MACHINE.md`.
- Workflow engine modules, guards, rule outputs, audit envelope, transition tables, and test matrix from `12_WORKFLOW_ENGINE.md`.
- Failure IDs and recovery paths from `06_FAILURE_MODE_DATABASE.md`.
- SMS state and template constraints from `09_SMS_FEASIBILITY.md` and `10_SMS_UX_SPECIFICATION.md`.
- Assisted-mode and privacy warnings from `07_CITIZEN_PAIN_POINTS.md` and `08_MIDDLEMAN_ANALYSIS.md`.
- Competitive positioning from `22_COMPETITIVE_ANALYSIS.md`: the dashboard should look like a recovery workspace and evidence harness, not another PM-KISAN chatbot.

## Dashboard Information Architecture

Routes:

```text
/dashboard
/dashboard/cases
/dashboard/cases/[caseAlias]
/dashboard/workflows
/dashboard/integrations
/dashboard/audit
/dashboard/health
/dashboard/demo-controls
```

Primary navigation:

- `Overview`
- `Cases`
- `Workflows`
- `Integrations`
- `Audit`
- `Health`
- `Demo Controls`

Secondary navigation inside a case:

- `Summary`
- `Beneficiary`
- `Tasks`
- `Graph`
- `SMS/IVR`
- `Safe Trace`
- `Packet`
- `Audit`

Mobile navigation:

- Overview cards first.
- Case detail tabs collapse into a segmented control.
- Dependency graph becomes a dependency list.
- Audit log becomes stacked rows.
- Demo controls are separated from read-only case data to prevent accidental state changes.

## Dashboard Layout

### Desktop Shell

Recommended zones:

```text
Left sidebar: navigation
Top bar: environment, disclosure, fixture controls, search
Main: selected dashboard screen
Right rail: selected case summary, labels, safety status
```

### Mobile Shell

Recommended zones:

```text
Top bar: product + disclosure chip
Section tabs: overview/cases/workflows/etc.
Main: single-column cards
Sticky bottom action: only when a safe demo action is available
```

### Global Header Requirements

Always show:

- `Kisan Sahayak`
- `DEMO MODE`
- `Synthetic data only`
- `Not official`

If any mock integration card is visible, also show:

```text
No live government system has been contacted.
```

## Dashboard Overview Screen

Purpose: present demo-wide status at a glance.

Cards:

1. Active synthetic cases.
2. Open blockers by failure ID.
3. Actor workload.
4. Mock integration status.
5. SMS simulator status.
6. Sensitive input blocks.
7. Packets ready for review.
8. System health.

Primary widgets:

- Case queue preview.
- Dependency graph summary.
- Recent audit events.
- Demo script progress.

Acceptance criteria:

- Overview displays full or compact disclosure.
- Counts are labeled synthetic.
- No card uses real beneficiary, phone, bank, Aadhaar, land, or grievance details.
- Each metric links to the filtered detail view.
- Mobile first screen shows active blockers and mock integration status without horizontal scrolling.

## Case Queue Screen

Purpose: monitor synthetic cases and show what needs attention.

Columns or stacked fields:

- Case alias.
- Fixture ID.
- Current `KS_CASE_*` state.
- Current `PMK_LIFECYCLE_*` state.
- Active failure IDs.
- Responsible actor.
- Next action.
- Confidence.
- Packet status.
- Last event time.

Filters:

- Failure ID: `PMK-F001` through `PMK-F015`.
- Actor ID.
- Case state.
- PM-KISAN lifecycle state.
- Packet ready.
- Sensitive input blocked.
- Mock adapter error.
- Maharashtra pilot.

Sort options:

- Last updated.
- Number of blockers.
- Packet ready first.
- Operator attention needed.
- Demo order.

Acceptance criteria:

- The queue can show all six recommended first-build fixtures.
- Multi-blocker cases are not collapsed into one generic problem.
- `PMK-F007` and `PMK-F008` cases display eligibility caution labels.
- The queue remains usable on 360px mobile width with stacked rows.

## Case Detail Screen

Purpose: give the operator a complete, safe view of one synthetic recovery case.

Required sections:

- Case summary.
- Synthetic beneficiary view.
- Current blocker summary.
- Actor-routed tasks.
- Dependency graph/list.
- SMS/IVR transcript.
- Safe trace.
- Grievance packet.
- Mock adapter activity.
- Audit events.

### Case Summary

Fields:

```text
caseAlias
fixtureId
fixtureVersion
currentCaseState
currentPmkLifecycleState
currentSmsState
installmentPeriod
activeFailureIds
primaryActor
language
labels
lastUpdatedAt
```

Acceptance:

- Shows `SYNTHETIC` near the case alias.
- Does not show real or realistic IDs.
- Shows "user-marked" when a task is done by user action.

### Synthetic Beneficiary View

Allowed content:

- Synthetic name.
- Synthetic district/state.
- Case alias.
- Fixture ID.
- Language preference.
- Installment period.
- Active blocker labels.
- Safe contact status such as `SMS simulator enabled`.

Disallowed content:

- Real Aadhaar or Aadhaar-like numbers.
- Real mobile number.
- Real bank account, IFSC/account pair, passbook, or NPCI details.
- Real PM-KISAN registration, beneficiary, payment, grievance, or land-record IDs.
- Exact real village, household, family, or complaint details.

Acceptance:

- All person-like content includes `SYNTHETIC DEMO DATA`.
- Synthetic identifiers are obviously fake or aliases.
- Any uploaded/snapshot content is watermarked synthetic.

## Workflow Visibility

Purpose: show the three separate state machines and their relationship.

### Required State Machines

1. PM-KISAN synthetic lifecycle: `PMK_LIFECYCLE_*`.
2. Kisan Sahayak advisory case lifecycle: `KS_CASE_*`.
3. SMS conversation/delivery lifecycle: `KS_SMS_*` and delivery states.

Design:

- Use three panels or lanes.
- Show current state in each lane.
- Show last transition event.
- Show source of transition: fixture, rules engine, user, SMS simulator, timer, mock adapter.
- Show whether transition is official-source-backed, advisory, or synthetic.

Important copy:

```text
These are separate state machines. A user marking a task done does not prove official PM-KISAN status changed.
```

Acceptance criteria:

- `DONE` over SMS updates `KS_CASE_*` only after confirmation and never automatically updates `PMK_LIFECYCLE_*`.
- PM-KISAN synthetic state changes require fixture or mock adapter event.
- State changes display audit links.
- Mobile view renders a vertical timeline per state machine.

## Dependency Graph

Purpose: make the hidden backend/process dependencies legible.

Default graph nodes:

```text
Synthetic farmer/family case
State/UT beneficiary and land records
eKYC route
Aadhaar-bank / NPCI mapper
PM-KISAN portal/app status concept
State FTO / sanction
PFMS payment processing
Bank response
Grievance/query channel
SMS / IVR companion
```

Node fields:

- Node label.
- Actor ID.
- Current synthetic status.
- Blocking failure IDs.
- Evidence confidence.
- Integration label.
- Last event.

Edge fields:

- Dependency reason.
- Required prerequisite.
- Whether edge is verified official, supported, or synthetic.

Required graph behaviors:

- Highlight active blockers.
- Show independent gates separately: eKYC, land, Aadhaar-bank/NPCI.
- Mark Maharashtra pilot nodes with `Maharashtra pilot only - do not generalize nationally`.
- Provide list view with the same information.
- Provide keyboard navigability.

Acceptance criteria:

- The graph never implies live data access.
- The bank/NPCI node states that PFMS does not update NPCI mapper.
- Physical verification node is not shown as solved by eKYC or bank action.
- Confirmed exclusion node suppresses delayed-dues recovery promise.

## Actor-Routed Task Board

Purpose: show the work plan by responsible actor.

Columns or groups:

- Farmer / family helper.
- CSC / assisted channel.
- Bank / NPCI mapper route.
- State/UT agriculture or revenue office.
- Maharashtra pilot revenue/agriculture actors.
- PM-KISAN portal/app official check.
- PFMS/payment system wait.
- Grievance/query channel.

Task fields:

```text
taskId
failureId
actorId
title
plainLanguageInstruction
whyThisActor
whatToAsk
whatToCarry
whatThisActorCannotFix
evidenceConfidence
claimRefs
status
createdAt
updatedAt
```

Task statuses:

- `OPEN`
- `MARKED_DONE_BY_USER`
- `WAITING_OFFICIAL_PROCESSING`
- `SUPERSEDED`
- `CLOSED`

Acceptance criteria:

- Tasks are idempotent by `case_id + failure_id + actor_id + task_type + rule_version`.
- Mark done action requires confirmation.
- Task done copy says "marked done in synthetic case".
- Task board shows source/confidence and limitation.
- "What this actor cannot fix" is visible, not hidden in tooltip only.

## Safe AI And Rule Trace

Purpose: show why the system recommended an action without exposing chain-of-thought.

Screen title:

```text
Safe Recommendation Trace
```

Allowed sections:

- Synthetic input summary.
- Normalized status fields.
- Rules matched.
- Failure IDs assigned.
- Source claims used.
- Confidence and limitations.
- Output recommendation.
- Safety checks applied.
- Redactions applied.
- Model/rule version.
- Audit event IDs.

Not allowed:

- Chain-of-thought.
- Model scratchpad.
- Raw prompt or full prompt template if it includes input text.
- Sensitive raw text.
- Real identifiers.
- Eligibility decision phrasing.

Trace example:

```text
Input summary: Synthetic status has eKYC pending and Aadhaar-bank mapper pending.
Normalized fields: eKycStatus=NO, aadhaarBankStatus=MAPPER_PENDING, landSeedingStatus=YES.
Rules matched: RULE-PMK-EKYC-001, RULE-PMK-BANK-001.
Failure IDs: PMK-F001, PMK-F003.
Source refs: 03:C-PMK-017, 03:C-PMK-018, 06:PMK-F003.
Confidence: VERIFIED_OFFICIAL for prerequisite categories; PROTOTYPE_SYNTHETIC for this fixture.
Output: Create separate eKYC and bank/NPCI tasks.
Limit: No live PM-KISAN, UIDAI, bank, NPCI, or PFMS record was checked.
```

Acceptance criteria:

- Trace is understandable without exposing chain-of-thought.
- Trace references audit event IDs.
- Trace shows blocked/redacted input decisions.
- Trace can be exported only as synthetic case evidence, never as official proof.

## Grievance Packet Review

Purpose: inspect draft query/grievance packets before official-channel handoff.

Packet states:

- `NOT_READY`
- `READY_TO_DRAFT`
- `DRAFTED`
- `USER_REVIEW_REQUIRED`
- `CLOSED_OUTSIDE_PROTOTYPE`

Packet fields:

- Case alias.
- Fixture ID.
- Installment period.
- Blocker summary.
- Failure IDs.
- Completed user-marked tasks.
- Timeline.
- Evidence checklist.
- Requested official action.
- Source references.
- Disclosures.
- Draft-only label.

Required warnings:

```text
This packet is a synthetic draft. It has not been filed. Review and use only through official channels.
```

Acceptance criteria:

- Packet cannot contain real IDs or raw screenshots with PII.
- Packet generation is blocked if unsafe content is present.
- Packet export repeats full disclosure.
- Packet does not guarantee two-week resolution, payment, or eligibility.
- Packet says "preferably" for grievance disposal only where source-backed and never as a guarantee.

## Mock Integration Visibility

Purpose: prove all external systems are mocked and make future integration boundaries visible.

Integration cards:

| integration | hackathon label | future label |
|---|---|---|
| PM-KISAN status | `MOCKED` | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` |
| PM-KISAN eKYC | `MOCKED` | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` |
| UIDAI/Aadhaar eKYC | `MOCKED` | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` |
| State land records | `MOCKED` | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` |
| Maharashtra land pilot | `SYNTHETIC` | state-specific authorized workflow required |
| Bank/NPCI mapper | `MOCKED` | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` |
| PFMS/payment | `MOCKED` | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` |
| PM-KISAN query/grievance | `MOCKED` | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` |
| CPGRAMS | `MOCKED` | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` |
| SMS provider | `SIMULATED` or `MOCKED` | DLT/provider/legal review required |
| IVR provider | `SIMULATED` or `MOCKED` | provider/legal review required |

Card fields:

- Integration name.
- Status: `healthy`, `degraded`, `failed`, `disabled`.
- Label: `MOCKED`, `SIMULATED`, `SYNTHETIC`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- Last mock event.
- Last audit event.
- What this integration cannot do.
- Future authorization requirements.

Acceptance criteria:

- No card can display `LIVE` in hackathon mode.
- Degraded/failed mock card says no live system was contacted.
- Future label cannot be confused with available production feature.
- Integration health does not imply official service health.

## Audit Log

Purpose: provide an append-only explanation of case, workflow, SMS, packet, and safety events.

Filters:

- Event type.
- State machine.
- Actor ID.
- Case alias.
- Failure ID.
- Redaction status.
- Confidence.
- Rule version.
- Date/time.

Required event families:

- Disclosure events.
- Synthetic status import.
- Diagnosis request.
- Blocker classification.
- Task generation.
- Task marked done.
- Recheck recommended.
- Packet requested/drafted.
- SMS opt-in/inbound/outbound/delivery.
- Sensitive input blocked.
- Mock adapter event.
- Demo control action.

Audit row fields:

```text
eventId
eventType
stateMachine
caseAlias
actorId
payloadHash
redactionStatus
evidenceRefs
confidence
ruleVersion
idempotencyKey
createdAt
```

Privacy requirements:

- Raw sensitive input is never displayed.
- Payload hash is safe to display.
- Redacted text, if shown, must not allow reconstruction.
- Real phone numbers are not displayed; use phone hash or simulator alias.

Acceptance criteria:

- Audit log proves no live official integration occurred.
- Audit log captures every mock state advancement.
- Late SMS delivery callbacks do not downgrade state.
- Duplicate inbound events show idempotency result.
- Search does not reveal hidden raw payloads.

## System Health

Purpose: monitor demo reliability, not government reliability.

Health sections:

- App runtime.
- Workflow engine.
- Rules engine.
- Fixture loader.
- Mock adapters.
- SMS simulator.
- Packet builder.
- Audit ledger.
- Safety gate.

Health status:

- `OK`
- `DEGRADED`
- `FAILED`
- `DISABLED`

Metrics:

- Fixture load success rate.
- Rules evaluation latency.
- Packet generation latency.
- SMS simulator message processing latency.
- Audit write success rate.
- Sensitive input blocks.
- Mock adapter failures.
- Unknown command rate.
- STOP/HELP/CALL rates.

Acceptance criteria:

- Health screen says it reflects demo systems only.
- Mock adapter failures are not described as government failures.
- Safety gate failure blocks diagnosis and packet generation.
- Audit ledger failure blocks irreversible-looking demo actions.

## Demo Controls

Purpose: allow a presenter to move synthetic cases through a controlled story.

Controls:

- Load fixture.
- Reset case.
- Advance eKYC mock status.
- Advance bank/NPCI mock status.
- Advance land seeding mock status.
- Advance payment processing mock status.
- Trigger payment returned mock reason.
- Trigger physical verification pending/cleared synthetic event.
- Trigger grievance packet ready.
- Trigger SMS delivered/undelivered callback.
- Inject safe mock adapter failure.

Safety requirements:

- Demo controls are visible only in demo/operator mode.
- Each control requires confirmation.
- Each action writes an audit event.
- Controls are labeled mock/synthetic.
- Controls cannot be named "verify real status", "file grievance", "complete eKYC", or "release payment".

Acceptance criteria:

- Presenter can run the 3-minute demo without editing data manually.
- Every state transition is reversible only through reset or a new fixture event; audit remains append-only.
- Controls disabled when disclosure is not accepted.

## Responsive Behavior

### Mobile

- Overview cards stack vertically.
- Case queue rows become cards.
- Graph becomes ordered dependency list.
- Audit table becomes expandable event cards.
- Safe trace uses compact sections.
- Packet preview uses accordion sections.
- Integration cards show label and status first.
- Demo controls are behind a confirmation screen.

### Tablet

- Two-column cards for overview.
- Case detail can show summary plus task board.
- Graph can render if screen space is sufficient, with list fallback.

### Desktop

- Sidebar navigation.
- Multi-panel case detail.
- Graph and trace side by side.
- Audit log table with filters.

Acceptance criteria:

- No horizontal scroll is required for core dashboard tasks on mobile.
- Charts, graphs, and tables have text/list equivalents.
- Touch targets are at least 44px where feasible.

## Accessibility Requirements

The dashboard must support:

- Keyboard navigation across all screens and controls.
- Focus-visible styling.
- Skip link.
- Semantic headings.
- Proper table headers where tables are used.
- Graph list alternative.
- Screen-reader text for chips and health statuses.
- Confirmation dialogs with focus trap and escape/cancel behavior.
- Reduced motion mode.
- Color-independent status signaling.

Acceptance criteria:

- Keyboard-only operator can filter cases, open a case, review tasks, inspect trace, preview packet, and run a confirmed demo mock transition.
- Screen reader can understand current blocker, actor, and next action.
- Audit event list announces event type and timestamp.

## Plain-Language Dashboard Copy

Use:

- "Synthetic case"
- "Mock status"
- "Likely blocker in this demo"
- "Responsible actor"
- "User marked this task done"
- "No live government system contacted"
- "Draft packet, not filed"
- "Source-backed rule"
- "Advisory, verify on official channel"

Avoid:

- "Beneficiary verified"
- "Payment approved"
- "eKYC completed"
- "Aadhaar checked"
- "NPCI verified"
- "PFMS confirmed"
- "Official grievance filed"
- "Eligibility decided"

## Multilingual Readiness

Dashboard operator shell can be English-first, but case explanations, task cards, packet preview, SMS simulator, and citizen-oriented summaries must be localizable.

Requirements:

- Externalized strings.
- Language selector for case preview.
- English and Roman Hindi SMS templates available.
- Safe trace source refs remain stable across languages.
- No translated string embedded into IDs or state machine names.
- Long translated text wraps cleanly.

Acceptance criteria:

- Operator can switch case preview language without changing case state.
- Packet preview can render citizen-facing sections in selected language and source refs in canonical IDs.
- SMS simulator uses language-specific template catalog.

## Security And Privacy UI Requirements

The dashboard must visibly show privacy protections:

- Safety gate status.
- Redaction status per relevant audit event.
- Sensitive input block count.
- No raw PII display.
- No chain-of-thought display.
- Mock/future integration labels.

Blocking conditions:

- Unsafe input in case facts blocks diagnosis and packet generation.
- Missing disclosure blocks diagnosis.
- Audit ledger unavailable blocks demo controls.
- Safety gate unavailable blocks free-text input processing.

Acceptance criteria:

- Operator cannot bypass sensitive-input warning with a dashboard action.
- Packet export is blocked until unsafe content is cleared.
- Safe trace cannot be expanded into chain-of-thought.

## Dashboard Acceptance Test Matrix

| test_id | Scenario | Expected dashboard behavior |
|---|---|---|
| `DASH-001` | Open dashboard overview | Shows demo disclosure, synthetic metrics, mock integration status, recent audit events. |
| `DASH-002` | Load `SYNTH-PMK-001` | Shows `PMK-F001` and `PMK-F003` as separate blockers and tasks. |
| `DASH-003` | Load `SYNTH-PMK-002` | Shows land blocker with Maharashtra pilot warning and generic national caveat. |
| `DASH-004` | Load `SYNTH-PMK-004` | Shows physical verification as official review path, not eKYC/bank fix. |
| `DASH-005` | Mark task done | Requires confirmation, updates `KS_CASE_*`, writes audit, does not mutate official-like lifecycle. |
| `DASH-006` | Advance mock status | Requires demo confirmation, writes audit, labels transition synthetic. |
| `DASH-007` | Enter Aadhaar-like text | Blocks/redacts, writes `SENSITIVE_INPUT_BLOCKED`, no AI/rules raw input. |
| `DASH-008` | View safe trace | Shows input summary, normalized fields, rule IDs, source refs, confidence, output, limits; no chain-of-thought. |
| `DASH-009` | Generate packet | Shows draft-only label, source refs, review requirement, no filing action. |
| `DASH-010` | Mock adapter failure | Shows degraded mock system only, says no live government system contacted. |
| `DASH-011` | Duplicate SMS `DONE` | One task update; second event shows idempotent/no duplicate side effect. |
| `DASH-012` | Delivered then sent callback | Delivery state remains delivered; late callback audited. |
| `DASH-013` | Mobile case view | Core blocker, actor, next action, labels and safety visible without horizontal scroll. |
| `DASH-014` | Keyboard-only use | Operator can navigate overview, queue, case detail, trace, packet and demo controls. |
| `DASH-015` | Confirmed exclusion synthetic status | Dashboard suppresses delayed-dues promise and shows dispute/grievance route only if classification is disputed. |

## Build Handoff

The dashboard should make Kisan Sahayak's strongest demo claim visible:

```text
Kisan Sahayak turns a synthetic stopped-installment status into a transparent recovery case: blocker, actor, evidence, task, reminder, packet, audit, and mock integration boundary.
```

The dashboard wins only if the boundary is as visible as the workflow. Judges should leave understanding both the complexity of PM-KISAN payment recovery and why this prototype is safe: synthetic data, mocked integrations, no real PII, no live government interaction, no chain-of-thought, no eligibility decision, and no official impersonation.
