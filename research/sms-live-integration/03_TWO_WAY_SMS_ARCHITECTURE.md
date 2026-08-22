# Two-way SMS architecture

Research date: 2026-08-22

## Architectural decision

Keep the existing React + Hono Cloudflare Worker + PostgreSQL/Hyperdrive application. Add live SMS as a channel adapter around the existing conversation, AI interpretation, rules, workflow, and synthetic-case services.

No queue, Redis, Kafka, microservice, or government adapter is required.

## Shared channel model

```text
SMS ------------------\
                       -> Conversation message
Web simulator --------/      |
                              v
                    Safe intent interpretation
                              |
                              v
                    Deterministic rules engine
                              |
                              v
                     Synthetic case workflow
                              |
                    +---------+---------+
                    |                   |
             Recovery UI        Bounded SMS template
```

Both channels invoke `KisanSahayakService.processInboundSms`. The provider adapter only handles telecom transport and provider-specific webhook details.

## Live request flow

```text
Indian demo handset
  -> provisioned Sinch India Extended Short Code
  -> provider HTTPS webhook
  -> Cloudflare Worker /webhooks/sms/:provider
  -> bounded raw-body read
  -> provider signature/shared-secret verification
  -> timestamp/nonce validation where supported
  -> provider payload normalization
  -> allowlisted demo-handset check
  -> one-way phone hash
  -> provider-message-ID idempotency reservation
  -> canonical synthetic KS-42 session lookup
  -> safety scan
  -> one intent-interpretation call at most
  -> deterministic PM-KISAN-like fixture lookup
  -> deterministic blocker/task workflow
  -> bounded response-template selection
  -> provider outbound API
  -> delivery state persisted
  -> redacted browser feed becomes visible
```

## Trust boundaries

### Telecom edge

Untrusted:

- request URL and headers;
- form or JSON body;
- sender and destination;
- message content;
- provider timestamps;
- duplicate/retried event deliveries.

Controls:

- HTTPS only;
- 64 KiB request limit;
- exact provider route;
- configured provider authentication;
- signature comparison using Web Crypto;
- maximum timestamp skew where the provider signs a timestamp;
- nonce/provider-message-ID replay protection;
- strict payload schema;
- allowlisted sender;
- rate limiting;
- no arbitrary response body generation.

### Application boundary

AI is allowed to:

- recognize English, Hindi, and Roman Hindi/Hinglish;
- normalize intent and a safe display summary;
- explain already-determined blockers.

AI is not allowed to:

- identify a beneficiary;
- read a real government record;
- decide eligibility;
- decide payment status;
- add or remove a blocker;
- mutate a task;
- mark government/bank completion;
- file a grievance;
- produce unrestricted outbound SMS.

### Storage boundary

Persist:

- provider and provider message/event ID;
- one-way sender hash;
- safe intent/language summary;
- redacted display text;
- selected template ID;
- delivery state;
- synthetic case/task/event IDs;
- timestamps and outcomes.

Do not persist:

- raw E.164 sender number;
- raw sensitive inbound text;
- API credentials;
- webhook secrets;
- Aadhaar, PAN, OTP, PIN, bank/card/password data.

The raw sender number exists only in request memory long enough to validate the allowlist, derive its hash, and address the immediate reply.

## Provider interface

The target port keeps vendor details isolated:

```text
SmsProvider
  providerId
  providerLabel
  validateWebhook(rawBody, headers, url)
  normalizeInbound(rawBody, headers)
  sendMessage(outboundTransportRequest)
  getDeliveryStatus(providerMessageId)
```

Implementations:

- `MockSmsProvider`: deterministic simulator; no external network.
- `SinchSmsProvider`: primary live adapter.
- `ExotelSmsProvider`: isolated compatibility scaffold only; the Worker does not enable it because current official India inbound documentation conflicts.

The service receives only normalized transport data and never branches on vendor payload fields.

## Canonical demo mapping

```text
SMS_DEMO_PHONE_E164 (secret allowlist)
  -> normalized E.164
  -> HMAC/SHA-256 sender hash
  -> LIVE-DEMO contact
  -> SYNTH-PMK-001
  -> KS-42
```

This mapping is a channel convenience, not identity verification.

