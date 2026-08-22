# 05 Consumer Journey

## Recommended Journey

```text
Entry
  -> Problem
  -> Understanding
  -> Diagnosis
  -> Action
  -> Tracking
  -> Recovery
  -> Escalation
```

SMS is the entry and reminder channel. The optional mobile recovery page handles richer explanation, multi-blocker cards, recheck, packet review, and judge-friendly proof.

## Step-By-Step Journey

### 1. Entry

What the citizen sees:

- A simple SMS-like input.
- Disclosure: independent prototype, synthetic demo, not official.
- One starter message: `PM Kisan ka paisa nahi aaya`.

What the citizen does:

- Sends or taps the message.

What the system does:

- Validates disclosure.
- Creates or scopes a synthetic run.
- Stores only safe intent/summary, not raw unneeded text.

What AI does:

- Optional: classify ambiguous safe text if deterministic parser cannot.

What deterministic logic does:

- Handles known commands, safety gate, consent, and run scoping.

Could go wrong:

- User enters real identifiers.
- API unavailable.
- User sends ambiguous text.

Fallback:

- Refuse unsafe input and offer fixed choices: payment not received, eKYC help, bank DBT mapping, status help, support.

### 2. Problem

What the citizen sees:

- PM-KISAN one-line context.
- "You expected an installment and it did not arrive."

Information revealed:

- PM-KISAN has recurring Rs. 2,000 installments.
- A missing installment can have multiple blockers.

Decision made:

- Continue with synthetic `KS-42` demo case.

### 3. Understanding

What the citizen sees:

- "I will check the normal steps that need to be clear."
- No technical table yet.

What the system does:

- Loads normalized synthetic status for `KS-42`.
- Does not call real PM-KISAN.

What AI does:

- May phrase the transition in plain language.

What deterministic logic does:

- Imports synthetic status.
- Runs safety and disclosure guards.

### 4. Diagnosis

What the citizen sees:

```text
2 issues found in this demo case:
1. eKYC needs action.
2. Bank DBT mapping needs action.
Land status is already clear in this demo.
```

What the system does:

- Emits `PMK-F001` and `PMK-F003` internally.
- Creates two task records.
- Keeps internal IDs out of primary UI.

What AI does:

- Explains the deterministic result in English/Roman Hindi.

What deterministic logic does:

- Decides blockers, actors, task order, and next action.

Could go wrong:

- Multiple blockers overwhelm user.

Fallback:

- Show "Do this first" and put the second blocker below.

### 5. Action

What the citizen sees:

Card 1:

```text
First action: Complete/check eKYC through an official route
Who helps: CSC or official PM-KISAN eKYC channel
Ask: Please help me complete or verify PM-KISAN eKYC.
Carry: Only documents requested by the official channel.
Do not share here: Aadhaar, OTP, bank details.
What happens next: Come back and tap Done, then recheck.
```

Card 2:

```text
Next action: Ask bank for Aadhaar DBT/NPCI mapper update
Who helps: Bank
Ask: Please verify Aadhaar DBT seeding and NPCI mapper update, not only normal KYC.
Carry: Bank-requested documents only.
Do not share here: Aadhaar, OTP, bank account.
What happens next: Come back and tap Done, then recheck.
```

What the system does:

- Shows action cards.
- Lets user self-report done.

Decision made:

- User confirms only self-report, not official completion.

### 6. Tracking

What the citizen sees:

- After `DONE`: "Mark eKYC task done by you? Reply YES."
- After `YES`: "Recorded as self-reported. Now run a mocked recheck for the demo."

What the system does:

- Records `USER_MARKED_TASK_DONE`.
- Does not mutate PM-KISAN-like state yet.

What AI does:

- Nothing needed.

What deterministic logic does:

- Updates task state to `MARKED_DONE_BY_USER`.

Could go wrong:

- User thinks task is officially done.

Fallback:

- Repeat: "This only records what you said. Official status must be rechecked."

### 7. Recovery

What the citizen/judge sees:

- Button or SMS command: `CHECK`.
- Mocked recheck updates synthetic eKYC.
- Repeat for bank task.
- When clear: "Visible prerequisites are clear in this synthetic case."
- Then the demo may run synthetic payment cycle.

What system does:

- Applies `mockEkyc` and `mockBankMapper` only after explicit recheck.
- Keeps mocked events labeled.

What deterministic logic does:

- Re-evaluates blockers.
- Closes cleared tasks.

Could go wrong:

- User expects payment guarantee.

Fallback:

- "This is not a payment guarantee. It means the demo blockers are clear."

### 8. Escalation

What citizen sees:

- Only after unresolved/waiting state:

```text
Still unresolved?
Create a draft packet for official channels.
Nothing will be submitted.
```

What system does:

- Generates draft packet.
- Labels it `SYNTHETIC DRAFT ONLY - NOT FILED`.

What AI does:

- Optional: drafts plain-language summary from structured facts.

What deterministic logic does:

- Decides readiness and packet contents.

Could go wrong:

- User thinks grievance was filed.

Fallback:

- Require review screen that says "Filed: NO."

## What The Judge Touches

1. Landing page.
2. Try Kisan Sahayak.
3. Optional demo disclosure/reviewer access.
4. Send/tap one message.
5. See two blocker cards.
6. Confirm eKYC done.
7. Run mocked recheck.
8. Confirm bank done.
9. Run mocked recheck.
10. See synthetic outcome or packet fallback.

No terminal, no database, no API testing, no dashboard dependency.

