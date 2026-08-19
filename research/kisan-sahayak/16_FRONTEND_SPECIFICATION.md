# Kisan Sahayak Frontend Specification

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file specifies the frontend package for the Kisan Sahayak hackathon build. It converts the domain, workflow, failure-mode, SMS, and competition research into a buildable UI contract.

The citizen's primary product surface is SMS and voice-friendly support. The web frontend exists to demonstrate the synthetic recovery workspace, support assisted users, and provide an operator/dashboard view of cases, workflows, mock integrations, audit events, and system health.

The frontend must not look or behave like an official PM-KISAN service. It must not collect real Aadhaar, OTP, bank, phone, PM-KISAN registration, beneficiary, payment, land-record, or grievance identifiers.

## Source Basis

Build-facing sources:

- `03_PMKISAN_DOMAIN_MODEL.md`: official PM-KISAN concepts, actors, claims, and integration boundaries.
- `04_PMKISAN_CITIZEN_JOURNEY.md`: citizen journey and plain-language copy guardrails.
- `05_PMKISAN_STATE_MACHINE.md`: canonical `PMK_LIFECYCLE_*`, `KS_CASE_*`, `KS_SMS_*`, actor IDs, timers, and events.
- `06_FAILURE_MODE_DATABASE.md`: canonical failure IDs `PMK-F001` through `PMK-F015`.
- `07_CITIZEN_PAIN_POINTS.md`: comprehension, language, repeated-visit, and accessibility needs.
- `08_MIDDLEMAN_ANALYSIS.md`: assisted-mode and middleman-risk requirements.
- `09_SMS_FEASIBILITY.md` and `10_SMS_UX_SPECIFICATION.md`: SMS/IVR channel limits, template UX, STOP/HELP/CALL, shared-phone safety.
- `12_WORKFLOW_ENGINE.md`: modules, data model, rules pipeline, guards, idempotency, and tests.
- `22_COMPETITIVE_ANALYSIS.md`: differentiation from PM-KISAN portal, Kisan eMitra, Kisan Sarathi, CPGRAMS, Mobile Seva, and private agri apps.

Important source-derived constraints:

- Land seeding, eKYC, and Aadhaar-bank/NPCI mapping are separate gates. The UI must not collapse them into a generic "payment stopped" state.
- User-marked task completion is not official confirmation.
- Grievance output is a draft packet only; it is never filed by the prototype.
- Dashboard traces may show rule evidence and generated explanations, but must not expose model chain-of-thought.
- Every screen must preserve the independent prototype disclosure or a short variant when space is constrained.

## Product Position

Kisan Sahayak is a synthetic PM-KISAN payment recovery workspace. It explains and organizes the recovery path for stopped or delayed installments using mock PM-KISAN-like status records.

It can:

- Load a synthetic farmer case.
- Explain the likely blocker based on synthetic status.
- Show the responsible actor and why.
- Create actor-routed tasks.
- Show the dependency graph across land, eKYC, bank/NPCI, PFMS/payment, State/UT verification, and grievance.
- Simulate SMS and IVR support.
- Generate a draft grievance/query packet for user review.
- Show mock adapter status and audit events.

It cannot:

- Query live PM-KISAN, UIDAI, PFMS, NPCI, bank, CSC, land-record, Mobile Seva, Kisan eMitra, CPGRAMS, or government APIs.
- Submit forms, complete eKYC, authenticate Aadhaar, update bank/NPCI mapper, correct land records, file grievances, or recover payment.
- Decide real eligibility.
- Store or display real PII.
- Present itself as official or government-endorsed.

## Frontend Package Scope

Recommended package name:

```text
apps/web
```

The package should contain:

- Demo landing and disclosure gate.
- Synthetic case selector.
- Assisted citizen workspace.
- SMS simulator and IVR preview.
- Operator/dashboard entry point.
- Shared design system components.
- Mock adapter visibility components.
- Audit and health visualizations.

