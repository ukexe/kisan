# Research Sources And Claim Registry

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This artifact consolidates the source and claim registry used across Kisan Sahayak final files `02` through `27` and the `_work` memos. It is an audit handoff file: implementers should use it to trace product rules, safety claims, SMS claims, AI claims, competition claims, and open gaps back to source classes and confidence levels.

No live government interaction was performed for this audit. No real beneficiary status, Aadhaar, OTP, bank, phone, PM-KISAN registration, payment, land-record, grievance, or other PII was used or reproduced.

## Registry Use Rules

- Source IDs such as `S-PMK-001` are often file-local. Use composite references like `03:S-PMK-001` or `06:S-DBT-005` in implementation notes to avoid collisions.
- Claim IDs are also file-local unless the source file is included. Use composite refs such as `03:C-PMK-017`, `06:C-DBT-010`, `09:C-SMS-007`, `18:C-SEC-002`, or `22:C-COMP-012`.
- Deterministic PM-KISAN recovery rules may use only `VERIFIED` official facts, or explicitly labeled synthetic fixture behavior. `SUPPORTED`, `SECONDARY_EVIDENCE`, `USER_EVIDENCE`, and `DESIGN_DECISION` claims can support UX, scenario design, or architecture, but cannot determine official citizen obligations.
- Search-rendered official-page extracts, timed-out fetch fallbacks, partner pages, provider documentation, journalism, and app reviews must keep their limitations visible.
- Every implementation surface must preserve the disclosure and one of `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.

## Primary Source Registry

### PM-KISAN Domain And Payment Sources

| composite source ref | Source | Type / tier | Used for | Key limitations |
|---|---|---|---|---|
| `03:S-PMK-001`, `06:S-PMK-001`, `07:S-PMK-001`, `08:S-PMK-001` | PM-KISAN Revised Operational Guidelines, revised 29.03.2020, `https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf` | Official guideline / Tier 1 | Scheme structure, family unit, exclusions, State/UT responsibility, land records, PM-KISAN portal, FTO/sanction/PFMS/payment/failure/reprocessing, grievance committees. | Older than later mandatory eKYC and land-seeding confirmations; use later 2025-2026 sources for current mandatory gate language. |
| `03:S-PMK-002`, `06:S-PMK-004`, `07:S-PMK-003`, `22:S-COMP-001` | Official PM-KISAN homepage, `https://www.pmkisan.gov.in/` | Official portal / Tier 1 | Homepage scheme summary, eKYC notice, Know Your Status, suspected exclusion/physical verification, Kisan eMitra and citizen services. | Several files note direct fetch timeouts or search-rendered extracts. Reverify exact copy before product UI or deterministic wording. |
| `03:S-PMK-003` | PIB 21st Instalment of PM-KISAN, Release ID 2191651, 19 Nov 2025 | PIB / Tier 1 | Current PM-KISAN scale, eKYC routes, Kisan eMitra, portal/app, facilitation centres, grievance concepts. | PIB summary, not an operations manual. |
| `03:S-PMK-004`, `06:S-PMK-003`, `22:S-COMP-004` | PIB 22nd Instalment / PM-KISAN factsheet, 19 Mar 2026 | PIB / Tier 1 | Current prerequisite framing: land records seeded, Aadhaar-bank linking, eKYC complete; technology-enabled service delivery and Kisan eMitra. | Summary source; not a full status-code dictionary. |
| `03:S-PMK-005` | PIB Implementation of PM-KISAN Yojana, Release ID 1941402, 21 Jul 2023 | PIB / Tier 1 | State/UT verification, land-seeded farmers, Aadhaar-seeded accounts, KYC pending. | High-level public communication. |
| `03:S-PMK-006`, `06:S-PMK-002`, `07:S-PMK-004` | Lok Sabha AU259 on PM-KISAN 23rd instalment and mandatory conditions | Parliament answer / Tier 1 | 23rd instalment scale and mandatory land seeding, eKYC, Aadhaar-bank linking. | Maharashtra question context, but answer states scheme-level requirements. |
| `03:S-PMK-007`, `_work/agent03:S-PMK-305` | Lok Sabha AU448 on PM-KISAN beneficiaries | Parliament answer / Tier 1 | Confirms land seeding, eKYC, Aadhaar-bank linking as mandatory. | Does not describe status-code mappings or recovery timing. |
| `03:S-PMK-008`, `22:S-COMP-002` | PM-KISAN FAQ, `https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf` | Official FAQ / Tier 1 | Beneficiary database, Aadhaar, bank account, delayed instalment principle, legacy eligibility language. | Some files note direct fetch timeout or use through seed/search extracts; older small/marginal farmer language conflicts with current all-landholding framing. |
| `03:S-PMK-009` | Additional PM-KISAN FAQ dated 13.02.2019 | Official FAQ / Tier 1 | Urban/rural cultivable land distinction, non-cultivable land, post-cutoff transfer questions. | Older source; use carefully with later/revised sources. |
| `03:S-PMK-010`, `_work/agent03:S-PMK-303`, `22:S-COMP-005` | PM-KISAN grievance/query page | Official portal / Tier 1 | Register Query / Know Query Status concepts and fields. | No query was registered or tracked; several files rely on public extracts due fetch limits. |
| `03:S-PMK-011` | PM-KISAN address correction page | Official portal / Tier 1 | Narrow "Beneficiary does not belong to our State/District" address/location correction. | Must not be generalized to all address, land, or data-correction routes. |
| `03:S-PMK-012` | PM-KISAN missing beneficiary information update page | Official portal / Tier 1 | Missing beneficiary information update concept. | No live form use; exact current fields may change. |
| `03:S-PMK-013` | PM-KISAN new farmer registration form | Official portal / Tier 1 | Registration concept, Aadhaar/mobile/state fields, Aadhaar authentication notice. | No form submitted; no automation allowed. |
| `03:S-PMK-014` | Lok Sabha AU1637 on State/UT verification and mandatory gates | Parliament answer / Tier 1 | State/UT verification, self-registration, mandatory land seeding/Aadhaar payment/eKYC, resumption after completion. | High-level answer, not detailed UI process. |