Only one configured handset is accepted in hackathon live mode. Unknown senders receive no case information and are not mapped to a synthetic case.

## Idempotency

Provider webhooks are at-least-once.

Primary key:

```text
sms.webhook:<provider>:<providerMessageId>
```

Rules:

- reserve before workflow mutation;
- a matching replay returns provider success without repeating the workflow or outbound reply;
- a reused key with a different payload is rejected;
- session-level `processedProviderMessageIds` remains a second defense;
- provider delivery callbacks use their own event ID;
- delivery states never move backward from `DELIVERED`.

## STOP and HELP

`STOP`, `UNSUBSCRIBE`, and `BAND` are parsed before AI and immediately suppress future sends for the session.

`HELP` is also deterministic and returns:

- Kisan Sahayak identity;
- independent-prototype disclosure;
- safe-use warning;
- supported natural-language examples;
- `STOP` instruction.

An AI result can never override opt-out state.

## Live browser synchronization

Use bounded polling for the hackathon:

```text
browser -> GET redacted conversation snapshot every 1.5 seconds
Worker -> PostgreSQL projection through Hyperdrive
browser <- only changed event/message cursor
```

Reasons:

- the existing Worker remains stateless;
- no new real-time infrastructure;
- polling survives reconnects and laptop sleep;
- provider webhook and browser do not need to share an in-memory process;
- a 1-2 second update is sufficient for the demo;
- the endpoint can return `ETag`/cursor-based no-change responses.

An authenticated reviewer conversation uses its run-scoped case. The optional public live-demo panel exposes only redacted event labels and safe intent summaries—never a phone number, raw sensitive text, or internal case ID.

## Browser event stages

Stages are derived from persisted facts, not a fixed animation timer:

1. `SMS_RECEIVED` -> Message received
2. safe intent metadata present -> Understood as payment not received
3. `DIAGNOSIS_REQUESTED` -> Checking synthetic case
4. `BLOCKER_CLASSIFIED` / `TASKS_GENERATED` -> Recovery plan ready
5. outbound provider message persisted -> SMS queued/sent
6. provider callback `DELIVERED` -> Delivered to handset

If all work completes before the next poll, the browser renders each stage as completed immediately. It does not sleep to create drama.

## Failure behavior

- **Invalid signature:** `401`; no persistence and no provider send.
- **Replay/duplicate:** provider-compatible `200`; no duplicate mutation or reply.
- **Unknown phone:** `403`; no case details.
- **Empty/oversized body:** `400`/`413`; no AI call.
- **Sensitive content:** safe warning template; raw content discarded.
- **Unknown intent:** one plain-language clarification, then HELP guidance.
- **OpenAI unavailable:** deterministic parser continues normally.
- **Database unavailable:** provider receives a retryable failure; no fabricated success.
- **Outbound provider unavailable:** workflow result persists with delivery `FAILED`; browser shows reply failure and simulator remains usable.
- **Live mode not configured:** webhook remains closed and UI says `SYNTHETIC DEMO`.

## Environment separation

Non-secret configuration:

- `SMS_PROVIDER=mock|sinch`
- `SMS_PUBLIC_NUMBER`
- `SMS_FROM_NUMBER`
- `SMS_API_BASE_URL`
- `SMS_LIVE_ENABLED=true|false`

Secrets:

- `SMS_ACCOUNT_ID`
- `SMS_API_KEY`
- `SMS_API_SECRET`
- `SMS_WEBHOOK_SECRET`
- `SMS_DEMO_PHONE_E164`
- `SMS_PHONE_HASH_SECRET`
- provider DLT/entity/template identifiers where the provider treats them as sensitive

Development defaults to mock. Preview uses separate provider credentials and a separate allowlisted number. Production/live credentials are Cloudflare secrets and never enter frontend bundles or committed config.

## Deployment gate

Live mode is ready only when all are true:

- an inbound-capable Indian number is visible in the provider account;
- outbound reply route is approved;
- DLT/entity/header/templates are mapped as required;
- provider callback authentication is enabled;
- Cloudflare secrets are set;
- the demo handset is allowlisted;
- invalid-signature and replay tests pass;
- five complete phone -> Worker -> browser -> phone conversations pass;
- STOP and provider-failure paths pass.

Until then, deployment remains mock transport with the same business workflow.
