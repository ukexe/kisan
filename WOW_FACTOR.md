# Wow factor

## Primary moment

```text
Normal phone SMS
  -> verified Cloudflare webhook
  -> live browser mirror
  -> visible language interpretation
  -> deterministic two-action recovery plan
  -> SMS reply to the phone
```

The canonical message is:

```text
PM Kisan ka paisa nahi aaya
```

The browser should show, from persisted backend facts:

1. Citizen SMS received.
2. Understood as `Payment not received`.
3. Synthetic case checked.
4. Two recovery actions ready.
5. SMS reply submitted/delivered.

No fixed delay is used to manufacture drama.

## Secondary moment

Natural Hinglish follow-up:

```text
bank wala kar diya
```

Kisan Sahayak maps this to the bank task, records only the citizen's self-report, and keeps the bank state unchanged. A later `CHECK` or an explicit `haan` to the recheck question runs the separate deterministic synthetic recheck.

## Why it is memorable

- a normal feature-phone channel meets a modern web workflow;
- language understanding is visible without exposing chain-of-thought;
- one complaint becomes tasks owned by different actors;
- safety boundaries are part of the interaction, not hidden in documentation;
- the same product still works when OpenAI or live telecom is unavailable.

## Honest fallback

Until a Sinch India Extended Short Code is legitimately provisioned, the deployed centerpiece is:

> A polished, clearly labelled `SYNTHETIC DEMO` using the same conversation, AI/fallback, rules, workflow, persistence and delivery abstractions.

It never depicts a real handset receiving a message.

## Deliberate exclusions

- no prerecorded “live” SMS;
- no fake government lookup;
- no unrestricted AI-generated SMS;
- no 3D or heavy video;
- no Kafka, Redis, Kubernetes or separate event bus;
- no Android/GSM bridge as the primary route;
- no claim that an inbound-only long number creates a same-number conversation.

Detailed scoring is in `research/sms-live-integration/08_WOW_FACTOR_ANALYSIS.md`.
