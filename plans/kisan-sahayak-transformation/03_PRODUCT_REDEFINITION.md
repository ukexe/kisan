# 03 Product Redefinition

## Final Product Thesis

Do not make citizens learn the government workflow. Make the workflow understandable to the citizen.

Kisan Sahayak should not be framed as a status checker, grievance portal, payment-recovery authority, or chatbot. It should be framed as a recovery companion that turns a missing PM-KISAN installment into a simple, actor-owned action plan.

## One Problem

Final wording:

> A PM-KISAN beneficiary expected an installment, did not receive it, and cannot quickly tell which blocker applies or who should act next.

This is:

- narrow enough: only missing installment recovery;
- important enough: recurring welfare transfer;
- understandable: expected money did not arrive;
- demonstrable: synthetic `KS-42` shows two blockers;
- different: workflow-to-action, not FAQ/status/chat;
- aligned: working consumer POC using synthetic data and OpenAI-supported explanation.

## Strongest Positioning

Recommended:

> SMS-first PM-KISAN recovery companion.

Why:

- "SMS-first" communicates low-bandwidth access and quick entry.
- "Recovery companion" avoids official authority, payment guarantees, and "desk" bureaucracy.
- "PM-KISAN" keeps the public-service problem specific.

Avoid as primary:

- "PM-KISAN Payment Rescue Desk": memorable, but can imply actual payment recovery.
- "Citizen recovery layer": strategically true, but too abstract for judges.
- "SMS-only assistant": too narrow and risks generic chatbot interpretation.
- "AI PM-KISAN assistant": directly invites Kisan eMitra comparison.

## Final Product Definition

Kisan Sahayak is an independent hackathon prototype that helps a PM-KISAN beneficiary or family helper understand why a synthetic expected installment did not arrive, identify the responsible actor, follow a clear recovery checklist, record self-reported progress, recheck a mocked workflow state, and prepare a draft escalation packet if the case remains unresolved. It uses SMS as the entry and reminder channel, a mobile recovery page for richer guidance, deterministic rules for workflow decisions, bounded OpenAI for plain-language explanation, and only synthetic/mock data.

## Versions For Submission

### One-Line Version

Kisan Sahayak turns a missing PM-KISAN installment into the right next actor and action, using SMS, bounded AI, and a synthetic workflow engine.

### Ten-Second Version

When a farmer says "PM Kisan ka paisa nahi aaya," Kisan Sahayak shows what is blocking the payment, who can act, what to ask, what not to share, and when to recheck.

### Thirty-Second Version

PM-KISAN installments can be blocked by eKYC, bank DBT mapping, land records, State verification, payment processing, or unresolved delays. Existing status pages may show fragments, but the citizen still has to guess where to go. Kisan Sahayak converts a synthetic missing-payment case into two simple recovery cards, SMS confirmation, mocked recheck, and a draft escalation packet, without touching real government systems or real personal data.

### Three-Minute Version

Kisan Sahayak starts with the citizen's problem: an expected PM-KISAN installment did not arrive. The user sends one SMS-style message. The prototype loads a synthetic case and deterministic rules find two separate blockers: eKYC and bank DBT mapping. Instead of giving a generic chatbot answer, the system creates actor-owned recovery cards: which place to go, what to ask, what to carry, what not to share, and what Kisan Sahayak cannot do. The user marks a task done by self-report; a separate mocked recheck updates the synthetic official-like state. When blockers are cleared, the mocked payment workflow can move to synthetic credit. If not, the user gets a draft packet for official channels. Everything is synthetic or mocked, and the product never claims official verification or real payment recovery.

## Concept Score

| Dimension | Score | Rationale |
|---|---:|---|
| Problem clarity | 9 | Missing installment is easy to understand. |
| User importance | 8 | Rs. 2,000 installment can matter; no field study. |
| Novelty | 7 | Workflow recovery is stronger than chatbot/status, but Kisan eMitra overlap remains. |
| Usefulness | 9 | Actor, action, checklist, and warning reduce confusion. |
| Consumer simplicity | 6 currently, 9 target | Current UI is technical; redesign can fix. |
| AI appropriateness | 7 | Useful for plain language/Hinglish; rules still decide. |
| Demoability | 8 | `KS-42` path is strong after causality/recheck fixes. |
| Technical credibility | 8 | Working backend is credible, if hidden correctly. |
| Accessibility | 6 currently, 8 target | Mobile/responsive exists; typography/state handling need work. |
| Memorability | 8 | "one sentence becomes two recovery cards" is strong. |
| Hackathon alignment | 8 | Synthetic, consumer-facing, comprehensive POC. |
| Risk | 6 | Credential, isolation, AI proof, and overclaim risks. |

## Largest Weaknesses

1. Current UI can be mistaken for a chatbot/dashboard rather than a recovery companion.
2. Live demo does not yet prove OpenAI/Codex contribution in production.
3. Public run isolation and raw input minimization are not yet safe enough for wider sharing.

