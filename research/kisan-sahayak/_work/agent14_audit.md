# Agent 14 Independent Audit Memo

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Assignment

Implement Wave 5 Agent 14 independent audit for Kisan Sahayak.

Requested outputs:

- Merge the source/claim registry into `28_RESEARCH_SOURCES.md`.
- Write `29_RESEARCH_GAPS.md`.
- Perform a contradiction, safety, and build-readiness audit.
- Edit only:
  - `research/kisan-sahayak/28_RESEARCH_SOURCES.md`
  - `research/kisan-sahayak/29_RESEARCH_GAPS.md`
  - `research/kisan-sahayak/_work/agent14_audit.md`

The plan file was not edited.

## Protocol Compliance

Protocol applied from `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`.

Boundary followed:

- Passive reading only.
- No live PM-KISAN, UIDAI, PFMS, NPCI, bank, CSC, Mobile Seva, Kisan eMitra, CPGRAMS, state land portal, or other government system interaction.
- No beneficiary lookup, form submission, authentication, scraping, government API call, endpoint discovery, OTP/eKYC, bank lookup, land-record lookup, payment check, or grievance filing.
- No real Aadhaar, PAN, bank, OTP, phone, PM-KISAN registration, beneficiary, payment, land-record, document, grievance, credential, or other PII used or reproduced.
- All findings preserve the `SYNTHETIC`, `MOCKED`, and `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` boundary.

## Inputs Read

Protocol and seed:

- `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`
- `research/india-public-digital-services-decision-brief.md`

Final artifacts read:

- `02_HACKATHON_REQUIREMENTS.md`
- `03_PMKISAN_DOMAIN_MODEL.md`
- `04_PMKISAN_CITIZEN_JOURNEY.md`
- `05_PMKISAN_STATE_MACHINE.md`
- `06_FAILURE_MODE_DATABASE.md`
- `07_CITIZEN_PAIN_POINTS.md`
- `08_MIDDLEMAN_ANALYSIS.md`
- `09_SMS_FEASIBILITY.md`
- `10_SMS_UX_SPECIFICATION.md`
- `11_AI_ARCHITECTURE.md`
- `12_WORKFLOW_ENGINE.md`
- `13_MOCK_GOVERNMENT_SYSTEM.md`
- `14_DATABASE_SCHEMA.md`
- `15_API_SPECIFICATION.md`
- `16_FRONTEND_SPECIFICATION.md`
- `17_DASHBOARD_SPECIFICATION.md`
- `18_SECURITY_MODEL.md`
- `19_SYNTHETIC_DATA_SPEC.md`
- `20_TESTING_STRATEGY.md`
- `21_PRODUCTION_ARCHITECTURE.md`
- `22_COMPETITIVE_ANALYSIS.md`
- `23_HACKATHON_JUDGE_ANALYSIS.md`
- `24_DEMO_SCRIPT.md`
- `25_TECH_STACK_DECISION.md`
- `26_REPOSITORY_ARCHITECTURE.md`
- `27_AI_PROMPT_ARCHITECTURE.md`

Work memos read:

- `_work/agent01_official_domain.md`
- `_work/agent02_payment_failures.md`
- `_work/agent03_ekyc_aadhaar_bank_dbt.md`
- `_work/agent04_land_pilot.md`
- `_work/agent05_citizen_pain_middlemen.md`
- `_work/agent06_sms_feasibility_ux.md`
- `_work/agent07_ai_architecture.md`
- `_work/agent08_canonical_workflow.md`
- `_work/agent09_backend_database_api.md`
- `_work/agent10_frontend_dashboard.md`
- `_work/agent11_security_privacy.md`
- `_work/agent12_competition.md`
- `_work/agent13_judge_demo.md`
- `_work/agent20_testing_assembly_review.md`

## Files Created

### `28_RESEARCH_SOURCES.md`

Created consolidated source and claim registry with:

- composite source refs because IDs such as `S-PMK-001` are file-local and reused;
- PM-KISAN, DBT/PFMS/NPCI/UIDAI, land/state, SMS/IVR, competition, and internal synthesis sources;
- consolidated claim families for deterministic PM-KISAN facts, DBT/bank mapper rules, workflow invariants, SMS constraints, AI constraints, security/synthetic data rules, and competition positioning;
- contradiction and limitation register;
- build-ready source priorities.

### `29_RESEARCH_GAPS.md`

Created gap register with 30 gaps. Each gap includes:

- gap ID;
- evidence basis;
- implementation consequence;
- safe fallback.

## Executive Audit Result

The corpus is coherent and buildable as a synthetic prototype if the later implementation treats `05_PMKISAN_STATE_MACHINE.md`, `06_FAILURE_MODE_DATABASE.md`, `10_SMS_UX_SPECIFICATION.md`, `12_WORKFLOW_ENGINE.md`, and `18_SECURITY_MODEL.md` as controlling guardrail documents.

The strongest build-ready spine is:

```text
SYNTHETIC fixture
  -> deterministic rule diagnosis
  -> canonical PMK-F failure IDs
  -> actor-routed task ledger
  -> template SMS / IVR companion
  -> mock adapter event
  -> draft-only packet or mock payment timeline
  -> audit/dashboard trace
```

The main remaining risks are not conceptual. They are drift risks: early shorthand IDs in `04`, older lifecycle snippets in `06`, schema duplication in `11`/`27`, label enum ambiguity in `15`, missing schema table in `14`, and sources that used search-rendered official extracts after direct fetch timeouts.

## Audit Checklist

| audit area | result | notes |
|---|---|---|
| Unsupported deterministic rules | Needs guardrails | Most rules are appropriately qualified, but physical verification, APB/PFMS return reasons, generic DBT timers, and Maharashtra pilot logic must stay advisory/synthetic where limitations apply. |
| Conflicting terminology | Issues found | Early failure IDs in `04`; older lifecycle state names in `06`; "official" forbidden phrase too broad in `27`; file-local source ID collisions across artifacts. |
| Stale or weak sources | Issues found | Several claims rely on search-rendered extracts after fetch timeouts. Some official guidelines are from 2020 and must be reconciled with 2025-2026 sources. |
| Missing exceptions | Partial | Confirmed exclusion, physical verification, no status-code dictionary, state variability, and reprocessing unknowns are captured. Standalone fixture/test coverage for some failure IDs is still missing. |
| Exaggerated differentiation | Guarded | `22`, `23`, and `24` correctly warn against Kisan eMitra overlap. Demo copy must keep this conservative. |
| Unsafe data examples | Mostly clean | Synthetic IDs are safe. Negative test data correctly stores categories, not real examples. Maintain this in code. |
| Copied branding risk | Guarded | Specs warn against logos and official-looking sender/status pages. Build needs visual tests. |
| Real or realistic identifiers | Mostly clean | Fixtures use `SYNTH-*`, `KS-*`, hashes, and non-numeric placeholders. Continue avoiding masked Aadhaar-like strings. |
| Missing mocked/future labels | Mostly clean | Labeling is pervasive. Watch `FUTURE_AUTHORIZED_PLACEHOLDER` vs `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` naming consistency in code. |
| AI overreach | Guarded | AI is downstream of rules, with schemas and validators. Validator phrase list needs refinement to avoid blocking safe "official channels". |
| SMS production overclaiming | Guarded | `09` and `10` are clear. Demo scripts must not imply production SMS readiness. |
| File coverage gaps | Issues found | `14`, `15`, `18`, `19`, `20`, and `27` have specific implementation gaps or drift risks listed below. |

## Detailed Findings

### F-001: File-Local Source IDs Collide Across Artifacts

Severity: Medium.

Evidence:

- `S-PMK-001` refers to PM-KISAN guidelines in many files, but other IDs such as `S-PMK-004` and `S-UX-*` vary by file.
- `28_RESEARCH_SOURCES.md` now resolves this with composite refs.

