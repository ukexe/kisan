# Agent 06 Working Notes: SMS Feasibility And UX

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Required disclosure: Independent hackathon prototype - not an official government service.

## Task Boundary

Assigned research topic: SMS as a product channel in India for Kisan Sahayak.

Boundary followed:

- Passive public-source reading only.
- No live PM-KISAN access.
- No government form submissions.
- No private/undocumented endpoint discovery.
- No real farmer, Aadhaar, bank, OTP, PM-KISAN registration, or beneficiary information.
- Edited only:
  - `research/kisan-sahayak/09_SMS_FEASIBILITY.md`
  - `research/kisan-sahayak/10_SMS_UX_SPECIFICATION.md`
  - `research/kisan-sahayak/_work/agent06_sms_feasibility_ux.md`

## Research Question

Can Kisan Sahayak use SMS in India for PM-KISAN payment-rescue support, and what UX/architecture should it use?

Short answer: yes, but SMS should be a constrained support and reminder channel. It should not be the primary diagnostic channel and should not behave like a freeform AI chatbot. Production SMS must be DLT/template/consent aware, and an IVR MVP is recommended for accessibility and language reasons.

## Source Log

### Official / Tier 1

| source_id | source | URL | locator | used for | confidence |
|---|---|---|---|---|---|
| S-SMS-001 | TRAI Advice to Senders/Telemarketers | https://www.trai.gov.in/advice-to-senders | Regulatory requirements; FAQ on DLT/header/service message | PE/header/template/consent requirements; service message definition | VERIFIED |
| S-SMS-002 | TRAI TCCCPR 2018 | https://trai.gov.in/sites/default/files/2025-01/RegulationUcc19072018.pdf | Definitions; CPRF; 1909; preference/consent schedules | Opt-out, consent, preference, scrubbing definitions | VERIFIED |
| S-SMS-003 | TRAI TCCCPR 2025 amendment | https://www.trai.gov.in/sites/default/files/2025-02/Regulation_12022025.pdf | Header suffix lines 422-424; URL/APK/callback scrubbing lines 474-476; opt-out lines 482-504 | Header suffix, CTA whitelisting/scrubbing, opt-out categories | VERIFIED |
| S-UX-016 | PIB m-KISAN PORTAL release | https://www.pib.gov.in/newsite/PrintRelease.aspx?relid=191123 | SMS and Voice, Pull SMS, IVRS, 12 languages, SMS volume | Agriculture SMS/voice precedent | VERIFIED |
| S-UX-017 | PIB mKisan factsheet | https://www.pib.gov.in/FactsheetDetails.aspx?Id=148601 | More than 5 crore farmers; Pull SMS; IVRS; voice; 2021 stats | Agriculture channel precedent | VERIFIED/SUPPORTED |
| S-UX-018 | Kisan Call Centre about page | https://www.dackkms.gov.in/account/aboutus.aspx | Toll-free number, 22 local languages, 6am-10pm, expert escalation | IVR/call fallback recommendation | VERIFIED |
| S-UX-019 | Bhashini about page | https://bhashini.gov.in/about-bhashini | Voice-first multilingual AI; bridging literacy/language/digital divides | Multilingual voice recommendation | SUPPORTED |
| S-SMS-021 | Mobile Seva / ESMS | https://services.mgov.gov.in/ and https://mgov.gov.in/RegisterPushService | SMS/IVRS platform; HTTP POST SMS gateway; senderid/templateid | Government mobile delivery precedent | SUPPORTED |

### Provider / Technical