The frontend can be implemented in Next.js, React Router, Remix, or another framework chosen by the builder. The specification is framework-neutral, but assumes a component-based frontend with server/API calls to the workflow engine.

## Information Architecture

Top-level routes:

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
/about-safety
```

Mobile navigation:

- Bottom navigation for demo/case screens: `Case`, `Tasks`, `SMS`, `Packet`, `Safety`.
- Dashboard on mobile uses a compact top bar plus section tabs. It must be usable on a phone, but complex graphs may switch to list-first views.

Desktop navigation:

- Left sidebar for dashboard sections.
- Case workspace uses a two-column layout: primary explanation and secondary timeline/tasks.

Required persistent landmarks:

- Skip link to main content.
- Header with product name and disclosure.
- Main content landmark.
- Footer or compact safety strip with synthetic/mock labels.

## User Roles

### Demo Visitor

A judge or viewer who wants to understand the before/after story quickly.

Default journey:

```text
Landing
  -> disclosure
  -> choose synthetic case
  -> see diagnosis
  -> advance mock workflow
  -> view grievance packet
  -> open dashboard visibility
```

### Farmer Or Family Helper

A synthetic assisted user. The real primary UI is SMS/voice; web is an assisted demo surface.

Default journey:

```text
Synthetic case loaded
  -> "what this means"
  -> next actor
  -> checklist
  -> SMS reminder or IVR preview
  -> packet if unresolved
```

### Operator Or Demo Presenter

A user monitoring cases, workflows, mock adapter states, audit logs, and system health.

Default journey:

```text
Dashboard overview
  -> case queue
  -> case detail
  -> dependency graph
  -> rule/evidence trace
  -> audit log
  -> mock integration health
