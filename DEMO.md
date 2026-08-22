# Kisan Sahayak Demo Runbook

Hosted project: <https://kisan-sahayak.ukexe06.workers.dev/>

## Reviewer access

- URL: <https://kisan-sahayak.ukexe06.workers.dev/login>
- Username: `reviewer@kisansahayak.demo`
- Password: `KISAN-DEMO-2026`
- Canonical case: `KS-42`
- Canonical input: `PM Kisan ka paisa nahi aaya`

These are synthetic public demo credentials. Never enter a government username,
password, Aadhaar number, OTP, phone number or bank detail.

## Before presenting

1. Verify `/ready` reports `ready: true`.
2. Verify `/health` reports PostgreSQL ready, simulator SMS, live government
   adapters disabled and packet filing false.
3. Sign in and select **Reviewer mode**.
4. Start the canonical journey.
5. Rehearse the full sequence twice under three minutes.

No terminal, database edit or global reset is required during the presentation.

## Three-minute primary demo

### 0:00-0:20 - Problem

Open the public website.

> PM-KISAN provides eligible farmer families Rs. 6,000 a year in three Rs. 2,000
> installments. When an expected payment does not arrive, the reason can sit
> across eKYC, bank DBT mapping, land or State verification, and payment
> processing. A status is not a recovery plan.

### 0:20-0:50 - Message

Click **Try Kisan Sahayak**, sign in, accept the synthetic disclosure and send:

```text
PM Kisan ka paisa nahi aaya
```

The first message actually triggers the synthetic status import, deterministic
diagnosis and action cards.

### 0:50-1:30 - Magic moment

Show:

- eKYC needs action;
- bank DBT/NPCI mapper needs action;
- land and official-review steps are clear in this demo;
- two office-ready recovery cards;
- what to ask and what not to share.

> One frustrated sentence became two actor-owned recovery steps. This is not a
> generic chatbot answer.

### 1:30-2:10 - Recovery

Send:

```text
DONE
YES
```

Point out that `YES` records only the user's self-report. eKYC remains blocked.

Then send:

```text
CHECK
```

The separate mocked recheck clears only the eKYC blocker. Repeat `DONE`, `YES`,
`CHECK` for the bank task.

### 2:10-2:35 - Result

Open the full recovery plan and click **Run synthetic payment cycle**.

Show the mocked FTO, sanction, PFMS, bank-response and synthetic-credit events.
Say clearly that no real payment or government record was checked.

### 2:35-3:00 - Difference and trust

Show the compact reality map:

- **Real:** application, rules, workflow, database, SMS simulator and packet
  builder.
- **Synthetic:** people, cases, evidence and payment outcomes.
- **Mocked:** PM-KISAN-like status, eKYC, bank mapper, PFMS, land and grievance
  transport.
- **Future:** formally authorized integrations only.

Closing line:

> Kisan Sahayak turns a missing installment into the next right actor and action,
> while keeping AI, self-report and mocked government state honestly separate.

## Secondary fallback

1. Open **Reviewer mode**.
2. Select **Start packet fallback**.
3. Send `STATUS`.
4. Open the full recovery plan.
5. Generate the draft packet.

Expected:

- waiting/unresolved blocker remains;
- packet creation is available because the synthetic fallback case is ready;
- packet says `SYNTHETIC DRAFT ONLY - NOT FILED`;
- filed status is `NO`;
- copy and download controls are available.

## AI status

The application has a bounded OpenAI structured-output path. If
`OPENAI_API_KEY` is absent, the live UI truthfully uses reviewed deterministic
fallback copy. The workflow never depends on model availability.

## Reset

Use **Fresh demo run** or **Reviewer mode**. Reset rotates the signed synthetic
run and does not alter another visitor. Global database reset remains protected
by `DEMO_ADMIN_SECRET` and is not part of the reviewer flow.