| source_id | source | URL | locator | used for | confidence |
|---|---|---|---|---|---|
| S-SMS-004 | Twilio India SMS Guidelines | https://www.twilio.com/en-us/guidelines/in/sms | India guidelines table; phone numbers and sender ID table | Two-way, sender IDs, long/short-code support, DLT route notes | SUPPORTED |
| S-SMS-005 | AWS India sender ID registration | https://docs.aws.amazon.com/sms-voice/latest/userguide/registrations-sms-senderid-india.html | Local route registration process | Entity ID and Template ID requirements | SUPPORTED |
| S-SMS-006 | AWS specify Entity ID and Template ID | https://docs.aws.amazon.com/sms-voice/latest/userguide/registrations-sms-senderid-india-specify-ids.html | SendTextMessages API; exact-template warning | Production send payload and template matching | SUPPORTED |
| S-SMS-007 | AWS Messaging Blog on India local routes | https://aws.amazon.com/blogs/messaging-and-targeting/send-sms-at-scale-to-indian-recipients-using-amazon-pinpoint/ | DLT categories; PEID/Template ID; matching examples | DLT implementation details and rejection examples | SUPPORTED with age caveat |
| S-TECH-008 | Twilio SMS character limit | https://www.twilio.com/docs/glossary/what-sms-character-limit | GSM-7 160/153; UCS-2 70/67; UDH | Segment budgeting and language implications | SUPPORTED |
| S-TECH-009 | Twilio outbound status callbacks | https://www.twilio.com/docs/messaging/guides/track-outbound-message-status | StatusCallback; MessageStatus; ErrorCode; out-of-order warning | Delivery reports and webhook state machine | SUPPORTED |
| S-TECH-010 | Twilio incoming webhook request | https://www.twilio.com/docs/messaging/guides/webhook-request | Incoming parameters: MessageSid, From, To, Body, NumSegments | Inbound webhook architecture | SUPPORTED |
| S-TECH-011 | SMPP v3.4 GSM/UMTS implementation guide | http://opensmpp.org/specs/smppv34_gsmumts_ig_v10.pdf | UDH lines 351-359; SAR params lines 389-393 | Multipart ordering metadata | SUPPORTED |
| S-SMS-012 | Plivo SMS Coverage India | https://www.plivo.com/sms/coverage/in/ | Coverage table; two-way not supported | Provider disagreement on inbound SMS | SUPPORTED |
| S-SMS-013 | Exotel Interactive SMS | https://developer.exotel.com/docs/use-cases/interactive-sms | Send API, DLT fields, status callback, inbound webhook | Feasible two-way provider architecture | SUPPORTED |
| S-SMS-014 | Exotel Webhooks & Callbacks | https://developer.exotel.com/docs/references/webhooks | 200 within 15 seconds; retry up to 2; idempotency; SMS delivery callback | Webhook handling, retries, duplicate events | SUPPORTED |
| S-SMS-015 | Exotel Sender ID | https://developer.exotel.com/docs/sms-support/sender-id | Sender ID/header format and DLT mapping | Sender ID UX/procurement constraints | SUPPORTED |
| S-SMS-022 | Exotel IVR Setup Guide | https://developer.exotel.com/docs/call-support/call-features/ivr-setup | DTMF menu, timeout, invalid input, retries, fallback, human option | IVR MVP UX and fallback behavior | SUPPORTED |
| S-UX-020 | IAMAI/Kantar Internet in India 2025 press release | https://www.indiadigitalsummit.in/wp-content/uploads/2026/01/Internet-in-India-2025-Press-Release-Final.pdf | 958m active internet users; 57% rural; shared devices | Shared-phone/digital-access caution | SUPPORTED |

## Important Claims

### Regulatory

| claim_id | claim | source_id | class | confidence | limitation | artifact use |
|---|---|---|---|---|---|---|
| C-SMS-001 | Senders must complete PE registration, header assignment, content-template registration, PE/header/content transmission, and consent steps where applicable. | S-SMS-001 | OFFICIAL_FACT | VERIFIED | High-level page, legal review still required | `09_SMS_FEASIBILITY.md` DLT checklist |
| C-SMS-002 | Commercial SMS must use registered headers assigned to the sender. | S-SMS-001, S-SMS-002 | OFFICIAL_FACT | VERIFIED | Applies to commercial communication | Sender ID constraints |
| C-SMS-003 | 2025 header suffixes identify Promotional, Service, Transactional, and Government messages. | S-SMS-003 | OFFICIAL_FACT | VERIFIED | Operator/provider may append suffix operationally | Message categories |
| C-SMS-004 | URLs/APKs/OTT links/callback numbers are subject to whitelisted-data scrubbing. | S-SMS-003 | OFFICIAL_FACT | VERIFIED | Operational details provider-dependent | Avoid links in MVP |
| C-SMS-005 | Customers can manage preferences/opt-out via 1909/IVRS/SMS/USSD/app/web mechanisms. | S-SMS-002, S-SMS-003 | OFFICIAL_FACT | VERIFIED | Product still needs app-level STOP | STOP/HELP design |
| C-SMS-006 | Service messages may use inferred consent when arising from user relationship/action and not promotional. | S-SMS-001, S-SMS-002 | OFFICIAL_FACT | SUPPORTED | Kisan Sahayak classification needs legal review | Use explicit opt-in anyway |
| C-SMS-007 | Domestic-route sends require Entity ID and Template ID, and exact template matching matters. | S-SMS-005, S-SMS-006, S-SMS-007 | SECONDARY_EVIDENCE | SUPPORTED | Provider docs; regulation still primary | Template-only outbound SMS |

