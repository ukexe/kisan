# Hackathon Requirements

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Submission Thesis

Kisan Sahayak should be submitted as a **PM-KISAN payment recovery desk**, not as a government portal clone, eligibility checker, grievance portal, or generic farmer chatbot.

The winning story:

```text
A farmer's PM-KISAN installment has stopped.
The current experience exposes status fragments such as eKYC, land seeding,
Aadhaar-bank mapping, PFMS/FTO, or physical verification.
Kisan Sahayak turns that confusing state into:
  1. a likely blocker,
  2. the responsible actor,
  3. a safe next-action checklist,
  4. a task timeline,
  5. an SMS/IVR reminder path,
  6. a grievance-ready evidence packet if unresolved.
```

The product must stay honest: all demo records are synthetic; all government systems are mocked; AI explains and drafts, but deterministic rules control workflow transitions.

## Non-Negotiable Boundaries

- Use only synthetic records such as `SYNTH-PMK-001`, `SYNTH-CASE-001`, and case alias `KS-42`.
- Do not request, store, display, or transmit real Aadhaar, PAN, bank account, IFSC with account, OTP, password, PM-KISAN registration, beneficiary, phone, payment, land-record, or grievance identifiers.
- Do not query PM-KISAN, UIDAI, PFMS, NPCI, banks, CSCs, Mobile Seva, Kisan eMitra, CPGRAMS, state land portals, or any live government system.
- Do not submit forms, file grievances, authenticate, scrape, discover endpoints, or automate live portals.
- Label every government-adjacent surface as `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- Show the disclosure: `Independent hackathon prototype - not an official government service.`
- Never say: "we checked your real PM-KISAN status", "we completed eKYC", "your payment will come", "you are eligible", or "we filed your grievance".

## Judging Criteria Requirements

### Problem

The demo must make the problem legible in the first 20 seconds.

Required proof:

- PM-KISAN is a recurring DBT scheme with Rs. 2,000 installments and mandatory gates including land seeding, eKYC, and Aadhaar-bank linking, supported by `03_PMKISAN_DOMAIN_MODEL.md` and `06_FAILURE_MODE_DATABASE.md`.
- The citizen problem is not "bad UI"; it is a hidden dependency graph across farmer, CSC, state/revenue/agriculture office, bank/NPCI, PFMS/payment rails, and grievance channels.
- The pain is high because a stopped installment creates repeated visits, middleman dependence, privacy risk, and uncertainty about which actor can help.

### Working Build

The build must visibly work end-to-end on synthetic data.

Required proof:

- Load `SYNTH-PMK-001` or equivalent synthetic case.
- Run a deterministic rules diagnosis that produces at least `PMK-F001` eKYC pending and `PMK-F003` bank/NPCI mapper pending.
- Create separate actor-routed tasks for CSC/eKYC and bank/NPCI mapper.
- Send or simulate a real SMS flow with opt-in, inbound command, confirmation, and task update.
- Show an event/audit ledger with state transitions and idempotency-safe events.
- Advance the mocked case from stopped installment to prerequisites resolved to mock payment ready/credited or grievance packet ready.

### Usability

The user must understand what to do without reading policy text.

Required proof:

- Plain-language explanation: "eKYC, land, and bank Aadhaar mapping are separate blockers."
- "Where to go" cards for CSC, bank, state/revenue/agriculture office, official portal/app, and grievance channel.
- "What they can fix" and "what they cannot fix" on each task.
- Short SMS templates with `STOP`, `HELP`, `CALL`, numeric replies, and no sensitive details.
- Assisted mode for a family helper or CSC-style helper, with a privacy banner.
- Local-language strategy: English + Roman Hindi in MVP; script/local-language templates only after review.

### Product Thinking

The build must show a narrow, defensible wedge.

Required proof:

- Position as a recovery case workspace, not a first PM-KISAN AI chatbot.
- Acknowledge Kisan eMitra, PM-KISAN app/portal, Kisan Sarathi, UMANG, Mobile Seva, CPGRAMS/Samadhan Didi, CSCs, and private agri apps.
- Differentiate through case timeline, actor routing, evidence packet, deterministic workflow, and SMS/IVR companion path.
- Define who uses it: farmer, family helper, NGO/assisted worker, or CSC-style helper in a synthetic demo.
- Explain production path: future authorized integrations only, with consent, redaction, audit logs, and legal review.

### End-To-End Thinking

The demo must prove that Kisan Sahayak understands the whole journey.

Required proof:

- Show PM-KISAN synthetic lifecycle, Kisan Sahayak case lifecycle, and SMS lifecycle as separate state machines.
- Show that `DONE` over SMS marks a Kisan Sahayak task as user-reported done, not official PM-KISAN completion.
- Show mocked adapters: `mockPmkisanStatus`, `mockEkyc`, `mockBankMapper`, `mockPfmsPayment`, `mockGrievance`.
- Show unresolved flow: if corrected blockers do not resolve payment, the system drafts a packet but does not file it.

### Honesty

The demo must be unusually explicit about limits.

Required proof:

- Boundary labels visible on the main demo screen.
- AI output carries confidence and cited claim/source references.
- Unknown or unsupported status maps to clarification, not invented certainty.
- Government system panel says `MOCKED`.
- Final slide says no live integration, no real PII, no eligibility decision, no payment guarantee, no grievance filing.

## MVP Build Requirements

### Must Build

- Synthetic case loader with 3-6 fixtures.
- Rules engine for canonical `PMK-F###` failure IDs from `06_FAILURE_MODE_DATABASE.md`.
- Case state machine using `KS_CASE_*`.
- PM-KISAN synthetic lifecycle using `PMK_LIFECYCLE_*`.
- SMS simulator or provider-backed allowlisted test flow using `KS_SMS_*`.
- Task ledger with actor, failure ID, evidence confidence, source refs, and current status.
- AI explanation panel that turns rule output into simple language and refuses real sensitive data.
- Evidence/grievance packet generator for synthetic cases only.
- Audit/event ledger showing events and idempotency keys.
- Mock integration dashboard listing `SYNTHETIC`, `MOCKED`, and `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.

### Should Build

- Roman Hindi SMS templates for the core path.
- IVR handoff simulation for `CALL`.
- Middleman risk checklist before CSC/bank/office tasks.
- Current-vs-Kisan Sahayak benchmark screen.
- One Maharashtra pilot fixture for land seeding, labeled `Maharashtra pilot only - do not generalize nationally`.

### Do Not Build

- Live PM-KISAN status lookup.
- Aadhaar/eKYC flow.
- NPCI/PFMS/bank lookup.
- Live grievance filing.
- Real farmer onboarding.
- Unreviewed freeform production SMS.
- Official-looking sender, logo, or claims.

## Synthetic Demo Fixtures

| fixture | Required blockers | Demo use |
|---|---|---|
| `SYNTH-PMK-001` | `PMK-F001` + `PMK-F003` | Primary 3-minute journey: eKYC and bank/NPCI are separate tasks; SMS marks eKYC done; mock bank task completes; payment becomes ready. |
| `SYNTH-PMK-002` | `PMK-F002` | Land seeding / Maharashtra pilot route with `7/12`, `8A`, mutation placeholders. |
| `SYNTH-PMK-003` | `PMK-F005` + `PMK-F010` | Payment returned because mock bank account is dormant/KYC pending. |
| `SYNTH-PMK-004` | `PMK-F007` | Physical verification hold, not solved by eKYC or bank alone. |
| `SYNTH-PMK-005` | `PMK-F009` then `PMK-F015` | Wait-vs-grievance packet path. |
| `SYNTH-PMK-006` | `PMK-F012` | Payment success but not visible in expected account; explain uncertainty. |

## Current-Vs-Kisan Sahayak Benchmark

This benchmark is synthetic. It compares a representative current journey against the prototype journey using public-source research and demo fixtures. It is not a measured field study.

| dimension | Current synthetic journey | Kisan Sahayak synthetic journey | Win condition |
|---|---|---|---|
| First diagnosis | Farmer sees "payment not credited" and status fragments. | Rules classify `PMK-F001` + `PMK-F003` in one case view. | Judge sees exact blocker list. |
| Actor clarity | Farmer may visit CSC, bank, agriculture office, or wait in wrong order. | Tasks identify CSC/eKYC first and bank/NPCI mapper second, with "why this actor". | Fewer wrong-office loops in the story. |
| AI role | Generic chatbot or search-like explanation may answer broad questions. | AI explains the rule output, rewrites in simple language, and drafts a packet. | AI contributes but does not control state. |
| Determinism | Status interpretation feels opaque. | Failure IDs, source refs, guards, and state transitions are visible. | Judge trusts the workflow. |
| SMS support | SMS may be a one-way notification or unavailable to the app. | User opts in, replies `DONE`, confirms `YES`, task ledger updates. | SMS visibly changes case state. |
| Privacy | Real identifiers are often needed in official channels. | Demo blocks real identifiers and uses aliases only. | No real PII risk in demo. |
| Recovery outcome | Farmer may not know whether to wait, fix bank, redo eKYC, or complain. | Case advances to `PAYMENT_READY` or `QUERY_PACKET_READY`. | Journey completes. |

Suggested demo benchmark numbers:

| metric | Current synthetic baseline | Kisan Sahayak demo target |
|---|---:|---:|
| Distinct places a farmer may try before knowing the blocker | 3-4 | 1 case workspace |
| Sensitive identifiers typed into prototype | not applicable | 0 |
| Time to first actionable next step in demo | unclear | under 45 seconds |
| Separate backend actors shown | hidden | at least 5 |
| AI-generated official actions | risky if uncontrolled | 0 |
| Deterministic tasks with source refs | not visible | at least 2 |
| Journey completion in demo | uncertain | under 3 minutes |

## Acceptance Tests

- `TEST-JUDGE-001`: Primary demo fixture loads with `SYNTHETIC DEMO DATA` watermark.
- `TEST-JUDGE-002`: Diagnosis emits `PMK-F001` and `PMK-F003` as separate blockers.
- `TEST-JUDGE-003`: AI explanation cites source refs and avoids eligibility/payment guarantees.
- `TEST-JUDGE-004`: Task ledger creates one eKYC task and one bank/NPCI task with different actors.
- `TEST-JUDGE-005`: SMS opt-in and inbound command update only `KS_SMS_*` and `KS_CASE_*`, not official PM-KISAN status.
- `TEST-JUDGE-006`: A mocked adapter event, not an SMS reply, advances the synthetic PM-KISAN lifecycle.
- `TEST-JUDGE-007`: Sensitive input over SMS is blocked and not sent to the AI layer.
- `TEST-JUDGE-008`: Government system panel remains labeled `MOCKED`.
- `TEST-JUDGE-009`: Unresolved case produces a draft packet only, not a filed grievance.
- `TEST-JUDGE-010`: Final screen shows the disclosure and limitations.

## Strongest Loss Risks And Mitigations

| loss risk | Why it can lose | Mitigation |
|---|---|---|
| Looks like a PM-KISAN chatbot clone | Kisan eMitra already exists and is official. | Lead with recovery workspace: actor map, task ledger, evidence packet, SMS state, audit trail. Do not claim first AI PM-KISAN assistant. |
| Judges doubt it works because integrations are mocked | Hackathons reward working builds. | Show a working synthetic end-to-end system with clear mocked adapters, event logs, and state transitions. |
| SMS fails live | India SMS setup can be blocked by DLT, provider, sender, or carrier delays. | Use a visible SMS simulator plus optional allowlisted real SMS. Show webhook payload replay and delivery ledger. |
| AI seems like decoration | A generic explainer can look weak. | Make AI parse/summarize synthetic status, produce plain-language explanation, local-language copy, and draft grievance packet while rules drive state. |
| Product seems unsafe or unofficially manipulative | Welfare + Aadhaar + bank + government workflows are sensitive. | Put honesty and refusal UX on screen; block IDs; no official branding; no live filing. |
| Journey does not complete | A real government process cannot be completed in 3 minutes. | Complete the synthetic journey: status diagnosed, tasks marked, mock official adapters update, payment-ready or packet-ready outcome shown. |
| Too much backend is invisible | Judges may see only a chat UI. | Show state machine, event ledger, rules table, mocked adapter panel, and idempotency keys during the demo. |
| Land/state complexity overwhelms the story | State workflows vary and may distract. | Primary demo uses eKYC + bank/NPCI. Keep Maharashtra land as secondary fixture with pilot-only label. |

## Required Final Demo Promise

By the end of the 3-minute demo, judges must be able to say:

- SMS works or is faithfully simulated with real webhook/state behavior.
- AI improves comprehension and drafting, but does not decide eligibility.
- Deterministic workflow exists and is source-grounded.
- Government systems are mocked and labeled.
- The farmer journey completes from stopped installment to resolved synthetic next state or grievance-ready packet.
