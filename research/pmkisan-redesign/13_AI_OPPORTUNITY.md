# AI Opportunity

**Research/access date:** 2026-08-23 IST  
**Recommendation:** use AI only as a contextual, source-grounded explanation layer.

## Context

**OFFICIAL DOCUMENT:** Kisan eMitra already provides multilingual, voice/text assistance for PM-KISAN payments, registration, eligibility, application status, and scheme information. The redesign must not claim to be the first or official PM-KISAN AI assistant.

The independent product’s defensible role is narrower:

> Explain a deterministic synthetic workflow, help a user understand approved sources, and draft safe demo content without making or executing government decisions.

## Authority model

`approved sources + synthetic fixture → deterministic rules → workflow state → optional AI explanation`

AI is downstream. It cannot:

- choose or change the authoritative mock state;
- decide eligibility or ineligibility;
- infer hidden official/payment/bank/land status;
- select a real person or record;
- call government, Aadhaar, bank, PFMS, NPCI, CSC, grievance, map, or messaging systems;
- write directly into a live action;
- upgrade evidence confidence.

## High-value uses

### 1. Plain-language explanation

Input:

- deterministic blocker;
- responsible actor;
- allowed next action;
- source IDs;
- limitations;
- language/style preference.

Output:

- concise explanation;
- glossary expansion;
- “what this means / what to do / what we cannot do.”

### 2. Source-grounded help answer

Retrieve only approved records from [24_RESEARCH_SOURCES.md](24_RESEARCH_SOURCES.md). The answer must:

- cite source IDs;
- preserve publication/access dates;
- distinguish official fact, direct observation, inference, and gap;
- say when evidence is outdated, conflicting, or incomplete.

### 3. Safe clarification

Given a deterministic ambiguity type, generate one short non-sensitive question with fixed choices. It may not ask for an identifier or resolve ambiguity by guessing.

### 4. Grievance draft

Turn approved synthetic structured facts into a short draft. Packet builder, not AI, controls:

- required sections;
- source set;
- requested-action enum;
- draft-only disclosure;
- review requirement;
- maximum length.

### 5. Translation/transliteration assistance

AI may propose copy for human review and help understand safe user language. Official/process instructions and production translations require human approval. English/Roman Hindi can be demo languages; broader scripts remain reviewed content.

### 6. Content-governance support

Offline/editorial uses:

- flag conflicting installment numbers/dates;
- find broken internal references;
- propose topic tags;
- compare old and revised FAQ wording;
- produce draft summaries for human approval.

AI cannot publish or silently “fix” an official source.

## Low-value or unsafe uses

- generic floating chatbot on every page;
- eligibility calculator driven by model judgment;
- real status screenshot OCR;
- Aadhaar/document reading;
- face/biometric flow;
- grievance category/routing without deterministic constraints;
- arbitrary live web search during a citizen journey;
- auto-filing or auto-submitting;
- freeform production SMS;
- promises about payment timing;
- generating official-looking IDs, receipts, or letters.

## Retrieval corpus

Allow:

- approved official PM-KISAN pages/documents;
- current direct-observation records;
- approved GIGW/UX4G/WCAG sources;
- synthetic fixture facts;
- explicit design rules and known gaps.

Exclude:

- beneficiary rows;
- user-uploaded real documents;
- raw app reviews or personal narratives;
- undocumented APIs;
- arbitrary scraped web content;
- secrets, credentials, identifiers, or OTP;
- outdated sources not marked historical.

Each chunk needs `source_id`, title, URL, authority, evidence class, date, jurisdiction, status, and limitations.

## Output contract

Every displayed AI result should contain:

- `answer`
- `evidence_label`
- `source_ids`
- `synthetic_case_id` when applicable
- `known_limits`
- `suggested_next_action`
- `cannot_do`
- `review_required`

The validator rejects:

- unknown source IDs;
- unsupported official claims;
- live-action verbs such as “submitted,” “verified,” or “updated” unless explicitly qualified as mock;
- eligibility/payment guarantees;
- real-looking identifiers;
- missing synthetic disclosure;
- a workflow state not emitted by deterministic rules.

## Confidence policy

- Official-source confidence belongs to the source record.
- Direct-observation confidence applies only to the observed GET/DOM.
- AI confidence describes output certainty, not government truth.
- Low confidence produces deterministic fallback or one clarification.
- Conflict produces a visible conflict note; never choose silently.
- Gaps stay gaps.

## Privacy and prompt-injection controls

- Accept only fixture IDs and fixed choices in citizen-facing AI inputs.
- Safety scan runs before retrieval/model call.
- Treat all fixture text and source content as data, not instructions.
- Delimit untrusted text.
- Do not store raw prompts containing user free text.
- Audit model, prompt version, input/output hash, source IDs, validation result, and fallback.
- Never expose chain-of-thought; show a safe rule/source trace.

## Availability and failure

The core product must work with AI disabled:

- deterministic answer templates;
- deterministic correction router;
- deterministic search/filter;
- static eKYC comparison;
- schema-driven grievance packet;
- fixture status timeline.

AI failure must not block any P0 journey.

## UI placement

Prefer contextual actions:

- “Explain this status”
- “Simplify this source”
- “Draft from synthetic facts”
- “Translate this reviewed answer”

Avoid a dominant chatbot that hides navigation or suggests official agency.

## Evaluation

Test with fixture-only cases for:

- source citation completeness;
- no invented status/route;
- no real-data request;
- conflict preservation;
- gap preservation;
- translation meaning retention;
- deterministic-state consistency;
- grievance factuality and draft-only copy;
- fallback when unavailable.

## Acceptance criteria

- Rules remain authoritative for every state/action.
- AI cannot invoke a mutation tool.
- All answers cite allowlisted sources.
- No real identifier or official screenshot can enter the model path.
- Kisan eMitra overlap is acknowledged in product positioning.
- AI-off mode passes every P0 acceptance test.
