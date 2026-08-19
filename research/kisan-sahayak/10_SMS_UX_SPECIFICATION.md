# SMS UX Specification

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Required disclosure: Independent hackathon prototype - not an official government service.

## UX Position

SMS should be a command-and-checklist channel for Kisan Sahayak, not a freeform AI chat channel.

The best SMS experience is:

- Short.
- Explicitly synthetic/not official.
- Template-driven.
- One action per message.
- Replyable with numbers or simple keywords.
- Safe on shared phones.
- Easy to hand off to IVR, web, or a helper.

Do not ask farmers to type long descriptions over SMS. Use SMS to keep them oriented between richer interactions.

## Source And Claim Basis

This specification uses the feasibility source register in `09_SMS_FEASIBILITY.md`. Key source IDs:

- S-SMS-001: TRAI Advice to Senders.
- S-SMS-002: TRAI TCCCPR 2018.
- S-SMS-003: TRAI TCCCPR 2025 amendment.
- S-TECH-008: Twilio SMS segment length.
- S-TECH-009: Twilio outbound status callbacks.
- S-TECH-010: Twilio incoming webhook parameters.
- S-SMS-013: Exotel interactive SMS.
- S-SMS-014: Exotel webhooks and callbacks.
- S-SMS-015: Exotel sender ID/header.
- S-SMS-022: Exotel IVR setup guide.
- S-UX-016: PIB mKisan portal.
- S-UX-017: PIB mKisan factsheet.
- S-UX-018: Kisan Call Centre official source.
- S-UX-019: Bhashini official source.
- S-UX-020: IAMAI/Kantar Internet in India 2025 press release.

| claim_id | exact claim | class | confidence | source_id | locator | limitation | UX consequence |
|---|---|---|---|---|---|---|---|
| C-UX-001 | SMS templates in production must be pre-approved and exact enough to pass DLT/template scrubbing. | DESIGN_DECISION from OFFICIAL_FACT/SECONDARY_EVIDENCE | SUPPORTED | S-SMS-001, S-SMS-006, S-SMS-007 | TRAI sender requirements; AWS exact template warnings | Legal/provider validation required | UX copy must be a template catalog, not freeform generated text. |
| C-UX-002 | Hindi and other Indian scripts can force UCS-2, reducing a single SMS to about 70 characters. | SECONDARY_EVIDENCE | SUPPORTED | S-TECH-008 | SMS message length and encoding | General SMS behavior | Local-language SMS must be much shorter or transliterated. |
| C-UX-003 | Inbound SMS webhooks and delivery callbacks can be used to build conversations where provider support exists, but duplicate/out-of-order callbacks must be handled. | SECONDARY_EVIDENCE | SUPPORTED | S-TECH-009, S-TECH-010, S-SMS-013, S-SMS-014 | Webhook/status callback docs | Provider-specific | UX must tolerate delayed, duplicate, and missing replies. |
| C-UX-004 | Official agriculture mobile services have used SMS, voice, Pull SMS, USSD, and IVRS for farmer communication. | OFFICIAL_FACT | VERIFIED | S-UX-016, S-UX-017 | PIB mKisan release/factsheet | Advisory precedent, not PM-KISAN payment workflow | Kisan Sahayak should include IVR and SMS rather than pure SMS. |
| C-UX-005 | Kisan Call Centres answer farmer queries by phone in 22 local languages and escalate to experts. | OFFICIAL_FACT | VERIFIED | S-UX-018 | KCC about page | Agriculture advisory, not Kisan Sahayak | Human/voice fallback is culturally and operationally credible. |
| C-UX-006 | Bhashini frames voice-first multilingual AI as bridging literacy, language, and digital divides. | OFFICIAL_FACT | SUPPORTED | S-UX-019 | Bhashini about page | General platform statement | Voice and local-language fallback should be a core design requirement. |
| C-UX-007 | Rural digital access and shared-device usage require caution when treating phone number as identity. | SECONDARY_EVIDENCE | SUPPORTED | S-UX-020 | IAMAI/Kantar press release | Industry press release | SMS content must be privacy-preserving and avoid sensitive identifiers. |
| C-UX-008 | TRAI/DLT consumer preference and opt-out mechanisms exist, including 1909, and product-level STOP/HELP is still needed for usability and trust. | OFFICIAL_FACT / DESIGN_DECISION | VERIFIED for regulation, SUPPORTED for UX | S-SMS-002, S-SMS-003 | TCCCPR preference/opt-out schedules | Exact legal treatment depends on message class | Every SMS session must support STOP and HELP. |
| C-UX-009 | IVR menu UX should stay shallow, handle invalid/timeout input, and offer fallback/human routing. | SECONDARY_EVIDENCE / DESIGN_DECISION | SUPPORTED | S-SMS-022 | IVR setup guide: timeout, max retries, fallback action, best practices | Provider-specific | SMS handoff should route to a simple one- or two-level IVR, not a deep phone tree. |

