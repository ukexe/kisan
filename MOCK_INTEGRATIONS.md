# Mock Integration Map

Every government-adjacent dependency is one of:

- `SYNTHETIC`: invented demo data;
- `MOCKED`: local deterministic behavior;
- `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`: documentation-only boundary.

## Prototype adapters

| Adapter | Label | Responsibility | Explicitly never does |
|---|---|---|---|
| `mockPmkisanStatus` | MOCKED | Serve normalized fixture state | Portal lookup, scraping, form fill or status query |
| `mockEkyc` | MOCKED | Change a synthetic eKYC flag after self-report | Aadhaar, OTP, biometric, face or UIDAI activity |
| `mockLandRecord` | MOCKED | Generic land state and Maharashtra pilot | Land lookup, mutation filing or State portal access |
| `mockBankMapper` | MOCKED | Synthetic DBT/NPCI mapper and bank state | Account, bank, NPCI or PFMS query |
| `mockPfmsPayment` | MOCKED | FTO, sanction, processing and bank response | Payment initiation, polling or instruction |
| `mockGrievancePacket` | MOCKED | Build draft packet from safe case facts | Filing, tracking or collecting complaint IDs |
| `mockSmsIvr` | MOCKED | Templates, commands, delivery and IVR preview | Government sender ID or outreach to real farmers |

Every adapter request includes case, operation, label, idempotency key, payload
hash and synthetic consent scope. Calls are visible in audit and integration
dashboard views.

## Mock portal decision

A separate fake government portal and Playwright scraper were intentionally not
added. The controlling research makes the adapter contract, state transition and
audit trail the meaningful demonstration; a portal clone would add impersonation
risk without improving the recovery journey. Browser automation is therefore
limited to testing Kisan Sahayak itself.

## Allowed payment transitions

```text
PREREQUISITES_VERIFIED
  → FTO_PENDING
  → FTO_SIGNED_BY_STATE
  → SANCTION_ORDER_ISSUED
  → PFMS_PAYMENT_PROCESSING
  → BANK_RESPONSE_PENDING
  → PAYMENT_CREDITED
```

Returned-payment fixtures can use:

```text
PAYMENT_RETURNED_OR_REJECTED
  → STATE_VERIFICATION_REPROCESSING
  → PAYMENT_CREDITED | GRIEVANCE_QUERY_READY
```

Transitions outside the registry return `KS_ERR_INVALID_TRANSITION`.

## SMS provider architecture

### `MockSmsProvider`

Default complete simulator. It creates normalized inbound/outbound records and
deterministic delivered states.

### `DevelopmentSimulatorProvider`

Development transport with the same provider contract.

### `ProductionSmsProviderPlaceholder`

Disabled interface boundary. It cannot send. It documents signature verification
and required methods without inventing a provider endpoint.

### `SinchSmsProvider`

Selected closed-by-default live transport adapter. It supports normalized inbound
SMS, bounded outbound sends and raw-body HMAC/timestamp/nonce verification. The
Worker enables it only with `SMS_PROVIDER=sinch` and `SMS_LIVE_ENABLED=true`.

The researched target is an India Extended Short Code. No live provider account
or number is currently configured.

### `HttpsmsSmsProvider`

Selectable only through the explicit private hackathon configuration. It sends
through one team-owned Android/SIM gateway, verifies httpSMS HS256 webhook JWTs,
normalizes CloudEvents, and limits inbound senders to at most two allowlisted
phones. Live SMS intent handling is deterministic by default so the direct
webhook can return within the provider deadline.

This adapter is for builder/judge testing with synthetic content. It is not the
production India route and does not bypass DLT, carrier, or consumer-SIM rules.

### `ExotelSmsProvider`

Isolated compatibility scaffold and tests only. It is not selectable by the
Worker because current official India inbound documentation conflicts.

Required future variables depend on the selected provider:

```env
SMS_PROVIDER=
SMS_FROM_NUMBER=
SMS_PUBLIC_NUMBER=
SMS_WEBHOOK_SECRET=
SMS_API_KEY=
SMS_API_SECRET=
SMS_API_BASE_URL=
SMS_DEMO_PHONE_ALLOWLIST=
SMS_PHONE_HASH_SECRET=
SMS_LIVE_AI_ENABLED=false
```

No value belongs in client JavaScript or version control.

Production messaging requires a provider capability review, DLT/sender/template
classification, consent and STOP handling, allowlisted testing, retention policy
and operations runbook. The prototype does not circumvent those requirements.

## Future authorized ports

`PMKisanAuthorizedAdapter` is an interface only. There is no URL, client or
credential shape.

Potential future integrations require separate approval for:

- PM-KISAN status/query;
- authorized eKYC;
- bank/NPCI/PFMS;
- State/UT land record;
- official grievance;
- government/regulated messaging.

Formal prerequisites include written authorization, identity and consent design,
security/privacy review, official API onboarding, human escalation and immutable
audit. Browser automation and scraping are not an alternative.