Risk:

- Implementers could cite `S-PMK-004` without the file prefix and silently point to the wrong source.

Recommendation:

- Use composite refs in implementation: `03:C-PMK-017`, `06:C-DBT-010`, `09:C-SMS-007`, `22:C-COMP-012`.

### F-002: Early Failure-ID Shorthand In `04` Can Leak Into Build

Severity: High.

Evidence:

- `04_PMKISAN_CITIZEN_JOURNEY.md` uses early shorthand where "State verification pending" is `PMK-F004`, physical verification is `PMK-F005`, payment failure is `PMK-F006`, and grievance is `PMK-F007`.
- `05_PMKISAN_STATE_MACHINE.md` freezes canonical aliases: state delay is `PMK-F013`, physical verification is `PMK-F007`, payment returned is `PMK-F010`, grievance/query is `PMK-F015`.

Risk:

- Rules, tests, UI labels, or fixture expectations can emit non-canonical failure IDs.

Recommended fix outside allowed files:

- In `04_PMKISAN_CITIZEN_JOURNEY.md`, add a note immediately after the source map section:

```text
Note: Failure IDs in this file were early shorthand. For implementation, `05_PMKISAN_STATE_MACHINE.md` and `06_FAILURE_MODE_DATABASE.md` are controlling. Use the alias map in `05`; do not import the shorthand IDs from this file directly.
```

### F-003: Older Lifecycle Snippet In `06` Can Drift From Canonical `05`

Severity: Medium.

Evidence:

- `06_FAILURE_MODE_DATABASE.md` has a conceptual lifecycle model with terms such as `PMK_LIFECYCLE_IDENTIFIED_BY_STATE`, `PMK_LIFECYCLE_PAYMENT_SUCCESS`, and `PMK_LIFECYCLE_DELAY_RESOLVED_AND_DUES_RELEASED`.
- `05_PMKISAN_STATE_MACHINE.md` defines the canonical enum set.

Risk:

- Domain package generation from `06` can create unsupported enum values.

Recommended fix outside allowed files:

- In `06_FAILURE_MODE_DATABASE.md`, add before `## Lifecycle Model`:

```text
Implementation note: This lifecycle model is conceptual payment-failure analysis. Use `05_PMKISAN_STATE_MACHINE.md` as the controlling source for concrete `PMK_LIFECYCLE_*` enum names.
```

### F-004: Physical Verification Rule Must Stay Advisory

Severity: High.

Evidence:

- `03:C-PMK-008` and `06:PMK-F007` support suspected exclusion / physical verification as a public concept.
- National officer/document path is unresolved.
- `12` correctly marks physical verification behavior as not an eligibility decision.

Risk:

- A deterministic "complete this document list to clear verification" rule would overstate source support.

Recommendation:

- Keep `PMK-F007` output as `SUPPORTED_OFFICIAL` or advisory.
- Copy must say "pending official verification, not final rejection" and "confirm through official channel".

### F-005: Generic DBT/PFMS Rules Must Not Override PM-KISAN Rules

Severity: High.

Evidence:

- `_work/agent03` explicitly notes tension between generic PFMS account fallback and PM-KISAN mandatory Aadhaar-bank linking.
- `06:C-DBT-008` is generic PFMS behavior.
- `03:C-PMK-017` and related Parliament/PIB claims are PM-KISAN-specific.

Risk:

- Product may incorrectly advise that PM-KISAN can fall back to account-based payment after Aadhaar payment rejection.

Recommendation:

- PM-KISAN-specific claims control product rules.
- Generic DBT fallback can appear only as internal payment-system context, not a citizen recovery promise.

### F-006: Search-Rendered Official Extracts Need Reverification Before UI Copy

Severity: Medium.

Evidence:

- `07`, `08`, `22`, `_work/agent04`, and `_work/agent12` note fetch timeouts and search-rendered extracts for some official pages.

Risk:

