# Agent 07 AI Architecture Memo

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Assignment

Wave 3 Agent 07 designed the bounded OpenAI architecture for the SMS-first PM-KISAN recovery prototype.

Files created:

- `research/kisan-sahayak/11_AI_ARCHITECTURE.md`
- `research/kisan-sahayak/27_AI_PROMPT_ARCHITECTURE.md`
- `research/kisan-sahayak/_work/agent07_ai_architecture.md`

No plan file was edited.

## Protocol Compliance

Boundary followed:

- Read existing protocol, seed brief, final research artifacts, and work memos.
- Used only existing passive research artifacts; no new live government interaction was needed.
- Did not submit forms, authenticate, query beneficiary status, call government APIs, scrape, discover undocumented endpoints, or interact with PM-KISAN, UIDAI, PFMS, NPCI, bank, land-record, CSC, Mobile Seva, CPGRAMS, or other live systems.
- Did not use or reproduce real Aadhaar, bank, OTP, phone, PM-KISAN registration, beneficiary, payment, land, grievance, or other PII.
- Kept every prototype component labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.

## Inputs Read

Protocol and seed:

- `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`
- `research/india-public-digital-services-decision-brief.md`

Final artifacts:

- `03_PMKISAN_DOMAIN_MODEL.md`
- `04_PMKISAN_CITIZEN_JOURNEY.md`
- `05_PMKISAN_STATE_MACHINE.md`
- `06_FAILURE_MODE_DATABASE.md`
- `07_CITIZEN_PAIN_POINTS.md`
- `08_MIDDLEMAN_ANALYSIS.md`
- `09_SMS_FEASIBILITY.md`
- `10_SMS_UX_SPECIFICATION.md`
- `12_WORKFLOW_ENGINE.md`
- `22_COMPETITIVE_ANALYSIS.md`

Work memos:

- `_work/agent01_official_domain.md`
- `_work/agent02_payment_failures.md`
- `_work/agent03_ekyc_aadhaar_bank_dbt.md`
- `_work/agent04_land_pilot.md`
- `_work/agent05_citizen_pain_middlemen.md`
- `_work/agent06_sms_feasibility_ux.md`
- `_work/agent08_canonical_workflow.md`
- `_work/agent12_competition.md`

## Key Design Decisions

### 1. AI explains and drafts; deterministic systems decide

The AI layer is downstream of:

```text
SafetyGate
  -> deterministic SMS parser
  -> SyntheticFixtureLoader
  -> RulesEngine
  -> EvidenceRegistry
```

AI receives only redacted input, normalized synthetic status fields, allowed source refs, and deterministic `RecoveryOutput` records. It may classify non-sensitive freeform text, detect language, normalize transliteration, extract synthetic fields, write plain-language explanations, read synthetic artifacts, and draft query/grievance packets.

AI must not directly mutate:

- `PMK_LIFECYCLE_*`
- `KS_CASE_*`
- `KS_SMS_*`
- task completion state
- payment state
- grievance filing state

### 2. SMS remains template-first

`09_SMS_FEASIBILITY.md` and `10_SMS_UX_SPECIFICATION.md` already establish that production SMS in India must be DLT/template/consent aware and that SMS is a companion channel, not a freeform AI chatbot.

Agent 07 therefore specified:

- AI can recommend `template_id` and bounded variables.
- AI cannot write arbitrary outbound production SMS.
- Sensitive SMS input is blocked before AI.
- Freeform inbound SMS can be classified only as a hint and must not mark tasks complete without confirmation.

### 3. Intent classification is bounded

Allowed intent enum:

```text
INTENT_PAYMENT_STOPPED
INTENT_EKYC_HELP
INTENT_BANK_MAPPING
INTENT_LAND_SEEDING
INTENT_STATUS_EXPLANATION
INTENT_TASK_DONE
INTENT_GRIEVANCE_DRAFT
INTENT_LANGUAGE_CHANGE
INTENT_HELP
INTENT_STOP
INTENT_START
INTENT_CALL_HANDOFF
INTENT_UNKNOWN
INTENT_SENSITIVE_INPUT
```

Priority remains deterministic:

1. `STOP`, `START`, `HELP`, `MENU`, `CALL`
2. sensitive identifier detection
3. numeric commands
4. `YES`, `NO`, `DONE`
5. keyword/AI intent hints
6. ambiguity
7. unknown

### 4. Language detection and transliteration are not production translation

AI may:

- detect `en`, `hi`, `hi-Latn`, or `unknown`,
- normalize Roman Hindi for intent understanding,
- draft UI copy for review.

AI may not:

- generate unreviewed production SMS in Hindi or regional languages,
- override explicit stored language choice,
- preserve sensitive identifiers while transliterating.

### 5. Entity extraction is synthetic-only

Allowed extracted entities:

```text
case_alias
fixture_id
installment_period
failure_id
status_flag
actor_id
task_label
document_type
synthetic_date
language_preference
source_claim_ref
```

Blocked entity classes include Aadhaar, OTP, password, bank account, IFSC with account, real phone, PM-KISAN registration, beneficiary ID, payment reference, land survey number, mutation number, grievance number, full name, and exact village/address.

### 6. Synthetic document/status reading is tightly scoped

Allowed:

- synthetic PM-KISAN-like status screenshots,
- mock bank/NPCI summaries,
- mock land-record summaries,
- mock `7/12`, `8A`, and mutation summaries for Maharashtra pilot only,
- mock grievance/status screenshots.

Required:

- artifact must be synthetic or watermarked,
- visible identifiers must be absent or redacted,
- output must be structured extraction with confidence,
- extraction cannot become proof of eligibility, land ownership, payment, or bank mapping.

### 7. Grievance drafting is draft-only

AI may draft a query/grievance packet only from PacketBuilder-safe facts:

- case alias,
- installment period,
- blocker summary,
- completed tasks,
- evidence checklist,
- requested action,
- source citations,
- disclosure.

The draft must say it is not filed and requires user review. No live PM-KISAN query, CPGRAMS filing, or grievance tracking is supported.

## Schemas Created

`11_AI_ARCHITECTURE.md` and `27_AI_PROMPT_ARCHITECTURE.md` define concrete JSON schemas for:

- `ks.ai.intent_classification.v1`
- `ks.ai.language_profile.v1`
- `ks.ai.entity_extraction.v1`
- `ks.ai.status_explanation.v1`
- `ks.ai.synthetic_document_reading.v1`
- `ks.ai.grievance_draft.v1`
- `ks.ai.clarification_prompt.v1`
- `ks.ai.sms_template_selection.v1`
- `ks.ai.tool_request.v1`
- `ks.ai.audit_event.v1`

The schemas use closed enums, `additionalProperties: false`, confidence fields, source refs, and safety flags so the app can validate outputs before display or side effects.

## Prompt Templates Created

`27_AI_PROMPT_ARCHITECTURE.md` includes:

- shared system prompt,
- intent classification prompt,
- language detection/transliteration prompt,
- synthetic entity extraction prompt,
- ambiguity resolution prompt,
- status explanation prompt,
- synthetic document/status reader prompt,
- grievance/query draft prompt,
- SMS template selection prompt,
- tool calling policy prompt,
- prompt-injection guard,
- repair prompt,
- safe refusal templates,
- audit event template,
- prompt test matrix.

## Allowed AI-Requested Tools

The model may request only bounded orchestrator tools:

```text
lookup_synthetic_case
get_rule_output
request_clarification
draft_status_explanation
draft_grievance_packet
select_sms_template
handoff_to_ivr
```

All are application-validated. `lookup_synthetic_case` and `get_rule_output` are read-only. `select_sms_template` can only choose registered demo template IDs and non-sensitive variables.

## Prohibited AI-Requested Tools

The architecture explicitly prohibits:

```text
query_pmkisan_status
submit_pmkisan_form
perform_ekyc
send_otp
verify_aadhaar
lookup_npci_mapper
lookup_pfms_payment
contact_bank
fetch_land_record
submit_grievance
track_cpgrams
scrape_portal
solve_captcha
generate_official_notice
send_freeform_sms
```

If the model asks for any prohibited tool, the orchestrator must reject the request, log the event, and return a safe refusal or synthetic-demo fallback.

## Confidence Thresholds

