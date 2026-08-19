# SMS Feasibility

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Required disclosure: Independent hackathon prototype - not an official government service.

## Executive Conclusion

SMS is feasible as a Kisan Sahayak support channel, but not as the only production channel. It is strongest for short reminders, status nudges, saved next-action instructions, and fallback after a web/WhatsApp/IVR interaction. It is weak for rich diagnosis, document review, long explanations, and nuanced multilingual conversation.

For a hackathon, a real-phone SMS demo is feasible if it uses a provider account, a registered/test sender route, a public webhook URL, synthetic phone numbers/personas where possible, and visibly synthetic content. The demo should not send real PM-KISAN lookalike official notices, should not collect Aadhaar, bank, OTP, or registration identifiers, and should show all government data as MOCKED.

For production in India, domestic A2P SMS requires DLT entity/header/template compliance, exact template matching, correct message category, consent/preference handling, CTA/URL whitelisting, delivery-report processing, idempotent webhook handling, rate limits, opt-out/help support, and abuse controls. Two-way SMS is provider- and route-dependent: some providers document incoming SMS webhooks; others explicitly do not support two-way SMS in India.

Recommendation: build SMS as a low-bandwidth companion channel, not the primary UX. Pair it with an IVR MVP because Indian public agriculture precedent already combines SMS, Pull SMS, USSD, IVRS, and call centres for farmers; voice covers low-literacy, shared-device, and regional-language realities better than text alone.

## Scope

This file evaluates SMS as a product channel for Kisan Sahayak:

- Two-way SMS, inbound/outbound provider/webhook architecture.
- GSM-7/UCS-2 segments, multipart ordering, Hindi/regional-language implications.
- Sender IDs, short codes, long codes, and India route behavior.
- DLT, message categories, consent, opt-out, and regulatory constraints.
- Delivery reports, retries, duplicate/delayed messages, identity/session, rate limiting, abuse prevention.
- Real-phone hackathon demo feasibility versus production readiness.
- IVR MVP recommendation.

Out of scope: live PM-KISAN integration, real beneficiary lookup, real government submission, OTP/eKYC, Aadhaar, bank/NPCI/PFMS data, scraping live portals, or authoritative eligibility decisions.

## Source Register