### Technical

| claim_id | claim | source_id | class | confidence | limitation | artifact use |
|---|---|---|---|---|---|---|
| C-SMS-008 | SMS is 160 GSM-7 or 70 UCS-2 characters for one segment; multipart is 153/67. | S-TECH-008 | SECONDARY_EVIDENCE | SUPPORTED | General SMS behavior | Language and template constraints |
| C-SMS-009 | Multipart SMS uses UDH/SAR reference, total segment count, and sequence number. | S-TECH-011 | SECONDARY_EVIDENCE | SUPPORTED | Older protocol guide | Multipart ordering and cost |
| C-SMS-010 | Delivery callbacks are async and can arrive out of order. | S-TECH-009, S-SMS-014 | SECONDARY_EVIDENCE | SUPPORTED | Provider-specific | Monotonic state machine |
| C-SMS-011 | Exotel documents inbound SMS webhooks, DLT fields, status callbacks, and idempotency guidance. | S-SMS-013, S-SMS-014 | SECONDARY_EVIDENCE | SUPPORTED | Account/onboarding required | Feasible two-way demo path |
| C-SMS-012 | Plivo documents no two-way SMS support in India. | S-SMS-012 | SECONDARY_EVIDENCE | SUPPORTED | Vendor-specific | Need provider procurement check |
| C-SMS-013 | Twilio documents India two-way support and long/short-code/sender ID constraints. | S-SMS-004 | SECONDARY_EVIDENCE | SUPPORTED | Vendor-specific, not legal advice | Provider comparison |

### UX / Channel

| claim_id | claim | source_id | class | confidence | limitation | artifact use |
|---|---|---|---|---|---|---|
| C-SMS-014 | Official agriculture services combine SMS, voice, Pull SMS, USSD, IVRS, and local-language call support. | S-UX-016, S-UX-017, S-UX-018 | OFFICIAL_FACT | VERIFIED | Advisory precedent, not PM-KISAN rescue | IVR MVP recommendation |
| C-SMS-015 | Bhashini frames voice-first multilingual AI as bridging literacy/language/digital divides. | S-UX-019 | OFFICIAL_FACT | SUPPORTED | General platform source | Voice-first strategy |
| C-SMS-016 | Shared-device use is meaningful, especially rural, so phone number is a weak identity. | S-UX-020 | SECONDARY_EVIDENCE | SUPPORTED | Industry press release | Privacy-preserving SMS copy |
| C-SMS-017 | Mobile Seva is an official government SMS/IVRS channel with DLT-style sender/template parameters for departments. | S-SMS-021 | OFFICIAL_FACT | SUPPORTED | Departmental, not public hackathon API | Future authorized integration note |
| C-UX-101 | Production SMS copy must be template-catalog driven, not freeform generated. | C-SMS-001, C-SMS-007 | DESIGN_DECISION | SUPPORTED | Legal/provider validation required | `10_SMS_UX_SPECIFICATION.md` |
| C-UX-102 | Roman Hindi is more segment-efficient than Hindi script but less precise. | C-SMS-008 | INFERENCE | SUPPORTED | Needs user testing | MVP language scope |
| C-UX-103 | Numeric commands are safer than freeform SMS for multilingual users. | C-SMS-008, C-SMS-010, C-SMS-014 | DESIGN_DECISION | SUPPORTED | Needs usability testing | Command grammar |
| C-UX-104 | STOP/HELP must exist even where regulatory opt-out also exists. | C-SMS-005 | DESIGN_DECISION | SUPPORTED | Legal handling varies by message class | Help/stop grammar |
| C-UX-105 | IVR should be Wave 1 MVP companion, not stretch. | C-SMS-014, C-SMS-015 | DESIGN_DECISION | SUPPORTED | Real IVR setup requires provider account | IVR section |
| C-UX-106 | IVR menus should stay shallow, retry invalid/timeout input only a few times, and offer human/fallback routing. | S-SMS-022 | DESIGN_DECISION | SUPPORTED | Provider-specific docs; needs user testing | IVR handoff behavior |

