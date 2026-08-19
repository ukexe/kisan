# Three-Minute Demo Script

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Demo Goal

In exactly three minutes, prove five things:

1. SMS works or is faithfully simulated with real state behavior.
2. AI contributes to comprehension and drafting.
3. A deterministic workflow exists underneath the AI.
4. Government systems are mocked and clearly labeled.
5. The farmer journey completes from stopped installment to recovered synthetic state or grievance-ready handoff.

Primary fixture: `SYNTH-PMK-001` / `SYNTH-CASE-001` / `KS-42`.

Primary blockers:

- `PMK-F001`: eKYC missing or not completed.
- `PMK-F003`: Aadhaar not mapped to bank / NPCI mapper missing.

This is a mock payment timeline only. It proves workflow closure in the synthetic prototype, not real payment recovery.

Primary final state:

```text
PMK_LIFECYCLE_PAYMENT_CREDITED
KS_CASE_CLOSED_OUTSIDE_PROTOTYPE
```

Fallback final state if payment-credit screen is not built:

```text
PMK_LIFECYCLE_GRIEVANCE_QUERY_READY
KS_CASE_USER_REVIEW_REQUIRED
```

## Demo Setup Checklist

Before starting the timer:

- Browser on Kisan Sahayak demo home.
- Fixture `SYNTH-PMK-001` available.
- SMS simulator or allowlisted phone panel visible in a side drawer.
- Event/audit ledger visible or one click away.
- Mock adapter panel visible or one click away.
- Grievance packet generator ready.
- No real phone number, Aadhaar, bank account, PM-KISAN registration number, land record, or grievance ID visible.
- Every screen displays: `Independent hackathon prototype - not an official government service.`

## Exact 3-Minute Run Of Show

### 0:00-0:15 - Hook: Current Journey

Screen: "Current PM-KISAN-like status" synthetic before view.

Show:

```text
SYNTHETIC DEMO DATA
Installment period: April-July
Installment: Not credited
eKYC: Pending
Land seeding: Yes
Aadhaar-bank/NPCI: Mapper pending
Payment status: Not released
```

Narration:

```text
"This is Kisan Sahayak, an independent hackathon prototype. We are not connected to PM-KISAN and all data today is synthetic.

The farmer's problem is not just that a Rs. 2,000 installment stopped. The problem is that the reason is split across eKYC, land records, bank Aadhaar mapping, payment rails, and grievance channels."
```

Proof tag: `Problem`.

### 0:15-0:35 - Load Synthetic Case And Run Rules

Action:

1. Click `Start synthetic rescue`.
2. Select `SYNTH-PMK-001`.
3. Click `Diagnose`.

Expected screen:

```text
Rules engine result
PMK-F001 eKYC missing or not completed
PMK-F003 Aadhaar not mapped to bank / NPCI mapper missing
Confidence: VERIFIED_OFFICIAL for PM-KISAN prerequisite + DBT mapper basis
```

Narration:

```text
"The first important thing is that AI is not deciding eligibility. A deterministic rules engine reads the synthetic status and creates two separate blockers. eKYC is a CSC or official app task. Bank Aadhaar mapping is a bank/NPCI mapper task. Completing one does not fix the other."
```

Proof tags: `Working build`, `Deterministic workflow`, `Honesty`.

### 0:35-0:55 - Show AI Contribution

Action:

1. Open the AI explanation panel.
2. Click `Explain in simple language`.
3. Toggle `Roman Hindi` or show short translated text.

Expected AI output:

```text
Based on this synthetic status, two things are blocking the installment:
1. eKYC is still pending.
2. Bank Aadhaar/NPCI mapper is not ready.

Land seeding is already marked yes in this demo.
Do not enter Aadhaar, OTP, or bank details here. Complete real actions only on official channels.
```

Narration:

```text
"AI turns backend words into farmer-readable guidance and local-language copy. But the state came from source-grounded rules, not a hallucinated answer."
```

Proof tag: `AI contributes`.

### 0:55-1:15 - Actor-Routed Tasks

Action:

Open task ledger.

Expected tasks:

```text
Task 1: Complete PM-KISAN eKYC through official route
Actor: CSC / official PM-KISAN app or portal
Kisan Sahayak cannot: perform Aadhaar authentication

Task 2: Ask bank for Aadhaar DBT/NPCI mapper seeding
Actor: Bank / NPCI mapper operations through bank
Kisan Sahayak cannot: check NPCI, PFMS, bank, or Aadhaar records
```

