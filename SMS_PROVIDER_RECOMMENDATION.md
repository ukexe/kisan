# SMS provider recommendation

Research date: 2026-08-22

## Private judging exception

For the builder and one hackathon judge only, the repository includes an
httpSMS Android-gateway adapter documented in `HTTPSMS_HACKATHON_DEMO.md`.
That bounded route is not the production recommendation and must not be used
for OTP, bulk, promotional, or public-farmer traffic.

## Primary provider

**Sinch India Extended Short Code 2-way**

- **Inbound:** yes after provider provisioning
- **Outbound:** yes through the paired short-code MT service
- **Two-way:** explicitly documented as MO+MT for the extended short code
- **Number:** dedicated India Extended Short Code; the documented India long number is inbound-only
- **DLT:** applicable PE/header/template/telemarketer approvals required
- **Webhook:** HTTPS JSON with sender, destination, body, provider message ID, and timestamp
- **Security:** account-manager-configured HMAC, authenticated callback, or custom secret header; message-ID deduplication is mandatory
- **Setup:** sales/manual approval; activation date is not guaranteed
- **Cost:** quote required
- **Credentials:** Service Plan/project identifiers, API token, callback secret; Cloudflare secrets only
- **Risk:** number inventory, business/DLT onboarding, manual callback-security enablement, and deadline
- **Recommendation:** enable only after Sinch confirms the exact Indian MO/MT product and five real-phone conversations pass

## Operational alternative

**Infobip India short code**

Infobip documents Indian inbound long codes and short codes, plus strong authenticated webhooks. Its long code is inbound-only, so same-address replies still require a dedicated short code and sales-led provisioning.

## Rejected for the primary route

- **Twilio:** Indian long codes are not supported; two-way requires a provisioned short code.
- **Plivo:** current India coverage explicitly says inbound and two-way are not supported.
- **MSG91:** current documentation says inbound is unavailable for Indian long codes and two-way is international-only.
- **Exotel:** dated official documentation says incoming SMS is unavailable; generic newer pages conflict and do not prove an orderable India route.

## Fallback

`MockSmsProvider` remains the default deployment transport. It runs the same conversation, AI interpretation, deterministic rules, workflow, persistence, delivery ledger, and browser mirror, with a prominent `SYNTHETIC DEMO` label.

No live provider account, Indian inbound number, DLT registration, or SMS credentials were available during this build. Live transport must not be claimed until account provisioning and real-phone validation are complete.

Detailed evidence:

- `research/sms-live-integration/01_PROVIDER_COMPARISON.md`
- `research/sms-live-integration/02_INDIA_SMS_REGULATORY_NOTES.md`
- `research/sms-live-integration/03_TWO_WAY_SMS_ARCHITECTURE.md`
- `research/sms-live-integration/04_PROVIDER_RECOMMENDATION.md`
- `research/sms-live-integration/05_FALLBACK_ARCHITECTURES.md`
- `research/sms-live-integration/06_LIVE_SMS_DEMO_PLAN.md`
- `research/sms-live-integration/07_SECURITY_MODEL.md`
- `research/sms-live-integration/08_WOW_FACTOR_ANALYSIS.md`