## Evidence Notes

### DLT and template matching

Most important implementation finding: India production SMS is not "call provider API with arbitrary body". It is an approval and matching system:

- TRAI requires sender/header/template/consent steps where applicable. [S-SMS-001]
- AWS requires `EntityId` and `TemplateId` for local-route sends and warns that exact template mismatches can be blocked. [S-SMS-006]
- The 2025 TRAI amendment adds visible category suffixing and CTA/link/callback-number scrubbing requirements. [S-SMS-003]

Design implication: any LLM layer must select from approved templates and fill bounded variables. It cannot write arbitrary outbound production SMS.

### Two-way SMS

Provider evidence conflicts:

- Twilio India page: two-way SMS supported, but route/sender constraints apply. [S-SMS-004]
- Exotel docs: interactive SMS with incoming webhooks, DLT entity/template fields, status callbacks. [S-SMS-013]
- Plivo India page: two-way SMS not supported. [S-SMS-012]

Design implication: "two-way SMS" is feasible only after selecting a provider/route that supports it for India and the chosen sender identity. The artifact therefore frames inbound SMS as provider-dependent.

### Unicode and Indian language scripts

Twilio's segment page gives the practical constraint: 160/153 for GSM-7 and 70/67 for UCS-2. Hindi/regional scripts are normally UCS-2, so one-segment messages are extremely short.

Design implication:

- MVP: English + Roman Hindi.
- Production: human-reviewed script templates, measured before DLT registration.
- Never split commands across segments.

### Reliability

Delivery callbacks can arrive out of order, and Exotel also recommends idempotency and quick 200 responses. Provider success statuses are not proof of reading.

Design implication:

- Store raw webhook events.
- Deduplicate by provider ID.
- Use monotonic state transitions.
- Treat SMS as best-effort.
- Fall back to IVR for critical support.

### Identity and privacy

IAMAI/Kantar press release notes shared-device usage and rural-heavy shared-device distribution. Phone number is therefore a weak identity for a welfare-support product.

Design implication:

- Do not put personal details in SMS.
- Do not ask for real IDs.
- Use case aliases like `KS-42`.
- Multiple-case selection should not include name/village/bank.

### IVR recommendation

Official agri services support the IVR recommendation:

- mKisan: SMS and Voice advisories, Pull SMS, IVRS, multiple languages. [S-UX-016], [S-UX-017]
- Kisan Call Centre: toll-free phone support in 22 local languages, expert escalation. [S-UX-018]
- Bhashini: voice-first multilingual AI positioning. [S-UX-019]

Design implication: Kisan Sahayak should not wait for a future voice channel. The Wave 1 MVP should at least specify IVR, and the build can simulate or implement a minimal Exotel/Twilio-style DTMF flow.

## Decisions Made

| decision_id | decision | basis | confidence | consequence |
|---|---|---|---|---|
| D-SMS-001 | SMS is companion channel, not primary product channel. | C-SMS-008, C-SMS-014, C-SMS-016 | SUPPORTED | Main diagnosis remains web/assisted/IVR; SMS carries reminders/checklists. |
| D-SMS-002 | Use numeric command grammar for MVP. | C-UX-103 | SUPPORTED | Less freeform AI; more robust parsing. |
| D-SMS-003 | MVP language scope is English + Roman Hindi. | C-SMS-008, C-UX-102 | SUPPORTED | Avoid segment explosion and unreviewed translations. |
| D-SMS-004 | Never collect sensitive identifiers over SMS. | Protocol boundary + C-SMS-016 | VERIFIED as boundary | Add sensitive-input block response. |
| D-SMS-005 | Include STOP, HELP, MENU, CALL in grammar. | C-SMS-005, C-UX-104 | SUPPORTED | Application suppression and voice handoff. |
| D-SMS-006 | Production outbound SMS must be template-catalog driven. | C-SMS-001, C-SMS-007 | VERIFIED/SUPPORTED | LLM cannot freeform-send SMS. |
| D-SMS-007 | Build or simulate IVR as MVP companion. | C-SMS-014, C-SMS-015, C-UX-106 | SUPPORTED | Helps low-literacy/language-heavy users. |
| D-SMS-008 | Real-phone hackathon demo should be allowlisted and synthetic. | Protocol boundary + provider constraints | VERIFIED as safety | Avoid sending to real farmers or appearing official. |