### DBT, PFMS, NPCI, Aadhaar, And Payment Sources

| composite source ref | Source | Type / tier | Used for | Key limitations |
|---|---|---|---|---|
| `06:S-DBT-001` | DBT Bharat SOP for DBT Payments | DBT Mission SOP / Tier 1 | Generic DBT lifecycle, validation, payment file processing, response files, T+4 response timing, alternate channel principle. | Generic DBT, not PM-KISAN-specific. |
| `06:S-DBT-002` | DBT Bharat SOP Modules for DBT | DBT Mission SOP / Tier 1 | DBT stakeholder roles, validation, PFMS loop, payment and feedback architecture. | Generic and OCR quality imperfect. |
| `06:S-DBT-003`, `_work/agent03:S-PMK-306` | PFMS FAQ | Official PFMS FAQ / Tier 1/2 | PFMS validation, Aadhaar priority, account fallback, bank validation, PFMS does not seed Aadhaar at NPCI. | Agency-facing and generic; do not override PM-KISAN-specific mandatory conditions. |
| `06:S-DBT-004`, `_work/agent03:S-PMK-308` | Aadhaar Payments Bridge System SOP | NPCI/APB SOP hosted by DBT Bharat / Tier 1/2 | APB statuses, mapper, return/reject reasons, bank mapping/de-seeding/reseeding. | Bank operations source, not PM-KISAN citizen UX. |
| `06:S-DBT-005`, `_work/agent03:S-PMK-309` | DBT Bharat Aadhaar seeding process / step-by-step guide | DBT/NPCI guide / Tier 1/2 | Distinguishes bank CBS Aadhaar linking from NPCI mapper update; banks update mapper records. | Generic DBT examples; bank-specific channels vary. |
| `_work/agent03:S-PMK-307` | PFMS Validation / Payment / Rejection Remedies | Official PFMS remedy table / Tier 2 | Bank branch mapper remedies and scheme-owner correction routes for validation/payment rejections. | Generic PFMS; PM-KISAN state/channel details vary. |
| `_work/agent03:S-PMK-310` | UIDAI Aadhaar Authentication and Offline Verification Regulations, 2021 clean copy | UIDAI regulation / Tier 2 | eKYC/authentication definitions, consent, requesting entities, authentication failure reasons. | UIDAI framework source, not PM-KISAN payment rule source. |
| `_work/agent03:S-PMK-311` | UIDAI Authentication Requesting Agency page | UIDAI page / Tier 2 | AUA/KUA/requesting-entity onboarding boundary. | High-level ecosystem page. |
| `_work/agent03:S-PMK-312` | PIB Face Authentication for PM-KISAN | PIB / Tier 1 | PM-KISAN mobile app face-authentication eKYC and consent. | Historical adoption numbers are time-bound. |

