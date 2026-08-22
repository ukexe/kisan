# India SMS regulatory notes

Research date: 2026-08-22  
Status: engineering research, not legal advice

## What the authoritative material says

TRAI's current sender guidance says a Principal Entity using telecom resources for bulk/commercial communication must complete the applicable registration chain:

1. Register the Principal Entity (PE).
2. Obtain an assigned header.
3. Register each content template.
4. transmit the PE ID, header, and Content ID with messages offered to telecom operators.
5. Register consent templates where applicable.
6. Acquire consumer consent where applicable.

The 2025 TCCCPR amendment also introduces message-type-identifying header suffixes (`-P`, `-S`, `-T`, and `-G`) and strengthens template scrutiny. Provider implementation schedules and route support must be confirmed because platform behavior can lag a regulation's publication date.

Sources:

- TRAI Advice to Senders: https://trai.gov.in/advice-to-senders
- TRAI Advice to Telemarketers: https://www.trai.gov.in/advice-telemarketers
- TCCCPR amendment dated 2025-02-12: https://www.trai.gov.in/sites/default/files/2025-02/Regulation_12022025.pdf
- TRAI material published 2026-05: https://www.trai.gov.in/sites/default/files/2026-05/CA_21052026.pdf

## What this means for Kisan Sahayak

`buy API key -> send arbitrary SMS` is not a valid production plan in India.

For an outbound reply to an Indian handset, the provider may require:

- an Indian legal entity or accepted business type;
- provider KYC and telecom Customer Acquisition Form material;
- a DLT Principal Entity ID;
- an approved sender/header;
- one or more approved content templates;
- an approved telemarketer chain/mapping;
- an opt-in or service-message basis appropriate to the use case;
- a DND-compliant route;
- exact template-variable matching;
- a provisioned inbound long number or short code;
- an approved Mobile Originated webhook;
- separate delivery-report configuration.

Inbound Mobile Originated SMS and outbound Application-to-Person SMS are distinct capabilities. A provider may support outbound India SMS while offering no domestic number that a citizen can text.

## Message classification

Kisan Sahayak is not an OTP or financial-transaction system. A future authorized version would most likely seek a service-message classification based on a citizen-initiated, explicitly disclosed support conversation. The final category, header, consent template, and content template must be approved by the provider/DLT process; the prototype must not self-declare a regulatory category.

Promotional messaging is outside the product requirement and should stay disabled.

## Consent and STOP / HELP

For the hackathon demo:

- only an explicitly allowlisted demo handset may use a live route;
- the operator initiates the first message;
- the published demo disclosure explains that Kisan Sahayak is an independent prototype;
- replies remain bounded to the active conversation;
- `STOP`, `UNSUBSCRIBE`, and `BAND` opt the session out immediately;
- `START` begins an explicit re-consent path;
- `HELP` returns identity, safety, and opt-out guidance;
- an opted-out session is never overridden by AI;
- rate limits cap inbound and outbound traffic.

Provider-mandated keyword behavior takes precedence over application intent classification.

## Sender identity

The service must not:

- use an official government name or logo;
- present the number as an official PM-KISAN helpline;
- use a government (`-G`) header;
- imply endorsement by PM-KISAN, UIDAI, PFMS, NPCI, a bank, or a State;
- send a free-form model response that has not passed the approved template layer.

Preferred identification:

> Kisan Sahayak — independent prototype

## Content-template implications

The current product can keep outbound SMS deterministic:

- select a registered template by workflow result;
- fill only approved bounded variables;
- reject unrecognized variables;
- calculate GSM/UCS-2 segments before sending;
- log the provider message ID, template ID, intent, outcome, and timestamp;
- never log or persist the raw mobile number;
- never ask for Aadhaar, PAN, OTP, PIN, card, account, or password data.

AI may select a safe interpretation summary, but it must not generate unconstrained outbound SMS text.

## Hackathon demo boundary

### Current hackathon demo

- Real SMS transport is enabled only if a provider legitimately provisions a number and the required compliant outbound route.
- The single demo handset is allowlisted.
- Phone ownership is not treated as identity proof.
- The handset maps only to canonical synthetic case `KS-42`.
- PM-KISAN, bank, Aadhaar, land, PFMS, and payment states remain synthetic or mocked.
- No government operation is performed.
- If a compliant route is unavailable, the transport remains `SYNTHETIC DEMO`.

### Future authorized production SMS deployment

Would additionally require:

- legal and regulatory review;
- written product-owner/government authorization where relevant;
- provider and DLT onboarding under the correct legal entity;
- approved message classification, headers, consent, and templates;
- documented retention/deletion policy;
- purpose-bound identity and authorization design;
- human support and incident-response procedures;
- abuse, spam, and DND controls;
- production monitoring and telecom delivery reconciliation;
- accessibility and language review;
- data-protection impact assessment;
- penetration testing and operational runbooks.

The repository must not claim that these approvals exist.

## Number types

### Indian long number

Potentially the most understandable judge experience because it resembles a normal mobile number, but the reviewed Sinch and Infobip India long-number products are documented as inbound-only. Outbound replies may arrive from a separate DLT header and appear in another phone thread.

### Extended or dedicated short code

Technically strong and memorable, but typically sales-assisted, costlier, and slower to provision. Twilio's India guide makes this the relevant two-way route because Indian long codes are not supported there.

### Alphanumeric sender ID

Useful for one-way branded outbound messages. It is generally not a citizen-reply address and therefore cannot deliver the core wow factor by itself.

## Regulatory risk controls implemented in the architecture

- live mode is disabled by default;
- live SMS and live government integration use separate configuration boundaries;
- provider webhook authentication is mandatory;
- timestamp/nonce or shared-secret verification is required;
- provider message IDs are idempotency keys;
- only an allowlisted sender maps to the live canonical demo;
- raw sender numbers are hashed before persistence;
- raw unsafe content is blocked before normal persistence or model processing;
- all outbound content comes from bounded templates;
- opt-out commands bypass AI;
- delivery state is monotonic;
- provider failure is shown as failure, never fabricated as delivered.

## Open questions before any public live number

1. Which legal entity owns the number and DLT registration?
2. Which approved message category applies?
3. Which provider product supplies the inbound number?
4. Is the number reachable from all relevant Indian operators?
5. Does the outbound reply use the same visible number or a DLT header?
6. Which exact signature/authentication mode is enabled on inbound callbacks?
7. What are the retry, timeout, STOP, HELP, and abuse policies?
8. Which templates and variable ranges are approved?
9. What is the provider's written activation date and recurring cost?
10. Has a five-conversation real-handset validation completed?
