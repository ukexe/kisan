# Kisan Sahayak Demo Runbook

Hosted demo: <https://kisan-sahayak.ukexe06.workers.dev/app>

## Before presenting

```bash
pnpm db:migrate
pnpm db:seed
pnpm check
```

Verify `/health` reports:

- `mode = prototype`;
- PostgreSQL ready;
- SMS provider labeled `MOCKED`;
- live government adapters disabled;
- packet filing false.

**Dashboard → Demo controls** can start a fresh isolated browser run. No terminal
is needed during the presentation.

## Three-minute primary demo

### 0:00–0:15 — Hook

Open the public website.

> “The problem is not that a system has no status. The problem is that status
> does not become a recovery plan.”

Click **Try Kisan Sahayak**.

### 0:15–0:35 — One message

Select `KS-42` and start the synthetic SMS simulator.

Send:

```text
PM Kisan ka paisa nahi aaya
```

Point out:

- Roman Hindi intent understanding;
- synthetic case resolution;
- `PMK-F001` and `PMK-F003`;
- no identity field or live lookup.

### 0:35–0:55 — Dependency diagnosis

Show:

```text
Land       verified
eKYC       blocked
Bank/DBT   blocked
Payment    not started
Credit     waiting
```

> “The system keeps two blockers separate and tells us which one to do first.”

### 0:55–1:15 — Actor-owned tasks

Open the full case workspace.

Show:

- CSC/assisted eKYC task;
- bank DBT/NPCI mapper task;
- why the task matters;
- what to ask;
- what the prototype cannot do.

### 1:15–1:45 — SMS confirmation

In the simulator:

```text
DONE
YES
```

Explain the two distinct audit events:

1. user says the offline task is done;
2. a separate `MOCKED` adapter changes the synthetic flag.

Repeat for the bank task.

### 1:45–2:10 — Re-evaluation

Show the dependency graph change:

```text
Land       verified
eKYC       verified
Bank/DBT   verified
Payment    not started
```

The application says **visible prerequisites are clear**, not that payment is
guaranteed.

### 2:10–2:35 — Synthetic payment closure

Click **Run synthetic payment cycle**.

Show the event sequence:

```text
PAYMENT_CYCLE_OPENED
FTO_SIGNED
SANCTION_ORDER_ISSUED
PAYMENT_FILE_SENT
BANK_RESPONSE_WAITING
BANK_RESPONSE_SUCCESS
```

The final state is **Payment credited in the synthetic workflow**. An SMS update
is appended. No real payment claim is made.

### 2:35–2:50 — Unresolved fallback

Open `KS-93`.

Generate **Draft query packet** and show:

- timeline;
- evidence;
- unresolved blocker;
- requested action;
- `SYNTHETIC DRAFT ONLY - NOT FILED`;
- view/copy/download controls.

### 2:50–3:00 — Honesty close

Show the public website’s reality map:

**REAL:** application, backend, database, workflow, AI adapter, SMS abstraction.

**SYNTHETIC:** people, PM-KISAN-like records, payments and evidence.

**MOCKED:** PM-KISAN, eKYC, bank/NPCI, PFMS and land integrations.

**FUTURE:** formally authorized production adapters only.

Closing line:

> “Kisan Sahayak is the missing recovery layer: SMS for continuity, AI for plain
> language, deterministic rules for trust, mocked systems for safety, and one
> visible journey from a missing installment to the next action done.”

## Fallback if OpenAI is unavailable

Continue normally. The UI shows **Deterministic fallback** and uses the same
diagnosis and tasks. AI availability never blocks the core workflow.

## Fallback if SMS transport is unavailable

Use the built-in simulator. It is the default supported product channel and shows
message direction, timestamps, templates, state and delivery.

## Reset

Use **Dashboard → Demo controls → Start fresh run**. This rotates the browser's
synthetic run ID without affecting another visitor.

Release operators can restore the global six-fixture seed with `pnpm db:seed`.
The hosted global reset endpoint is protected by `DEMO_ADMIN_SECRET`.