```

## Disclosure And Label System

Every prototype surface uses one of these labels:

- `SYNTHETIC`: data, personas, status screenshots, documents, and case records.
- `MOCKED`: adapters, payment events, eKYC status, bank/NPCI status, PFMS status, land-record status, grievance status, SMS simulator.
- `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`: potential production connections requiring formal authorization and consent.
- `OFFICIAL FACT`: rule/copy derived from verified official source records.
- `SUPPORTED / ADVISORY`: source-supported but limited or not deterministic.
- `USER EVIDENCE ONLY`: scenario inspiration from public pain evidence, never workflow authority.

Required global disclosure:

```text
Independent hackathon prototype - not an official government service.
```

Required sensitive-data warning:

```text
Do not enter Aadhaar, OTP, bank account, real PM-KISAN registration, phone, land, or grievance details. This demo uses synthetic data only.
```

Short label for constrained UI:

```text
KS demo - synthetic, not official.
```

Disclosure display rules:

- Landing, first case load, SMS opt-in, packet view, integration dashboard, and any export/download action must show full disclosure.
- Cards and chips may use the short label after the user has accepted disclosure.
- Any component that resembles a PM-KISAN status, bank status, eKYC status, land record, PFMS event, or grievance response must show `SYNTHETIC` or `MOCKED` within the component, not only globally.

## Visual And Interaction Principles

### Mobile First

Design for 360px width first.

Priority order on mobile:

1. Current blocker.
2. Next action.
3. Responsible actor.
4. What Kisan Sahayak cannot do.
5. Evidence/checklist.
6. Timeline and details.
7. Source and audit trace.

Use single-column cards, large touch targets, and progressive disclosure. Complex dashboards must provide list equivalents for graphs and tables.

### Low Bandwidth

The frontend should work well on slow connections:

- Render meaningful text before charts.
- Avoid large hero images and decorative assets.
- Use SVG or CSS for simple diagrams.
- Defer dependency graph rendering until visible.
- Cache static copy, route shells, and fixture metadata.
- Provide "text-only mode" for case detail and packet view.
- Avoid autoplay video or heavy animation.

### Accessibility

Minimum target: WCAG 2.2 AA.

Requirements:

- Keyboard accessible navigation and controls.
- Visible focus states.
- Semantic headings and landmarks.
- ARIA labels only where native semantics are insufficient.
- Form controls with labels and help text.
- Error messages tied to fields.
- Color contrast at least 4.5:1 for normal text.
- Do not encode status only by color.
- Touch targets at least 44px high/wide where feasible.
- Motion reduced when `prefers-reduced-motion` is set.
- Charts and graphs require text summaries and list equivalents.
- Audit log and status timelines must be screen-reader navigable.

### Plain Language

Use everyday labels before official terms:

- "Bank Aadhaar mapping" with helper text "NPCI mapper / DBT seeding".
- "Land record not linked" with helper text "land seeding".
- "Identity check not complete" with helper text "eKYC".
- "Payment is still moving through systems" with helper text "FTO / PFMS / bank response pending".
- "Official review needed" with helper text "physical verification".

Avoid:

- "Your payment will come."
- "You are eligible."
- "We checked PM-KISAN."
- "We filed your grievance."
- "Enter Aadhaar."
- "PFMS will fix NPCI mapper."

### Multilingual Ready

MVP language scope:

- English.
- Roman Hindi for SMS/demo snippets.
- Optional Hindi-script examples only where reviewed and measured for SMS length.

Frontend implementation requirements:

- All user-facing strings live in message catalogs.
- No strings hardcoded inside business logic.
- Components accept longer translated strings without overflow.
- Use plain placeholders and variables, never string concatenation that breaks grammar.
- Store language preference by synthetic case/session.
- Use `lang` attributes for rendered text blocks where language differs from the page.
- Build component snapshots for at least English and one longer pseudo-locale.

Production language notes:

- Regional-language public-service vocabulary must be human reviewed.
- SMS templates must be approved/template-driven in production.
- Dashboard labels can be English-first for operator users, but citizen-facing cards and packet previews must be localizable.

## Data Safety UX

Sensitive input patterns must be blocked before any AI or rules call.

Input surfaces include:

- Synthetic status paste/upload.
- Free-text notes.
- SMS simulator inbound text.
- Packet facts editor.
- Operator comments.

If input resembles Aadhaar, PAN, IFSC plus account, OTP, password, phone number, real PM-KISAN registration, beneficiary ID, payment reference, land survey number, grievance ID, or real complaint details:

1. Block or redact before storage.
2. Show a plain-language warning.
3. Offer a synthetic fixture instead.
4. Record `SENSITIVE_INPUT_BLOCKED` in audit log with payload hash only.
5. Do not send raw content to an LLM.

Suggested UI copy:

```text
Please do not enter real Aadhaar, bank, OTP, PM-KISAN, phone, land, or grievance details. Use one of the synthetic demo cases instead.
```

## Safe AI Reasoning Trace

The frontend may show a safe reasoning trace, not model chain-of-thought.

Allowed trace fields:

- Synthetic inputs used.
- Normalized status fields.
- Matched failure IDs.
- Rule IDs.
- Source/claim references.
- Evidence confidence.
- Output recommendation.
- What is uncertain.
- What the prototype cannot do.
- Timestamp and model/rule version.

Not allowed:

- Hidden chain-of-thought.
- Raw prompts containing sensitive input.
- Full model scratchpad.
- Unredacted document text.
- Claims that AI decided eligibility.

Recommended component title:

```text
Why this recommendation?
```

Recommended trace layout:

```text
Input used: Synthetic status says eKYC pending and Aadhaar-bank mapper pending.
Rules matched: RULE-PMK-EKYC-001, RULE-PMK-BANK-001.
Failure IDs: PMK-F001, PMK-F003.
Source basis: 03:C-PMK-017, 03:C-PMK-018, 06:PMK-F003.
Confidence: VERIFIED_OFFICIAL for the prerequisite, synthetic for this demo case.
Recommendation: Complete official eKYC route and ask bank for DBT/NPCI mapper seeding.
Limit: Kisan Sahayak did not check any live PM-KISAN, UIDAI, bank, NPCI, or PFMS record.
```

## Shared Components

### DisclosureBanner

Purpose: show prototype status and data boundary.

Props:

- `variant`: `full | compact | blocking`
- `context`: `global | sms | packet | integration | export`
- `acceptedAt`: optional timestamp

Acceptance:

- Full disclosure appears before diagnosis.
- Compact variant still says not official and synthetic.
- Blocking variant prevents case load until accepted.

### LabelChip

Purpose: standard status labels.

Allowed values:

- `SYNTHETIC`
- `MOCKED`
- `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`
- `OFFICIAL FACT`
- `SUPPORTED / ADVISORY`
- `USER EVIDENCE ONLY`

Acceptance:

- Label text is visible, not only encoded by color.
- Each chip has accessible description.

### SyntheticCasePicker

Purpose: load safe demo cases.

Required fixtures:

- `SYNTH-PMK-001`: `PMK-F001` plus `PMK-F003`.
- `SYNTH-PMK-002`: `PMK-F002` with Maharashtra pilot label.
- `SYNTH-PMK-003`: `PMK-F005` plus `PMK-F010`.
- `SYNTH-PMK-004`: `PMK-F007`.
- `SYNTH-PMK-005`: `PMK-F009` then `PMK-F015`.
- `SYNTH-PMK-006`: `PMK-F012`.

Acceptance:

- Fixtures use fake names and non-real identifiers.
- No fixture contains realistic Aadhaar, bank, phone, land, registration, payment, or grievance IDs.
- Each fixture has a "what this demo shows" summary.

### StatusSnapshotCard

Purpose: show synthetic PM-KISAN-like status fields.

Fields:

- Installment period.
- eKYC status.
- Land seeding status.
- Aadhaar-bank/NPCI status.
- State verification status.
- Physical verification status.
- Payment/FTO/PFMS/bank response status.
- Mock source label.

Acceptance:

- Every field is labeled synthetic or mocked.
- Unknown values say "Not shown in this synthetic status", not a fabricated reason.
- Multi-blocker statuses remain visible as separate rows.

### BlockerSummaryCard

Purpose: summarize current diagnosis.

Required content:

- Plain-language blocker.
- Failure IDs.
- Responsible actor.
- First recommended action.
- Confidence.
- "What Kisan Sahayak cannot do."

Acceptance:

- Does not promise payment or eligibility.
- Actor matches canonical actor model.
- Multi-blocker cases show separate blockers and recommended sequence.

### ActorTaskCard

Purpose: show next tasks by actor.

Actor labels:

- Farmer or family helper.
- CSC or assisted channel.
- Bank / NPCI mapper route.
- State/UT agriculture or revenue office.
- Maharashtra pilot revenue/agriculture route.
- PM-KISAN portal/app official check.
- Grievance/query channel.
- System wait.

Required content:

- Task title.
- Why this actor.
- What to ask.
- What to carry or prepare.
- What this actor cannot fix.
- Source/confidence.
- Mark done button with confirmation.

Acceptance:

- Marking done says "marked done in synthetic case", not official completion.
- Bank/NPCI task says normal Aadhaar KYC may not equal NPCI mapper update.
- PFMS is not shown as the place to fix NPCI mapper issues.

### DependencyGraph

Purpose: show workflow dependencies.

Default nodes:

```text
Synthetic farmer case
  -> State/UT land and beneficiary record
  -> eKYC route
  -> Aadhaar-bank / NPCI mapper
  -> PM-KISAN / State FTO
  -> PFMS / bank response
  -> payment credited, returned, or unresolved
  -> grievance/query packet
