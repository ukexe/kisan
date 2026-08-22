# Hackathon Compliance

## Project status

Kisan Sahayak is an **independent hackathon prototype**. It is not affiliated
with, endorsed by or operated by the Government of India, PM-KISAN, UIDAI, PFMS,
NPCI, a bank, CSC, State land authority or grievance platform.

The disclosure is visible on the public site, application shell, SMS templates,
status cards, packets and documentation.

The judging surface is consumer-first: the public site explains the PM-KISAN
problem, and the prototype turns one safe message into actor-owned recovery
cards. Operator dashboards are not part of the consumer navigation.

## Government-system boundary

No live government system was accessed during implementation or runtime.

Real SMS transport, if later provisioned, is a separate telecom channel and does
not relax this government-system boundary.

The repository contains no:

- PM-KISAN scraper or live client;
- government authentication flow;
- CAPTCHA or anti-bot bypass;
- Aadhaar/eKYC SDK;
- bank/NPCI/PFMS client;
- State land-record client;
- grievance submitter;
- official endpoint in active adapter configuration;
- government credential.

Future adapter interfaces are non-executable documentation boundaries.

## Data

All demonstration data is synthetic:

- six invented personas without names or real locations;
- `SYNTH-PMK-*` PM-KISAN-like records;
- `SYNTH-CASE-*` cases and `KS-*` aliases;
- mock status flags, installment and payment events;
- watermarked synthetic evidence;
- hashed demo SMS contact;
- draft-only packet.

No real Aadhaar, PAN, bank account, IFSC/account combination, PM-KISAN
registration, beneficiary, payment, land or grievance identifier is used.

A future allowlisted demo phone may be used only as real SMS transport. Its raw
number is a Cloudflare secret, is hashed before persistence, maps only to
canonical synthetic `KS-42`, and is never treated as identity proof.

## Payments and grievances

- No real payment is checked, initiated, authorized or promised.
- “Credited” is always a synthetic workflow state.
- Query/grievance packets are labeled `SYNTHETIC DRAFT ONLY - NOT FILED`.
- Packet submission is disabled by configuration and database constraint.

## SMS transport

- Current deployed transport: `MockSmsProvider`, visibly labelled `SYNTHETIC DEMO`.
- Selected future route: Sinch India Extended Short Code after KYC/DLT/provider
  approval.
- Live webhook architecture: implemented but closed.
- Real phone validation: not performed because no number/account was supplied.
- A demo number must never be presented as an official PM-KISAN number.

## AI use

The application’s OpenAI adapter is bounded to:

- intent and language;
- plain-language explanation;
- visibly synthetic document field extraction.

Deterministic rules own failures, actors, tasks and state transitions. Invalid or
unavailable model output falls back to deterministic copy.

No live OpenAI inference was used in the final environment because no
`OPENAI_API_KEY` was supplied. Structured-output behavior, retry and fallback
were verified with deterministic test doubles. A server-side key can enable the
implemented path without changing workflow authority.

## AI-assisted development

The build was performed with an OpenAI-based coding agent in Cursor. It
contributed to research synthesis, architecture, implementation, tests,
debugging, browser validation, security review and documentation.

The transformation also used an OpenAI-based coding agent to implement signed
reviewer runs, causal SMS diagnosis, separate `YES` and `CHECK` semantics,
consumer recovery cards, mobile tests and submission documentation.

A standalone Codex CLI was detected and a read-only release review was attempted,
but it refused to run because no OpenAI API key was available. This repository
does **not** claim that separate Codex CLI review succeeded. Before submission to
a rubric that specifically requires Codex CLI, provide an authorized key and run
the documented review command in `docs/AI_BUILD_LOG.md`.

## Open-source dependencies

Production dependency licenses:

- React, React DOM, React Router, Hono, Zod: MIT
- Drizzle ORM: Apache-2.0
- Lucide React: ISC
- Postgres.js: Unlicense

Development dependencies use permissive licenses. `pnpm audit --prod` reported
no known production vulnerabilities at final local validation.

## Cloudflare

The public site and application are designed for one Cloudflare Worker:

- static assets;
- API;
- security headers;
- observability;
- Hyperdrive PostgreSQL binding.

No Cloudflare token is committed or exposed to client code.

Mutable demo routes require a signed synthetic reviewer session. The public
credentials are demo-only and create an isolated run; they do not represent a
government or real beneficiary account.

## Limitations

- independent prototype, not legal or policy advice;
- no field evaluation with farmers;
- synthetic benchmark only;
- no guaranteed official status dictionary or reprocessing time;
- no production telecom provider;
- no provisioned Indian short code or completed DLT route;
- English, Hindi and Roman Hindi copy is demo copy, not registered production
  telecom content;
- Maharashtra land path is pilot-only;
- production is no-go without authorization, consent, privacy/security review and
  operating governance.

## Final checklist

- [x] Independent prototype
- [x] No government endorsement or official logo
- [x] No live government APIs
- [x] No real PM-KISAN/bank/land/payment data
- [x] No Aadhaar, PAN or real OTP flow
- [x] Synthetic reviewer account and case
- [x] AI meaningfully implemented within a bounded role
- [x] Deterministic rules own workflow state
- [x] Consumer-first natural-language journey works
- [x] Reviewer credentials documented but not prefilled
- [x] Limitations and real-versus-synthetic boundary disclosed
- [x] Every enabled judged feature passes local and deployed browser tests
- [ ] Real SMS transport (not provisioned; correctly disabled)
- [ ] Live OpenAI inference (no authorized key; fallback correctly disclosed)
- [ ] Final demo video URL

## Release checks

The release gate verifies:

- safe prototype config;
- no active live government URLs;
- no credential-like source values;
- no prohibited schema columns;
- exactly six labeled fixtures;
- no packet filing;
- no live adapters or real PII.

Live SMS is a separate, closed-by-default transport gate. It does not enable a
live government adapter or real beneficiary data.

Run:

```bash
pnpm check
pnpm audit --prod
```