### State Land And Assisted Access Sources

| composite source ref | Source | Type / tier | Used for | Key limitations |
|---|---|---|---|---|
| `_work/agent04:S-PMK-406` | Maharashtra Government Resolution on PM-KISAN procedure, 15 Jun 2023 | Official state GR / Tier 1 | Maharashtra applicant, agriculture, revenue, Tehsildar, Talathi, village committee, `7/12`, `8A`, mutation workflow. | Marathi/OCR source; public copy should be reviewed by a Marathi reader. State-specific only. |
| `_work/agent04:S-PMK-407` | Mahabhulekh v2.0 | Official Maharashtra land-record portal / Tier 1 | Maharashtra land-record artifacts: `7/12`, `8A`, property card. | Fetch limitations; no live lookup performed. |
| `_work/agent04:S-PMK-408`, `_work/agent04:S-PMK-409` | Karnataka FRUITS NIC and NeGD pages | Official / Tier 1 | Comparator for farmer registry, land records, Aadhaar, NPCI, DBT, PM-KISAN architecture. | Strong architecture evidence, weaker farmer-facing PM-KISAN correction workflow. |
| `_work/agent04:S-PMK-410`, `_work/agent04:S-PMK-411` | UP Agriculture and UP Bhulekh sources | Official / Tier 1 | Candidate state context and land-record correction concepts. | No full official PM-KISAN land-seeding workflow found in this pass. |
| `_work/agent04:S-PMK-412`, `_work/agent04:S-PMK-413` | Rajasthan Apna Khata and Odisha Agriculture sources | Official / Tier 1 | Candidate state context. | PM-KISAN-specific land-seeding workflow not directly documented in reviewed evidence. |
| `07:S-UX-001`, `08:S-UX-001` | Digital India Common Services Centres | Official / Tier 1 | CSCs as legitimate assisted-access infrastructure. | Does not assess quality, fees, or PM-KISAN outcomes. |
| `07:S-UX-002`, `08:S-UX-002` | PIB Digital Infrastructure factsheet | PIB / Tier 1 | Connectivity, digital literacy, BHASHINI/language context. | General digital access source, not PM-KISAN-specific usability study. |
| `07:S-UX-003`, `08:S-UX-003` | PIB Kisan eMitra release | PIB / Tier 1 | PM-KISAN language/voice support and farmer query scale. | Capability and scale source, not evidence of recovery-workspace behavior. |
| `07:S-UX-004`, `08:S-UX-004` | Foundation for Agrarian Studies analysis of NSSO 2025 data | Institutional secondary / Tier 3 | Rural digital access, literacy, gender/social group and smartphone constraints. | Secondary analysis, not PM-KISAN-specific. |
| `07:S-UX-005`, `08:S-UX-005` | The Wire / LibTech India PM-KISAN eKYC reporting | Journalism / Tier 3 | Pain discovery around eKYC, app reliability, repeated visits and exclusion risks. | Individual narratives omitted; no prevalence or policy authority. |
| `07:S-UX-006`, `08:S-UX-006` | PMKISAN GoI Google Play listing and public reviews | App listing and user evidence / Tier 4 for reviews | Pain discovery categories. | Self-selected, noisy, and not deterministic evidence. |

### SMS, IVR, Telecom, And Language Sources