| source_id | title / URL | type / tier | date | access date | locator | limitation |
|---|---|---|---|---|---|---|
| S-SMS-001 | TRAI, "Advice to Senders/Telemarketers" https://www.trai.gov.in/advice-to-senders | Official regulator / Tier 1 | Page current as accessed | 2026-08-18 | Regulatory requirements, FAQ on DLT/header/service message | High-level web guidance, not full regulation text |
| S-SMS-002 | TRAI, TCCCPR 2018 PDF https://trai.gov.in/sites/default/files/2025-01/RegulationUcc19072018.pdf | Official regulation / Tier 1 | 2018-07-19 | 2026-08-18 | Definitions; CPRF/1909; preference and consent schedules | PDF extraction has formatting noise |
| S-SMS-003 | TRAI, TCCCPR 2025 amendment PDF https://www.trai.gov.in/sites/default/files/2025-02/Regulation_12022025.pdf | Official regulation amendment / Tier 1 | 2025-02-12 | 2026-08-18 | Header suffix lines 422-424; CTA scrubbing lines 474-476; opt-out lines 482-504 | Amendment text must be read with principal regulation |
| S-SMS-004 | Twilio, "India: SMS Guidelines" https://www.twilio.com/en-us/guidelines/in/sms | Provider compliance documentation / Tier 3 technical | Current as accessed | 2026-08-18 | Guidelines table; Phone Numbers & Sender ID | Vendor-specific, not legal advice |
| S-SMS-005 | AWS, "India sender ID registration process" https://docs.aws.amazon.com/sms-voice/latest/userguide/registrations-sms-senderid-india.html | Provider documentation / Tier 3 technical | Current as accessed | 2026-08-18 | Local route registration process | AWS-specific implementation |
| S-SMS-006 | AWS, "Specify Entity ID and Template ID values" https://docs.aws.amazon.com/sms-voice/latest/userguide/registrations-sms-senderid-india-specify-ids.html | Provider documentation / Tier 3 technical | Current as accessed | 2026-08-18 | API requirements and exact template warning | AWS-specific implementation |
| S-SMS-007 | AWS Messaging Blog, "Send SMS at scale using Local Routes..." https://aws.amazon.com/blogs/messaging-and-targeting/send-sms-at-scale-to-indian-recipients-using-amazon-pinpoint/ | Provider blog / Tier 3 technical | 2021-06-01 era page as accessed | 2026-08-18 | DLT categories, PEID/Template ID, template matching examples | Some category terminology may predate 2025 amendments |
| S-TECH-008 | Twilio, "How long can a message be?" https://www.twilio.com/docs/glossary/what-sms-character-limit | Provider technical docs / Tier 3 technical | Modified 2025-12-09 per page metadata | 2026-08-18 | SMS message length and character encoding | General SMS source, not India-specific |
| S-TECH-009 | Twilio, "Track the Message Status of Outbound Messages" https://www.twilio.com/docs/messaging/guides/track-outbound-message-status | Provider technical docs / Tier 3 technical | Current as accessed | 2026-08-18 | StatusCallback; MessageStatus; out-of-order callback warning | Twilio-specific event model |
| S-TECH-010 | Twilio, "Incoming message webhook request" https://www.twilio.com/docs/messaging/guides/webhook-request | Provider technical docs / Tier 3 technical | Modified 2026-03-09 per page metadata | 2026-08-18 | Incoming webhook parameters | Twilio-specific and not India route guarantee |
| S-TECH-011 | SMPP v3.4 implementation guide for GSM/UMTS http://opensmpp.org/specs/smppv34_gsmumts_ig_v10.pdf | Protocol implementation guide / Tier 3 technical | 2002 | 2026-08-18 | UDH lines 351-359; SAR params lines 389-393 | Old protocol guide but stable SMS mechanics |
| S-SMS-012 | Plivo, "SMS Coverage - India" https://www.plivo.com/sms/coverage/in/ | Provider coverage page / Tier 3 technical | Current as accessed | 2026-08-18 | Two-way SMS not supported; ILDO and domestic DLT notes | Vendor-specific and may change |
| S-SMS-013 | Exotel, "Interactive SMS with Custom UI" https://developer.exotel.com/docs/use-cases/interactive-sms | Provider docs / Tier 3 technical | Current as accessed | 2026-08-18 | Sends SMS, DLT parameters, incoming SMS webhooks | Example docs; production onboarding still required |
| S-SMS-014 | Exotel, "Webhooks & Callbacks" https://developer.exotel.com/docs/references/webhooks | Provider docs / Tier 3 technical | Current as accessed | 2026-08-18 | 200 within 15 seconds, retry, idempotency, SMS delivery callback | Vendor-specific |
| S-SMS-015 | Exotel, "Sender ID (Header)" https://developer.exotel.com/docs/sms-support/sender-id | Provider docs / Tier 3 technical | Current as accessed | 2026-08-18 | Sender ID/header format and DLT mapping | Vendor-specific interpretation |
| S-UX-016 | PIB, "m-KISAN PORTAL" https://www.pib.gov.in/newsite/PrintRelease.aspx?relid=191123 | Official government / Tier 1 | 2019-07-02 | 2026-08-18 | mKisan SMS/voice/Pull SMS/IVRS; 12 languages; SMS volume | Older stats, but useful precedent |
| S-UX-017 | PIB Factsheet on mKisan https://www.pib.gov.in/FactsheetDetails.aspx?Id=148601 | Official government / Tier 1 | 2021 factsheet as accessed | 2026-08-18 | More than 5 crore farmers; Pull SMS; IVRS; voice | Web factsheet date not explicit in extract |
| S-UX-018 | Kisan Call Centre about page https://www.dackkms.gov.in/account/aboutus.aspx | Official government / Tier 1 | Current as accessed | 2026-08-18 | Toll-free KCC, 22 local languages, 6am-10pm, expert escalation | Agriculture advisory context, not PM-KISAN status service |
| S-UX-019 | Bhashini about page https://bhashini.gov.in/about-bhashini | Official government / Tier 1 | Current as accessed | 2026-08-18 | Voice-first multilingual AI; bridging literacy/language/digital divides | General language infrastructure, not SMS-specific |
| S-UX-020 | IAMAI/Kantar Internet in India 2025 press release https://www.indiadigitalsummit.in/wp-content/uploads/2026/01/Internet-in-India-2025-Press-Release-Final.pdf | Industry research / Tier 3 | 2026-01-29 | 2026-08-18 | 958m active internet users; 57% rural; shared devices | Press release, not full report |
| S-SMS-021 | MeitY Mobile Seva ESMS https://services.mgov.gov.in/ and https://mgov.gov.in/RegisterPushService | Official government platform docs / Tier 1 | Current as accessed | 2026-08-18 | SMS/IVRS government delivery; DLT endpoint parameters | For departments, not a public hackathon API |
| S-SMS-022 | Exotel, "IVR Setup Guide" https://developer.exotel.com/docs/call-support/call-features/ivr-setup | Provider docs / Tier 3 technical | Current as accessed | 2026-08-18 | DTMF menu, timeout, invalid input, retries, fallback, human option | Vendor-specific |

