# Kisan Sahayak Hackathon Submission

## Product

Kisan Sahayak is an SMS-first PM-KISAN recovery companion. It turns a missing
synthetic installment problem into the next responsible actor, exact ask,
checklist, self-report, mocked recheck and draft escalation path.

Its primary interface is natural language:

> Citizens explain the problem in English, Hindi or Hinglish. AI or the reviewed
> fallback understands the message; deterministic rules own the recovery state.

## Live demo

- Public website: <https://kisan-sahayak.ukexe06.workers.dev/>
- Reviewer access: <https://kisan-sahayak.ukexe06.workers.dev/login>
- Source: <https://github.com/ukexe/kisan>
- Runtime implementation commit: `2330817`
- Health: <https://kisan-sahayak.ukexe06.workers.dev/health>
- Current Worker version: `94fc844c-c98b-4083-b7c9-41ce8871c543`

## Reviewer access

- Username: `reviewer@kisansahayak.demo`
- Password: `KISAN-DEMO-2026`
- Canonical case: `KS-42`
- Canonical message: `PM Kisan ka paisa nahi aaya`
- Fallback case: `KS-93`, available from **Reviewer mode**
- Reset: use **Fresh demo run**; no terminal or database reset is required

These are public synthetic demo credentials. Do not enter any real government,
bank, identity or beneficiary information.

## Three-minute journey

1. Open the public website and understand PM-KISAN in the first viewport.
2. Click **Try Kisan Sahayak** and sign in.
3. Start the synthetic conversation.
4. Send the canonical message in natural language.
5. See separate eKYC and bank DBT/NPCI recovery cards.
6. Send `DONE`, then `YES` to record self-report only.
7. Send `CHECK` for the separate synthetic recheck.
8. Send `bank wala kar diya`, then explicitly recheck the bank action.
9. Open the recovery plan and run the synthetic payment cycle.
10. Use `KS-93` to show the gated, draft-only packet fallback.

## What is real?

- React consumer application and public explanation site.
- Hono API on a Cloudflare Worker.
- PostgreSQL through Hyperdrive.
- Deterministic rules and task routing.
- SMS simulator, secured Sinch webhook architecture, redacted browser feed,
  case management, safety gates and packet builder.
- Optional bounded OpenAI structured-output integration.
- Automated unit, integration, accessibility and browser tests.

## What is synthetic?

- Personas and case identities.
- PM-KISAN-like status records.
- Installments and payments.
- Evidence, tasks, messages and packet contents.

## What is mocked?

- PM-KISAN-like status.
- eKYC reflection.
- bank/NPCI mapper state.
- land and State verification.
- PFMS/payment flow.
- grievance/query transport.

## What is conditional?

- Real SMS transport, only after a Sinch India Extended Short Code, DLT/provider
  approval and repeated phone tests.

## What is future only?

- Formally authorized department APIs.
- Production identity and consent.
- Regulated bank/payment interfaces.
- SMS to real beneficiaries or any production telecom route.
- Official grievance submission.

## OpenAI and Codex

OpenAI is bounded to safe intent understanding, language handling and
plain-language explanation. Deterministic code owns every blocker, actor, task,
transition and packet rule.

The live environment currently has no OpenAI key, so the deployed application
uses reviewed deterministic fallback copy. Structured AI behavior is tested with
valid and invalid Responses API test doubles. The project does not claim a
successful standalone Codex CLI review without authenticated evidence.

## Limitations

- No live government, bank, identity, land or grievance integration.
- No real payment recovery or guarantee.
- No eligibility decision.
- No Indian SMS number/short code is currently provisioned or enabled.
- No field study or measured reduction in visits, time or cost.
- English, Hindi and Roman Hindi are demo languages, not DLT-registered templates.
- Exact reprocessing timelines are not guaranteed.
- Database credential rotation remains a release blocker until recorded in
  `FINAL_VALIDATION.md`.

## Demo video

Add final submission video URL here after recording:

```text
VIDEO_URL_PENDING
```

## Validation

See [FINAL_VALIDATION.md](FINAL_VALIDATION.md) for commit-bound build, test,
deployment, security and manual-action status.

Final validated results:

- 104 unit/integration tests passed;
- 26 local browser tests passed, 10 intentional skips;
- 26 deployed browser tests passed, 10 intentional skips;
- accessibility passed on public, login and diagnosed recovery across all projects;
- deployed median LCP 392 ms, CLS 0 and maximum measured interaction latency 136 ms;
- no known production dependency vulnerabilities.

