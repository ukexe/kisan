# Live Indian SMS provider comparison

Research date: 2026-08-22

Scope: a single authorized Indian demo phone sends `PM Kisan ka paisa nahi aaya` to a service number, a Cloudflare Worker receives a verified webhook, and the service replies to the same handset. This document distinguishes generic global SMS support from an India-specific, provisionable two-way route.

## Decision summary

- **Sinch is the strongest documented same-thread technical fit only through an India Extended Short Code.** Its service specification documents the India long number as Mobile Originated/inbound, while the extended short code is explicitly MO+MT/two-way. Provisioning, callback authentication, and pricing are account-manager assisted.
- **Infobip is the strongest documented alternative.** It documents India inbound long codes, but those long codes are inbound-only; a dedicated short code is the plausible same-visible-sender path.
- **Exotel is rejected for standard Indian inbound SMS.** A dated official page created in July 2026 says incoming SMS is unavailable and another official page marks two-way SMS deprecated. Newer generic developer pages conflict and are not proof of an orderable India SKU.
- **Twilio is not a quick long-number route.** India long codes are not supported by local operators; two-way is possible through a short code, which is a sales/compliance project rather than an instant trial setup.
- **Plivo is outbound-only for this requirement.** Its India coverage page explicitly says two-way and inbound SMS are not supported.
- **MSG91 is not suitable for domestic two-way SMS.** Its own long-code guide says inbound is unavailable for Indian long codes and two-way is available only for international long codes.
- A current provider account, approved Indian number, DLT identifiers/templates, and business documents were not present in this repository. Therefore live phone transport cannot be honestly enabled by code alone.

## Sinch

**Can an Indian handset send to the service?** Yes, after Sinch provisions either its inbound India long number or its extended short code.

**Inbound / outbound / two-way:** The India long number is documented for MO/inbound only. The India Extended Short Code is explicitly documented for both MO and MT and is the selected same-thread target.

**Number type:** Dedicated extended short code for the desired closed loop. Do not select the India long number when the reply must come from the same visible address.

**Inbound webhook:** JSON callback. The documented inbound shape includes `id`, `from`, `to`, `body`, and `received_at`, so the originating number is exposed to the secured webhook.

**Reply to the same visible address:** Defensible only for the provisioned extended short-code service. It is not established for the inbound-only long number.

**Webhook security:** SMS callbacks can be configured through an account manager with Basic Auth, OAuth 2.0, HMAC, or custom headers. Sinch's Conversation API HMAC format also includes a signature, timestamp, and nonce for replay protection. The selected product and callback mode must be confirmed during provisioning.

**Cloudflare Worker compatibility:** Yes. Callbacks are HTTPS requests and outbound messages use HTTPS APIs.

**DLT / sender / templates:** India registration requirements apply to outbound commercial messaging. Exact long-number or short-code policy fields are returned by Sinch's registration API and may require company details and attachments.

**Self-serve / trial:** Account creation and API sandboxing are available, but an Indian two-way number is not an instant sandbox resource. The registration flow can enter `PENDING_APPROVAL`, with pricing reviewed manually by an account manager.

**Cost:** India-specific number rental and inbound/outbound rates are quote-based in the evidence reviewed. Do not use generic global pay-as-you-go prices as an India quote.

**Setup time / business registration:** Sales and regulatory onboarding make same-day provisioning uncertain. Treat it as feasible only when Sinch confirms inventory, paperwork, price, and activation date in writing.

**Single-person hackathon fit:** Technically excellent; operationally risky unless an account manager has already committed a number and activation date.

## Exotel

**India inbound / two-way:** Reject as a primary route. Exotel's dated `Reply to an incoming SMS` documentation says incoming SMS is currently unavailable, and its support catalogue marks two-way SMS deprecated. Generic ExoPhone/two-way developer pages conflict with those product-specific statements.

**Outbound:** Available through DLT-approved headers and templates, but outbound capability does not create an inbound conversation address.

**Webhook security:** Current SMS-specific material does not establish a signed Indian inbound callback because the inbound product itself is unavailable. Do not enable the included adapter scaffold without written account-level confirmation of an exceptional supported SKU and authentication method.

**Single-person hackathon fit:** No-go from a new standard account.

## Twilio

**Can an Indian handset send to the service?** Not to an Indian long code supplied through the normal self-serve number flow. Twilio's India guidelines show domestic and international long-code operator capability as unsupported.

**Inbound / outbound / two-way:** The India guide marks two-way SMS as supported through the short-code route. International outbound traffic can be delivered with a rewritten random short sender, but that does not create a reply-capable conversation address.

**Number type:** Dedicated short code for the required experience. No local Indian long-number shortcut is documented.

**Inbound webhook / sender exposure:** Twilio's standard Messaging webhook includes the originating `From`, destination `To`, and body. This matters only after a working India short code is provisioned.

**Reply:** Possible on the provisioned two-way short-code service.

**Webhook security:** Mature `X-Twilio-Signature` validation is available; the signature calculation must use the exact public webhook URL and submitted parameters.

**DLT / sender / templates:** India DLT Principal Entity and Template identifiers are supported and validated. Short-code and use-case approvals still apply.

**Self-serve / trial / cost:** Trial API accounts exist, but they do not turn an ordinary Twilio number into an Indian inbound number. India short-code price and lead time require sales confirmation.

**Single-person hackathon fit:** Low unless a short code is already provisioned.

## Plivo

**India inbound:** Not supported.

**India two-way:** Not supported.

**Outbound:** Supported. The current coverage page lists domestic DLT traffic at INR 0.20/SMS and international ILDO traffic at USD 0.08/SMS; current account pricing must still be checked.