## UX Principles

1. Start with safety.
   Every onboarding path says: "Independent hackathon prototype - not an official government service."

2. Ask for the least possible input.
   SMS cannot safely collect Aadhaar, OTP, bank account, or real PM-KISAN identifiers.

3. Use numeric choices first.
   Numeric replies are more robust than freeform typing and work across languages.

4. Keep SMS below one segment when possible.
   If using Hindi/regional script, assume about 70 characters. If using Roman Hindi/Hinglish, keep below 160 characters.

5. Never hide uncertainty.
   Use "demo status", "based on the shown status", and "confirm on official channel" where needed.

6. Make every message useful if shown to a helper.
   The user may show the SMS to a CSC, bank, or family member. Use clear task wording.

7. Do not impersonate government.
   No official logos, no government sender names, no claims of official filing, no payment promises.

## Supported Languages

### Hackathon MVP

MVP language scope:

- English.
- Hindi in Roman transliteration.
- Optional Hindi script only for a tiny number of short templates if segment cost is acceptable.

Why not full multilingual SMS in Wave 1:

- Indian-script SMS has a 70-character single-segment limit.
- Accurate public-service vocabulary requires reviewed translation.
- Regional transliteration varies by state and user.
- Reply parsing becomes hard when the same concept is expressed in many spellings.

### Production scope

Production should support:

- English.
- Hindi script and Roman Hindi.
- One state language at launch, selected by PM-KISAN target geography.
- IVR prompts in the same language set.
- Human-reviewed template translations.
- Language preference stored per phone/case.

Production should not use raw LLM translation for outbound SMS. The model may draft candidate copy, but approved templates must be reviewed, registered, and versioned.

## Conversation Model

### States

```text
KS_SMS_NEW
KS_SMS_DISCLOSURE_SENT
KS_SMS_AWAITING_CONSENT
KS_SMS_ACTIVE
KS_SMS_AWAITING_CASE_SELECTION
KS_SMS_AWAITING_INTENT
KS_SMS_AWAITING_CONFIRMATION
KS_SMS_TASK_MARKED
KS_SMS_HELP_REQUESTED
KS_SMS_HANDOFF_IVR
KS_SMS_STOPPED
KS_SMS_EXPIRED
KS_SMS_ABUSE_LOCKED
```

### Events

```text
SMS_OPT_IN_REQUESTED
SMS_DISCLOSURE_SENT
SMS_CONSENT_RECEIVED
SMS_RECEIVED
SMS_COMMAND_PARSED
SMS_COMMAND_AMBIGUOUS
SMS_UNKNOWN_COMMAND
SMS_STOP_RECEIVED
SMS_HELP_RECEIVED
SMS_CASE_SELECTED
SMS_TASK_DONE_RECEIVED
SMS_CONFIRMATION_RECEIVED
SMS_IVR_HANDOFF_REQUESTED
SMS_SESSION_EXPIRED
SMS_RATE_LIMITED
SMS_ABUSE_DETECTED
SMS_SENT
SMS_DELIVERED
SMS_FAILED
```

### Session rules

- A session starts only after explicit opt-in or a user-initiated inbound SMS.
- A session expires after 30 minutes of no command activity.
- Reminder permissions can last longer but are stored separately.
- If the same phone maps to multiple synthetic cases, do not reveal personal details; ask user to pick a short case alias.
- All high-risk transitions require confirmation.
- STOP overrides all non-essential messaging.

## Command Grammar

### Primary command set

Commands must work in uppercase/lowercase and tolerate extra spaces.

