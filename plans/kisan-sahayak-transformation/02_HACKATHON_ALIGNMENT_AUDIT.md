# 02 Hackathon Alignment Audit

## Executive Verdict

Kisan Sahayak is allowed as an alternative public-service platform and has enough working depth for a comprehensive POC, but its current judging surface is misaligned. The system is too operator-heavy, too technical, and not explicit enough about PM-KISAN for a judge who does not know the platform.

Submission readiness is blocked by P0 delivery issues:

- Missing original brief/FAQ archive.
- Missing submission materials and reviewer access instructions.
- Missing live OpenAI/Codex proof or truthful fallback framing.
- Exposed database credential not rotated.
- Public run isolation not enforced.
- SMS causality/recheck semantics not honest enough.
- Consumer route dominated by fixture/dashboard workflow.

## Rule Compliance Matrix

| Rule | Current Status | Risk | Required Change |
|---|---|---:|---|
| Alternative public-service platform allowed | PM-KISAN selected and researched | Low | Add 15-20 second PM-KISAN explanation. |
| Judge may not know PM-KISAN | Public site assumes some context | High | Lead with: recurring Rs. 2,000 installment, missing payment, multiple blockers. |
| Comprehensive working POC | Working synthetic backend, SMS, cases, packets | Medium | Fix causality, run scope, mobile journey. |
| Consumer-side evaluation | Dashboards are exposed in main shell | High | Make consumer route primary and hide dashboards. |
| Ideas over code | Strong code, overloaded interface | High | Reduce technical surfaces and focus on magic moment. |
| Useful unconventional idea | Status-to-recovery cards are memorable | Medium | Make this the first interaction. |
| Citizen time/frustration | Current flow starts with fixture choice | High | Let user start with complaint/message. |
| Real public-service problem | Supported by PM-KISAN research | Low | Keep. |
| Working main journey | Implemented but staged | High | First message must cause diagnosis. |
| Easier than existing journey | Plausible, synthetic only | Medium | Avoid unsupported measured-impact claims. |
| Indian users/mobile/slow connections | 360px styles and tests exist | Medium | Add mobile canonical E2E and simplify load. |
| Synthetic/mock data | Strong | Low | Keep. |
| No live government integrations | Strong | Low | Keep release gates. |
| No private API reverse engineering | Strong | Low | Keep no browser automation against gov sites. |
| No real sensitive data | Regex gates exist; raw unmatched text can persist | Critical | Minimize raw freeform retention and scope access. |
| No government endorsement | Strong custom branding | Low | Keep disclaimers. |
| OpenAI/Codex meaningfully involved | Build log exists; deployed AI off; Codex failed | Critical | Run authorized review/live AI path or document fallback honestly. |
| Every demonstrated feature works | Primary path mostly works | Medium | Cut or hide untested dashboards/evidence. |
| Live demo | Deployed Worker ready | Medium | Rotate DB credential, smoke test. |
| Demo video | Missing | Critical | Add video checklist/link placeholder and record. |
| Write-up | Missing | Critical | Add `SUBMISSION.md`. |
| Source repository | Present | Low | Add repo metadata/provenance. |
| Reviewer access | No-login public route; no formal instructions | High | Add reviewer access plan. |
| Honesty about limitations | Good in docs/UI | Medium | Update stale claims and live AI status. |

## Clarified Organizer Guidance Impact

### Alternative Government Service

Kisan Sahayak can proceed, but the product must explain PM-KISAN before showing architecture.

Required 15-20 second explanation:

> PM-KISAN is an income-support scheme where eligible landholding farmer families receive Rs. 6,000 per year in three Rs. 2,000 installments. When an expected installment does not arrive, the reason may sit across eKYC, land records, bank DBT mapping, State approval, or payment processing. Kisan Sahayak turns that confusing status into the next safe action.

### Comprehensive POC

Do not reduce to Figma. Preserve working:

- React app.
- Hono Worker API.
- PostgreSQL.
- synthetic fixtures.
- SMS simulator.
- deterministic rules.
- mock adapters.
- packet builder.

But hide or simplify internal dashboards and low-value infrastructure.

### Consumer-Side Evaluation

What the citizen sees:

- Message input.
- Plain diagnosis.
- Two recovery cards.
- Checklist/what to ask/what not to share.
- Self-report and recheck.
- Packet if unresolved.

What the judge sees:

- Same citizen journey.
- Optional "How it works" proof drawer.
- Safety/reality map.
- Deterministic fallback and optional OpenAI proof.

What exists under the hood:

- state machines.
- database tables.
- idempotency.
- mock adapter events.
- source references.
- dashboards.

### Ideas Over Code

The current build has more code than the judging surface needs. The winning idea is not "we built a backend." The winning idea is:

> Citizens should not have to learn the government workflow. The workflow should become a simple recovery plan.

### Crazy But Useful

Selected high-value interaction:

- SMS complaint transforms into two office-ready cards.

Rejected gimmicks:

- 3D scenes.
- decorative animations.
- gamification.
- more AI agents.
- real SMS integration.

## Red Flag Audit

| Red Flag | Severity | Why | Fix |
|---|---:|---|---|
| Looks like a chatbot | Critical | First impression is phone/free-text/AI | Lead with recovery cards and actor routing. |
| Looks like admin dashboard | Critical | Dashboards in app shell | Hide dashboards from default route. |
| Fake government service risk | Medium | Synthetic PM-KISAN-like status and credit | Repeat independent/not official labels, avoid official styling. |
| Technical demo risk | High | Public site has architecture-heavy sections | Compress public story around problem and magic moment. |
| AI wrapper risk | High | OpenAI not live, UI says AI/fallback | Show rules decide and optionally one live explanation. |
| Mocked progress looks fake | High | Payment credited in synthetic flow | Label as synthetic closure and focus on action plan. |
| Overengineered system | High | 13 packages, 22 tables, dashboards | Freeze backend, remove technical surfaces from judge path. |
| Unfinished product | Medium | Alias routes, partial dashboards, secondary flows | Hide/cut routes not needed for demo. |
| Privacy concern | Critical | Public global cases and raw unmatched text | Add run scope and raw-input minimization. |

## Compliance Requirements For Build Agent

- Never add live government URLs, portal automation, or unofficial clients.
- Never ask for real Aadhaar, bank, OTP, phone, land, PM-KISAN, or grievance identifiers.
- Preserve synthetic labels in UI, packets, API, and docs.
- Do not claim payment recovery, eligibility decision, grievance filing, or official verification.
- Mark all benchmark and impact claims as synthetic and unmeasured.
- Make reviewer access no-terminal and no-database-manipulation.
- Add a final limitations section to the submission.