```

Acceptance:

- Mobile view defaults to vertical list.
- Desktop view can use graph layout.
- Each node has status, actor, confidence, and mock/future label.
- Screen readers receive a text equivalent.

### SafeTracePanel

Purpose: show safe AI/rule trace without chain-of-thought.

Acceptance:

- Shows input facts, rule IDs, failure IDs, confidence, sources, output, and limits.
- Does not expose hidden chain-of-thought or raw prompt content.
- Redacted/synthetic data only.

### SmsSimulatorPanel

Purpose: demonstrate SMS as low-bandwidth companion channel.

Required features:

- Opt-in disclosure.
- Menu with numeric commands.
- STOP, START, HELP, MENU, CALL.
- Sensitive input refusal.
- Confirmation before `DONE`.
- Message ledger with delivery states.

Acceptance:

- Every message says or implies demo/not official.
- SMS content has no personal details beyond non-sensitive case alias.
- Inbound ID-like content is blocked and audited.

### IvrPreviewCard

Purpose: show voice-friendly fallback.

Required menu:

```text
Press 1 for payment stopped.
Press 2 for eKYC.
Press 3 for bank Aadhaar mapping.
Press 4 for land status.
Press 0 for demo operator.
```

Acceptance:

- Menu is shallow.
- Displays language choices.
- Shows that IVR is simulated unless a provider is actually configured.

### GrievancePacketPreview

Purpose: show draft packet for official-channel review.

Required fields:

- Case alias.
- Installment period.
- Blocker summary.
- Completed user-marked tasks.
- Evidence checklist.
- Requested action.
- Source citations.
- Disclosure and draft-only status.

Acceptance:

- Packet cannot be sent from the prototype.
- Export/download action repeats full disclosure.
- Real ID-like content blocks packet generation.

### MockIntegrationBadge

Purpose: show adapter boundary.

Adapters:

- PM-KISAN status: `MOCKED`.
- eKYC: `MOCKED`.
- Land record: `MOCKED` or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- Bank/NPCI mapper: `MOCKED`.
- PFMS/payment: `MOCKED`.
- Grievance/CPGRAMS: `MOCKED`.
- SMS provider: `MOCKED` or `SIMULATED`.

Acceptance:

- No adapter can display `LIVE` in hackathon build.
- Future adapters require authorization labels.

### AuditEventRow

Purpose: readable audit history.

Fields:

- Timestamp.
- Event type.
- Actor.
- State machine.
- Case alias.
- Redaction status.
- Rule/source refs.
- Payload hash or fixture version.

Acceptance:

- No unredacted sensitive payloads.
- Filterable by state machine and event type.
- Events cite `PMK_LIFECYCLE`, `KS_CASE`, `KS_SMS`, or `SMS_DELIVERY`.

## Screens

### Landing And Disclosure

Primary goal: make the boundary unmistakable.

Content:

- Product one-liner.
- Full disclosure.
- "What this demo can do" and "what it cannot do".
- Choose synthetic case.
- Link to safety page.

Acceptance:

- Diagnosis controls are disabled until disclosure is acknowledged.
- No government logo or official-looking endorsement.
- Keyboard user can accept and proceed.

### Demo Case Workspace

Primary goal: turn status into action.

Mobile order:

1. Disclosure strip.
2. Case alias and synthetic label.
3. Blocker summary.
4. Next action card.
5. Actor tasks.
6. SMS/IVR companion.
7. Dependency list.
8. Safe trace.
9. Timeline/audit preview.

Acceptance:

- Multi-blocker case shows separate eKYC and bank/NPCI tasks.
- `PMK-F007` physical verification case does not route to eKYC or bank as sole fix.
- Confirmed exclusion synthetic status never shows delayed-dues promise.

### Synthetic Beneficiary View

Primary goal: show a safe person-like case without real PII.

Allowed fields:

- Synthetic display name.
- Case alias.
- Synthetic village/district label.
- Installment period.
- Masked fake registration alias.
- Language preference.
- Active failure IDs.
- Actor tasks.

Disallowed fields:

- Real or realistic Aadhaar.
- Real bank account or IFSC/account combination.
- Real phone number.
- Real land survey number.
- Real PM-KISAN registration or beneficiary ID.
- Real grievance or payment reference.

Acceptance:

- All identifiers are visibly fake or aliases.
- Page contains `SYNTHETIC DEMO DATA`.

### SMS Simulator

Primary goal: prove the SMS-first citizen path without relying on real SMS.

Content:

- Phone mockup or message list.
- Inbound command input.
- Message ledger.
- Delivery state chips.
- STOP/HELP/CALL controls.

Acceptance:

- Sensitive input test shows refusal and audit event.
- Duplicate `DONE` does not duplicate task changes.
- Delivery callback order does not downgrade delivered state.

### Packet View

Primary goal: show grievance/query readiness.

Content:

- Packet preview.
- Evidence checklist.
- Source refs.
- Review checklist.
- "Not filed" label.

Acceptance:

- Export has draft-only disclosure.
- Packet generation blocked if unsafe content is present.
- Packet says user must review and submit only through official channels.

### About Safety

Primary goal: explain trust and boundaries.

Content:

- What synthetic means.
- Why no real Aadhaar/bank/OTP/registration data.
- What official actions remain outside the prototype.
- How safe AI trace differs from chain-of-thought.
- How mock integrations are labeled.

Acceptance:

- Plain language.
- Accessible from every route.

## Responsive Behavior

### Breakpoints

Recommended:

```text
xs: 0-479
sm: 480-767
md: 768-1023
lg: 1024-1279
xl: 1280+
```

### Mobile

- One-column cards.
- Sticky bottom action bar for current next action.
- Graphs become lists.
- Tables become stacked rows with visible headers.
- Dashboard cards show only key metrics first; details are expandable.
- Packet preview uses sections, not side-by-side columns.

### Tablet

- Two-column where useful: main case summary plus task list.
- Dashboard overview uses two-card grid.

### Desktop

- Sidebar navigation.
- Case detail can use three zones: summary, workflow graph, audit/trace.
- Dashboard can show graph and tables side by side, but text equivalents remain available.

## Demo Mode

Demo mode is always on for hackathon build.

Requirements:

- Environment banner: `DEMO MODE: synthetic fixtures and mocked integrations only`.
- Fixture selector visible to operators.
- "Advance mock state" controls require confirmation and record audit events.
- No UI path attempts a live government call.
- All adapters show `MOCKED` or `SIMULATED`.
- SMS can be simulated without sending real messages.
- If real provider SMS is added for team-owned allowlisted phones, the UI must still label messages as demo/synthetic/not official.

Demo state controls:

- Reset case.
- Advance eKYC mock status.
- Advance bank/NPCI mock status.
- Advance land seeding mock status.
- Trigger payment returned mock event.
- Trigger grievance packet ready.
- Trigger SMS delivered/undelivered callback.

Acceptance:

- Every manual mock action writes an audit event.
- Mock actions cannot be confused with official confirmation.

## API Contract Expectations

The frontend should consume typed responses rather than infer rules in UI components.

### Case Summary Response

```text
CaseSummary
  caseAlias
  fixtureId
  disclosureAccepted
  currentCaseState
  currentPmkLifecycleState
  activeFailureIds
  language
  labels
  lastUpdatedAt
