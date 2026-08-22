# 07 Novelty Analysis

## Competitive Set

| Existing Surface | What It Already Does | What It Does Not Clearly Provide | Kisan Sahayak Difference |
|---|---|---|---|
| PM-KISAN portal/app | Official status, eKYC, scheme information | Citizen-friendly recovery workflow across actors | Converts synthetic status to actor-owned action plan. |
| Government chatbots / Kisan eMitra | AI question answering and PM-KISAN help | Public evidence does not prove persistent recovery case/task ledger | Not a chatbot; rules, tasks, recheck, packet. |
| UMANG | Aggregated services | Deep PM-KISAN recovery orchestration | Narrow recovery companion. |
| CSC | Assisted access and some eKYC support | Transparent task ownership and privacy warnings | Prepares citizen for the right assisted step. |
| Mobile Seva / SMS alerts | Official messaging infrastructure | Stateful recovery plan from SMS | SMS as entry/re-entry, not one-way alert. |
| Grievance portals / CPGRAMS | Official escalation | Pre-grievance diagnosis and evidence organization | Draft-only packet after recovery path. |
| Generic AI chatbot | Natural-language answers | Deterministic state and actor routing | Rules decide, AI explains. |
| Admin dashboard | Operational visibility | Consumer value | Hidden under the hood. |

## What Is Actually Novel

- A stopped installment is treated as a recovery case, not a status lookup.
- The system keeps multiple blockers separate instead of collapsing them into "payment pending."
- The user gets actor-owned tasks with exact offline wording.
- SMS self-report is separate from mocked official-state recheck.
- Draft escalation is based on a timeline, not blank grievance text.
- Synthetic/mock boundaries are a product feature, not an afterthought.

## What Is Merely Implementation

- 22 database tables.
- Hono API.
- React dashboard.
- Hyperdrive.
- idempotency internals.
- event tables.
- mock adapter class names.
- OpenAPI stub.
- metrics.

These support credibility but should not be the demo story.

## Why Not Just A Chatbot?

Because a chatbot can answer "what is eKYC?" but Kisan Sahayak must:

- load a case state;
- identify blockers from normalized synthetic flags;
- map blockers to responsible actors;
- create task state;
- record self-reported completion;
- require explicit recheck;
- update mocked workflow state;
- preserve timeline and evidence;
- generate a draft packet only if unresolved;
- refuse real identifiers and live-system requests.

The demo must show the case changing through deterministic events, not just the assistant talking.

## Why Not Just The Government Website?

The official website or app is the authority. Kisan Sahayak is not replacing it. It removes confusion around:

- navigation across portal, CSC, bank, State/local office, PFMS/payment process, and grievance channel;
- backend terminology;
- whether to wait or act;
- who owns the fix;
- what exactly to ask;
- what not to share;
- when to escalate.

Do not claim the government website is broken or insufficient for everyone. Claim the narrow synthetic problem: status fragments do not automatically become a recovery plan.

## Why PM-KISAN?

15-20 second explanation:

> PM-KISAN is an income-support scheme where eligible landholding farmer families receive Rs. 6,000 per year in three Rs. 2,000 installments. If a payment does not arrive, the reason can involve eKYC, land records, bank DBT mapping, State approval, or payment processing. Kisan Sahayak makes that confusing workflow understandable.

## Judge Memory Line

> Other tools show status or answer questions. Kisan Sahayak turns a stopped installment into the next right action.

## Competitive Judge Test

Why would a judge pick Kisan Sahayak over a polished redesign or chatbot?

Because the final experience demonstrates a complete consumer-side transformation:

```text
confused complaint
  -> two diagnosed blockers
  -> responsible actor
  -> exact ask/checklist
  -> self-report
  -> mocked recheck
  -> safe outcome or escalation
```

That is more memorable than a new portal homepage, FAQ bot, or dashboard.

