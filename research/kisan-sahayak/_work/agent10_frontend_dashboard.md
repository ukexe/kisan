# Agent 10 Frontend And Dashboard Work Memo

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Assignment

Wave 3 Agent 10 designed the frontend/dashboard package for Kisan Sahayak.

Files created:

- `research/kisan-sahayak/16_FRONTEND_SPECIFICATION.md`
- `research/kisan-sahayak/17_DASHBOARD_SPECIFICATION.md`
- `research/kisan-sahayak/_work/agent10_frontend_dashboard.md`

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
- No real Aadhaar, OTP, bank, phone, PM-KISAN registration, beneficiary, payment, land-record, grievance, or other PII.

All frontend and dashboard surfaces were specified as `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.

## Inputs Read

Final artifacts:

- `research/india-public-digital-services-decision-brief.md`
- `research/kisan-sahayak/03_PMKISAN_DOMAIN_MODEL.md`
- `research/kisan-sahayak/04_PMKISAN_CITIZEN_JOURNEY.md`
- `research/kisan-sahayak/05_PMKISAN_STATE_MACHINE.md`
- `research/kisan-sahayak/06_FAILURE_MODE_DATABASE.md`
- `research/kisan-sahayak/07_CITIZEN_PAIN_POINTS.md`
- `research/kisan-sahayak/08_MIDDLEMAN_ANALYSIS.md`
- `research/kisan-sahayak/09_SMS_FEASIBILITY.md`
- `research/kisan-sahayak/10_SMS_UX_SPECIFICATION.md`
- `research/kisan-sahayak/12_WORKFLOW_ENGINE.md`
- `research/kisan-sahayak/22_COMPETITIVE_ANALYSIS.md`

Final artifacts `11`, `13`, `14`, and `15` were not present in the workspace at the time of this pass.

Work memos:

- `_work/agent01_official_domain.md`
- `_work/agent02_payment_failures.md`
- `_work/agent03_ekyc_aadhaar_bank_dbt.md`
- `_work/agent04_land_pilot.md`
- `_work/agent05_citizen_pain_middlemen.md`
- `_work/agent06_sms_feasibility_ux.md`
- `_work/agent08_canonical_workflow.md`
- `_work/agent12_competition.md`

## Key Design Decisions

### 1. Treat SMS And Voice As The Primary Citizen Channel

The citizen's primary UI is SMS/voice-friendly support, not the web dashboard. This follows `09_SMS_FEASIBILITY.md` and `10_SMS_UX_SPECIFICATION.md`, which define SMS as a command/checklist/reminder channel and recommend IVR for accessibility and language needs.

Frontend consequence:

- The web case workspace includes an SMS simulator and IVR preview, but does not replace the SMS-first journey.
- SMS remains template-driven, numeric-command oriented, STOP/HELP/CALL enabled, and sensitive-input blocking.

### 2. Make The Dashboard A Demo And Operator Workspace

The dashboard is specified for:

- demo storytelling,
- operator/case monitoring,
- workflow visibility,
- synthetic beneficiary inspection,
- dependency graph review,
- safe AI/rule trace,
- grievance packet review,
- mock integration visibility,
- audit log inspection,
- system health.

Dashboard consequence:

- The dashboard is not framed as a citizen portal or official case system.
- Every view says synthetic/mock/not official.
- Demo controls are separated from read-only views and write audit events.

### 3. Preserve The Three-State-Machine Freeze

The dashboard and frontend must keep the canonical state machines separate:

- `PMK_LIFECYCLE_*`: synthetic PM-KISAN service/payment lifecycle.
- `KS_CASE_*`: Kisan Sahayak advisory case lifecycle.
- `KS_SMS_*`: SMS conversation and delivery lifecycle.

Frontend consequence:

- A user replying `DONE` by SMS marks a task as done in the Kisan Sahayak case only after confirmation.
- It does not prove official PM-KISAN status changed.
- PM-KISAN synthetic status changes require fixture or mock adapter events.

### 4. Keep Mandatory Blockers Separate

The UI must keep these independent:

- eKYC: `PMK-F001`.
- Land seeding / land-record verification: `PMK-F002`.
- Aadhaar-bank / NPCI mapper: `PMK-F003`.

Frontend consequence:

- Multi-blocker cases show separate cards and tasks.
- `SYNTH-PMK-001` demonstrates eKYC and bank/NPCI as two blockers.
- The bank task says normal Aadhaar KYC may not equal NPCI mapper update.
- PFMS is not presented as the actor that updates NPCI mapper.

### 5. Show Safe AI Trace, Not Chain-Of-Thought

The specs require a "safe recommendation trace" that shows:

- synthetic inputs used,
- normalized status fields,
- matched rule IDs,
- failure IDs,
- source/claim refs,
- confidence,
- recommendation,
- limitations,
- redaction decisions,
- model/rule version.

It must not show:

- hidden chain-of-thought,
- model scratchpad,
- raw prompts containing user text,
- unredacted document text,
- sensitive identifiers,
- eligibility decision language.

### 6. Use Disclosure Labels As Product Infrastructure

The label system is not decorative. It is part of the safety model.

Required labels:

- `SYNTHETIC`
- `MOCKED`
- `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`
- `OFFICIAL FACT`
- `SUPPORTED / ADVISORY`
- `USER EVIDENCE ONLY`

Every PM-KISAN-like status, eKYC status, land record, bank/NPCI status, PFMS/payment event, grievance packet, SMS simulator, and mock adapter must carry the relevant label.

### 7. Build For Mobile, Low Bandwidth, Accessibility, And Translation

The specs make mobile-first layout mandatory because the real user base includes rural, low-bandwidth, shared-device, low-literacy, and language-diverse contexts.

Frontend consequence:

- 360px width first.
- One-column cards on mobile.
- Graphs become lists.
- Tables become stacked cards.
- Text-only mode for case, tasks, and packet.
- WCAG 2.2 AA target.
- Externalized strings and language preference per synthetic case/session.
- English and Roman Hindi in MVP; regional-language production templates require human review.

## Screens Specified

Frontend package:

- Landing and disclosure.
- Synthetic case picker.
- Demo case workspace.
- Synthetic beneficiary view.
- SMS simulator.
- IVR preview.
- Packet view.
- About safety.

Dashboard package:

- Overview.
- Case queue.
- Case detail.
- Workflow state-machine visibility.
- Dependency graph.
- Actor-routed task board.
- Safe AI/rule trace.
- Grievance packet review.
- Mock integration visibility.
- Audit log.
- System health.
- Demo controls.

## Components Specified

Shared components:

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

Dashboard-specific components:

- Case queue filters.
- Case detail tabs.
- State-machine lanes.
- Dependency graph/list.
- Task board grouped by actor.
- Safe recommendation trace.
- Packet review panel.
- Mock integration cards.
- Audit log table/card view.
- Health cards.
- Demo control confirmations.

## Recommended Fixtures

The specs preserve the canonical first-build fixture set from `_work/agent08_canonical_workflow.md`:

| fixture | Blockers | Dashboard use |
|---|---|---|
| `SYNTH-PMK-001` | `PMK-F001` + `PMK-F003` | Separate eKYC and bank/NPCI tasks. |
| `SYNTH-PMK-002` | `PMK-F002` with Maharashtra pilot | Land workflow and state-specific labeling. |
| `SYNTH-PMK-003` | `PMK-F005` + `PMK-F010` | Bank return and reprocessing path. |
| `SYNTH-PMK-004` | `PMK-F007` | Physical verification without eligibility decision. |
| `SYNTH-PMK-005` | `PMK-F009` then `PMK-F015` | Wait vs grievance packet. |
| `SYNTH-PMK-006` | `PMK-F012` | Success-but-not-found uncertainty. |

All fixture content must use fake aliases and visibly synthetic data only.

## Acceptance Criteria Themes

The final specs include acceptance criteria for:

- global disclosure,
- no real PII collection,
- mock/future integration labels,
- mobile and low-bandwidth behavior,
- WCAG-aligned accessibility,
- multilingual readiness,
- workflow correctness,
- sensitive input blocking,
- safe AI trace without chain-of-thought,
- grievance packet draft-only behavior,
- dashboard auditability,
- demo controls and mock state transitions.

## Unsafe Copy Blocks

The frontend and dashboard must not say:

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

Preferred copy:

```text
Based on this synthetic status, the likely blocker is...
This demo did not contact any live government system.
This task was marked done by the user in the synthetic case.
Review and submit only through official channels.
```

## Open Build Questions

- Which web framework and design system will the builder use?
- Will SMS be entirely simulated or connected to an allowlisted provider route?
- Which local-language preview beyond English/Roman Hindi should be reviewed first?
- Will the dashboard run against in-memory fixtures, a local JSON store, or a database-backed workflow engine?
- Which audit log storage mechanism will be used for the demo?

## Handoff Summary

Wave 3 Agent 10 turns the Kisan Sahayak research corpus into a frontend/dashboard build contract. The key product shape is:

```text
synthetic status -> safe diagnosis -> actor-routed task -> SMS/IVR reminder -> mock state transition -> draft packet -> audit trail -> dashboard visibility
```

The frontend should be mobile-first, accessible, low-bandwidth, multilingual-ready, and plain-language. The dashboard should make the workflow transparent for judges and operators while preserving the hard safety boundary: no live government interaction, no real PII, no official impersonation, no chain-of-thought, no eligibility decision, and no payment or grievance guarantees.
