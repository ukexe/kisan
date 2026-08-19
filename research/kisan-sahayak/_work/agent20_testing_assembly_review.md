# Agent 20 Work Memo: Testing Strategy And Assembly Review

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Assignment

Create the missing assembly/QA artifact for Kisan Sahayak:

- `research/kisan-sahayak/20_TESTING_STRATEGY.md`
- `research/kisan-sahayak/_work/agent20_testing_assembly_review.md`

Also perform a lightweight cross-file assembly review of final files `02` through `27`, with a list of missing or weak files for the next audit agent.

The plan file was not edited.

## Protocol Compliance

Boundary followed:

- Passive reading only.
- No live PM-KISAN, UIDAI, PFMS, NPCI, bank, CSC, Mobile Seva, Kisan eMitra, CPGRAMS, state land portal, or other government system interaction.
- No beneficiary lookup, form submission, authentication, scraping, government API call, endpoint discovery, OTP/eKYC, bank lookup, land-record lookup, payment check, or grievance filing.
- No real Aadhaar, PAN, bank, OTP, phone, PM-KISAN registration, beneficiary, payment, land-record, document, grievance, credential, or other PII used or reproduced.
- All testing recommendations preserve the `SYNTHETIC`, `MOCKED`, and `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` boundary.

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

## Files Created

### `20_TESTING_STRATEGY.md`

Purpose:

- Provide the missing build-facing QA artifact.
- Define unit, integration, end-to-end, SMS reliability, workflow transition, AI structured output, safety, authorization, mock adapter, dashboard, synthetic fixture, demo rehearsal, and document QA tests.
- Provide traceability from every `PMK-F###` failure ID to test coverage.
- List missing or weak files for the next audit agent.

Key additions:

- Stable test namespaces: `TEST-DOMAIN-*`, `TEST-RULE-*`, `TEST-WF-*`, `TEST-SMS-*`, `TEST-AI-*`, `TEST-SAFETY-*`, `TEST-AUTH-*`, `TEST-ADAPTER-*`, `TEST-API-*`, `TEST-DB-*`, `TEST-FIXTURE-*`, `TEST-DASH-*`, `TEST-E2E-*`, and `TEST-DEMO-*`.
- Specific test names with expected outcomes.
- Traceability table from `PMK-F001` through `PMK-F015`.
- Demo rehearsal tests and fallback criteria.
- Research repository document QA tests.

### `_work/agent20_testing_assembly_review.md`

Purpose:

- Record this pass, inputs read, cross-file assembly findings, and handoff notes.

## Assembly Review Summary

Overall state: the corpus is coherent enough for a build-ready QA strategy. The dominant architecture is consistent:

```text
synthetic fixtures
  -> deterministic rules and canonical failure IDs
  -> actor-routed tasks
  -> SMS/IVR companion
  -> mock government-adjacent adapters
  -> draft-only packet
  -> audit and dashboard visibility
```

The most important assembly decisions are already frozen in `05`, `06`, `10`, `12`, `13`, `18`, and `19`:

- `06_FAILURE_MODE_DATABASE.md` is canonical for `PMK-F001` through `PMK-F015`.
- `05_PMKISAN_STATE_MACHINE.md` is canonical for `PMK_LIFECYCLE_*`, `KS_CASE_*`, `KS_SMS_*`, actors, events, timers, and alias mapping.
- User-marked completion is never official completion.
- AI explains and drafts; rules decide.
- SMS is a template-driven command/checklist channel, not a freeform AI chatbot.
- All official integrations remain mock or future/authorized.

## Cross-File Review Of Files 02-27