| Command | Meaning | Allowed aliases | State effect |
|---|---|---|---|
| `1` | Main option 1 in current menu | `ONE` | Context-dependent |
| `2` | Main option 2 in current menu | `TWO` | Context-dependent |
| `3` | Main option 3 in current menu | `THREE` | Context-dependent |
| `4` | Main option 4 in current menu | `FOUR` | Context-dependent |
| `YES` | Confirm | `Y`, `HA`, `HAN`, `OK` | Confirms pending action |
| `NO` | Cancel | `N`, `NAHI` | Cancels pending action |
| `HELP` | Help menu | `MADAD`, `SAHAYATA` | `KS_SMS_HELP_REQUESTED` |
| `STOP` | Opt out | `BAND`, `UNSUBSCRIBE` | `KS_SMS_STOPPED` |
| `START` | Restart after opt-out | `SHURU` | Starts opt-in flow |
| `MENU` | Show menu | `HOME` | Returns to main menu |
| `CALL` | Request IVR/callback path | `PHONE`, `IVR` | `KS_SMS_HANDOFF_IVR` |

### Intent keywords

Freeform SMS should be treated as hints, not as final classification:

| User text contains | Normalize to | Confidence | Response |
|---|---|---|---|
| `kyc`, `ekyc`, `e kyc` | `INTENT_EKYC` | medium | Show eKYC menu and ask to confirm |
| `bank`, `npci`, `aadhaar bank`, `account` | `INTENT_BANK_MAPPING` | medium | Show bank mapping menu |
| `land`, `zameen`, `seed`, `seeding` | `INTENT_LAND_SEEDING` | medium | Show land status menu |
| `money`, `paisa`, `payment`, `installment`, `kist` | `INTENT_PAYMENT_STOPPED` | medium | Show payment stopped menu |
| `complaint`, `grievance`, `shikayat` | `INTENT_GRIEVANCE` | medium | Explain grievance packet is draft only |
| Real ID-like long number | `SENSITIVE_INPUT` | high | Refuse and delete/redact from processing |

Never use freeform intent alone to mark a real task complete.

## Safety Filters

If inbound SMS contains:

- Aadhaar-like number.
- PAN-like text.
- Bank account or IFSC-like data.
- OTP/password.
- Real PM-KISAN registration number.
- Abusive/threatening content.
- Payment demand or link request.

Response:

```text
KS demo: Please do not send Aadhaar, bank, OTP or real PM-KISAN details by SMS. Reply MENU for demo options or CALL for voice help. Not official.
```

Then:

- Redact sensitive content before storage.
- Do not send to an LLM.
- Add `SMS_SENSITIVE_INPUT_BLOCKED` audit event.

## Onboarding Flow

### Web-to-SMS opt-in

User opts in from web/app/assisted demo:

```text
KS demo: Not an official govt service. We can send synthetic PM-KISAN help SMS to this phone. Reply YES to start, NO to cancel.
```

If YES:

```text
KS demo started for case KS-42. Reply 1 payment stopped, 2 eKYC, 3 bank, 4 land, HELP, STOP. Do not send Aadhaar/OTP.
```

If NO:

```text
Cancelled. No SMS reminders will be sent. Kisan Sahayak is a demo, not an official govt service.
```

### Inbound-first user

If a user texts the service first:

```text
KS demo: Independent prototype, not official govt service. Do not send Aadhaar/bank/OTP. Reply YES for demo menu or STOP.
```

Only after YES show the menu.

## Main Menu

English/Roman Hindi one-segment target:

```text
KS demo menu: 1 payment stopped, 2 eKYC, 3 bank Aadhaar, 4 land status, CALL voice, STOP stop. Not official.
```

Hindi-script production version should be separately reviewed and may require UCS-2 segment budgeting.

## Task Menus

### Payment stopped

```text
KS demo: Payment stopped can be eKYC, bank Aadhaar, land or system wait. Reply 1 check eKYC, 2 bank, 3 land, CALL voice.
```

### eKYC

```text
KS demo: eKYC help. If demo eKYC done, reply DONE. Need steps? Reply 1 CSC, 2 face app, CALL voice. Not official.
```

### Bank Aadhaar mapping

```text
KS demo: Bank task means Aadhaar mapping/NPCI may be pending. Reply DONE after bank visit, 1 checklist, CALL voice. Not official.
```

### Land seeding

```text
KS demo: Land status may need revenue/agri office follow-up. Reply 1 checklist, DONE after visit, CALL voice. Not official.
```

### Grievance packet

```text
KS demo: We can draft a synthetic grievance packet. It is not filed. Reply YES to make draft, NO menu.
```

If YES:

```text
KS demo: Draft ready in app for case KS-42. Review before using official channels. Reply MENU or CALL. Not official.
```

## Confirmation Grammar

Use confirmation before marking task states:

User replies `DONE` after an eKYC message:

```text
KS demo: Mark eKYC task done for case KS-42? Reply YES confirm, NO cancel. Do not mark if not done.
```

After YES:

```text
KS demo: eKYC marked done in synthetic case KS-42. Next blocker: bank Aadhaar mapping. Reply 1 checklist, CALL voice.
```

After NO:

```text
No change made. Reply MENU for options.
```

## Fallback And Ambiguity Handling

### Unknown command

First unknown:

```text
KS demo: Sorry, I did not understand. Reply 1 payment, 2 eKYC, 3 bank, 4 land, HELP, CALL, STOP.
```

Second unknown in same session:

```text
KS demo: SMS works best with numbers. Reply CALL for voice help or MENU for options. Not official.
```

Third unknown:

```text
KS demo: Pausing SMS to avoid confusion. Reply MENU later or CALL for voice help.
```

### Ambiguous command

If text contains multiple possible intents:

```text
KS demo: I found more than one issue. Reply 1 eKYC, 2 bank Aadhaar, 3 land, 4 payment status, CALL voice.
```

### No active case

```text
KS demo: No active synthetic case on this phone. Start in the app or reply YES for demo menu. Not official.
```

### Multiple cases

```text
KS demo: This phone has 2 demo cases. Reply 1 for KS-42, 2 for KS-77, CALL voice.
```

Do not include names, villages, bank names, or IDs in the SMS case selector.

### Delayed reply

If session expired:

```text
KS demo: Session expired for safety. Reply MENU to restart or STOP to stop messages.
```

### Duplicate reply

If user repeats a completed command:

```text
KS demo: We already marked this task done. Next: bank Aadhaar mapping. Reply 1 checklist or MENU.
```

## Help And Stop

### HELP response

```text
KS demo help: Not official. Do not send Aadhaar/bank/OTP. Reply MENU options, CALL voice, STOP stop SMS.
```

### STOP response

```text
You are unsubscribed from Kisan Sahayak demo SMS. No more reminders. Reply START to opt in again.
```

After STOP:

- Send no non-essential messages.
- Preserve suppression record.
- Permit only START/required compliance response.

### START response

```text
KS demo: Reply YES to restart SMS help. Not official. Do not send Aadhaar/bank/OTP.
```

## Template Catalog

These are demo templates. Production requires DLT template approval and legal review.

| template_id | use | max segment target | body |
|---|---|---:|---|
| KS_SMS_DISCLOSURE_01 | opt-in | 1 GSM | `KS demo: Not an official govt service. We can send synthetic PM-KISAN help SMS to this phone. Reply YES to start, NO to cancel.` |
| KS_SMS_MENU_01 | menu | 1 GSM | `KS demo menu: 1 payment stopped, 2 eKYC, 3 bank Aadhaar, 4 land status, CALL voice, STOP stop. Not official.` |
| KS_SMS_HELP_01 | help | 1 GSM | `KS demo help: Not official. Do not send Aadhaar/bank/OTP. Reply MENU options, CALL voice, STOP stop SMS.` |
| KS_SMS_STOP_01 | opt-out | 1 GSM | `You are unsubscribed from Kisan Sahayak demo SMS. No more reminders. Reply START to opt in again.` |
| KS_SMS_SENSITIVE_01 | sensitive input | 1 GSM | `KS demo: Please do not send Aadhaar, bank, OTP or real PM-KISAN details by SMS. Reply MENU or CALL. Not official.` |
| KS_SMS_AMBIG_01 | ambiguous | 1 GSM | `KS demo: I found more than one issue. Reply 1 eKYC, 2 bank Aadhaar, 3 land, 4 payment status, CALL voice.` |
| KS_SMS_EKYC_01 | eKYC menu | 1 GSM | `KS demo: eKYC help. If demo eKYC done, reply DONE. Need steps? Reply 1 CSC, 2 face app, CALL voice. Not official.` |
| KS_SMS_BANK_01 | bank menu | 1 GSM | `KS demo: Bank task means Aadhaar mapping/NPCI may be pending. Reply DONE after bank visit, 1 checklist, CALL voice. Not official.` |
| KS_SMS_LAND_01 | land menu | 1 GSM | `KS demo: Land status may need revenue/agri office follow-up. Reply 1 checklist, DONE after visit, CALL voice. Not official.` |
| KS_SMS_CONFIRM_01 | confirmation | 1 GSM | `KS demo: Mark {#var#} task done for case {#var#}? Reply YES confirm, NO cancel. Do not mark if not done.` |
| KS_SMS_DONE_01 | task done | 1 GSM | `KS demo: {#var#} marked done in synthetic case {#var#}. Next blocker: {#var#}. Reply 1 checklist, CALL voice.` |

