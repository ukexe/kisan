# Live SMS integration

Status date: 2026-08-23

## Current status

The production Worker ships with:

- `MockSmsProvider` enabled;
- a `SinchSmsProvider` live adapter;
- an `HttpsmsSmsProvider` for the private builder/judge route;
- authenticated inbound and delivery webhooks;
- timestamp/nonce replay checks;
- provider-message idempotency;
- one-phone allowlisting;
- HMAC-derived phone storage;
- bounded outbound templates;
- a redacted polling feed for the browser mirror.

Live transport is **disabled in the default configuration**. The explicit
`wrangler.httpsms-demo.jsonc` configuration may be used for the private
two-person judging route after completing `HTTPSMS_HACKATHON_DEMO.md`.

The UI therefore says `SYNTHETIC DEMO`. It must say `LIVE SMS` only after the real-phone gate passes.

## Provider decision

Production target:

> Sinch India Extended Short Code with both Mobile Originated and Mobile Terminated SMS.

Sinch's documented India long number is inbound-only and is not the selected same-thread route.

Infobip is the strongest researched alternative, but its India long code is also inbound-only; a dedicated short code is required for a symmetric thread.

Exotel, Plivo, MSG91, and a normal Twilio long number are not selected. See `SMS_PROVIDER_RECOMMENDATION.md`.

The private httpSMS/Android gateway is not a replacement for this production
decision. It exists only for the builder and judge using synthetic content.

## Runtime flow

```text
Allowlisted demo phone
  -> Sinch India Extended Short Code
  -> POST /webhooks/sms/sinch
  -> raw-body HMAC + timestamp + nonce verification
  -> strict payload normalization
  -> allowlist check
  -> HMAC phone hash
  -> provider-message idempotency reservation
  -> one bounded intent interpretation at most
  -> deterministic KS-42 rules/workflow
  -> approved response template
  -> Sinch outbound API
  -> redacted GET /v1/sms/live-feed
  -> browser updates by 1.5-second polling
```

Delivery reports use:

```text
POST /webhooks/sms/sinch/delivery
```

## Privacy

The raw E.164 sender exists only in request memory to:

1. compare with the one-phone allowlist;
2. derive a keyed hash;
3. address the immediate reply.

The application persists the hash, provider message ID, safe message summary, intent, template and delivery state. It does not persist the raw phone number.

The public browser feed contains no phone number/hash, run ID, case ID, session ID, message ID, blocked raw text, prompt, or model reasoning.

## Environment

Non-secret:

```env
SMS_PROVIDER=mock
SMS_LIVE_ENABLED=false
SMS_LIVE_AI_ENABLED=false
SMS_PUBLIC_NUMBER=
SMS_FROM_NUMBER=
SMS_API_BASE_URL=
```

Cloudflare secrets:

```text
SMS_ACCOUNT_ID
SMS_API_SECRET
SMS_WEBHOOK_SECRET
SMS_DEMO_PHONE_E164
SMS_DEMO_PHONE_ALLOWLIST
SMS_PHONE_HASH_SECRET
```

DLT/entity/template values must be configured according to the contracted provider route. Never expose any SMS credential in browser code.

## Activation gate

Do not set `SMS_LIVE_ENABLED=true` until:

- Sinch allocates the extended short code;
- Indian carrier MO and MT reachability is confirmed;
- the legal entity, DLT route, header and templates are approved;
- webhook HMAC is enabled;
- the exact approved templates fit the bounded response layer;
- STOP/HELP behavior is confirmed with Sinch;
- five complete phone → Worker → browser → phone runs pass;
- invalid signature, replay, duplicate, unknown-phone and provider-outage tests pass;
- the public number is clearly identified as an independent prototype.

## Failure behavior

- missing/invalid signature: reject before parsing/persistence;
- stale timestamp: reject;
- duplicate provider event: return success without a second workflow mutation or send;
- unknown phone: reject before case lookup;
- sensitive text: discard raw text and send a fixed safety response;
- OpenAI unavailable: deterministic language parser continues;
- provider unavailable: persist delivery failure; never fabricate delivery;
- database unavailable: return a retryable provider error;
- live mode unavailable: continue through the simulator.

## Regulatory boundary

Real SMS transport does not imply:

- government authorization;
- PM-KISAN integration;
- beneficiary authentication;
- DLT approval;
- production readiness.

Production commercial SMS in India requires the applicable Principal Entity, header, content templates, telemarketer chain, consent/preference handling and provider approval. This document is engineering guidance, not legal advice.