| composite source ref | Source | Type / tier | Used for | Key limitations |
|---|---|---|---|---|
| `09:S-SMS-001` | TRAI Advice to Senders/Telemarketers | Official regulator / Tier 1 | PE registration, headers, templates, consent concepts, service message definition. | High-level guidance; legal review still required. |
| `09:S-SMS-002` | TRAI TCCCPR 2018 | Official regulation / Tier 1 | Preferences, consent, opt-out, CPRF/1909 mechanisms. | Must be read with amendments and counsel. |
| `09:S-SMS-003` | TRAI TCCCPR 2025 amendment | Official regulation / Tier 1 | Header suffix categories and URL/APK/callback scrubbing. | Operational rollout depends on providers/access providers. |
| `09:S-SMS-004`, `09:S-SMS-012`, `09:S-SMS-013`, `09:S-SMS-014`, `09:S-SMS-015`, `09:S-SMS-022` | Twilio, Plivo, Exotel India SMS/IVR docs | Provider technical / Tier 3 | Provider support variation, inbound webhooks, DLT fields, sender IDs, callback handling, IVR menu behavior. | Vendor-specific and account/route dependent. |
| `09:S-SMS-005`, `09:S-SMS-006`, `09:S-SMS-007` | AWS India SMS sender/template docs and blog | Provider technical / Tier 3 | Entity ID, Template ID, exact template matching. | Provider-specific; blog terminology may age. |
| `09:S-TECH-008`, `09:S-TECH-009`, `09:S-TECH-010`, `09:S-TECH-011` | Twilio SMS length/callback/webhook docs and SMPP guide | Technical / Tier 3 | GSM-7/UCS-2 segment limits, webhook fields, callback ordering, multipart mechanics. | General/provider-specific; not legal authority. |
| `09:S-UX-016`, `09:S-UX-017`, `09:S-UX-018` | mKisan and Kisan Call Centre official sources | Official / Tier 1 | Agriculture precedent for SMS, voice, Pull SMS, USSD, IVRS, and local-language call support. | Agriculture advisory context, not PM-KISAN payment rescue. |
| `09:S-UX-019` | Bhashini about page | Official / Tier 1 | Voice-first multilingual AI inclusion rationale. | General platform, not a Kisan Sahayak integration approval. |
| `09:S-UX-020` | IAMAI/Kantar Internet in India 2025 press release | Industry / Tier 3 | Shared-device and rural internet usage caution. | Press release, not full methodology. |
| `09:S-SMS-021` | Mobile Seva / ESMS | Official government platform / Tier 1 | Government SMS/IVRS precedent and DLT-style template parameters. | Departmental service, not public hackathon API. |

### Competition And Differentiation Sources

| composite source ref | Source | Type / tier | Used for | Key limitations |
|---|---|---|---|---|
| `22:S-COMP-004`, `22:S-COMP-007`, `_work/agent12:S-COMP-007` | PIB PM-KISAN Kisan eMitra material | Official / Tier 1 | Official AI chatbot overlap: payment, registration, eligibility, application status, payment updates, multilingual support. | Public capability description, not complete product UX audit. |
| `22:S-COMP-008`, `_work/agent12:S-COMP-008` | Wadhwani AI Kisan eMitra page | Partner / Tier 2 | Strong overlap risk: partner-described AI grievance redressal and personalized information. | Partner marketing/impact page, not statutory authority. |
| `22:S-COMP-009`, `22:S-COMP-010` | Kisan Sarathi official pages | Official / Tier 1 | Agri advisory, KVK expert queries, IVRS, schemes, PM-KISAN status mention. | Not proven as PM-KISAN payment-recovery case manager. |
| `22:S-COMP-011` | UMANG / NeGD | Official / Tier 1 | Broad government service aggregation. | PM-KISAN-specific service details not verified from that page. |
| `22:S-COMP-012`, `22:S-COMP-013` | Mobile Seva pages | Official / Tier 1 | Government mobile delivery channel. | Not Kisan Sahayak authorization. |
| `22:S-COMP-014`, `22:S-COMP-015` | CPGRAMS and Samadhan Didi sources | Official / Tier 1 | Grievance lodging/tracking/appeal and AI multilingual grievance registration/routing. | Samadhan Didi source partly search/seed extracted due PDF timeout. |
| `22:S-COMP-016`, `22:S-COMP-017` | DeHaat and AgroStar public pages | Private / Tier 3 | Farmer-facing trust and attention competitors. | Public pages may omit logged-in support features. |

### Internal Synthesis Sources

| composite source ref | Source | Type | Used for | Key limitations |
|---|---|---|---|---|
| `SEED:india-public-digital-services-decision-brief` | `research/india-public-digital-services-decision-brief.md` | Internal synthesis | Product selection, seed evidence list, service landscape, safety framing, recommended PM-KISAN wedge. | Not a primary authority; use its cited sources for official claims. |
| `02` through `27` | Final Kisan Sahayak research artifacts | Build research artifacts | Requirements, domain, workflow, SMS, AI, API, schema, frontend, dashboard, security, synthetic data, testing, architecture, demo. | Some files intentionally contain design decisions, not official facts. |
| `_work/agent01` through `_work/agent20` | Work memos | Research audit trail | Source notes, claim registers, limitations, handoff decisions. | Memos are supporting artifacts; final files control unless an audit identifies drift. |

## Consolidated Claim Registry

### PM-KISAN Official Facts Eligible For Deterministic Rules