**Number / webhook:** General Plivo documentation describes SMS-enabled numbers and inbound webhooks in supported countries, but the India coverage page is controlling evidence for this decision.

**DLT / business:** Domestic traffic requires an Indian entity, approved headers/templates, and support whitelisting.

**Single-person hackathon fit:** Not suitable for the closed phone-to-web-to-phone loop.

## MSG91

**India inbound / two-way:** Not supported on Indian long codes. MSG91 states that incoming is unavailable for the Indian long-code number and two-way communication is only available for international long-code numbers.

**Outbound:** Supported with DLT registration and delivery webhooks.

**Webhook:** Delivery-report webhooks are available. A delivery report is not an inbound citizen-message webhook.

**Single-person hackathon fit:** Not suitable for domestic two-way SMS. It remains an outbound-only option after DLT onboarding.

## Other providers considered

### Infobip

Infobip's current India coverage matrix documents inbound long numeric resources, short codes, and two-way SMS. The important restriction is that the Indian long code is inbound-only. A dedicated short code is the likely symmetric path. Its webhooks expose `from`, `to`, text, timestamp and message ID; subscriptions can use HMAC, OAuth, Basic Auth or mTLS. DLT, number inventory, price and activation still require sales/onboarding, so it is not a same-day guarantee.

### Gupshup

Gupshup is India-capable for outbound messaging and DLT workflows, and is strong in WhatsApp. Public evidence reviewed did not establish a quickly provisionable domestic two-way SMS number for this demo. Treat it as sales-assisted until confirmed.

### Route Mobile / Kaleyra

Both are credible enterprise CPaaS providers with Indian carrier relationships. Their fit depends on a commercial contract and allocated inbound number/short code; neither is a code-only or guaranteed self-serve route for this deadline.

## Twenty-question readiness result

1. **Indian handset can originate:** Sinch and Infobip after provisioning; Twilio only through a confirmed short code; standard Exotel and Plivo no; MSG91 evidence is conflicting.
2. **India inbound:** Sinch long number/extended short code and Infobip inbound long code/short code are documented.
3. **Same-address two-way:** Sinch extended short code is the strongest evidence. Infobip/Twilio require a provisioned short code. Long-number inbound plus DLT-header outbound may create separate phone threads.
4. **Local long number:** Sinch and Infobip document inbound-only Indian long numbers. That does not satisfy same-number replies.
5. **Short code:** Sinch, Infobip and conditionally Twilio provide sales-assisted paths.
6. **Inbound webhooks:** Yes for the viable providers.
7. **Outbound reply:** Yes, subject to route and DLT approval.
8. **DLT:** Required for India commercial outbound traffic; route details vary.
9. **Sender registration:** Required for production outbound service/transactional messages.
10. **Self-serve:** APIs are self-serve; the required Indian number generally is not.
11. **Cost:** Quote-based for the relevant Sinch/Infobip short-code route.
12. **Deadline setup:** Uncertain without an already-started provider and DLT application.
13. **Single-person demo:** Safe only if a provider confirms the number before the demo; otherwise use the simulator.
14. **Business registration:** Expected for production provisioning and DLT.
15. **Trial:** API trials exist; no reviewed trial guarantees the full India two-way path.
16. **Fast provisioning:** Not guaranteed.
17. **Sender number in webhook:** Yes for Sinch and Infobip.
18. **Webhook security:** Available or configurable; unsigned production webhooks are unacceptable.
19. **Cloudflare Worker:** Compatible over HTTPS.
20. **Reply to same number:** Yes only on a provisioned two-way route with compliant outbound configuration.

## Official sources

- Sinch Messaging Service Specification (May 2025): https://sinch.com/wp-content/uploads/pdf/Messaging%20Service%20Specification%20-%202025-05.pdf
- Sinch inbound/two-way SMS: https://sinch.com/messaging/sms-api/inbound-two-way-sms/
- Sinch inbound callback schema: https://developers.sinch.com/docs/sms/api-reference/sms/webhooks/incomingsms
- Sinch callback authentication: https://developers.sinch.com/docs/sms/api-reference/sms/webhooks/callbacks
- Sinch sender registration workflow: https://developers.sinch.com/docs/registration-api/getting-started/number-short-code
- Exotel inbound-unavailable notice: https://docs.exotel.com/messaging-apis/reply-to-an-incoming-sms
- Exotel conflicting generic two-way guide: https://developer.exotel.com/docs/sms-support/two-way-sms
- Infobip SMS coverage/connectivity: https://www.infobip.com/docs/sms/sms-coverage-and-connectivity
- Infobip inbound SMS API: https://www.infobip.com/docs/api/channels/sms/inbound-sms/receive-inbound-sms-messages
- Infobip India DLT registration: https://www.infobip.com/docs/essentials/asia-registration/dlt-registration
- Twilio India SMS guidelines: https://www.twilio.com/en-us/guidelines/in/sms
- Plivo India coverage: https://www.plivo.com/sms/coverage/in/
- MSG91 Indian long-code limitation: https://msg91.com/help/virtual-number/how-to-activate-a-long-code

## Evidence limitations

- Provider inventories, onboarding policy, trial features, and prices can change without a documentation update.
- A generic "supports two-way SMS" marketing page is not proof that an Indian number can be provisioned for this account.
- No provider sales response, approved DLT entity, purchased number, or live account credentials were available during this research.
- Before enabling `SMS_PROVIDER=sinch`, obtain written confirmation of the extended short code, inbound MO route, outbound MT route, DLT mapping, webhook authentication mode, price, and activation date.