## Claim Register

| claim_id | exact claim | class | confidence | source_id | locator | limitation / contradiction | implementation consequence |
|---|---|---|---|---|---|---|---|
| C-SMS-001 | Principal entities sending bulk/commercial SMS in India must complete PE registration, header assignment, content-template registration, PE/header/content transmission, and consent steps where applicable. | OFFICIAL_FACT | VERIFIED | S-SMS-001 | "Regulatory requirements to be fulfilled by Principal Entities" | High-level guidance; use full regulation for legal review | Production must budget DLT onboarding before SMS launch. |
| C-SMS-002 | Commercial communication may only be sent using registered headers assigned to the sender. | OFFICIAL_FACT | VERIFIED | S-SMS-001, S-SMS-002 | TRAI FAQ "Whether header registration is mandatory"; TCCCPR reg. 10 | Applies to commercial communication | Do not design production SMS as ad hoc from arbitrary phone numbers. |
| C-SMS-003 | 2025 TRAI amendment requires header formats/suffixes that identify Promotional, Service, Transactional, and Government messages using -P, -S, -T, and -G. | OFFICIAL_FACT | VERIFIED | S-SMS-003 | Lines 422-424 | Header implementation details may be handled by operator/provider | Templates and sender identity must be category-aware. |
| C-SMS-004 | Messages containing URLs/APKs/OTT links/callback numbers are subject to secure scrubbing using whitelisted sender-uploaded data. | OFFICIAL_FACT | VERIFIED | S-SMS-003 | Lines 474-476 | Exact operational rollout depends on access provider | SMS should avoid links in MVP or use pre-approved branded links in production. |
| C-SMS-005 | Customers can register/change preferences and opt out through 1909/IVRS/SMS/USSD/app/web mechanisms, and 2025 schedules retain FULLY BLOCK/BLOCK PROMO options. | OFFICIAL_FACT | VERIFIED | S-SMS-002, S-SMS-003 | TCCCPR CPRF lines 139-143; amendment lines 482-504 | Applies to commercial communication categories | Product must support STOP/HELP and maintain suppression lists, even if some service messages are not promotional. |
| C-SMS-006 | Service messages can be based on inferred consent when arising from the customer's action or relationship and not promotional. | OFFICIAL_FACT | SUPPORTED | S-SMS-001, S-SMS-002 | TRAI FAQ "Service message"; TCCCPR definitions | Exact Kisan Sahayak classification requires legal review because prototype is not official PM-KISAN | Treat Kisan Sahayak reminders as user-initiated service support only after explicit opt-in. |
| C-SMS-007 | Domestic SMS local routes in India require DLT Entity ID and Template ID; message body must match the registered template exactly or carriers may reject/block it. | SECONDARY_EVIDENCE | SUPPORTED | S-SMS-005, S-SMS-006, S-SMS-007 | AWS docs "Specify Entity ID and Template ID"; AWS blog template matching examples | Provider documentation, not regulator wording | Production content must be template-first, not freeform LLM-generated SMS. |
| C-SMS-008 | Standard SMS length is 160 GSM-7 characters or 70 UCS-2 characters; multipart messages use 153 GSM-7 or 67 UCS-2 characters per segment because of metadata. | SECONDARY_EVIDENCE | SUPPORTED | S-TECH-008 | Twilio "SMS message length and character encoding" | General SMS behavior; carrier/provider billing may vary | Hindi/regional scripts sharply reduce payload; keep instructions under one segment or plan cost. |
| C-SMS-009 | User Data Headers/SAR parameters carry reference, total-segment, and sequence information for concatenated SMS reassembly. | SECONDARY_EVIDENCE | SUPPORTED | S-TECH-011 | Lines 351-359 and 389-393 | Old implementation guide but stable mechanism | Backend must not assume one user-visible SMS equals one provider event or one billable unit. |
| C-SMS-010 | Status callbacks/delivery receipts are asynchronous, can include failure codes, and may arrive out of order. | SECONDARY_EVIDENCE | SUPPORTED | S-TECH-009, S-SMS-014 | Twilio lines 91-96, 168-172; Exotel best practices | Provider-specific; not all routes provide all DLR states | Store monotonic message state, not "last callback wins." |
| C-SMS-011 | Exotel documents SMS delivery callbacks, incoming SMS reply webhooks, DLT Entity ID/Template ID fields, and idempotency guidance. | SECONDARY_EVIDENCE | SUPPORTED | S-SMS-013, S-SMS-014 | Interactive SMS sections; Webhooks best practices | Requires provider onboarding and real account | Feasible real-phone two-way demo path if account and sender setup are ready. |
| C-SMS-012 | Plivo documents that two-way SMS is not supported for India on its coverage page. | SECONDARY_EVIDENCE | SUPPORTED | S-SMS-012 | "SMS Coverage - India" table | Vendor-specific; other providers differ | Do not promise two-way SMS generically; choose provider based on inbound support. |
| C-SMS-013 | Twilio India guidance says two-way SMS is supported, long codes are not supported domestically, short codes are supported, domestic alphanumeric sender IDs require registration, and provisioning can take days/weeks. | SECONDARY_EVIDENCE | SUPPORTED | S-SMS-004 | Guidelines table; sender ID tables | Vendor-specific and not legal advice | Hackathon with branded domestic sender may be blocked by lead time. |
| C-SMS-014 | mKisan and Kisan Call Centre show official Indian agriculture precedent for combining SMS, voice, Pull SMS, USSD, IVRS, and local-language telephone support. | OFFICIAL_FACT | VERIFIED | S-UX-016, S-UX-017, S-UX-018 | PIB mKisan; KCC about page | Agriculture advisory precedent, not PM-KISAN payment rescue | IVR should be part of MVP recommendation, not a later afterthought. |
| C-SMS-015 | Bhashini positions voice-first multilingual AI as a way to bridge literacy, language, and digital divides. | OFFICIAL_FACT | SUPPORTED | S-UX-019 | Bhashini about page | General platform claim, not specific integration approval | Voice and local-language prompts are strategically aligned with Indian public-service inclusion. |
| C-SMS-016 | Rural digital access is large but shared-device usage remains meaningful; IAMAI/Kantar press release reports 958m active internet users, 57% rural, and 18% shared-device usage with nearly 80% of shared-device users rural. | SECONDARY_EVIDENCE | SUPPORTED | S-UX-020 | Press release summary | Industry press release; not SMS-specific | Phone-number identity and privacy design must account for shared phones. |
| C-SMS-017 | Mobile Seva provides official precedent for government SMS/IVRS delivery and an HTTP POST SMS gateway with DLT template parameters for departments. | OFFICIAL_FACT | SUPPORTED | S-SMS-021 | RegisterPushService endpoint and parameters | Departmental service, not public startup API | Future authorized production integration may use official government channels, but prototype cannot. |