| composite claim ref | Consolidated claim | Class / confidence | Implementation consequence |
|---|---|---|---|
| `03:C-PMK-001`, `06:C-PMK-001`, `_work/agent03:C-PMK-301` | PM-KISAN is an official income-support DBT scheme for eligible landholding farmer families, paying Rs. 6,000 per year in three Rs. 2,000 installments. | `OFFICIAL_FACT` / `VERIFIED` | Model Rs. 2,000 installment recovery; do not frame as loan waiver, insurance, or compensation. |
| `03:C-PMK-003`, `_work/agent03:C-PMK-302` | The eligibility unit is husband, wife, and minor children owning cultivable land as per State/UT land records. | `OFFICIAL_FACT` / `VERIFIED` | Synthetic duplicate/family and physical verification fixtures must model family unit carefully and avoid real eligibility decisions. |
| `03:C-PMK-006`, `03:C-PMK-007`, `06:C-PMK-002`, `_work/agent04:C-PMK-401`, `_work/agent04:C-PMK-402` | State/UT governments identify, verify, upload, maintain, and correct beneficiary and land-linked data. | `OFFICIAL_FACT` / `VERIFIED` | Land/state upload issues route to State/UT/local agriculture or revenue actors, not a central-only or app-only process. |
| `03:C-PMK-016`, `06:C-PMK-004`, `_work/agent03:C-PMK-313`, `_work/agent03:C-PMK-314` | PM-KISAN payment flow includes State FTO, sanction, PFMS/banking processing, credit/failure reporting, and failed-transaction verification/reprocessing. | `OFFICIAL_FACT` / `VERIFIED` | Payment must be a state machine. Failed payment can route to evidence/reprocessing concepts but never live payment action. |
| `03:C-PMK-017`, `06:C-PMK-005`, `06:C-PMK-006`, `_work/agent03:C-PMK-305`, `_work/agent03:C-PMK-306` | Land seeding, eKYC, and Aadhaar-bank linking/seeding are current mandatory PM-KISAN prerequisites for receiving benefits. | `OFFICIAL_FACT` / `VERIFIED` | Deterministic synthetic blockers may be created for these flags when shown in synthetic status. Keep the three gates independent. |
| `03:C-PMK-018`, `_work/agent03:C-PMK-307`, `_work/agent03:C-PMK-308` | PM-KISAN eKYC routes include OTP-based, CSC biometric, and face-auth/mobile-app routes in official material. | `OFFICIAL_FACT` / `VERIFIED` | Explain official eKYC options, but never perform eKYC, collect Aadhaar/OTP/biometrics/face data, or claim official completion. |
| `03:C-PMK-019`, `04`, `_work/agent03:C-PMK-309` | PM-KISAN portal/app/CSC channels support registration and status concepts, with State/UT approval required. | `OFFICIAL_FACT` / `VERIFIED/SUPPORTED` | Registration/status is official-channel only; no live form automation or exact status field assumption without direct source. |
| `03:C-PMK-022`, `03:C-PMK-023`, `06:C-PMK-008`, `06:C-PMK-009` | PM-KISAN query/grievance concepts exist, including PM-KISAN portal, CPGRAMS references, and State/District grievance committees, with "preferably within two weeks" from older guidelines. | `OFFICIAL_FACT` / `VERIFIED/SUPPORTED` | Generate draft packets only. Use "preferably" only as soft source-backed language, never as a guaranteed SLA. |
| `06:C-PMK-010`, `22:C-COMP-003` | Delayed installments may be payable after delay causes are resolved, except rejection under exclusion criteria. | `OFFICIAL_FACT` / `VERIFIED` | Synthetic back-payment/payment-ready simulation is allowed only for correctable blockers and must not apply to confirmed exclusion. |

### DBT, PFMS, NPCI, Aadhaar Claims

