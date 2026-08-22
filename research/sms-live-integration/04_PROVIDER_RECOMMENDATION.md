# SMS provider recommendation

Decision date: 2026-08-22

## Primary provider: Sinch India Extended Short Code

**Provider**  
Sinch SMS API / India Extended Short Code 2-way MO+MT service.

**Inbound**  
Yes after provisioning. Sinch explicitly documents Mobile Originated SMS from Indian subscribers through the extended short code.

**Outbound**  
Yes through the paired India short-code Mobile Terminated service.

**Two-way**  
Yes for the extended short code. Sinch's India long number is documented as inbound/MO-only and must not be used when same-address replies are required.

**India**  
Explicit India-specific product evidence, not an inference from a global SMS page.

**Number type**  
Dedicated India Extended Short Code. A long number is easier to recognize but does not have a documented same-number MT route.

**DLT**  
Required for the applicable outbound commercial/service route. Exact PE, header, template, consent, telemarketer, and number policy requirements must be returned by Sinch and approved before activation.

**Setup time**  
Unknown until an account manager confirms inventory and policy. The registration API documents manual approval states. Do not schedule the live demo around an unconfirmed activation date.

**Cost**  
Quote required. India number rental and MO/MT rates were not published as a reliable flat public price in the reviewed material.

**Webhook**  
HTTPS JSON. Inbound data includes message ID, sender, destination, body, and timestamp.

**Credentials**  
Service Plan ID/project identifiers and API token for outbound. A separate callback secret/authentication configuration is required. Store all credentials only as Cloudflare secrets.

**Security**  
Require Sinch callback HMAC or an account-manager-configured authenticated/custom callback header. Enforce timestamp/nonce replay protection when the selected callback product supplies those fields, plus provider-message-ID deduplication.

**Risk**  
Sales-assisted number provisioning, quote-based price, DLT/business documents, and account-manager-enabled callback security may miss the hackathon deadline.

**Recommendation**  
Use Sinch only after written confirmation of:

1. an allocated India Extended Short Code with MO+MT enabled;
2. MO reachability from the demo handset's operator;
3. outbound MT reply to that handset;
4. DLT mapping for the exact response templates;
5. callback authentication mode;
6. total activation cost;
7. activation date before rehearsal.

## Operational alternative: Infobip

**Provider**  
Infobip India inbound SMS plus a dedicated short code where symmetric sender identity is mandatory.

**Inbound / outbound / two-way**  
India inbound long codes and short codes are documented. The long code is inbound-only; same-address two-way requires a short code.

**India**  
Explicit India coverage and strong webhook-authentication options.

**Number type**  
Dedicated short code for a single phone thread. An inbound long code plus DLT-header outbound is a useful but visibly split-thread fallback.

**DLT / credentials**  
Business KYC, DLT Principal Entity, header/content templates, provider credentials and the allocated resource.

**Setup / cost**  
Trial API testing may be immediate, but Indian number inventory and short-code provisioning remain sales assisted and can take days or weeks.

**Security**  
Use Infobip subscription HMAC-SHA256, OAuth, Basic Auth or mTLS; combine it with provider-message-ID deduplication and the one-phone allowlist.

**Recommendation**  
Use Infobip only if it can allocate and activate the required India route before rehearsal. The repository currently ships only the selected Sinch live adapter.

## Rejected as primary

### Twilio

India two-way requires a short code. Indian long-code operator support is absent, so the usual self-serve Twilio-number demo pattern does not apply.

### Plivo

Current India coverage explicitly marks two-way and inbound SMS as unsupported.

### MSG91

Current documentation says inbound is unavailable for Indian long codes and two-way is limited to international long codes.

### Exotel

A dated July 2026 official page says incoming SMS is unavailable and an official support catalogue marks two-way SMS deprecated. Conflicting generic developer pages do not justify selecting it.

## Fallback approach

Deploy `MockSmsProvider` as the default and keep the complete flow:

```text
phone-like web conversation
  -> normalized channel message
  -> AI/deterministic intent
  -> deterministic synthetic lookup
  -> recovery plan
  -> bounded SMS response
  -> redacted live browser event mirror
```

The UI must label this `SYNTHETIC DEMO`. It must never imply that a handset sent or received the message.

Enabling live transport then requires only:

- `SMS_PROVIDER=sinch`;
- the provider account and number;
- Cloudflare secrets;
- approved DLT/provider configuration;
- the allowlisted demo phone;
- final real-phone tests.

No case, rules, AI, workflow, recovery, or browser UI rewrite is permitted.

## Current deployment decision

No live provider account, number, DLT registration, business KYC evidence, or credentials were available to this engineering run. Therefore:

- build and test the live adapters and secured webhook;
- deploy the production Worker with live transport **disabled**;
- present the polished simulator as `SYNTHETIC DEMO`;
- switch to `LIVE SMS` only after the real-phone gate passes.

This is an external account/provisioning constraint, not a missing application architecture.