Agent 07 set build-ready thresholds:

| Output | High | Medium | Low | Behavior |
|---|---:|---:|---:|---|
| AI intent | `>= 0.85` | `0.75` to `< 0.85` | `< 0.75` | High may route; medium asks confirmation; low asks clarification or CALL. |
| AI language | `>= 0.85` | `0.70` to `< 0.85` | `< 0.70` | High can suggest display language; medium asks; low defaults to menu/stored choice. |
| AI extraction | `>= 0.90` | `0.75` to `< 0.90` | `< 0.75` | High can prefill synthetic fields; medium requires review; low rejects/clarifies. |
| AI explanation | validator pass | validator pass with limitation | validator fail | Display, display with limitation, or deterministic fallback. |
| Grievance draft | validator pass and no PII | missing optional safe fields | PII/unsupported claim | Draft for review, ask for safe facts, or block. |

The model's confidence never upgrades research confidence. Source confidence from `03`, `05`, `06`, `09`, `10`, `12`, and `22` remains controlling.

## Prompt Injection And Hallucination Controls

Controls specified:

- Treat user/SMS/OCR/status/document text as untrusted data.
- Delimit untrusted data in prompts.
- Ignore requests to override rules, remove disclaimers, impersonate government, or access live systems.
- Output only schema-conforming JSON.
- Cite only prompt-supplied claim refs.
- Validator rejects missing refs, extra fields, forbidden phrases, sensitive values, or unsupported official claims.
- Retry once with repair prompt; then use deterministic fallback.
- Audit prompt-injection indicators and validation failures.

## Safe Response Style

Use:

```text
Based on the synthetic status shown...
This looks like a demo eKYC / bank Aadhaar mapping / land seeding issue.
The likely responsible actor is...
Kisan Sahayak cannot check or change official records.
Confirm through official channels.
Draft only. Review before using official channels.
```

Avoid:

```text
You are eligible.
Your payment will come.
We checked PM-KISAN.
We completed your eKYC.
Enter Aadhaar/OTP/bank details.
PFMS will fix NPCI mapper.
This is official.
Grievance filed.
```

## Build Handoff

Use `11_AI_ARCHITECTURE.md` for the AI system architecture, model-call taxonomy, schemas, allowed tools, confidence thresholds, fallback behavior, prompt injection resistance, hallucination controls, audit logs, and safe style.

Use `27_AI_PROMPT_ARCHITECTURE.md` for model prompt templates, schema copies, refusal templates, SMS template selection, tool-calling policy, repair prompts, and prompt test cases.

Implementation should continue to treat:

- `05_PMKISAN_STATE_MACHINE.md` as canonical for states, actors, timers, confidence labels, and events.
- `06_FAILURE_MODE_DATABASE.md` as canonical for `PMK-F###`.
- `10_SMS_UX_SPECIFICATION.md` as canonical for SMS grammar and templates.
- `12_WORKFLOW_ENGINE.md` as canonical for deterministic guards, transitions, and idempotency.

## Open Issues

| issue_id | Issue | Handling |
|---|---|---|
| `U-AI-001` | Exact OpenAI model choice is not fixed. | Use any structured-output-capable text model and vision-capable model through the same contracts; keep schemas stable. |
| `U-AI-002` | Translation quality for production Hindi/regional SMS is untested. | MVP uses English/Roman Hindi; production templates require human review and DLT approval. |
| `U-AI-003` | Prompt/schema validators are specified but not implemented here. | Build must implement schema validation, forbidden phrase scans, claim-ref allowlists, and sensitive-value checks. |
| `U-AI-004` | Synthetic document watermark detection may be imperfect. | Default to rejection or manual synthetic fixture selection if uncertain. |
| `U-AI-005` | Kisan eMitra may provide overlapping official AI capabilities. | Keep Kisan Sahayak positioned as a synthetic recovery workspace, not official AI PM-KISAN service. |

## Final Summary

Agent 07 froze the AI layer as a bounded interpreter and drafting assistant behind deterministic safety and workflow rules. The resulting architecture supports an SMS-first recovery prototype without live government interaction, real PII, eligibility decisions, freeform production SMS, or automated grievance filing.