## Product Feasibility

### What SMS can do well

SMS can support Kisan Sahayak in these roles:

- A low-bandwidth reminder: "Your next action is bank Aadhaar mapping. Carry passbook and Aadhaar-linked mobile if available."
- A saved checklist: the farmer can show it to a CSC, bank correspondent, family helper, or local office.
- A re-entry channel: "Reply 1 for eKYC, 2 for bank, 3 for land, HELP for call."
- A status notification: "Your synthetic case moved from NEEDS_EKYC to WAITING_BANK."
- A fallback from richer channels when internet is unavailable.

### What SMS should not do alone

SMS is a poor primary surface for:

- Explaining multiple PM-KISAN blockers in detail.
- Reading status screenshots or documents.
- Handling freeform multilingual text robustly across scripts/transliteration.
- Collecting sensitive identifiers.
- Making official-sounding claims about eligibility or payment release.
- Filing grievances or interacting with government systems.

### Channel recommendation

Use SMS as a companion channel:

```text
Web / assisted UI / IVR
  -> creates synthetic case
  -> chooses language
  -> records explicit opt-in
  -> sends short SMS checklist or reminder
  -> inbound SMS maps to command grammar
  -> complex/ambiguous messages route to IVR or human review
```

Production should not depend on a pure SMS chatbot as the main experience. SMS is valuable precisely because it is limited: it forces short, auditable, template-approved, low-risk messages.

