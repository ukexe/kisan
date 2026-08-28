# Private httpSMS hackathon demo

Status date: 2026-08-26

This route is intentionally limited to:

- one team-owned Android phone acting as the SMS gateway;
- at most two allowlisted sender phones: the builder and the hackathon judge;
- synthetic Kisan Sahayak content only;
- low-volume, non-critical judging and testing.

It is not an OTP, bulk-message, public-farmer, or production India SMS route.

## What is implemented

- `HttpsmsSmsProvider` using `POST https://api.httpsms.com/v1/messages/send`;
- server-side `x-api-key` authentication;
- HS256 JWT verification with issuer, subject, exact audience, time, and algorithm checks;
- CloudEvent and `X-Event-Type` validation;
- separate inbound and delivery webhook routes;
- gateway-number validation and a maximum two-phone sender allowlist;
- provider-message and event idempotency;
- deterministic live-SMS intent handling by default to stay within the webhook deadline;
- delivery mapping for sent, delivered, failed, and expired events;
- a redacted browser mirror that follows the most recently active allowlisted phone;
- a safe simulator fallback.

The application stores keyed phone hashes, safe message summaries, template IDs, provider IDs, and
delivery state. It does not persist the raw sender number. The hosted httpSMS service and mobile
carrier still process the raw phone number and SMS content.

## 1. Prepare the Android gateway

1. Create an account at <https://httpsms.com>.
2. Install the official httpSMS Android app from its documented release channel.
3. Sign in and register the team-owned gateway SIM number in E.164 format, for example
   `+919999999999`.
4. Grant the required SMS, notification, and background permissions.
5. Disable battery optimization for the app and confirm that its phone status is online.
6. Send one test message from the httpSMS dashboard before connecting Kisan Sahayak.

The gateway number is the number the tester and judge will text.

## 2. Create the two webhooks

In the httpSMS dashboard, create two webhooks using the same strong signing key.

### Inbound webhook

Callback URL:

```text
https://YOUR-WORKER-DOMAIN/webhooks/sms/httpsms
```

Event:

```text
message.phone.received
```

### Delivery webhook

Callback URL:

```text
https://YOUR-WORKER-DOMAIN/webhooks/sms/httpsms/delivery
```

Events:

```text
message.phone.sent
message.phone.delivered
message.send.failed
message.send.expired
```

Filter both webhooks to the Android gateway number. The JWT audience is the exact callback URL, so
do not add or remove a trailing slash after configuration.

## 3. Configure Worker secrets

Run each command and enter the value only at Wrangler's interactive prompt. Never place a secret in
the command itself.

```powershell
pnpm exec wrangler secret put SMS_API_KEY --config wrangler.httpsms-demo.jsonc
pnpm exec wrangler secret put SMS_WEBHOOK_SECRET --config wrangler.httpsms-demo.jsonc
pnpm exec wrangler secret put SMS_FROM_NUMBER --config wrangler.httpsms-demo.jsonc
pnpm exec wrangler secret put SMS_PUBLIC_NUMBER --config wrangler.httpsms-demo.jsonc
pnpm exec wrangler secret put SMS_DEMO_PHONE_ALLOWLIST --config wrangler.httpsms-demo.jsonc
pnpm exec wrangler secret put SMS_PHONE_HASH_SECRET --config wrangler.httpsms-demo.jsonc
```

Values:

- `SMS_API_KEY`: API key from the httpSMS dashboard.
- `SMS_WEBHOOK_SECRET`: the exact signing key configured on both webhooks.
- `SMS_FROM_NUMBER`: Android gateway SIM in E.164 format.
- `SMS_PUBLIC_NUMBER`: the same gateway number shown to the tester and judge.
- `SMS_DEMO_PHONE_ALLOWLIST`: one or two sender numbers separated by commas, for example
  `+919876543210,+919123456789`.
- `SMS_PHONE_HASH_SECRET`: a separate random value of at least 32 bytes.

The existing application secrets such as `KS_REVIEWER_PASSWORD` and `DEMO_SESSION_SECRET` must also
remain configured. The live config deliberately keeps government adapters, real PII mode, and
packet filing disabled.

## 4. Build and deploy

Validate the live configuration without deploying:

```powershell
pnpm build:httpsms-demo
```

Deploy the explicit private-demo configuration:

```powershell
pnpm deploy:httpsms-demo
```

The normal `wrangler.jsonc` remains simulator-first. To disable live SMS immediately, redeploy it:

```powershell
pnpm deploy:cloudflare
```

## 5. Acceptance test

1. Open `/sms` and confirm the status says `LIVE SMS ACTIVE · httpSMS`.
2. From the builder's allowlisted phone, text the Android gateway:

   ```text
   PM Kisan ka paisa nahi aaya
   ```

3. Confirm one synthetic reply arrives and the browser mirror updates.
4. Send `DONE`, `YES`, and `CHECK` as separate messages and confirm each receives one response.
5. Repeat the first message from the judge's allowlisted phone.
6. Confirm the mirror switches to the judge's most recent conversation without exposing either
   phone number.
7. Send a message from a non-allowlisted phone and confirm it receives no Kisan Sahayak reply.
8. Temporarily stop the Android app and confirm httpSMS eventually reports a failed or expired
   delivery rather than a fabricated success.

## Troubleshooting

- **401 webhook response:** signing keys differ, JWT audience does not exactly match the callback
  URL, or the `X-Event-Type` header does not match the CloudEvent.
- **403 webhook response:** sender is not in `SMS_DEMO_PHONE_ALLOWLIST`, the event owner is not
  `SMS_FROM_NUMBER`, or more than two phones were configured.
- **Webhook accepted but no SMS arrives:** check the API key, gateway phone status, Android
  permissions, battery optimization, SIM balance, and carrier filtering.
- **Duplicate webhook:** the endpoint returns success without applying the workflow or sending a
  second reply.
- **Live UI still says off:** verify the deployment used `wrangler.httpsms-demo.jsonc` and all six
  SMS secrets exist on the same Worker.

## Demo safety

- Use only team-owned/test phone numbers.
- Never send Aadhaar, OTP, PIN, bank, real PM-KISAN registration, land, or grievance data.
- Do not publish the gateway number outside the private judging session.
- Rotate the API key and webhook signing key after the hackathon.
- Keep the simulator ready as the immediate fallback if the phone, SIM, FCM, or carrier path fails.
