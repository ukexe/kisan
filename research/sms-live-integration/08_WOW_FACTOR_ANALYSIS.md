# Wow-factor analysis

Decision date: 2026-08-22

Scoring: 1 (weak) to 5 (strong). Implementation cost is reversed: 5 means low cost/easy; 1 means expensive or risky.

## 1. Real phone SMS -> website

- Novelty: 5
- Usefulness: 5
- Technical feasibility: 3
- Demo reliability: 3
- Visual impact: 5
- Hackathon fit: 5
- Implementation cost: 3
- Total: 29/35

This creates the immediate “he just texted the website” moment. Its only major risk is external number/DLT provisioning.

## 2. Website -> real phone SMS

- Novelty: 4
- Usefulness: 5
- Technical feasibility: 3
- Demo reliability: 3
- Visual impact: 4
- Hackathon fit: 5
- Implementation cost: 3
- Total: 27/35

Essential to close the loop, but less surprising by itself than inbound SMS.

## 3. Live conversation mirror

- Novelty: 5
- Usefulness: 4
- Technical feasibility: 5
- Demo reliability: 5
- Visual impact: 5
- Hackathon fit: 5
- Implementation cost: 4
- Total: 33/35

This makes otherwise invisible backend work legible and can run from persisted events using simple polling.

## 4. Visible natural-language AI interpretation

- Novelty: 4
- Usefulness: 5
- Technical feasibility: 5
- Demo reliability: 5
- Visual impact: 4
- Hackathon fit: 5
- Implementation cost: 5
- Total: 33/35

Showing `You said` and `Kisan Sahayak understands` proves AI value without exposing chain-of-thought.

## 5. Hinglish conversation and follow-up memory

- Novelty: 4
- Usefulness: 5
- Technical feasibility: 4
- Demo reliability: 5
- Visual impact: 3
- Hackathon fit: 5
- Implementation cost: 4
- Total: 30/35

Natural phrases such as `bank wala kar diya` demonstrate inclusion and contextual workflow routing.

## 6. One sentence -> multi-actor recovery plan

- Novelty: 5
- Usefulness: 5
- Technical feasibility: 5
- Demo reliability: 5
- Visual impact: 5
- Hackathon fit: 5
- Implementation cost: 5
- Total: 35/35

This is the product, not decoration: one complaint becomes eKYC and bank-owned action cards.

## 7. Truthful self-report -> explicit recheck

- Novelty: 3
- Usefulness: 5
- Technical feasibility: 5
- Demo reliability: 5
- Visual impact: 3
- Hackathon fit: 5
- Implementation cost: 5
- Total: 31/35

It demonstrates unusually strong safety and workflow design: “I did this” is not a claim that a bank or government confirmed it.

## 8. Signed mobile recovery link

- Novelty: 4
- Usefulness: 4
- Technical feasibility: 3
- Demo reliability: 4
- Visual impact: 4
- Hackathon fit: 4
- Implementation cost: 3
- Total: 26/35

Useful later, but signed-token lifecycle and access design add risk without improving the core 60-second moment.

## 9. QR-assisted mobile web bridge

- Novelty: 3
- Usefulness: 3
- Technical feasibility: 5
- Demo reliability: 5
- Visual impact: 4
- Hackathon fit: 3
- Implementation cost: 4
- Total: 27/35

Strong fallback for phone involvement, but it must be labeled as web transport, not SMS.

## 10. Android/SIM or GSM bridge

- Novelty: 5
- Usefulness: 4
- Technical feasibility: 2
- Demo reliability: 2
- Visual impact: 5
- Hackathon fit: 4
- Implementation cost: 1
- Total: 23/35

Real transport is attractive, but device permissions, drivers, power, networking, and ordinary-SIM policy make it an unreliable primary demo.

## 11. Animated architecture diagram

- Novelty: 2
- Usefulness: 2
- Technical feasibility: 5
- Demo reliability: 5
- Visual impact: 3
- Hackathon fit: 2
- Implementation cost: 4
- Total: 23/35

It explains technology but does not let the judge experience the product.

## 12. AI-generated long conversational answer

- Novelty: 2
- Usefulness: 2
- Technical feasibility: 4
- Demo reliability: 2
- Visual impact: 2
- Hackathon fit: 2
- Implementation cost: 3
- Total: 17/35

It increases cost, SMS segments, hallucination risk, and “generic chatbot” perception.

## Primary wow factor

> Real phone SMS -> secured Worker -> live browser mirror -> visible AI interpretation -> deterministic two-card recovery plan -> bounded SMS reply.

This combines options 1, 2, 3, 4, and 6 into one causal interaction.

It is enabled only after a legitimately provisioned number passes the real-phone gate.

## Secondary wow factor

> Natural Hinglish follow-up -> correct task self-report -> explicit synthetic recheck.

Example:

```text
Citizen: bank wala kar diya
System: Bank step marked from your confirmation only. Recheck the synthetic case?
Citizen: CHECK
System: Mocked recheck complete. The bank blocker is clear; eKYC still needs action.
```

This remains fully demonstrable through the simulator when telecom provisioning is unavailable.

## Deliberate scope cuts

Do not build:

- ten separate gimmicks;
- 3D scenes;
- prerecorded “live” SMS;
- an unconstrained chatbot;
- Kafka/Redis/WebSocket infrastructure;
- a hardware bridge without a separate rehearsal track;
- a signed recovery-link system before the core loop is stable.

The memorable thing is the state-to-action transformation, made visible across phone and web.