Variable policy:

- Variables must be non-sensitive.
- Variables must be short enough for registered template constraints.
- Allowed variables: case alias, task label, next blocker label, reminder date.
- Disallowed variables: Aadhaar, bank account, OTP, real PM-KISAN ID, full name, village, exact land record.

## Multilingual Copy Strategy

### Roman Hindi examples

Keep Roman Hindi terse and avoid uncommon spellings:

```text
KS demo: eKYC madad. Agar demo eKYC ho gaya hai to DONE bheje. Steps ke liye 1 CSC, 2 face app, CALL voice.
```

```text
KS demo: Aadhaar/bank/OTP SMS par na bheje. MENU options, CALL voice, STOP band.
```

### Hindi script strategy

Hindi script should be used sparingly because UCS-2 reduces segment length. Production Hindi-script templates should be manually translated and measured in a segment calculator before registration.

### Regional language strategy

For each added regional language:

1. Choose script or transliteration.
2. Translate the 10 core templates.
3. Review with a native speaker familiar with agriculture/public-service vocabulary.
4. Measure segment count.
5. Register language-specific DLT templates where needed.
6. Add aliases for common inbound keywords.
7. Add IVR prompts in the same language.

## IVR Handoff UX

SMS should offer IVR when:

- User sends `CALL`.
- User sends two unknown commands.
- Sensitive input is detected.
- User selects language not supported well by SMS.
- User has multiple blockers.
- User appears stuck in a loop.

SMS response:

```text
KS demo: Voice help can explain this better. We will show a demo IVR/callback option in the app. Reply MENU or STOP.
```

Real IVR MVP prompt:

```text
Kisan Sahayak demo. Not an official government service.
Press 1 for payment stopped.
Press 2 for eKYC.
Press 3 for bank Aadhaar mapping.
Press 4 for land status.
Press 0 for demo operator.
```

IVR design:

- One or two levels only.
- 4-5 options maximum per level.
- Repeat once or twice on timeout.
- Always provide 0 for human/demo operator.
- After call, send one SMS checklist if user opted in.

## Backend UX Requirements

### Parser

Parser steps:

1. Normalize phone number.
2. Trim and uppercase text.
3. Remove repeated spaces.
4. Detect STOP/HELP/START before all other processing.
5. Detect sensitive input patterns and block.
6. Match numeric command for current state.
7. Match keyword aliases.
8. If multiple intents, return ambiguous.
9. If no match, return unknown.

### Idempotency

- Inbound message ID must be processed once.
- Duplicate command within short window must not duplicate task changes.
- Status callback order must not change user-facing state incorrectly.

### Audit events

Record:

- Template sent.
- Inbound command.
- Parsed intent and confidence.
- Safety filter result.
- State transition.
- Delivery status.
- Opt-in/opt-out.
- IVR handoff.

### Metrics

Track:

- Delivery success rate.
- DLT/template failures.
- Segment count per template/language.
- Unknown-command rate.
- Sensitive-input blocks.
- STOP rate.
- HELP/CALL rate.
- Time from reminder to task completion.
- Cases needing human/IVR fallback.

## Demo Script

1. User creates synthetic case `KS-42` in the app.
2. User opts into SMS.
3. App sends disclosure and menu.
4. User replies `1`.
5. App sends payment-stopped menu.
6. User replies `2` for eKYC.
7. App sends eKYC help.
8. User replies `DONE`.
9. App asks confirmation.
10. User replies `YES`.
11. App marks synthetic eKYC task done.
12. App sends next blocker: bank Aadhaar mapping.
13. User replies `CALL`.
14. App shows IVR fallback path.
15. Message ledger displays sent/delivered/inbound events with duplicate-safe processing.

Every screen and SMS must show or imply:

- Synthetic/demo case.
- Not official.
- No real IDs.
- No live government integration.

## Production Open Questions

- Which provider and route support inbound SMS for the chosen sender identity?
- What exact DLT category applies to Kisan Sahayak service messages?
- Can an independent non-government production service send PM-KISAN-related support reminders without official partnership?
- Which language/state should launch first?
- What consent text and retention period are legally acceptable?
- Should production use Mobile Seva or other official channels only under an authorized partnership?

## Limitations

- This specification is not legal advice.
- SMS templates are draft UX copy, not DLT-approved templates.
- Hindi/regional translations are not final.
- Provider capabilities must be verified on the actual account and route.
- The UX intentionally avoids real identifiers and cannot complete official actions.