## Proposed Technical Notes

### Minimal event schema

```text
SmsMessage
  id
  provider
  providerMessageId
  caseId
  phoneHash
  direction
  templateId
  renderedBodyHash
  segmentCount
  status
  errorCode
  createdAt
  updatedAt

SmsWebhookEvent
  id
  provider
  providerEventId
  providerMessageId
  eventType
  rawPayloadHash
  receivedAt
  processedAt
  idempotencyStatus

SmsSession
  id
  phoneHash
  caseId
  language
  state
  expiresAt
  lastInboundAt
  lastOutboundAt

SmsConsent
  phoneHash
  optInStatus
  optInSource
  optInAt
  optOutAt
  suppressionReason
```

### State model

```text
outbound: queued -> submitted -> sent_to_carrier -> delivered
outbound: queued -> submitted -> failed
outbound: queued -> submitted -> undelivered
inbound: received -> parsed -> applied | ambiguous | blocked | unknown
```

Monotonic rule: `delivered` cannot be downgraded by late `sent`.

### SMS parser priority

```text
1. STOP/START/HELP/CALL/MENU
2. sensitive identifier detection
3. current-state numeric commands
4. confirmation commands YES/NO/DONE
5. keyword intents
6. ambiguous
7. unknown
```

### Sensitive input refusal

Draft:

```text
KS demo: Please do not send Aadhaar, bank, OTP or real PM-KISAN details by SMS. Reply MENU for demo options or CALL for voice help. Not official.
```

## Demo Feasibility Notes

### Real-phone path

Best case:

- Use provider that supports India inbound SMS webhook.
- Preconfigure callback URL through public HTTPS tunnel or deployed app.
- Use allowlisted team-owned phones.
- Use only synthetic content.
- Show provider webhooks in message ledger.

Risks:

- DLT registration/provisioning lead time.
- Sender ID approval.
- Provider account restrictions.
- Inbound SMS availability on chosen route.
- Demo-day carrier delay.

### Simulated path

If real-phone setup is blocked:

- Use provider sample payloads.
- Add web app SMS simulator.
- Replay inbound/status callbacks.
- Send zero real SMS or only one compliant outbound test to a team phone.

This remains valid if labeled `SYNTHETIC SMS SIMULATOR`.

## UX Notes

### Good SMS copy

```text
KS demo menu: 1 payment stopped, 2 eKYC, 3 bank Aadhaar, 4 land status, CALL voice, STOP stop. Not official.
```

Why good:

- One segment.
- Numeric choices.
- Includes CALL and STOP.
- Says not official.
- No IDs.

### Bad SMS copy

```text
Your PM-KISAN status indicates that your Aadhaar seeded bank account and official beneficiary registration may be incomplete; please send your Aadhaar, bank passbook number, and PM-KISAN registration ID so we can check and restore payment.
```

Why bad:

- Too long.
- Collects prohibited sensitive data.
- Sounds official.
- Promises checking/restoration.
- Not DLT-template safe.

## Limitations And Open Questions

Limitations:

- Provider capabilities are account-specific and can change.
- DLT legal classification for Kisan Sahayak service messages needs counsel.
- Public sources do not authorize independent PM-KISAN-related production messaging.
- Hindi/regional templates need native-speaker review.
- No user testing has been performed.

Open questions for builder:

- Which provider will be used for SMS?
- Is inbound SMS required in the demo?
- Is DLT registration available?
- Which state/language should production target first?
- Will IVR be real or simulated?
- Who reviews translated templates?

## Final Recommendation

Build Wave 1 SMS as:

```text
template-driven SMS + inbound numeric commands + webhook ledger + STOP/HELP/CALL + IVR handoff
```

Do not build:

```text
freeform AI SMS chatbot + real PM-KISAN identifiers + official-looking sender + live government integration
```

The product story is stronger if SMS is honest about its limits: it gives the farmer a saved, low-bandwidth next step, while IVR or assisted web handles the explanation.
