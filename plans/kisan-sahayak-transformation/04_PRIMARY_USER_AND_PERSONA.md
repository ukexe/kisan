# 04 Primary User And Persona

## Primary Persona

### Name

Synthetic farmer-family helper.

This is a persona, not a real person. Do not create real names, villages, phone numbers, Aadhaar-like values, bank identifiers, land survey numbers, or PM-KISAN identifiers.

## Persona Definition

| Attribute | Definition |
|---|---|
| User | Farmer or close family helper managing a PM-KISAN status question. |
| Device | Shared low-end Android smartphone; SMS-capable phone remains plausible. |
| Digital literacy | Can read short SMS/WhatsApp-like messages, may struggle with official portal language. |
| Language | Roman Hindi/Hinglish primary demo; English secondary. |
| Context | Expected installment has not arrived; family may have checked portal/app or asked a helper. |
| Frustration | Does not know whether to visit CSC, bank, local office, wait, or escalate. |
| Goal | Know the first correct action and avoid wrong-office loops. |
| Constraints | Limited time, slow connection, possible shared device, privacy risk, no confidence decoding status codes. |
| Interaction preference | Start with one natural message, receive short action guidance, open richer mobile page only if needed. |

## Primary User Statement

> I do not need a lesson in PM-KISAN workflow. I need to know why this payment is blocked, who can help, what to ask, what to carry, and what not to share.

## What This Persona Needs

- Immediate explanation of PM-KISAN in one sentence.
- Clear disclosure that this is synthetic and not official.
- No request for real identifiers.
- One primary action at a time.
- Actor-specific guidance:
  - CSC/eKYC route.
  - bank DBT/NPCI mapper route.
  - State/local office route only when relevant.
  - wait/recheck route when no citizen action is useful.
- Plain language before technical labels.
- SMS summary they can show to a helper.
- Mobile recovery page for details.
- Draft escalation only after unresolved state.

## Secondary Users

| User | Role | Product Treatment |
|---|---|---|
| Judge/reviewer | Evaluates consumer journey | Should see the same citizen path first, then optional proof drawer. |
| Demo presenter | Resets and rehearses | Hidden reviewer/demo mode only. |
| Family helper | Assists the beneficiary | Included in primary persona; privacy warnings required. |
| CSC/NGO/helper | Real-world assisted actor | Mentioned as actor, not a dashboard user. |
| Developer/operator | Understands backend proof | Internal route or docs only. |

## Explicit Non-Users For MVP

- Government official.
- Bank operator.
- PFMS/NPCI operator.
- Admin dashboard worker.
- Production grievance handler.
- Universal farmer-advisory user.
- New PM-KISAN applicant.

The product must not expand to "everyone who has a PM-KISAN question." It solves one missing-installment recovery problem.

