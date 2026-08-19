# Agent 13 Work Memo: Hackathon Judging And Demo

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Assignment

Implement Wave 3/4 Agent 13 for Kisan Sahayak.

Requested outputs:

- `research/kisan-sahayak/02_HACKATHON_REQUIREMENTS.md`
- `research/kisan-sahayak/23_HACKATHON_JUDGE_ANALYSIS.md`
- `research/kisan-sahayak/24_DEMO_SCRIPT.md`
- `research/kisan-sahayak/_work/agent13_judge_demo.md`

The plan file was not edited.

## Protocol Compliance

Protocol applied from `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`.

Boundary followed:

- Passive reading of existing research artifacts only.
- No live PM-KISAN interaction.
- No beneficiary lookup.
- No forms submitted.
- No authentication.
- No government APIs.
- No scraping.
- No real Aadhaar, PAN, bank, OTP, phone, beneficiary, registration, payment, land, grievance, or other PII.
- All product recommendations keep government integrations synthetic, mocked, or future/authorized.

## Inputs Read

Protocol and seed:

- `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`
- `research/india-public-digital-services-decision-brief.md`

Final artifacts read:

- `03_PMKISAN_DOMAIN_MODEL.md`
- `04_PMKISAN_CITIZEN_JOURNEY.md`
- `05_PMKISAN_STATE_MACHINE.md`
- `06_FAILURE_MODE_DATABASE.md`
- `07_CITIZEN_PAIN_POINTS.md`
- `08_MIDDLEMAN_ANALYSIS.md`
- `09_SMS_FEASIBILITY.md`
- `10_SMS_UX_SPECIFICATION.md`
- `12_WORKFLOW_ENGINE.md`
- `22_COMPETITIVE_ANALYSIS.md`

Note: `11_BUILD_SCOPE.md` was requested as part of the 03-12 range but was not present in `research/kisan-sahayak` during this pass.

Work memos read:

- `_work/agent01_official_domain.md`
- `_work/agent02_payment_failures.md`
- `_work/agent03_ekyc_aadhaar_bank_dbt.md`
- `_work/agent04_land_pilot.md`
- `_work/agent05_citizen_pain_middlemen.md`
- `_work/agent06_sms_feasibility_ux.md`
- `_work/agent08_canonical_workflow.md`
- `_work/agent12_competition.md`

## Synthesis Decisions

### 1. Submission position

Kisan Sahayak should be presented as a **PM-KISAN payment recovery desk**.

It should not be presented as:

- a PM-KISAN status checker,
- a government portal redesign,
- a first AI PM-KISAN chatbot,
- an official grievance system,
- an eKYC or Aadhaar integration,
- a bank/NPCI/PFMS tracker.

Basis:

- `22_COMPETITIVE_ANALYSIS.md` and `_work/agent12_competition.md` identify Kisan eMitra, PM-KISAN portal/app, CPGRAMS/Samadhan Didi, Kisan Sarathi, UMANG, Mobile Seva, CSCs, and private agri apps as serious overlap or channel competitors.
- The defendable wedge is structured recovery orchestration: blocker, actor, checklist, task timeline, SMS reminder, and evidence packet.

### 2. Main demo fixture

The primary demo should use `SYNTH-PMK-001` with:

- `PMK-F001`: eKYC missing or incomplete.
- `PMK-F003`: Aadhaar not mapped to bank / NPCI mapper missing.

Reason:

- It demonstrates two independent mandatory blockers.
- It avoids state-specific land complexity as the main path.
- It lets the journey complete in three minutes through SMS task confirmation and mock adapter updates.
- It uses highly defensible official-source-backed prerequisite categories.

### 3. SMS proof

SMS should be proven through the state machine, not by relying only on carrier delivery.

Required proof:

- opt-in or active demo session,
- outbound template,
- inbound `DONE`,
- outbound confirmation,
- inbound `YES`,
- `KS_SMS_*` transition,
- `KS_CASE_*` task update,
- no direct mutation of `PMK_LIFECYCLE_*` until a mock adapter event.

Fallback:

- Use `SYNTHETIC SMS SIMULATOR` or provider webhook replay if DLT/provider/carrier setup is unreliable.

Basis:

- `09_SMS_FEASIBILITY.md` says production India SMS requires DLT/template/consent handling and provider route verification.
- `10_SMS_UX_SPECIFICATION.md` says SMS is a command/checklist channel, not freeform AI chat.
- `05_PMKISAN_STATE_MACHINE.md` and `12_WORKFLOW_ENGINE.md` separate SMS state from case state and PM-KISAN lifecycle.

### 4. AI proof

AI should be visibly useful but not authoritative.

Allowed demo uses:

- explain deterministic rule output,
- simplify backend language,
- generate English/Roman Hindi checklist copy,
- draft a grievance-ready packet from structured synthetic facts.