| composite claim ref | Consolidated claim | Class / confidence | Implementation consequence |
|---|---|---|---|
| `06:C-DBT-001`, `06:C-DBT-005`, `06:C-DBT-006` | Generic DBT/PFMS payment processing includes validation, payment files, status response, and success/failure feedback loops. | `OFFICIAL_FACT` / `VERIFIED` | Useful payment lifecycle scaffold, but label PM-KISAN-specific timing as unresolved unless PM-KISAN source supports it. |
| `06:C-DBT-010`, `06:C-DBT-011`, `_work/agent03:C-PMK-315`, `_work/agent03:C-PMK-318`, `_work/agent03:C-PMK-322` | Bank CBS Aadhaar linking and NPCI mapper update are distinct; PFMS does not perform NPCI seeding; mapper update is a bank route. | `OFFICIAL_FACT` / `VERIFIED` | Bank task must say "Aadhaar DBT/NPCI mapper seeding", not "PFMS will fix" or generic Aadhaar KYC. |
| `06:C-DBT-013`, `_work/agent03:C-PMK-321` | APB return reasons include account closed, KYC pending, inoperative/dormant, blocked/frozen, Aadhaar not mapped, invalid Aadhaar, de-seeded, and missing IIN mapping. | `OFFICIAL_FACT` / `VERIFIED` for generic APB | Use as mock failure reason families only when fixture supplies the reason. Do not invent hidden PM-KISAN reasons. |
| `06:C-DBT-014`, `06:PMK-F012`, `_work/agent03:C-PMK-320` | DBT can route to the latest active mapped bank; success-not-found can be a plausible generic DBT scenario. | `OFFICIAL_FACT` generic / `TENTATIVE` PM-KISAN symptom | Explain as uncertainty; ask for official/bank confirmation; avoid fraud or payment-loss claims. |
| `_work/agent03:C-PMK-323` through `_work/agent03:C-PMK-326` | UIDAI eKYC/authentication requires regulated requesting entities, consent, specified flows, and can expose failure categories. | `OFFICIAL_FACT` / `VERIFIED` | Real eKYC is future/authorized only. Synthetic eKYC failures can be explained but not authenticated or validated. |

### Canonical Workflow And Failure Claims

| composite claim ref | Consolidated claim | Class / confidence | Implementation consequence |
|---|---|---|---|
| `05`, `12`, `_work/agent08` | Kisan Sahayak must maintain separate `PMK_LIFECYCLE_*`, `KS_CASE_*`, and `KS_SMS_*` state machines. | `DESIGN_DECISION` from official facts / `VERIFIED` as project invariant | SMS/user task completion cannot mutate synthetic PM-KISAN lifecycle without a separate mock fixture event. |
| `05`, `06`, `12`, `20` | `06_FAILURE_MODE_DATABASE.md` is canonical for `PMK-F001` through `PMK-F015`; earlier shorthand in `04` is non-canonical. | `DESIGN_DECISION` / `VERIFIED` as project invariant | Build must not import early `04` failure IDs directly. Add alias tests. |
| `05:RULE-PMK-001` through `05:RULE-PMK-010`, `12` rule catalog | Deterministic recovery rules are allowed only where source confidence and fixture labels permit them. | Mixed confidence by rule | Rules for eKYC, land dependency, bank mapper, returned payment with disclosed reason, and confirmed exclusion are stronger; physical verification, exact public status labels, and timers need limitation labels. |
| `12:GUARD-*`, `18:C-SEC-*` | Safety, claim firewall, synthetic-only, no-official-claim, multi-blocker, physical hold, unknown return, and payment-pending guards are required. | `DESIGN_DECISION` / `SUPPORTED-VERIFIED` | Implement these as release-blocking guards, not optional UX copy. |

### SMS, IVR, And Telecom Claims

| composite claim ref | Consolidated claim | Class / confidence | Implementation consequence |
|---|---|---|---|
| `09:C-SMS-001` through `09:C-SMS-006` | India production SMS has DLT, header, template, consent, preference, category, and opt-out constraints. | `OFFICIAL_FACT` / `VERIFIED-SUPPORTED` | Production SMS cannot be assumed. MVP should use simulator or allowlisted/test route with explicit opt-in. |
| `09:C-SMS-007`, `10:C-UX-001`, `25:ADR-008` | Domestic route messages require template-first sending; freeform LLM-generated production SMS is unsafe. | `SECONDARY_EVIDENCE` plus `DESIGN_DECISION` / `SUPPORTED` | LLM can select a template and bounded variables only. |
| `09:C-SMS-008`, `10:C-UX-002` | GSM-7 and UCS-2 segment limits make Hindi/regional script SMS short and costly. | `SECONDARY_EVIDENCE` / `SUPPORTED` | MVP uses English and Roman Hindi. Hindi/regional templates need human review and segment measurement. |
| `09:C-SMS-010`, `10:C-UX-003`, `12` SMS contract | Delivery callbacks are asynchronous and may arrive out of order; inbound support varies by provider. | `SECONDARY_EVIDENCE` / `SUPPORTED` | Use idempotent webhooks and monotonic delivery state. SMS proof should work through simulator/replay. |
| `09:C-SMS-014`, `09:C-SMS-015`, `10:C-UX-004` through `10:C-UX-009` | Official agriculture services support SMS/voice/IVR patterns; IVR is a credible accessibility companion. | `OFFICIAL_FACT` plus `DESIGN_DECISION` / `VERIFIED-SUPPORTED` | Include IVR preview or simulator; SMS is a companion channel, not primary diagnosis or identity. |
| `09:C-SMS-016`, `10:C-UX-007`, `18:C-SEC-003` | Phone number is a weak identifier because of shared/reassigned/helper-controlled phones. | `SECONDARY_EVIDENCE` / `SUPPORTED` | Use case aliases, short sessions, confirmation, no personal details in SMS. |

