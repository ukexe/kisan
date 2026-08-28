# Security Model

## Scope

Kisan Sahayak is an independent synthetic prototype. Its strongest control is
data minimization: it has no reason to receive or retain real beneficiary data.

## Hard boundaries

The prototype does not:

- query, scrape, automate or authenticate to government systems;
- perform Aadhaar authentication or eKYC;
- inspect bank, NPCI or PFMS state;
- collect OTP, password or government credentials;
- decide eligibility;
- authorize or initiate payment;
- submit or track a grievance;
- send messages to real farmers.

## Data policy

Allowed:

- `SYNTH-PMK-*`, `SYNTH-CASE-*`, `KS-*` aliases;
- non-numeric synthetic identity tokens;
- hashed demo contact alias;
- watermarked synthetic evidence;
- redacted or structured safe payloads.
- one HMAC-derived hash for an allowlisted, team-owned live demo phone if
  transport is activated.

Blocked:

- Aadhaar-like sequences;
- PAN-like tokens;
- phone-like numbers;
- account/IFSC-like combinations;
- OTP/password phrases;
- real-looking PM-KISAN, land or grievance identifiers;
- raw real screenshots;
- live status, filing or automation requests.

Blocked content is not sent to the model. Audit stores the category and safe event,
not the original value.

## Request controls

- Zod runtime validation.
- 64 KiB default JSON body limit.
- explicit request labels;
- idempotency key on mutations;
- deterministic error codes and safe messages;
- same-origin deployment and bounded development CORS;
- signed, four-hour synthetic reviewer sessions;
- empty manual-entry login and in-memory-only reviewer token;
- reviewer password stored as a Worker secret rather than a public Wrangler var;
- server-enforced run-scoped cases and fixture-specific synthetic SMS contacts;
- server-secret protection for global seed/reset administration;
- provider-message deduplication;
- monotonic delivery status.

The public project website is open. The mutable prototype uses documented
synthetic reviewer credentials to create a signed isolated run. This is demo
isolation, not production identity. A real-data program would still require
strong authentication and role-based access.

Freeform inbound text is processed transiently and persisted as a safe intent
summary or fixed command. Blocked input stores only the refusal category. Raw
names, addresses, village text and unmatched prose are not returned in public
case projections.

## Model controls

- server-side API key only;
- synthetic/redacted inputs;
- strict JSON Schema;
- timeout and one retry;
- Zod output validation;
- canonical failure-ID allowlist;
- claim-ref allowlist;
- authoritative phrase scan;
- deterministic fallback;
- no direct database or workflow mutation tool.

If no OpenAI key is configured, reviewed deterministic fallback copy remains the
complete supported path and the UI must not imply live model use.

No hidden chain-of-thought is stored or displayed.

## Storage controls

- PostgreSQL constraints require synthetic labels.
- No prohibited raw identifier columns.
- Packet filing status is fixed to `NOT_FILED_IN_PROTOTYPE`.
- Workflow events are insert-only in repository behavior.
- SMS relational rows retain hashes and metadata; a safe synthetic projection
  supports the simulator UI.
- Secrets and local database URLs are ignored by version control.

## Worker controls

Responses set:

- Content Security Policy for HTML;
- `X-Content-Type-Options: nosniff`;
- `X-Frame-Options: DENY`;
- strict referrer policy;
- camera, microphone and geolocation disabled;
- same-origin opener/resource policies;
- immutable cache for fingerprinted assets.

Cloudflare Hyperdrive stores the database connection configuration. The direct
database URL is not client-side code or committed config.

## Webhook security

The simulator endpoint accepts only a synthetic request label and normalized
provider message ID.

The Sinch and private httpSMS routes are implemented but disabled by default.
Inbound and delivery webhooks require:

- provider authentication: Sinch raw-body HMAC or httpSMS HS256 JWT;
- algorithm, issuer, exact audience, time-claim and event-type validation;
- provider message/event idempotency;
- a maximum two-phone allowlist before case lookup;
- exact configured gateway-number matching;
- HMAC-derived phone persistence;
- secret rotation;
- bounded sender/DLT/template compliance;
- abuse and rate limits;
- delivery and retry runbook.

All `/webhooks/sms/:provider` routes return
`KS_ERR_LIVE_INTEGRATION_FORBIDDEN` while `SMS_LIVE_ENABLED=false`.

The httpSMS JWT does not contain a body digest. The Worker therefore also
requires the signed request's exact audience, a supported CloudEvent envelope,
and an `X-Event-Type` value matching the body before allowlist and idempotency
checks. This authenticates the callback but is not equivalent to a
body-signature scheme.

The Worker does not enable the Exotel compatibility scaffold because current
official India inbound documentation conflicts.

## Threat coverage

Automated tests and release checks cover:

- duplicate SMS and idempotency;
- valid and invalid Sinch/httpSMS signatures and claims;
- duplicate/replayed webhook idempotency;
- unknown-phone denial and redacted live feed;
- sensitive identifier blocking;
- live-integration requests;
- model schema failure;
- forbidden generated claims;
- mock adapter transition guards;
- packet draft-only invariant;
- no-live URL/credential source scan;
- delivery callback downgrade prevention;
- future endpoint refusal.

## Reporting

This repository is a hackathon prototype and has no production security contact.
Do not submit real personal information in a report. Describe the synthetic
fixture, route, expected result and observed result.

## Production no-go gate

Real-data production remains no-go until there is:

- written department/platform authorization;
- explicit purpose-bound consent and revocation;
- privacy impact and security review;
- strong user/operator authentication;
- field-level data protection;
- managed secrets and key rotation;
- retention/deletion/export policy;
- human review and escalation;
- incident response;
- formal telecom and integration onboarding.