Disallowed demo uses:

- decide eligibility,
- infer hidden government failure codes,
- mutate workflow state without rules,
- send freeform production SMS,
- claim live checking, eKYC, payment, or grievance filing.

Basis:

- `03_PMKISAN_DOMAIN_MODEL.md` and `04_PMKISAN_CITIZEN_JOURNEY.md` require non-authoritative, source-grounded explanation.
- `05_PMKISAN_STATE_MACHINE.md` requires deterministic rules for supported workflow transitions.
- `22_COMPETITIVE_ANALYSIS.md` warns against generic chatbot positioning.

### 5. Main loss-risk framing

The highest-risk judge challenge is not technical feasibility; it is differentiation and honesty.

Strongest loss risks:

1. Kisan eMitra makes Kisan Sahayak look redundant.
2. Mocked government integrations make the build look fake.
3. SMS fails live or looks like a side feature.
4. AI appears decorative.
5. Welfare/Aadhaar/bank safety concerns undermine trust.
6. The journey fails to complete inside three minutes.
7. The backend workflow is hidden behind a chat UI.

Mitigation decision:

- Put recovery workflow on screen early.
- Show state machines and audit/events.
- Label all mocks.
- Use a synthetic current-vs-Kisan Sahayak benchmark.
- Complete one narrow case.

## Files Created

### `02_HACKATHON_REQUIREMENTS.md`

Purpose:

- Define the hackathon submission thesis, non-negotiable boundaries, MVP requirements, judging rubric requirements, synthetic fixtures, current-vs-Kisan Sahayak benchmark, acceptance tests, and loss-risk mitigations.

Key additions:

- Rubric mapped to Problem, Working build, Usability, Product thinking, End-to-end thinking, and Honesty.
- Synthetic benchmark comparing current journey against Kisan Sahayak.
- Acceptance tests `TEST-JUDGE-001` through `TEST-JUDGE-010`.

### `23_HACKATHON_JUDGE_ANALYSIS.md`

Purpose:

- Provide adversarial judging analysis, likely attacks, best answers, and criterion-specific demo emphasis.

Key additions:

- Critical risk: Kisan eMitra overlap.
- Critical risk: mocked integrations.
- High risk: SMS reliability, AI usefulness, safety, incomplete journey.
- Judge Q&A.
- Benchmark screen guidance.

### `24_DEMO_SCRIPT.md`

Purpose:

- Provide a precise three-minute demo script that proves SMS, AI, deterministic workflow, mocked government systems, and journey completion.

Key additions:

- Second-by-second run of show from 0:00 to 3:00.
- Exact SMS sequence.
- Required state transitions.
- Mock adapter sequence.
- Payment-credit and grievance-packet fallback endings.
- Failure fallbacks for SMS, AI latency, and incomplete mock payment screen.

## Current-Vs-Kisan Sahayak Benchmark Decision

The benchmark is explicitly synthetic and should not be presented as field-measured impact.

Core comparison:

```text
Current synthetic baseline:
  multiple possible offices/channels,
  hidden actor ownership,
  unclear wait-vs-act decision,
  no citizen-owned case timeline.

Kisan Sahayak:
  one case workspace,
  source-grounded blockers,
  actor-routed tasks,
  SMS task confirmation,
  mocked adapter state,
  grievance packet fallback,
  zero real PII.
```

This benchmark is designed for judge comprehension, not statistical impact claims.

## Recommended Primary Demo Narrative

```text
0:00 A synthetic farmer's April-July PM-KISAN installment is not credited.
0:15 Deterministic rules classify eKYC and bank/NPCI as separate blockers.
0:35 AI explains the result in simple language and Roman Hindi.
0:55 Task ledger routes eKYC to official/CSC/app route and bank/NPCI to bank.
1:15 SMS marks the eKYC task done with confirmation.
1:45 Mock adapters reflect official-system updates.
2:10 Mock payment timeline completes.
2:35 Packet fallback shows unresolved-case handling.
2:50 Benchmark and honesty close.
```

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

## Limitations

- No new public-source reading was performed beyond existing project artifacts in this pass.
- No live government interaction was performed.
- The current-vs-Kisan Sahayak benchmark is synthetic and should not be pitched as measured field impact.
- The demo SMS path may need simulator fallback because India production SMS has DLT/provider constraints.
- The demo should avoid making Maharashtra land workflow the main path unless the UI clearly labels it as a Maharashtra-only synthetic pilot.

## Final Handoff

Build and present Kisan Sahayak as a complete, honest, synthetic recovery workflow. The strongest judge proof is not that the app can talk about PM-KISAN; it is that it can safely move a stopped-installment case through diagnosis, AI explanation, actor-routed tasks, SMS confirmation, mock system updates, and a closed outcome without touching real government systems or real PII.
