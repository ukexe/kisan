# Redesign Principles

**Research/access date:** 2026-08-23 IST  
**Filename spelling:** preserved as requested.

## 1. Start with the user’s intent

Use “Check my payment,” “Track registration,” “Fix details,” and “Get help,” not route names that require knowledge of backend windows.

## 2. Explain before asking for identity

Tell users what a service does, what it needs, who owns it, and what follows before any official channel asks for Aadhaar, registration number, mobile, CAPTCHA, or OTP. The synthetic redesign asks for none of those.

## 3. Separate application, prerequisites, and payment

Registration approval, land linking, eKYC, Aadhaar-bank readiness, payment processing, bank response, and credit are separate concepts. Never compress them into one green/red status.

## 4. Make the next actor explicit

Every recommendation names the likely responsible actor:

- farmer/helper;
- CSC/assisted channel;
- bank;
- State/UT/local land or agriculture actor;
- PM-KISAN official channel;
- system processing/wait state;
- grievance channel.

The prototype itself is never the official actor.

## 5. Prefer deterministic workflows

Fixtures and versioned rules control state, routing, and allowed actions. AI explains and drafts; it cannot decide eligibility, infer hidden state, or mutate the workflow.

## 6. Preserve uncertainty

Use **GAP**, unknown, conflicting, and “confirm through an official channel” when evidence is incomplete. A safe unknown is better than a persuasive invention.

## 7. Keep synthetic boundaries local and visible

Do not rely only on a footer disclaimer. Status cards, forms, receipts, timelines, packets, and mock actions each show `SYNTHETIC` or `MOCKED`.

## 8. Minimize data by design

No real Aadhaar, OTP, mobile, bank, UTR, registration, grievance, land, name, address, or document data. Use fixed choices and obvious non-real aliases. Do not create realistic masked examples.

## 9. Consolidate journeys, not meanings

Put correction routes in one router and surrender/revocation in one history, but preserve the different purpose, owner, evidence, and consequence of each capability.

## 10. Design for assisted and low-bandwidth use

Assistance is a first-class mode. Use text-first pages, shallow choices, printable/plain summaries, large targets, stable navigation, and no media/AI dependency.

## 11. Build accessibility into the data model

Every visual hierarchy has a semantic equivalent. Every state has text. Every source has metadata. Every control has a name, description, error, focus behavior, and keyboard path.

## 12. Make authority and freshness inspectable

Show evidence class, source, publisher, date, current/historical status, jurisdiction, and limitation. Do not let an older FAQ silently outrank a revised/current source.

## 13. Distinguish act from wait

Some synthetic states need an action; others need processing time or official confirmation. Do not create busywork, repeated visits, or false urgency. Never promise a payment date.

## 14. Treat destructive actions differently

Refund, surrender, and revocation require consequence explanations and review. In the prototype they remain contextual or mocked and can never move money or alter official status.

## 15. Use visual polish to clarify

Use restrained 2D hierarchy, progress, and state-change motion. No 3D, political maps, copied government visuals, cinematic hero, or decorative complexity that delays the answer.

## 16. Give every dead end a recovery

Broken/stale routes should become task-specific guidance. The redesign must not reproduce generic failure for Name Correction or eKYC; it should state what is known, what is broken, and the safest official next step.

## 17. Keep public transparency non-personal

Demonstrate the Beneficiary List hierarchy with fictional aggregates. Never fetch, display, cache, search, or infer from real beneficiary rows.

## 18. Make the product useful without AI

Search, routing, status explanation, method comparison, source browsing, and grievance packet structure must all work deterministically. AI is enhancement, never foundation.

## Principle test

Before adding a feature, ask:

1. Does it help a user understand or complete a safe synthetic journey?
2. Is the evidence class visible?
3. Can it work without real data or an official call?
4. Is the responsible actor accurate?
5. Is uncertainty preserved?
6. Is there an accessible, low-bandwidth path?
7. Could it be mistaken for official action?

If the last answer is yes and the risk cannot be removed, classify the feature **INTENTIONALLY EXCLUDED**.