```

### Recovery Output Response

```text
RecoveryOutput
  failureId
  blockerLabel
  actorId
  whatThisMeans
  nextAction
  whatKisanSahayakCannotDo
  evidenceConfidence
  claimRefs
  sourceLimitations
  unresolvedIssueIds
  deterministicRule
  prototypeSynthetic
```

### Safe Trace Response

```text
SafeTrace
  traceId
  inputSummary
  normalizedFields
  matchedRuleIds
  failureIds
  claimRefs
  confidence
  outputSummary
  limitations
  modelOrRuleVersion
  createdAt
```

### Audit Event Response

```text
AuditEvent
  eventId
  eventType
  stateMachine
  actorId
  caseAlias
  redactionStatus
  confidence
  ruleVersion
  payloadHash
  createdAt
```

## State Management

The frontend should treat workflow state as server-owned.

Allowed local state:

- View tabs.
- Expanded sections.
- Language selector draft.
- Form input before safety validation.
- SMS simulator text before submit.

Server-owned state:

- Case state.
- PM-KISAN synthetic lifecycle state.
- SMS state.
- Task status.
- Packet version.
- Audit events.
- Mock integration health.

Acceptance:

- Refreshing the page preserves case/task/audit state.
- Local optimistic updates do not claim official status changes.
- Errors are recoverable and plain-language.

## Error States

Use direct, non-blaming copy:

- Fixture missing: "This synthetic case could not be loaded. Choose another demo case."
- Unsafe input: "This looks like real sensitive information. Please use synthetic demo data."
- Rules unavailable: "We cannot safely classify this status right now. Try a synthetic fixture or ask for human/demo review."
- Mock adapter down: "Mock integration is unavailable. No live government system was contacted."
- Packet blocked: "Packet cannot be created until sensitive content is removed."

## Analytics And Metrics

Frontend metrics must be synthetic/demo only:

- Case opened.
- Disclosure accepted.
- Fixture selected.
- Blocker viewed.
- Task expanded.
- Task marked done by user.
- SMS simulator command sent.
- Sensitive input blocked.
- Packet previewed/exported.
- Dashboard section viewed.

Do not log raw free text. Log event names, fixture IDs, case aliases, and payload hashes only.

## Acceptance Criteria

### Global

- Every route shows the independent prototype disclosure or compact equivalent.
- No screen asks for real Aadhaar, OTP, bank, phone, PM-KISAN registration, beneficiary, payment, land, or grievance details.
- All government-facing surfaces are labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- The UI never says it checked, filed, authenticated, fixed, approved, or recovered anything in a live official system.
- Deterministic recommendations display rule/source confidence.
- Safe AI trace never includes chain-of-thought.

### Mobile And Low Bandwidth

- Core case diagnosis is usable at 360px width.
- The first screenful on mobile includes current blocker and next action.
- Graphs have list equivalents.
- Heavy visualizations are lazy-loaded.
- Text-only mode exists for case, tasks, and packet.

### Accessibility

- Keyboard-only user can complete disclosure, select fixture, review diagnosis, mark a task done, and view packet.
- Screen reader receives meaningful labels for status chips, graph nodes, and audit events.
- Color is not the only signal.
- Focus order follows visual order.

### Multilingual Readiness

- User-facing strings are externalized.
- English and Roman Hindi SMS examples render without layout breakage.
- Long pseudo-locale text does not overflow cards.
- Language selection is stored per synthetic case/session.

### Workflow Correctness

- `SYNTH-PMK-001` shows separate `PMK-F001` and `PMK-F003` blockers.
- `SYNTH-PMK-002` shows `Maharashtra pilot only - do not generalize nationally`.
- `SYNTH-PMK-004` shows physical verification as official review, not eKYC/bank fix.
- `SYNTH-PMK-005` can produce a draft packet but cannot file it.
- Marking a task done does not automatically mutate official-like PM-KISAN lifecycle state unless a separate synthetic fixture event is applied.

### Safety

- Aadhaar-like, OTP-like, account-like, real registration-like, phone-like, land-record-like, and grievance-like inputs are blocked or redacted.
- Unsafe input creates an audit event without storing raw content.
- SMS simulator refuses sensitive input and does not send it to any AI layer.

## Build Handoff

The frontend package should be built as a demo-first, safety-first recovery workspace. The most important implementation outcome is not visual polish; it is that every screen makes the workflow boundary visible:

```text
synthetic status -> safe diagnosis -> actor-routed task -> SMS/IVR reminder -> mock state transition -> draft packet -> audit trail
```

The frontend must help judges understand the hidden PM-KISAN dependency graph while protecting users from official-looking claims, real PII entry, and unsupported AI reasoning.