Narration:

```text
"This is the product wedge. The app does not just say 'payment pending'. It says who owns which next step, what to ask for, and what this prototype cannot do."
```

Proof tags: `Usability`, `Product thinking`.

### 1:15-1:45 - Prove SMS Works

Action path A: real or provider-backed SMS, if reliable.

1. Click `Send SMS checklist`.
2. Show outbound SMS on phone/panel.
3. Reply `DONE`.
4. App asks confirmation.
5. Reply `YES`.

Action path B: simulator fallback.

1. Open `SYNTHETIC SMS SIMULATOR`.
2. Click `Send SMS checklist`.
3. Type inbound `DONE`.
4. Type inbound `YES`.

Exact SMS sequence:

```text
Outbound:
KS demo: eKYC help for case KS-42. If demo eKYC done, reply DONE. Need steps? Reply 1 CSC, CALL voice. Not official.

Inbound:
DONE

Outbound:
KS demo: Mark eKYC task done for case KS-42? Reply YES confirm, NO cancel. Do not mark if not done.

Inbound:
YES

Outbound:
KS demo: eKYC marked done in synthetic case KS-42. Next blocker: bank Aadhaar mapping. Reply 1 checklist, CALL voice.
```

Expected state panel:

```text
KS_SMS_AWAITING_CONFIRMATION -> KS_SMS_TASK_MARKED
KS_CASE_WAITING_USER_OFFICIAL_ACTION -> KS_CASE_TASK_MARKED_DONE
PMK_LIFECYCLE_EKYC_PENDING remains unchanged until mock adapter update
```

Narration:

```text
"SMS is intentionally not a freeform chatbot. It is a safe command channel. Notice that the SMS reply marks only the Kisan Sahayak task. It does not pretend that PM-KISAN eKYC changed."
```

Proof tags: `SMS works`, `End-to-end thinking`, `Honesty`.

### 1:45-2:10 - Mock Government Adapter Update

Action:

1. Open mock adapter panel.
2. Click `mockEkyc: mark reflected`.
3. Click `mockBankMapper: mark mapper updated`.
4. Click `Re-run diagnosis`.

Expected screen:

```text
MOCKED GOVERNMENT ADAPTERS
mockEkyc: COMPLETE
mockBankMapper: COMPLETE
mockPmkisanStatus: PREREQUISITES_VERIFIED
mockPfmsPayment: PAYMENT_READY
```

Narration:

```text
"This panel is deliberately labeled mocked. In production these would require authorized government and banking integrations. For the hackathon, the working part is the recovery workflow around the official-like state."
```

Proof tags: `Government system mocked`, `Working build`, `Honesty`.

### 2:10-2:35 - Complete The Journey

Action:

1. Click `Advance mock payment`.
2. Show payment timeline.
3. Show case closure.

Expected screen:

```text
PMK_LIFECYCLE_PREREQUISITES_VERIFIED
  -> PMK_LIFECYCLE_FTO_SIGNED_BY_STATE
  -> PMK_LIFECYCLE_SANCTION_ORDER_ISSUED
  -> PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING
  -> PMK_LIFECYCLE_PAYMENT_CREDITED

Case outcome:
Synthetic April-July installment credited in mock payment flow.
No real payment was checked or made.
```

Narration:

```text
"The synthetic journey completes. The farmer went from 'my installment stopped' to two precise tasks, SMS support, mocked official reflection, and a closed payment timeline. In a real case, this would be a guide and evidence trail, not a payment guarantee."
```

Proof tags: `Journey completes`, `End-to-end thinking`.

### 2:35-2:50 - Show Grievance Packet Fallback

Action:

Click `If unresolved: draft packet`.

Expected packet fields:

```text
Case alias: KS-42
Installment period: April-July
Blockers: PMK-F001, PMK-F003
Completed tasks: eKYC marked done by user; bank mapper task marked done in synthetic demo
Requested action: verify prerequisite status and advise reprocessing / next official step
Status: Draft only, not filed
```

Narration:

```text
"If the mock payment had not moved, Kisan Sahayak creates a grievance-ready packet. It does not file it. The user reviews and uses only official channels."
```