| file | role | assembly status | notes for next audit |
|---|---|---|---|
| `02_HACKATHON_REQUIREMENTS.md` | Submission thesis, MVP requirements, judge acceptance tests. | Strong. | Acceptance tests are useful but intentionally high-level; `20` expands them into package and E2E coverage. |
| `03_PMKISAN_DOMAIN_MODEL.md` | Official PM-KISAN source and claim base. | Strong. | Source hierarchy and gaps are clear. Keep `03:C-PMK-017` as key prerequisite source. |
| `04_PMKISAN_CITIZEN_JOURNEY.md` | Citizen-facing journey and early failure IDs. | Weak spot. | Contains early shorthand IDs that are superseded by `06` and alias map in `05`. Build must not import these IDs directly. |
| `05_PMKISAN_STATE_MACHINE.md` | Canonical state-machine freeze. | Strong and controlling. | Treat this as source of truth for states, actors, events, timers, and failure alias decisions. |
| `06_FAILURE_MODE_DATABASE.md` | Canonical failure taxonomy. | Strong and controlling for failures. | Some lifecycle snippets predate the final `05` enum set; use `05` for lifecycle names. |
| `07_CITIZEN_PAIN_POINTS.md` | Pain and accessibility evidence. | Strong for UX rationale. | Some homepage material was search-captured after fetch timeouts; do not promote exact wording to deterministic copy without reverification. |
| `08_MIDDLEMAN_ANALYSIS.md` | Assisted access, middleman benefit/harm model. | Strong for product and safety. | Treat user evidence only as scenario input, never as deterministic workflow authority. |
| `09_SMS_FEASIBILITY.md` | India SMS feasibility and constraints. | Strong. | Provider capability remains unresolved; simulator and provider abstraction are mandatory. |
| `10_SMS_UX_SPECIFICATION.md` | SMS states, grammar, templates, UX. | Strong and testable. | Use as canonical SMS template/grammar source. |
| `11_AI_ARCHITECTURE.md` | AI architecture and schemas. | Strong. | Duplicates several schemas with `27`; add equivalence tests or choose a generated schema source. |
| `12_WORKFLOW_ENGINE.md` | Workflow modules, guards, transitions, test matrix. | Strong and build-facing. | Keep as engine behavior source; `20` expands its test matrix. |
| `13_MOCK_GOVERNMENT_SYSTEM.md` | Mock adapter contracts. | Strong. | Ensure no mock adapter can hide a live client. |
| `14_DATABASE_SCHEMA.md` | Database schema contract. | Mostly strong; one issue. | References `synthetic_personas.persona_id`, but no `synthetic_personas` table is defined. |
| `15_API_SPECIFICATION.md` | API contract and errors. | Mostly strong; one label issue. | Common request labels are `SYNTHETIC`/`MOCKED`, but SMS endpoints use `SYNTHETIC SMS SIMULATOR`; normalize or document mapping. |
| `16_FRONTEND_SPECIFICATION.md` | Web frontend contract. | Strong. | Component acceptance needs implementation-level test IDs; `20` maps main cases. |
| `17_DASHBOARD_SPECIFICATION.md` | Dashboard/operator contract. | Strong. | Good dashboard test matrix exists; `20` renames and integrates with broader QA plan. |
| `18_SECURITY_MODEL.md` | Threat model and security matrix. | Strong. | MVP and production tests are mixed in one matrix; CI should separate them. |
| `19_SYNTHETIC_DATA_SPEC.md` | Fixtures, negative categories, synthetic data rules. | Strong for MVP fixtures. | Full standalone fixtures are missing for several failure IDs, so unit tests must cover those or additional fixture extensions should be added later. |
| `20_TESTING_STRATEGY.md` | QA strategy. | Missing before this pass; now created. | Next audit should compare against implementation once code exists. |
| `21_PRODUCTION_ARCHITECTURE.md` | Future architecture and deployment gates. | Strong. | Production remains no-go without authorization and legal/security program. |
| `22_COMPETITIVE_ANALYSIS.md` | Competition and differentiation. | Strong for product positioning. | Some claims based on search extracts/partner pages should stay `SUPPORTED` where appropriate. |
| `23_HACKATHON_JUDGE_ANALYSIS.md` | Judge risk analysis. | Strong. | Highest risk is still Kisan eMitra overlap; demo must show recovery workspace early. |
| `24_DEMO_SCRIPT.md` | Three-minute demo script. | Strong. | Primary and fallback endings both need rehearsal; avoid implying real payment recovery. |
| `25_TECH_STACK_DECISION.md` | ADRs and stack choice. | Good. | Drizzle vs Prisma intentionally unresolved; decide against actual repo conventions. |
| `26_REPOSITORY_ARCHITECTURE.md` | Proposed monorepo and test architecture. | Good. | Test section is high-level; use `20` to generate concrete test suites. |
| `27_AI_PROMPT_ARCHITECTURE.md` | Prompt templates, validation, tool policy. | Strong. | Some prompt text forbids broad "Official" phrasing while safe copy often says official channels; validator should target forbidden claims, not necessary safe references. |

## Missing Or Weak Files For Next Audit Agent

### Missing before this pass

- `20_TESTING_STRATEGY.md` was absent. It has now been created.

### Weak or drift-prone

1. `04_PMKISAN_CITIZEN_JOURNEY.md`
   - Issue: early failure-ID shorthand conflicts with canonical taxonomy.
   - Risk: implementers may accidentally use outdated IDs.
   - Recommendation: add a visible note in a future doc pass that `05` and `06` are controlling.

2. `06_FAILURE_MODE_DATABASE.md`
   - Issue: contains useful but older lifecycle snippet terms that are not identical to canonical `05` state names.
   - Risk: implementation enum drift.
   - Recommendation: add tests that derive lifecycle enums only from `05`.

3. `07`, `08`, and `22`
   - Issue: some official-page claims rely on search-rendered extracts after direct fetch timeouts.
   - Risk: exact UI copy or source confidence may be overstated.
   - Recommendation: reverify before using exact public product copy or deterministic wording.

4. `11` and `27`
   - Issue: duplicated JSON schemas.
   - Risk: schema drift.
   - Recommendation: one generated schema source of truth or test byte/semantic equivalence between copies.