### AI And Prompt Safety Claims

| composite claim ref | Consolidated claim | Class / confidence | Implementation consequence |
|---|---|---|---|
| `11:C-AI-001`, `25:ADR-005`, `27` shared prompt | AI explains, classifies non-sensitive hints, reads synthetic artifacts, and drafts packets; rules decide workflow state. | `DESIGN_DECISION` / `SUPPORTED` | AI output must not directly mutate `PMK_LIFECYCLE_*`, `KS_CASE_*`, `KS_SMS_*`, or tasks. |
| `11:C-AI-002`, `27` Prompt 8 | Production outbound SMS is template-selected, not model-written. | `DESIGN_DECISION` / `SUPPORTED` | Implement SMS template selection schema and validator. |
| `11:C-AI-003`, `18:C-SEC-002`, `27` | Model inputs must pass sensitive-input filtering and redaction. | `DESIGN_DECISION` / `VERIFIED` as boundary | Block Aadhaar, OTP, bank, phone, PM-KISAN IDs, land, payment, grievance data before AI. |
| `11:C-AI-004`, `27` validation rules | Model confidence never upgrades research/source confidence. | `DESIGN_DECISION` / `SUPPORTED` | A confident model cannot turn `SUPPORTED_SECONDARY` or `USER_EVIDENCE` into a deterministic rule. |
| `11:C-AI-005`, `18:C-SEC-004`, `27` injection guard | SMS, OCR, upload, status, and grievance text are untrusted and may contain prompt injection. | `DESIGN_DECISION` / `SUPPORTED` | Use delimiters, schemas, allowlisted refs, and forbidden-phrase validators. |

### Security, Privacy, Synthetic Data, And Build Claims

| composite claim ref | Consolidated claim | Class / confidence | Implementation consequence |
|---|---|---|---|
| `18:C-SEC-001`, `19` synthetic data rules | MVP uses only synthetic records, mocked adapters, and non-official disclosures. | `DESIGN_DECISION` / `VERIFIED` as boundary | Every fixture, screen, SMS, packet, adapter, and test must be visibly labeled. |
| `18:C-SEC-002`, `19` safe identifier rules | Real and realistic sensitive identifiers are out of scope. | `DESIGN_DECISION` / `VERIFIED` as boundary | Use `SYNTH-*`, `KS-*`, non-numeric placeholders, hashes/aliases only. |
| `18:C-SEC-005`, `05`, `12` | User-marked task completion is not official confirmation. | `DESIGN_DECISION` / `VERIFIED` as project invariant | UI/API/SMS responses must say "marked done in synthetic case" or equivalent. |
| `18:C-SEC-006`, `21`, `25:ADR-012`, `26` config guardrails | Future production integrations require authorization, consent, security, legal review, audit, and go-live gates. | `DESIGN_DECISION` / `SUPPORTED` | Future adapters must remain disabled placeholders; no scraper/browser automation substitute. |
| `19` fixture matrix, `20` traceability table | Six MVP fixtures cover the demo spine, while several failure IDs need unit-only or extension fixtures. | `DESIGN_DECISION` / `SUPPORTED` | Add tests or extension fixtures for `PMK-F004`, `PMK-F006`, `PMK-F008`, `PMK-F011`, `PMK-F013`, `PMK-F014`. |

### Competition And Positioning Claims

