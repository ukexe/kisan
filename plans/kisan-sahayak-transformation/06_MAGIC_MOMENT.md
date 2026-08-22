# 06 Magic Moment

## Selected Magic Moment

The strongest memorable interaction is:

> A frustrated SMS becomes two office-ready recovery cards.

This is more useful than a dependency graph, pure chatbot reply, evidence upload, or dashboard because it directly reduces the citizen's next-action confusion.

## Interaction Script

User:

```text
PM Kisan ka paisa nahi aaya
```

Kisan Sahayak:

```text
I found 2 separate demo blockers.
You do not need to understand the whole PM-KISAN workflow.

First: eKYC needs action.
Who helps: CSC / official eKYC route.

Second: bank DBT mapping needs action.
Who helps: your bank.

Open your recovery plan.
```

Mobile recovery page:

```text
What this means
Your land step is clear in this demo, but eKYC and bank DBT mapping are not.

Do this first
Complete/check eKYC through an official route.

What to ask
"Please help me complete or verify the official PM-KISAN eKYC step."

What not to share here
Do not enter Aadhaar, OTP, bank account, or real PM-KISAN details.
```

## Why This Is The Magic Moment

- It starts from natural language, not a form.
- It tells the judge PM-KISAN has hidden dependencies without explaining all policy.
- It proves the product is not just ChatGPT plus FAQ.
- It separates two blockers that citizens may confuse.
- It identifies responsible actors.
- It gives an exact sentence to use offline.
- It protects the user from sharing sensitive data.
- It leads into a working tracked case.

## Product Requirements

- The first message must be the visible cause of diagnosis.
- The output must avoid raw `PMK-F###` IDs in the primary card.
- The user should see no chain-of-thought, model name, token usage, or prompt details.
- AI may help phrase copy, but deterministic rules own blockers and actors.
- The next action must include:
  - what;
  - why;
  - who;
  - where/channel;
  - what to ask;
  - what to carry;
  - what not to share;
  - what happens next.
- If AI is unavailable, deterministic copy must produce the same magic moment.

## Visual Moment

Use a small transformation sequence:

```text
SMS bubble
  -> "Checking normal steps..."
  -> 2 blocker count
  -> two action cards
```

Animations:

- Keep one subtle transition from message to cards.
- Respect `prefers-reduced-motion`.
- No 3D, particles, decorative orbit loops, or long scroll choreography.

## Demo Proof

The presenter should say:

> The government systems are mocked. The recovery workflow is real. One sentence became two actor-owned recovery steps.

## Rejected Alternatives

| Alternative | Why Rejected |
|---|---|
| Dependency graph transforms from failed to why/who/action | Useful, but more technical and less immediately human. |
| Personalized recovery checklist only | Strong but less visually memorable than SMS-to-cards. |
| Evidence upload/extraction | Secondary and risky; not the core citizen pain. |
| Grievance packet generation | Important fallback, but too late in the journey. |
| AI chatbot conversation | Weak differentiation from Kisan eMitra and generic assistants. |