## India Regulatory And Sender Identity Constraints

### DLT implications

Production SMS must be designed around DLT from day one:

1. Register the principal entity.
2. Register headers/sender IDs.
3. Register content templates.
4. Register consent templates where needed.
5. Bind PE to telemarketer/provider where applicable.
6. Pass Entity ID and Template ID on each domestic-route send.
7. Keep message bodies exactly aligned to approved templates.
8. Whitelist URLs/callback numbers where required.
9. Respect preferences, consent, complaints, opt-out, and DND category handling.

Implementation consequence: the LLM cannot freely write outbound production SMS. It can propose text to an internal tool, but the send layer must choose from pre-approved templates and fill bounded variables.

### Message categories

Kisan Sahayak should treat its production messages as user-initiated service support unless legal review says otherwise. Examples:

- Likely service-support messages after explicit opt-in: case reminders, saved checklist, "reply HELP", "your synthetic/authorized case has a pending task."
- Not acceptable as service support: fundraising, political content, promotional claims, "official PM-KISAN money is approved", or messages mixing welfare recovery support with unrelated offers.
- Transactional/OTP route should not be used unless the provider/legal route specifically supports the use case. AWS documentation describes transactional SMS narrowly for OTP/financial contexts, and provider interpretations differ.

Implementation consequence: keep separate template sets for `KS_SMS_SERVICE`, `KS_SMS_HELP`, `KS_SMS_OPT_OUT`, and `KS_SMS_DEMO`.

### Sender ID, short code, and long code

Observed provider evidence is not uniform:

- Twilio India guidance says two-way SMS is supported, domestic alphanumeric sender IDs require DLT registration, domestic long codes are not supported, short codes are supported, and dynamic/numeric sender IDs may be overwritten on some routes. [S-SMS-004]
- Plivo India coverage says two-way SMS is not supported. [S-SMS-012]
- Exotel documents interactive SMS workflows with incoming webhooks and DLT parameters. [S-SMS-013]
- Textlocal/Karix public material indicates inbound long-code/keyword and two-way options, but onboarding and DLT details must be verified before production.