| composite claim ref | Consolidated claim | Class / confidence | Implementation consequence |
|---|---|---|---|
| `22:C-COMP-001`, `22:C-COMP-004`, `22:C-COMP-006`, `_work/agent12:C-COMP-004` | PM-KISAN portal, app, Kisan eMitra, and official surfaces already cover registration, status, eKYC, eligibility/payment questions, and AI chatbot support. | `OFFICIAL_FACT` / `VERIFIED` | Do not claim first AI PM-KISAN assistant, status checker, registration tool, or official chatbot replacement. |
| `22:C-COMP-005`, `_work/agent12:C-COMP-005` | Partner material describes Kisan eMitra as AI grievance redressal and personalized support. | `SECONDARY_EVIDENCE` / `SUPPORTED` | Treat Kisan eMitra overlap as high. Differentiate as recovery workspace/evidence packet, not chatbot novelty. |
| `22:C-COMP-010` | CPGRAMS and Samadhan Didi already cover grievance lodging/tracking and AI-assisted multilingual grievance registration/routing. | `OFFICIAL_FACT` / `VERIFIED` | Kisan Sahayak drafts pre-grievance evidence only; it does not file live grievances. |
| `22:C-COMP-012`, `23`, `24` | Defensible differentiation is structured recovery orchestration: blocker, actor, checklist, timeline, SMS, packet, audit. | `DESIGN_DECISION` / `SUPPORTED` | Demo must show case workspace early, with mocked boundary and synthetic benchmark labels. |

## Contradiction And Limitation Register

| issue | Source conflict or limitation | Product rule |
|---|---|---|
| Scheme terminology | PIB wording sometimes says "centrally sponsored"; operational guideline/homepage use Central Sector/100 percent GoI funding. | Use "Central Sector" as canonical and avoid building on funding terminology unless cited. |
| Small/marginal farmer and two-hectare legacy language | Older FAQ/source language conflicts with revised/current all-landholding farmer-family model. | Use current/revised all-landholding subject to exclusions; do not hard-code a two-hectare cap. |
| PM-KISAN vs generic DBT Aadhaar rules | Generic PFMS/DBT sources may discuss Aadhaar not mandatory or account fallback; PM-KISAN sources make Aadhaar-bank linking mandatory. | PM-KISAN-specific sources control PM-KISAN product rules. Generic DBT claims inform architecture only. |
| Exact Know Your Status mappings | No full official public dictionary maps every KYS/status value to next action. | Use normalized synthetic statuses only; unknown or arbitrary text maps to clarification. |
| PM-KISAN homepage/page source quality | Some claims rely on search-rendered extracts after fetch timeouts. | Keep as `SUPPORTED` for exact page copy until reverified. Do not use as sole deterministic source where safer Tier 1 claims exist. |
| State land workflows | Maharashtra is well-sourced; other states are not equally mapped. | Maharashtra artifacts and actors are pilot-only. National land guidance remains generic. |
| APB/PFMS return code visibility | Generic APB return reasons may not appear in citizen PM-KISAN status. | Use exact reasons only when synthetic fixture supplies them; otherwise "unknown payment return reason". |
| Reprocessing cadence | Sources support reprocessing/delayed dues in principle but not exact timing. | No date promises. Use user-selected reminders and query packet fallback. |
| Physical verification | PM-KISAN portal mentions suspected cases/withholding, but public sources do not provide national document/officer workflow. | Advisory evidence-preparation only; no deterministic eligibility conclusion. |
| SMS production | DLT/category/provider capability unresolved and route-dependent. | MVP uses simulator or allowlisted demo; production requires legal/provider authorization. |
| AI schema duplication | `11` and `27` duplicate schemas. | Implementation should generate schemas from one source or test equivalence. |

## Build-Ready Source Priorities

1. For PM-KISAN deterministic gates, prefer `03:C-PMK-017`, `06:C-PMK-005`, `06:C-PMK-006`, and Parliament/PIB sources.
2. For failure taxonomy, use `06_FAILURE_MODE_DATABASE.md` as canonical and `05_PMKISAN_STATE_MACHINE.md` for lifecycle/state/event vocabulary.
3. For bank/NPCI mapper tasks, use `06:C-DBT-010`, `06:C-DBT-011`, `06:C-DBT-015`, and `_work/agent03:C-PMK-318`/`C-PMK-322`.
4. For SMS behavior, use `10_SMS_UX_SPECIFICATION.md` for UX grammar and `09_SMS_FEASIBILITY.md` for compliance/technical limitations.
5. For AI contracts, use one schema source derived from `11_AI_ARCHITECTURE.md` and `27_AI_PROMPT_ARCHITECTURE.md`.
6. For frontend/dashboard acceptance, use `16_FRONTEND_SPECIFICATION.md`, `17_DASHBOARD_SPECIFICATION.md`, and `20_TESTING_STRATEGY.md`.
7. For security no-go gates, use `18_SECURITY_MODEL.md`, `19_SYNTHETIC_DATA_SPEC.md`, `21_PRODUCTION_ARCHITECTURE.md`, and `26_REPOSITORY_ARCHITECTURE.md`.