- Exact UI copy, field labels, or product claims may be stale or not precisely captured.

Recommended fix outside allowed files:

- In `07_CITIZEN_PAIN_POINTS.md`, `08_MIDDLEMAN_ANALYSIS.md`, and `22_COMPETITIVE_ANALYSIS.md`, add a short "Public copy caveat" near source inventories:

```text
Some official-page details in this file were captured from public search-rendered extracts after direct fetch timeouts. Reverify exact wording before using it in public UI text or deterministic product copy.
```

### F-007: `14_DATABASE_SCHEMA.md` References Missing `synthetic_personas`

Severity: Medium.

Evidence:

- `14_DATABASE_SCHEMA.md` has `synthetic_pmk_records.synthetic_persona_id` as an FK to `synthetic_personas.persona_id`.
- No `synthetic_personas` table is defined.

Risk:

- Direct schema implementation or migration generation fails.

Recommended fix outside allowed files:

- Add a `synthetic_personas` table after `synthetic_pmk_records`, or remove the FK and store persona as fixture metadata.
- Minimal table:

```text
synthetic_personas
  persona_id text primary key
  data_label text check equals SYNTHETIC
  display_role text
  language_code text
  access_constraint text
  synthetic_location_scope text
  scenario_goal text
  created_at timestamptz
```

### F-008: `15_API_SPECIFICATION.md` Has Request Label Drift

Severity: Medium.

Evidence:

- Common request header allows `SYNTHETIC` or `MOCKED`.
- SMS endpoints use `request_label: "SYNTHETIC SMS SIMULATOR"`.

Risk:

- Runtime validation may reject SMS simulator payloads or require ad hoc exceptions.

Recommended fix outside allowed files:

- Normalize label enum to machine-safe values:

```text
SYNTHETIC
MOCKED
SYNTHETIC_SMS_SIMULATOR
FUTURE_AUTHORIZED_PLACEHOLDER
LIVE_OFFICIAL
```

- Or keep `request_label = SYNTHETIC` and add `channel = SMS_SIMULATOR`.

### F-009: `18_SECURITY_MODEL.md` Mixes MVP And Production Tests

Severity: Low to Medium.

Evidence:

- The security test matrix includes both MVP tests and future production tests.

Risk:

- CI could block a demo on production-only gates, or teams could ignore production-only risks.

Recommended fix outside allowed files:

- Add a `gate_scope` column with values:

```text
mvp-required
mvp-demo
production-required
```

### F-010: `19_SYNTHETIC_DATA_SPEC.md` Does Not Fixture Every Failure ID

Severity: Medium.

Evidence:

- MVP fixtures cover `PMK-F001`, `PMK-F002`, `PMK-F003`, `PMK-F005`, `PMK-F007`, `PMK-F009`, `PMK-F010`, `PMK-F012`, and `PMK-F015`.
- `20` flags gaps for `PMK-F004`, `PMK-F006`, `PMK-F008`, `PMK-F011`, `PMK-F013`, and `PMK-F014`.

Risk:

- Rules may exist without fixture or integration-level test coverage.

Recommended fix outside allowed files:

- Add an "Extension Fixtures Or Unit-Only Coverage" section to `19_SYNTHETIC_DATA_SPEC.md`:

```text
PMK-F004, PMK-F006, PMK-F008, PMK-F011, PMK-F013, and PMK-F014 are unit-test synthetic normalized-status scenarios unless additional fixtures are created.
```

### F-011: `27_AI_PROMPT_ARCHITECTURE.md` Forbids "Official" Too Broadly

Severity: Medium.

Evidence:

- Prompt 5 and output validation list "Official" / "official service" style forbidden language.
- Safe copy throughout the corpus needs "official channel" and "official PM-KISAN portal/app" references.

Risk:

- A validator that rejects every use of "official" will block safe fallback copy.

Recommended fix outside allowed files:

- Replace broad forbidden term `Official` with specific forbidden claims:

```text
official service
official PM-KISAN assistant
officially connected
we checked official status
official grievance filed
government-approved Kisan Sahayak
```

- Preserve safe phrases:

```text
confirm through official channels
use the official PM-KISAN portal/app/CSC/bank/State/UT/grievance channel
```

### F-012: `11` And `27` Duplicate Schemas

Severity: Medium.

Evidence:

- `11_AI_ARCHITECTURE.md` and `27_AI_PROMPT_ARCHITECTURE.md` both define schemas such as `ks.ai.intent_classification.v1`, `ks.ai.status_explanation.v1`, and `ks.ai.grievance_draft.v1`.

Risk:

- One schema evolves and the other lags.

Recommended fix outside allowed files:

- In implementation, generate schemas from a single package or add schema equivalence tests.
- In docs, mark `11` as architecture source and `27` as prompt copy that must stay equivalent.

### F-013: Demo Payment-Credited Ending Can Overclaim If Not Labeled

Severity: Medium.

Evidence:

- `24_DEMO_SCRIPT.md` primary final state is `PMK_LIFECYCLE_PAYMENT_CREDITED`.
- It also has packet-ready fallback and states no real payment was checked or made.

Risk:

- Presenter or UI may imply actual payment recovery.

Recommended fix outside allowed files:

- In `24_DEMO_SCRIPT.md`, add this line before the primary final state:

```text
This is a mock payment timeline only. It proves workflow closure, not real payment recovery.
```

### F-014: SMS Production Readiness Must Not Be Implied

Severity: High.

Evidence:

- `09` correctly states production India SMS needs DLT, template, consent, sender, provider, legal review.
- `02` and `24` require SMS works or is faithfully simulated.

Risk:

- A real-phone demo can be misread as production-ready PM-KISAN messaging.

Recommendation:

- Use "SMS simulator or allowlisted demo route" consistently.
- Never use official-looking sender/header or messages to real farmers.
- Demo proof should focus on webhook/state behavior, not carrier reach.

### F-015: Branding And Official-Impersonation Risk Remains A Build Risk

Severity: High.

Evidence:

- Many artifacts warn against official logos, government-like sender names, official-looking status pages, or copied portal styling.

Risk:

- Visual implementation can undermine text disclosures.

Recommendation:

- Add visual review tests: no official PM-KISAN logo, no government emblem, no `GOVT` sender, no exact copied portal CSS, every mock status card watermarked `SYNTHETIC DEMO DATA - NOT PM-KISAN`.

## Safety Audit Notes

### Real Or Realistic Identifiers

No real PII was found in the read artifacts. The corpus mostly uses safe identifiers:

- `SYNTH-PMK-###`
- `SYNTH-CASE-###`
- `SYNTH-TASK-###`
- `SYNTH-PACKET-###`
- `KS-42`, `KS-77`, and similar aliases
- phone hashes such as `sha256:team-demo-phone`
- non-numeric placeholders such as `AADHAAR-SYNTHETIC-NOT-A-REAL-ID`

Safe follow-up:

- Continue avoiding masked Aadhaar-like or bank-like strings such as `XXXX-XXXX-1234` unless explicitly invalid and not numeric.
- Store negative test categories, not actual identifier examples.

### AI Overreach

The AI architecture is safe if implemented as written:

- deterministic parser and safety gate first;
- rules engine controls failure IDs and state transitions;
- AI receives only redacted/synthetic structured facts;
- model outputs are schema-validated and source-ref allowlisted;
- no prohibited tools.

Build risk:

- Overly broad validators can block safe text, while overly loose validators can allow "payment will come" or "we checked PM-KISAN".

Safe follow-up:

- Implement forbidden-claim tests from `20`, refined by F-011 above.

### SMS Safety

The corpus correctly rejects freeform production SMS. Strong controls are present:

- opt-in;
- STOP/START/HELP/CALL;
- template catalog;
- numeric commands;
- sensitive input block;
- duplicate-safe `DONE`;
- monotonic delivery state.