Proof tags: `End-to-end thinking`, `Honesty`, `AI contributes`.

### 2:50-3:00 - Benchmark And Close

Screen: current-vs-Kisan Sahayak benchmark.

Show:

```text
Current synthetic journey:
3-4 possible places to try, hidden actor ownership, no case timeline.

Kisan Sahayak:
1 case workspace, 2 source-grounded tasks, SMS confirmation, mock adapter state, packet fallback, zero real PII.
```

Narration:

```text
"That is the benchmark: not replacing PM-KISAN, not pretending to be government, but turning a stopped installment into the next right action with SMS, AI explanation, deterministic workflow, and a safe mocked end-to-end path."
```

Proof tags: `Problem`, `Product thinking`, `Honesty`.

## Must-Show Screens

1. `SYNTHETIC DEMO DATA` status card.
2. Rules diagnosis with `PMK-F001` and `PMK-F003`.
3. AI explanation panel with confidence/source references.
4. Task ledger with separate CSC/eKYC and bank/NPCI tasks.
5. SMS panel or phone showing outbound, inbound `DONE`, confirmation, and `YES`.
6. Event ledger showing SMS and case state transitions.
7. Mock adapter dashboard labeled `MOCKED`.
8. Payment timeline or grievance packet.
9. Current-vs-Kisan Sahayak synthetic benchmark.
10. Limitations / disclosure banner.

## Exact Proof Lines For Judges

Use these lines if time is tight:

- "AI explains; rules decide."
- "SMS marks a Kisan Sahayak task, not an official PM-KISAN state."
- "The government adapter is mocked by design; no live PM-KISAN, Aadhaar, bank, PFMS, or grievance system is touched."
- "The journey completes in the synthetic workflow: blocker diagnosed, task done, mock state updated, payment timeline closed or packet drafted."
- "This is a recovery workspace, not a chatbot clone."

## Demo Failure Fallbacks

### If SMS Delivery Fails

Say:

```text
"Carrier delivery can be unreliable and production India SMS requires DLT. Here is the same provider-style webhook replay in our SMS simulator."
```

Then show:

- outbound template,
- inbound `DONE`,
- inbound `YES`,
- `SMS_RECEIVED`,
- `SMS_CONFIRMATION_RECEIVED`,
- `USER_MARKED_TASK_DONE`,
- message ledger.

### If AI Is Slow

Say:

```text
"The deterministic diagnosis is already complete. I will show the cached AI explanation generated from the same structured rule output."
```

Then show cached explanation and packet draft.

### If Mock Payment Screen Is Not Ready

Use the grievance-ready fallback:

```text
"This case is unresolved after the user-marked tasks, so the safe completion state is a draft packet for official review. The app still completes the recovery workflow without claiming payment."
```

### If Asked About Real Integrations

Answer:

```text
"No real integrations in this hackathon build. Production would require authorized PM-KISAN, UIDAI/eKYC, bank/NPCI/PFMS, SMS/DLT and grievance-channel agreements. The prototype proves the workflow and safety model first."
```

## Judge Rubric Mapping

| time | proof | criteria |
|---|---|---|
| 0:00-0:15 | stopped installment and hidden dependencies | Problem |
| 0:15-0:35 | deterministic blocker classification | Working build, Honesty |
| 0:35-0:55 | AI explanation and local-language copy | Usability, AI contribution |
| 0:55-1:15 | actor-routed tasks | Product thinking, Usability |
| 1:15-1:45 | SMS command and confirmation | Working build, End-to-end thinking |
| 1:45-2:10 | mocked government adapter panel | Honesty, Working build |
| 2:10-2:35 | payment timeline closure | End-to-end thinking |
| 2:35-2:50 | packet fallback | Product thinking, Honesty |
| 2:50-3:00 | benchmark and close | Problem, Product thinking |

## Do Not Say In Demo

- "We integrate with PM-KISAN."
- "We checked the farmer's real status."
- "We complete eKYC."
- "We fixed Aadhaar-bank linking."
- "The farmer is eligible."
- "The payment will come."
- "We filed the grievance."
- "This is an official service."

## Final Closing Sentence

```text
"Kisan Sahayak is the missing recovery layer: SMS for low-bandwidth continuity, AI for plain-language help, deterministic rules for trust, mocked government systems for safety, and a complete synthetic journey from stopped PM-KISAN installment to next action done."
```