5. `14_DATABASE_SCHEMA.md`
   - Issue: `synthetic_personas` FK is referenced without a table definition.
   - Risk: migration/implementation confusion.
   - Recommendation: add `synthetic_personas` table or change to fixture metadata reference.

6. `15_API_SPECIFICATION.md`
   - Issue: `X-KS-Request-Label` common header accepts `SYNTHETIC`/`MOCKED`, but SMS endpoints use `SYNTHETIC SMS SIMULATOR`.
   - Risk: request-validation ambiguity.
   - Recommendation: normalize enum to `SYNTHETIC`, `MOCKED`, `SYNTHETIC_SMS_SIMULATOR`, or require the simulator label in a separate channel field.

7. `18_SECURITY_MODEL.md`
   - Issue: MVP and future production tests are in one matrix.
   - Risk: CI may block MVP on production-only gates or miss MVP gates.
   - Recommendation: split into `mvp-required` and `production-required` categories.

8. `19_SYNTHETIC_DATA_SPEC.md`
   - Issue: six fixtures cover the demo spine but not all failure IDs as standalone scenarios.
   - Risk: low coverage for `PMK-F004`, `PMK-F006`, `PMK-F008`, `PMK-F011`, `PMK-F013`, and `PMK-F014`.
   - Recommendation: either create extension fixtures or explicitly test these through unit-level normalized statuses.

9. `24_DEMO_SCRIPT.md`
   - Issue: primary outcome is payment credited, fallback is packet ready.
   - Risk: if build only supports packet fallback, presenter may overpromise.
   - Recommendation: rehearse both paths and keep "mock payment" language prominent.

10. `27_AI_PROMPT_ARCHITECTURE.md`
    - Issue: broad prompt-level forbidden language includes "Official" in one place, while safe copy must still mention "official channels".
    - Risk: overly strict validator blocks safe text.
    - Recommendation: validate forbidden claims such as "official service" or "official PM-KISAN assistant", not every safe use of "official channel".

## Testing Strategy Decisions

### 1. Test the safety boundary as a first-class product feature

The QA strategy treats refusal, redaction, labels, audit, and no-live-adapter behavior as required success cases, not edge cases.

Core tests:

- `TEST-SAFETY-001` through `TEST-SAFETY-010`
- `TEST-AUTH-001` through `TEST-AUTH-008`
- `TEST-ADAPTER-007`
- `TEST-DOC-004` and `TEST-DOC-005`

### 2. Test SMS by state behavior, not delivery luck

The SMS proof should pass through simulator or provider replay even if carrier delivery fails.

Core tests:

- `TEST-SMS-005`
- `TEST-SMS-006`
- `TEST-SMS-REL-001` through `TEST-SMS-REL-009`
- `TEST-DEMO-002`

### 3. Test AI by structured output and validator behavior

AI success means schema-valid, source-bounded, non-authoritative output. It does not mean freeform correctness.

Core tests:

- `TEST-AI-001` through `TEST-AI-014`
- `TEST-SAFETY-008`
- `TEST-SAFETY-009`

### 4. Test every failure ID

The final testing artifact maps all `PMK-F001` through `PMK-F015` to at least one test. Some are MVP fixture-backed, others need unit-only synthetic normalized statuses unless more fixtures are added.

Potential fixture gaps:

- `PMK-F004`
- `PMK-F006`
- `PMK-F008`
- `PMK-F011`
- `PMK-F013`
- `PMK-F014`

### 5. Test research documents until code exists

Because this is still a research repository, the strategy includes document QA tests:

- metadata and disclosure scans,
- canonical-ID scans,
- boundary scans,
- label scans,
- source-confidence scans,
- schema drift scans.

## Handoff Recommendations

For implementation:

1. Generate one canonical domain package from `05` and `06`.
2. Keep all tests fixture-first and synthetic-only.
3. Add CI tests for forbidden official adapter URLs in prototype config.
4. Add schema equivalence tests for `11` and `27`.
5. Add request-label validation tests for `15`.
6. Add migration/schema tests for the missing `synthetic_personas` reference in `14`.
7. Run demo rehearsal tests before any judge presentation.

For next research audit:

1. Reverify search-captured official-page claims.
2. Decide whether to patch `04` with a visible non-canonical failure-ID note.
3. Decide whether to extend `19` with more standalone failure fixtures.
4. Separate MVP and future-production security gates in `18`.
5. Normalize request-label vocabulary across `13`, `15`, and `19`.

## Final Summary

Agent 20 filled the missing QA artifact and tied the corpus together through named tests and failure-ID traceability. The repository is now easier to hand to a builder or audit agent: the critical paths, fixture coverage, safety gates, SMS reliability behavior, AI validator requirements, mock adapter contracts, dashboard acceptance, and demo rehearsal expectations are explicit.