Implementation consequence: "SMS supports replies" is not a universal India product assumption. It is a provider procurement requirement.

### Opt-out and help

Even where a message is service-like, Kisan Sahayak should implement:

- `STOP`: suppress non-essential messages for that phone number.
- `START`: re-enable only after explicit user action and applicable consent handling.
- `HELP`: return a short safety/help response and IVR/call option.
- Internal suppression list keyed by normalized MSISDN and reason.
- Per-message disclosure when space allows: "Not official. Reply STOP."

Promotional opt-out via 1909 is an operator/regulatory layer; Kisan Sahayak still needs its own application-level suppression because users will reply directly to the service.

## Encoding, Language, And Segments

### Segment rules

SMS segment economics matter:

- GSM-7 single segment: 160 characters.
- GSM-7 multipart: 153 characters per segment.
- UCS-2 single segment: 70 characters.
- UCS-2 multipart: 67 characters per segment.
- One non-GSM character can force UCS-2 encoding.

For Hindi and most Indian scripts, assume UCS-2. A one-segment Devanagari Hindi SMS must fit roughly 70 characters, which is too short for most government recovery instructions. Transliteration in GSM-7 can carry more content, but has comprehension and ambiguity costs.

### Hindi, regional language, and transliteration implications

Design implications:

- Offer script choice: "Hindi script" versus "Hinglish / Roman Hindi" versus English.
- Keep every outbound SMS to one idea and one action.
- Prefer numbered commands over freeform replies.
- Avoid curly quotes, emojis, special punctuation, and invisible Unicode characters in templates.
- Use controlled vocabulary for PM-KISAN concepts: eKYC, bank Aadhaar mapping, land seeding, status, grievance.
- For regional languages, production requires vetted human translation or reliable domain-tuned translation, not raw model output.
- For mixed-language farmer input, normalize common variants: "kyc", "ekyc", "e kyc", "bank", "paisaa", "paisa", "zameen", "land".

### Multipart ordering and cost

Concatenated SMS uses metadata so a handset can reassemble segments in order, but each segment is still transmitted and billed separately. If one segment is delayed or lost, the user experience can degrade. The app should:

- Keep critical messages to one segment whenever possible.
- Never split commands across segments.
- Put the action first and context second.
- Track `num_segments`/provider units for cost and debugging.
- Treat provider delivery events as per-message lifecycle events, not proof that the user read the complete content.

## Reference Architecture

### Outbound SMS

```text
Kisan Sahayak app
  -> notification decision service
  -> template renderer (approved template + bounded variables)
  -> consent/preference/suppression check
  -> rate limiter and abuse rules
  -> SMS provider API
      - to
      - from/header
      - body
      - DLT Entity ID
      - DLT Template ID
      - status callback URL
  -> message ledger
  -> delivery callback webhook
  -> message state machine
```

### Inbound SMS

```text
Farmer phone
  -> short code / long code / provider inbound route
  -> provider incoming webhook
  -> signature/source validation
  -> idempotency check by provider message ID
  -> normalize MSISDN and text
  -> session resolver
  -> command parser
  -> policy/safety filter
  -> case workflow event
  -> response template selection
  -> outbound SMS send
```

### Required data stores

- `sms_contact`: normalized phone, language, opt-in state, opt-out state, consent timestamp, source.
- `sms_session`: phone, case ID, current state, expires at, last inbound/outbound IDs.
- `sms_message`: provider SID, direction, body template ID, rendered body hash, segment count, status, error code, timestamps.
- `sms_webhook_event`: raw event hash, provider, event ID, received at, processed at, idempotency result.
- `sms_rate_limit`: phone/IP/provider counters and violation state.
- `sms_suppression`: phone, reason, effective date, source (`STOP`, admin, abuse, consent revoked).

## Delivery Reports, Retries, And Failure Handling

### Delivery states

Normalize provider statuses into Kisan Sahayak states:

```text
KS_SMS_QUEUED
KS_SMS_SUBMITTED
KS_SMS_SENT_TO_CARRIER
KS_SMS_DELIVERED
KS_SMS_UNDELIVERED
KS_SMS_FAILED
KS_SMS_BLOCKED_DLT
KS_SMS_BLOCKED_DND
KS_SMS_EXPIRED
KS_SMS_UNKNOWN
```

Do not update states using "last callback wins." Status callbacks may arrive out of order. Use a monotonic state rank plus provider event timestamp where reliable:

```text
queued < submitted < sent_to_carrier < delivered
queued < submitted < failed
queued < submitted < undelivered
```

If a late `sent` callback arrives after `delivered`, retain `delivered` and store the late event for audit.

### Retries

Retry policy:

- Retry provider API network failures with exponential backoff and idempotency key.
- Do not retry DLT/template/category failures until template configuration is fixed.
- Do not retry STOP/opted-out contacts for non-essential messages.
- Do not blindly retry `failed-dnd` or equivalent.
- For `undelivered`, send at most one retry after a delay if the message is time-sensitive and legally allowed.
- For critical case support, fall back to IVR or manual callback instead of repeated SMS.

### Duplicate and delayed messages

Controls:

- Deduplicate inbound webhooks by provider message ID (`MessageSid`, `SmsSid`, or equivalent) plus direction.
- Deduplicate outbound sends by semantic key: `case_id + template_id + action_id + date_bucket`.
- Add a short "already handled" response when a user repeats a command inside a session.
- Store all raw events for audit but process each event exactly once.
- Use queues for webhook processing; acknowledge provider webhook quickly.

## Identity, Session, Rate Limiting, And Abuse Prevention

### Identity model

Phone number is a weak identifier:

- Phones may be shared within a family.
- A helper, CSC operator, or relative may hold the phone.
- SIM ownership may not match beneficiary identity.
- A phone number can be recycled.
- SMS content can be read by anyone with device access.

Therefore SMS must not expose sensitive details. It can identify a synthetic or authorized case with a short non-sensitive alias such as `KS-42`, not Aadhaar, bank, PM-KISAN registration, or OTP.

### Session model

Use short-lived SMS sessions:

- Session starts only after explicit opt-in or user inbound message.
- Session expires after inactivity, e.g. 30 minutes for commands and 7 days for reminders.
- High-risk actions require confirmation: "Reply YES to save reminder. Reply NO to cancel."
- Ambiguous phone numbers with multiple cases require non-sensitive selection: "Reply 1 for case ending A7, 2 for case ending B3."

### Rate limits

Suggested baseline:

- Max 5 inbound commands per phone per 5 minutes before slow mode.
- Max 3 outbound non-critical replies per conversation turn.
- Max 10 outbound messages per phone per day during prototype.
- Max 1 reminder per case per day unless user requests more.
- Lock or human-review repeated abuse keywords, injection attempts, or high-volume unknown commands.

### Abuse and fraud prevention

Risks:

- Users may think the prototype is official.
- Attackers can trigger messages to arbitrary numbers.
- SMS can be used for phishing if links or official-looking language are careless.
- Reply parsing can be abused with prompt injection text.

Controls:

- Always include the independent-prototype disclosure in onboarding and key templates.
- No government logos, official sender IDs, or `GOVT`-like headers unless authorized.
- Do not include payment links.
- Do not request Aadhaar, PAN, bank account, OTP, password, or real PM-KISAN registration ID.
- For hackathon, use allowlisted demo phone numbers.
- Use provider webhook signature/source validation where available.
- Treat inbound content as untrusted text; never pass raw SMS directly to an LLM without sanitization and policy checks.

## Hackathon Demo Feasibility

### Feasible real-phone demo

A real-phone SMS demo is feasible if:

- The provider account already supports India SMS and inbound webhooks.
- The demo uses an approved/test sender path or provider sandbox where available.
- The phone numbers are team-owned/consented allowlist numbers.
- All content is synthetic and clearly not official.
- The message grammar is short and template-like.
- The backend has public HTTPS webhook URLs.
- DLT/provider setup is not left until demo day.

Demo path:

```text
1. Web app creates SYNTH-PMK-001.
2. User opts into SMS on a team-owned phone.
3. App sends: "KS demo: Case KS-42 needs eKYC. Reply 1 done, 2 help, STOP stop. Not official."
4. User replies "2".
5. Inbound webhook creates SMS_RECEIVED.
6. App returns a one-segment help response and updates the case timeline.
7. Delivery callbacks update the message ledger.
```

### Feasible simulated demo

If DLT/provider timing blocks real India SMS, use:

- Provider webhook simulator.
- Local "phone" panel in the web app.
- Twilio/Exotel sample payload replay.
- A single real outbound SMS only if compliant.
- A QR code to open the mock SMS conversation.

This is acceptable for a hackathon if the UI labels it `SYNTHETIC SMS SIMULATOR` and the architecture diagram shows the future provider/DLT path.

### Not feasible or not safe for hackathon

Do not attempt:

- Registering as a government-like sender.
- Sending to real farmers.
- Collecting real PM-KISAN identifiers.
- Using PM-KISAN branding.
- Automating live portals.
- Promising payment release.
- Freeform LLM-generated SMS bodies on a production route.

## Production Readiness Checklist

Before production:

- Legal review for message classification, consent, data protection, and opt-out.
- DLT entity/header/template approval.
- PE-telemarketer binding and provider route verification.
- Template registry with version control.
- Consent and suppression service.
- Delivery receipt normalization and monitoring.
- Idempotent inbound and status webhooks.
- Rate limits and abuse monitoring.
- Data retention and deletion policy.
- Translation review for each supported language.
- Human escalation and IVR fallback.
- Explicit official-integration agreements before any real PM-KISAN, bank, NPCI, PFMS, DigiLocker, or government API use.

## IVR MVP Recommendation

Build a minimal IVR alongside SMS, not after it.

Rationale:

- Official agriculture services already use voice and IVR with SMS/Pull SMS/USSD. mKisan provides SMS and voice advisories, Pull SMS, and IVRS; Kisan Call Centres answer farmers in 22 local languages. [S-UX-016], [S-UX-017], [S-UX-018]
- Voice handles semi-literate users and language diversity better than typed SMS.
- IVR lets a farmer choose from 3-5 keypad options without composing a message.
- SMS remains useful after the call as a saved checklist.

MVP IVR:

```text
Greeting:
  "Kisan Sahayak demo. Not an official government service."

Language:
  Press 1 Hindi
  Press 2 English
  Press 3 local demo language

Main:
  Press 1 if PM-KISAN payment stopped
  Press 2 for eKYC help
  Press 3 for bank Aadhaar mapping help
  Press 4 for land status help
  Press 0 for human/demo operator

Fallback:
  Repeat once on timeout/invalid
  Then offer SMS checklist or voicemail/callback
```

Do not make IVR a deep maze. Provider docs recommend short menus, 2-3 retries, a timeout fallback, and a human option. [S-SMS-022]

## Open Questions

- Which provider will be used for the hackathon: Exotel, Twilio, Textlocal, Karix, AWS, or simulated?
- Is there an Indian legal entity / DLT registration available, or only a demo/sandbox route?
- Which languages are in scope for demo: Hindi + English only, or one regional language?
- Will the demo require real inbound SMS, or is a simulated inbound panel acceptable?
- Will IVR be real-phone or simulated?

## Limitations

- This is public-source desk research, not legal advice.
- Provider capabilities change frequently and depend on account, route, country, and onboarding status.
- DLT rules require operational/legal confirmation before production.
- SMS delivery is not guaranteed and DLR semantics vary by provider/carrier.
- Public sources do not establish that Kisan Sahayak may send real PM-KISAN-related service messages without authorization; production must be reviewed and authorized.
