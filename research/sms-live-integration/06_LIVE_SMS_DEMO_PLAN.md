# Live SMS demo plan

Research date: 2026-08-22

## Goal

```text
normal phone SMS
  -> real telecom transport
  -> secured Cloudflare webhook
  -> safe intent interpretation
  -> deterministic KS-42 workflow
  -> live browser mirror
  -> bounded SMS reply
  -> same phone
```

Government and bank data remain synthetic.

## Provider activation checklist

- [ ] Sinch India Extended Short Code with MO+MT allocated
- [ ] demo handset can send a Mobile Originated SMS to the number
- [ ] provider can send a Mobile Terminated reply to that handset
- [ ] legal entity/KYC accepted
- [ ] DLT PE ID accepted where required
- [ ] header/sender accepted
- [ ] response templates approved and mapped
- [ ] callback HMAC/shared-secret authentication enabled
- [ ] delivery callback enabled
- [ ] number and templates identified as Kisan Sahayak, not PM-KISAN/government

## Cloudflare configuration

Set only through Cloudflare secrets or environment-specific variables:

- `SMS_PROVIDER`
- `SMS_LIVE_ENABLED`
- `SMS_PUBLIC_NUMBER`
- `SMS_FROM_NUMBER`
- `SMS_ACCOUNT_ID`
- `SMS_API_KEY`
- `SMS_API_SECRET`
- `SMS_WEBHOOK_SECRET`
- `SMS_DEMO_PHONE_E164`
- `SMS_PHONE_HASH_SECRET`
- provider-specific DLT entity/template settings

Never place secret values in `wrangler.jsonc`, source, browser code, screenshots, or docs.

## Webhook setup

Primary endpoint:

```text
POST https://kisan-sahayak.ukexe06.workers.dev/webhooks/sms/sinch
```

Delivery callbacks use a separate provider-specific route or event type and the same authentication standard.

## Browser setup

1. Sign in manually with the synthetic reviewer account.
2. Open Conversation.
3. Choose `Live SMS` only when backend status says configured and ready.
4. Reset the canonical `KS-42` live demo.
5. Keep the live event mirror visible.
6. Verify the screen says `REAL SMS TRANSPORT · SYNTHETIC CASE`.

## Three-minute run

### 0:00 — problem

> Imagine a PM-KISAN beneficiary expects a Rs. 2,000 installment and it does not arrive. They should not need to decode another portal.

### 0:15 — normal phone

Open the handset's standard SMS application and show the provisioned Kisan Sahayak number.

### 0:20 — canonical message

Send:

```text
PM Kisan ka paisa nahi aaya
```

### 0:25 — browser mirror

The browser displays only persisted stages:

- SMS received
- Understood as: Payment not received
- Language: Hinglish
- Checking synthetic case
- 2 actions found
- SMS reply queued/delivered

### 0:40 — recovery plan

Show:

1. eKYC action
2. Bank DBT/NPCI mapper action

Open one card and point to:

- who;
- where;
- what to ask;
- what to bring;
- what not to share;
- what happens next.

### 1:15 — phone response

Show the bounded reply on the phone. It must identify the independent prototype and avoid any payment promise.

### 1:35 — truthful follow-up

Send:

```text
bank wala kar diya
```

The system records only a user self-report and asks whether to recheck.

Send:

```text
CHECK
```

The deterministic synthetic state changes. Explain that no bank or government status was changed.

### 2:10 — boundary

> The transport and application are real. The beneficiary, PM-KISAN state, bank state, and payment are synthetic. AI understands the citizen; deterministic rules own the workflow.

### 2:40 — close

Return to the one-sentence product position:

> Explain the problem naturally. Leave with the correct recovery path.

## Expected initial reply

The exact provider-approved template may vary. Product meaning:

```text
Samajh gaya: PM-KISAN payment nahi mila.
Synthetic check: 2 actions—1) eKYC, 2) bank DBT mapping.
OTP, Aadhaar no., PIN/password SMS par na bhejein.
Kisan Sahayak independent demo hai.
```

The template layer must calculate segments and may split this into two approved messages.

## Rehearsal gate

Run at least five complete conversations:

1. Hinglish canonical message.
2. English canonical message.
3. Hindi/Devanagari canonical message.
4. natural bank-completion follow-up and explicit recheck.
5. duplicate/retry delivery.

Also verify:

- invalid signature rejected;
- stale/replayed signature rejected;
- unknown phone rejected;
- sensitive input not persisted;
- STOP suppresses further sends;
- provider outage appears as failed delivery;
- OpenAI outage uses deterministic parsing;
- browser never displays a phone number;
- fresh reset is repeatable.

## Failure fallback during judging

If any preflight check fails:

1. do not attempt a lucky live send;
2. switch the browser to `SYNTHETIC DEMO`;
3. use the same canonical message in the phone-like simulator;
4. state: “The live telecom route is unavailable; this is the clearly labeled provider simulator using the same backend workflow”;
5. continue the complete recovery journey.

Do not show a prerecorded or fabricated incoming phone message as live.
