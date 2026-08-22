# Live SMS security model

Research date: 2026-08-22

## Protected assets

- provider API credentials;
- inbound webhook secret/signing key;
- allowlisted demo phone;
- reviewer session signing secret;
- synthetic run isolation;
- deterministic workflow state;
- provider message-id ledger;
- outbound DLT/template configuration;
- redacted conversation feed;
- PostgreSQL/Hyperdrive connectivity.

## Adversaries and failure sources

- arbitrary internet client posting to the webhook;
- replay of a legitimate provider callback;
- duplicate provider delivery;
- forged sender number in an unsigned payload;
- unknown handset reaching the demo number;
- prompt injection in SMS text;
- sensitive identifiers in SMS;
- brute-force reviewer login;
- cross-run case access;
- provider/API outage;
- database outage;
- accidental secret exposure in frontend/config/logs;
- operator or DLT rejection;
- stale browser showing another conversation;
- maliciously long or malformed payload.

## Required controls

### Webhook authenticity

- live endpoints stay disabled unless a provider and secret are configured;
- verify the provider-supported signature over the exact raw body;
- where the provider uses timestamp/nonce signing, reject stale timestamps and reused nonces;
- where signature signing is unavailable, require a provider-configured shared secret or authenticated callback plus documented source controls;
- never accept URL obscurity alone;
- compare secrets/digests without early-exit string comparison;
- parse the payload only after authenticity passes.

### Replay and idempotency

- use the provider message/event ID as the idempotency namespace;
- hash the normalized payload into the reservation;
- a matching retry returns success without repeating state or outbound SMS;
- a mismatched retry is rejected;
- retain bounded processed IDs in the session;
- do not allow delivery state to move backward.

### Sender allowlist

- normalize E.164 strictly;
- compare against one Cloudflare-secret demo handset;
- derive a one-way storage hash using a separate secret;
- do not log or return the raw number;
- map only to canonical synthetic `KS-42`;
- reject unknown senders before case lookup.

This is a channel mapping, not identity verification.

### Content safety

Handle before AI:

- `STOP`, `START`, `HELP`;
- empty/oversized input;
- Aadhaar-like, PAN-like, OTP/PIN/password, bank/card, and real case identifiers;
- unsupported live-government requests.

The blocked event records only category, provider message ID, and outcome. Raw sensitive text is discarded.

### AI authority firewall

- at most one intent interpretation call per inbound message;
- structured output with allowlisted intent/language values;
- no chain-of-thought or model reasoning displayed;
- rules determine blockers, task selection, recheck, and escalation;
- model output cannot directly invoke a provider or mutate the repository;
- deterministic fallback handles core intents when OpenAI is unavailable.

### Outbound controls

- template ID selected by deterministic workflow;
- variables constrained by character class and length;
- segment count calculated before send;
- no arbitrary model prose;
- identify the independent prototype;
- include safety warning where appropriate;
- preserve STOP state;
- record failed/blocked/DLT-rejected delivery truthfully.

### Browser feed privacy

Return only:

- safe citizen summary;
- language;
- normalized intent;
- stage and timestamp;
- blocker/action labels;
- outbound template body already safe for the handset;
- coarse delivery state.

Never return:

- raw phone;
- sender hash;
- provider credentials;
- internal run/case/session IDs;
- raw blocked text;
- model prompt;
- chain-of-thought;
- database details.

### Reviewer access

- login inputs empty on every page load;
- no username/password in frontend source, placeholders, or browser storage;
- no auto-login from an old browser session;
- signed short-lived reviewer token held in memory;
- every case/task/session route checks the run;
- login response starts a fresh random run;
- global reset remains admin-secret protected.

## Logging policy

Allowed structured fields:

- request ID;
- provider;
- provider message ID;
- endpoint;
- intent;
- language;
- channel;
- synthetic case alias only when required internally;
- delivery state;
- outcome/error code;
- latency;
- timestamp.

Forbidden:

- raw phone;
- raw inbound body;
- auth headers;
- API tokens/secrets;
- full database URLs;
- Aadhaar/PAN/bank/card/OTP/password data.

## Error policy

External errors are minimal and do not disclose signature expectations, allowlist contents, case IDs, or account state.

Provider-compatible response behavior:

- `200` for an authenticated duplicate already handled;
- `400` for malformed authenticated payload;
- `401` for missing/invalid authenticity;
- `403` for valid provider event from a non-allowlisted sender;
- `413` for oversized input;
- `429` for bounded rate limiting;
- retryable `5xx` only when the provider should redeliver.

## Secret storage and rotation

- Cloudflare Worker secrets only;
- separate development, preview, and production values;
- no secret in GitHub Actions logs;
- rotation supports current/previous webhook keys for a short window where practical;
- revoke provider credentials after suspected exposure;
- regenerate phone-hash secret only with an explicit mapping reset;
- reviewer account password is a Worker secret even though synthetic reviewer instructions document it separately.

## Test matrix

- valid signed Sinch payload;
- invalid signature;
- missing signature;
- stale timestamp;
- reused nonce/message ID;
- same ID with different body;
- Exotel compatibility-scaffold normalization/signature test (not an enabled India route);
- unknown phone;
- malformed E.164;
- empty/500-character/oversized message;
- Devanagari and Hinglish;
- Aadhaar/PAN/OTP/PIN/password patterns;
- prompt injection;
- STOP, HELP, START;
- provider send timeout and 4xx;
- DLT-rejected delivery callback;
- database unavailable;
- OpenAI unavailable;
- cross-run case/session access;
- public feed contains no phone/hash/internal IDs.

## Residual risks

- provider documentation may differ from the exact contracted product;
- source-IP ranges can change and should not be the sole control;
- ordinary SMS is not end-to-end encrypted;
- the provider necessarily processes the sender number and message;
- a one-phone allowlist is operationally fragile;
- DLT approval does not itself prove product authorization or government endorsement;
- live transport must remain off until real account behavior matches the tests.