Build risk:

- Provider-backed SMS can drift into real outreach or production overclaiming.

Safe follow-up:

- Keep `KS_SMS_MODE=simulator` as default.
- If a real route is added, make it allowlisted and team-owned only.

## Build-Readiness Judgment

Build-ready as documentation:

- Domain and failure model: Yes, with `05` and `06` as controlling sources.
- Workflow engine: Yes, with `12` as controlling behavior.
- SMS simulator: Yes, with `09` and `10` constraints.
- AI architecture: Yes, after schema source-of-truth and validator refinement.
- Mock adapters: Yes, if no hidden live clients exist.
- Database/API: Mostly yes, after `synthetic_personas` and request-label fixes.
- Frontend/dashboard: Yes, with acceptance tests and visual safety review.
- Security model: Yes, after MVP/production test labels are separated.
- Production architecture: No-go for real integration until formal authorization, consent, legal/privacy/security review, and adapter gates exist.

## Exact Recommended Fixes To Other Files

Do not apply these in this pass because the edit boundary allows only files `28`, `29`, and this memo.

| file | exact recommended fix |
|---|---|
| `04_PMKISAN_CITIZEN_JOURNEY.md` | Add a visible note after the source map: failure IDs are early shorthand; use `05`/`06` and the alias map for implementation. |
| `06_FAILURE_MODE_DATABASE.md` | Add an implementation note before `## Lifecycle Model`: lifecycle snippet is conceptual; `05` controls concrete `PMK_LIFECYCLE_*` enums. |
| `07_CITIZEN_PAIN_POINTS.md` | Add caveat near source inventory that some official-page details came from search-rendered extracts and need re-verification before exact UI copy. |
| `08_MIDDLEMAN_ANALYSIS.md` | Add the same public-copy/source caveat for search-rendered PM-KISAN homepage material. |
| `14_DATABASE_SCHEMA.md` | Add `synthetic_personas` table or remove the FK reference from `synthetic_pmk_records.synthetic_persona_id`. |
| `15_API_SPECIFICATION.md` | Normalize request-label enum to include `SYNTHETIC_SMS_SIMULATOR`, or move simulator identity into a separate `channel` field. Update SMS endpoint examples accordingly. |
| `18_SECURITY_MODEL.md` | Add `gate_scope` to test matrix or split MVP tests from production tests. |
| `19_SYNTHETIC_DATA_SPEC.md` | Add extension/unit-only coverage notes for `PMK-F004`, `PMK-F006`, `PMK-F008`, `PMK-F011`, `PMK-F013`, and `PMK-F014`. |
| `22_COMPETITIVE_ANALYSIS.md` | Add caveat that some exact competitor feature claims came from public search extracts/partner pages and must remain `SUPPORTED` where appropriate. |
| `24_DEMO_SCRIPT.md` | Add "mock payment timeline only" warning before primary final state. |
| `27_AI_PROMPT_ARCHITECTURE.md` | Replace broad "Official" forbidden phrase with specific forbidden claims while preserving safe "official channels" language. |
| `11_AI_ARCHITECTURE.md` and `27_AI_PROMPT_ARCHITECTURE.md` | Choose one generated schema source of truth or add schema equivalence tests. |

## Final Handoff

The research corpus is strong enough for a safe synthetic MVP if implementation follows these controlling principles:

- `05` controls states, actors, events, timers, and alias mapping.
- `06` controls failure IDs and failure evidence.
- `12` controls workflow guards and transitions.
- `10` controls SMS grammar and templates.
- `18` controls security and privacy boundaries.
- `28` should be used for composite source and claim references.
- `29` should be used when a builder encounters unsupported or ambiguous behavior.

When in doubt, the safe behavior is clarification, refusal, synthetic fixture selection, or draft-packet fallback. The unsafe behavior is guessing a live PM-KISAN status, collecting identifiers, implying official action, or promoting a secondary/user-evidence claim into a deterministic rule.
