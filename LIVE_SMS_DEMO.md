# Live SMS demo

Status: private two-person httpSMS route implemented; credentials and phone provisioning required

## SMS provider

Private hackathon route: **httpSMS with one team-owned Android gateway**.

Future production target: **Sinch India Extended Short Code 2-way** or another
DLT-capable A2P route.

The current deployment uses `MockSmsProvider`.

The private setup and acceptance test are in
[HTTPSMS_HACKATHON_DEMO.md](HTTPSMS_HACKATHON_DEMO.md).

## Number

The private gateway number is supplied at deployment time and is not committed.

Share it only with the builder and judge after the closed-loop phone test passes.

## Webhook

Inbound:

```text
POST https://kisan-sahayak.ukexe06.workers.dev/webhooks/sms/httpsms
```

Delivery:

```text
POST https://kisan-sahayak.ukexe06.workers.dev/webhooks/sms/httpsms/delivery
```

Both are closed while `SMS_LIVE_ENABLED=false`.

## Setup

1. Prepare the team-owned Android gateway and confirm it is online.
2. Configure the inbound and delivery webhooks with one signing key.
3. Add the six SMS secrets from `HTTPSMS_HACKATHON_DEMO.md`.
4. Add the builder and judge to the two-phone allowlist.
5. Deploy with `pnpm deploy:httpsms-demo`.
6. Run the real-phone acceptance test.

## Environment

Use separate development, preview and production provider credentials. Never use production SMS credentials in browser code or committed configuration.

## Demo phone

One or two consented test handsets stored as the comma-separated Cloudflare
secret `SMS_DEMO_PHONE_ALLOWLIST`.

It maps to canonical synthetic case `KS-42`. It is a channel identifier, not identity proof.

## Canonical message

```text
PM Kisan ka paisa nahi aaya
```

## Expected response

Meaning, subject to the exact DLT-approved templates:

```text
Samajh gaya: PM-KISAN payment nahi mila.
Synthetic check me 2 kaam: eKYC; bank DBT mapping.
Aadhaar, OTP, PIN ya bank password na bheje.
```

All shipped templates are bounded and tested at two segments or fewer with representative variables.

## Browser behavior

Without refresh:

1. Citizen SMS received.
2. Payment-not-received interpretation appears.
3. Synthetic case checked.
4. eKYC and bank actions appear.
5. outbound delivery state appears.

The feed is redacted and contains no phone number/hash or internal IDs.

## Phone behavior

- citizen sends from the normal SMS application;
- provider webhook invokes the Worker;
- immediate response is sent through the approved route;
- STOP is deterministic and cannot be overridden by AI;
- duplicate webhooks do not create another state change or reply.

## Failure fallback

If provider readiness, webhook authentication, DLT, delivery, or the phone preflight fails:

1. leave `SMS_LIVE_ENABLED=false`;
2. use the phone-like simulator;
3. show the `SYNTHETIC DEMO` label;
4. state that telecom provisioning is unavailable;
5. continue the same language, rules, recovery and recheck journey.

Never use a prerecorded or fabricated phone event as live.

## Reset procedure

Simulator:

- use `/internal/reviewer` to start a selected fixture, or sign out and open a new reviewer run.

Future live route:

- use the operator-only admin reset before rehearsal;
- verify the redacted feed is empty;
- send HELP/STOP/START checks if required by the provider;
- never reset the public database during the judged journey.

## Real-phone validation gate

Required before calling this `LIVE SMS`:

- five successful closed-loop conversations;
- Hindi, Hinglish and English;
- duplicate delivery;
- invalid and stale signature;
- unknown phone;
- sensitive input;
- STOP/HELP;
- provider outage/retry;
- OpenAI outage;
- browser update;
- phone delivery receipt.

This validation could not be performed because no number/account was provisioned.
