# Kisan Sahayak Hackathon Submission

## Product

Kisan Sahayak is a modern, task-first PM-KISAN service prototype with recovery
intelligence throughout. It helps a citizen find a service, understand a synthetic
status, and turn a missing installment into the next responsible actor, exact ask,
checklist, self-report, mocked recheck and draft escalation path.

Its primary interface is natural language:

> Citizens explain the problem in English, Hindi or Hinglish. AI or the reviewed
> fallback understands the message; deterministic rules own the recovery state.

## Live demo

- Public website: <https://kisan-sahayak.ukexe06.workers.dev/>
- Reviewer access: <https://kisan-sahayak.ukexe06.workers.dev/login>
- Source: <https://github.com/ukexe/kisan>
- Runtime implementation commit: `3eefd56`
- Health: <https://kisan-sahayak.ukexe06.workers.dev/health>
- Current Worker version: `1bff20cd-2d9f-4f89-aa45-ee4793ffe5ff`

## Reviewer access

- Username: `reviewer@kisansahayak.demo`
- Password: `<set-locally>`
- Canonical case: `KS-42`
- Canonical message: `PM Kisan ka paisa nahi aaya`
- Fallback case: `KS-93`, available at `/internal/reviewer`
- Reset: start a fixture at `/internal/reviewer`, or sign out and open a new run

These are public synthetic demo credentials. Do not enter any real government,
bank, identity or beneficiary information.

## Three-minute journey

1. Open the public website and enter the canonical message under **What happened?**
2. Show `You said → Kisan Sahayak understands → service ready`.
3. Open the matched service and sign in.
4. See the ₹2,000 Payment Centre and separate eKYC and bank DBT/NPCI recovery cards.
5. Choose **Mark this step done**, then run the separate synthetic recheck.
6. Repeat for the bank action.
7. Open the recovery plan and show the synthetic payment outcome.
8. Open Registration, Fix details, Grievance, Beneficiary discovery and Help.
9. Open SMS access for the equivalent guided message journey.
10. Use `KS-93` at `/internal/reviewer` for the gated, draft-only packet fallback.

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

