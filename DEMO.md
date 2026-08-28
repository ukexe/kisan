# Kisan Sahayak demo runbook

Hosted project: <https://kisan-sahayak.ukexe06.workers.dev/>

## Reviewer access

- URL: <https://kisan-sahayak.ukexe06.workers.dev/login>
- Username: `reviewer@kisansahayak.demo`
- Password: `KISAN-DEMO-2026`
- Canonical synthetic case: `KS-42`
- Canonical message: `PM Kisan ka paisa nahi aaya`

The form starts empty. Type both values manually. These are synthetic public demo credentials, not government credentials.

## Before presenting

1. Verify `/ready` and `/health`.
2. Confirm the home page, login and app work in the intended theme/viewport.
3. Confirm the SMS panel says `SYNTHETIC DEMO` unless a real provider passed `LIVE_SMS_DEMO.md`.
4. Start a fresh reviewer run.
5. Rehearse the full sequence twice.

No terminal or database edit is needed during judging.

## Thirty-second judge test

1. Open the public page:

   > Tell us what you need. We’ll show you where to go.

2. Point out **Check payment**, **Register**, **Fix details**, **Grievance**,
   **Beneficiary list**, **eKYC**, and the independent-prototype disclosure.
3. Type the message in **What happened?**, show the interpretation preview, open the matched
   service, and sign in:

   ```text
   PM Kisan ka paisa nahi aaya
   ```

4. The actual Payment Centre opens—not a chatbot—with:
   - ₹2,000 status card and installment history;
   - bank/UTR/payment-mode details under disclosure;
   - a payment-stage tracker;
   - separate eKYC and bank recovery actions.
5. End:

   > PM-KISAN capabilities are the baseline. Kisan Sahayak makes them easier to find,
   > understand and recover through.

## Three-minute primary demo

### 0:00–0:30 — complete service, not a chatbot

Show the task-first public hub and say:

> PM-KISAN already offers many services. We redesigned how citizens find,
> understand and recover through them.

Open the synthetic account. Briefly show Home, Payments, Services, Help and Profile.

### 0:30–0:55 — natural-language service discovery

Send:

```text
PM Kisan ka paisa nahi aaya
```

The message routes to Payment Centre, triggers safe interpretation, synthetic status
lookup, deterministic diagnosis, task generation, persistence and a bounded SMS reply.

### 0:55–1:35 — status becomes recovery

Show:

- installment history and payment stages;
- technical fields under **View payment details**;
- eKYC action;
- bank DBT/NPCI mapping action;
- who, where, ask, bring, safety and what happens next.

### 1:35–2:15 — truthful completion and recheck

Choose **Mark this step done** on the eKYC card. Explain that this records self-report only;
it does not update PM-KISAN or eKYC. Then choose **Recheck synthetic case**.

Repeat for the bank card. The separate deterministic recheck clears only the selected
synthetic blocker.

To demonstrate channel continuity, open **SMS access** and use `DONE`, `YES`, `CHECK`
or `bank wala kar diya`; the same recovery case and state boundaries apply.

### 2:15–2:40 — outcome

Open **Recovery plan** and choose **Show the synthetic payment outcome** after both visible prerequisites clear.

Say clearly:

> This is a synthetic payment outcome, not a real payment check or promise.

Advance the payment example one persisted stage at a time to show FTO, sanction,
PFMS, bank response and synthetic credit.

### 2:40–3:00 — breadth and trust

Open **Services** and briefly show registration, mobile correction receipt,
grievance drafting, beneficiary map/list, eKYC, Help/Resources and Manage Benefits.

- **Real:** application, Worker, database, language/AI path, rules, workflow, provider abstraction.
- **Conditional real:** SMS transport only after legitimate provisioning and validation.
- **Synthetic:** beneficiary, PM-KISAN state, bank/land/payment state.
- **Never:** government endorsement or live government integration.

## Preferred live-phone version

Use only when every gate in `LIVE_SMS_DEMO.md` passes:

1. send the canonical message from the allowlisted phone;
2. show the verified browser mirror update;
3. show the two recovery actions;
4. show the bounded reply on the same phone.

Current status: no Sinch India Extended Short Code is provisioned, so this path must not be presented as live.

## Packet fallback

1. Open the protected `/internal/reviewer` route.
2. Select **Start packet fallback**.
3. Send `STATUS`.
4. Open **Recovery plan**.
5. Choose **Prepare draft**.

Expected:

- unresolved/waiting issue remains;
- draft says `SYNTHETIC DRAFT · NOT FILED`;
- nothing is submitted;
- copy/download controls are available.

## AI status

The deployed UI shows the source truthfully:

- `Validated AI interpretation` when a configured model result passes validation;
- `Deterministic language fallback` otherwise.

The workflow never depends on model availability.

## Reset

Use `/internal/reviewer` to start a fresh fixture, or sign out and open a new reviewer session.
This rotates only the signed synthetic reviewer run.

The future live-SMS canonical contact requires an operator-only reset and repeated phone preflight; see `LIVE_SMS_DEMO.md`.
