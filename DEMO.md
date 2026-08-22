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

## Sixty-second version

1. Open the public page:

   > A missing payment status is not a recovery plan.

2. Click **Try Kisan Sahayak**, sign in, and start the conversation.
3. Send:

   ```text
   PM Kisan ka paisa nahi aaya
   ```

4. Show:
   - the exact phrase;
   - `Payment not received`;
   - language source (`Validated AI` or deterministic fallback);
   - actual check/plan/reply stages;
   - separate eKYC and bank actions.
5. End:

   > AI understands the citizen. Deterministic rules own the recovery workflow.

## Three-minute primary demo

### 0:00–0:20 — problem

> PM-KISAN provides eligible farmer families Rs. 6,000 each year in three
> Rs. 2,000 installments. When one is missing, the next action may belong to
> eKYC, a bank, a State/local office, payment processing, or escalation.

### 0:20–0:45 — natural message

Send:

```text
PM Kisan ka paisa nahi aaya
```

The message triggers the real application service: safe interpretation, synthetic status lookup, deterministic diagnosis, task generation, persistence and bounded SMS response.

### 0:45–1:20 — recovery transformation

Show:

- `You said`;
- `Kisan Sahayak understands`;
- the completed backend stages;
- eKYC action;
- bank DBT/NPCI mapping action;
- who, where, ask, bring, safety and what happens next.

### 1:20–2:05 — truthful completion and recheck

Send:

```text
DONE
YES
```

`YES` records self-report only. It does not update PM-KISAN or eKYC.

Then:

```text
CHECK
```

The separate deterministic synthetic recheck clears only that blocker.

For the second action send:

```text
bank wala kar diya
```

The phrase selects the bank task rather than the first task. Recheck explicitly with `CHECK` or answer `haan` to the recheck question.

### 2:05–2:35 — outcome

Open **Recovery plan** and choose **Continue synthetic example** after both visible prerequisites clear.

Say clearly:

> This is a synthetic payment outcome, not a real payment check or promise.

### 2:35–3:00 — trust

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

1. Open **Reviewer tools**.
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

Use **Fresh demo run** or **Reviewer tools**. This rotates only the signed synthetic reviewer run.

The future live-SMS canonical contact requires an operator-only reset and repeated phone preflight; see `LIVE_SMS_DEMO.md`.
