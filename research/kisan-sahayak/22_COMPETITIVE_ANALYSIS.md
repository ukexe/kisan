# Competitive Analysis

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure for any product use: `Independent hackathon prototype - not an official government service.`

Research boundary: passive public-source reading/citation only. No PM-KISAN beneficiary status was queried, no login was attempted, no form was submitted, no grievance was filed, no government API or undocumented endpoint was called, and no real Aadhaar, bank, mobile, beneficiary, OTP or grievance identifier was used.

## Executive Finding

Kisan Sahayak has a defensible but narrow differentiation. It should not claim novelty as a PM-KISAN chatbot, status checker, local-language farmer assistant, e-KYC helper, grievance portal, government service aggregator or agri-advisory app. Those spaces are already occupied by the official PM-KISAN portal/app, Kisan eMitra, Kisan Sarathi, UMANG, Mobile Seva, CPGRAMS/Samadhan Didi, CSC-assisted workflows and private agri apps. [C-COMP-001] [C-COMP-004] [C-COMP-007] [C-COMP-010] [C-COMP-011]

The defendable product position is: Kisan Sahayak is a synthetic PM-KISAN payment recovery workspace that converts confusing PM-KISAN-like status signals into a likely blocker, responsible actor, next-action plan, document checklist, task tracker and grievance-ready evidence packet. It explains and organizes recovery; it does not decide eligibility, perform e-KYC, query live PM-KISAN records, file grievances or act as an official channel. [C-COMP-012]

## Source Register

| source_id | Source | URL | Type / tier | Exact locator | Access date | Limitations |
|---|---|---|---|---|---|---|
| S-COMP-001 | PM-KISAN official homepage | https://www.pmkisan.gov.in/ | Official / Tier 1 | Homepage service snippets: "New Farmer Registration"; "Know Your Status"; e-KYC mandatory; CSC biometric e-KYC; KYS website/mobile app/Kisan eMitra notice | 2026-08-18 | Direct fetch timed out; public search extract used for visible page text only. |
| S-COMP-002 | PM-KISAN FAQ PDF | https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf | Official / Tier 1 | Q15 mandatory beneficiary data; Q23 Aadhaar; Q27 delayed installments after cause resolved | 2026-08-18 | Direct PDF fetch timed out; seed brief and public search extract used. |
| S-COMP-003 | PM-KISAN Revised Operational Guidelines, 2020 | https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf | Official / Tier 1 | Sections 5.1-5.6 eligibility/land records; 6.1-6.4 state database; 7.1-7.2 grievance committees | 2026-08-18 | Direct public PDF text extraction. |
| S-COMP-004 | PIB backgrounder: 22nd Instalment of PM-KISAN | https://www.pib.gov.in/PressReleasePage.aspx?lang=1&noshow=1&PRID=2242295&reg=3 | Official / Tier 1 | "Technology-Enabled Service Delivery System"; "Artificial Intelligence (AI) Support System: Kisan-eMitra"; "Multi-Tier Monitoring and Grievance Redressal Framework" | 2026-08-18 | Direct fetched. |
| S-COMP-005 | PM-KISAN grievance page | https://www.pmkisan.gov.in/Grievance.aspx | Official / Tier 1 | "Query Form"; "Register Query"; "Know the Query Status"; registration/mobile fields; page last updated 17/02/2026 | 2026-08-18 | Direct fetch timed out; public search extract used. |
| S-COMP-006 | PIB PM-KISAN mobile app face authentication launch | https://www.pib.gov.in/PressReleasePage.aspx?PRID=1934517 | Official / Tier 1 | Launch release: face authentication e-KYC without OTP/fingerprint; status of land seeding, Aadhaar-bank linking and e-KYC | 2026-08-18 | Direct fetch timed out; public search extract used. |
| S-COMP-007 | PIB AI Chatbot for PM-KISAN launch | https://www.pib.gov.in/PressReleasePage.aspx?PRID=1959461 | Official / Tier 1 | 21 Sep 2023 press release; first AI chatbot integrated with major flagship Union scheme; first phase covers application status, payment details, ineligibility status and scheme updates | 2026-08-18 | Direct fetch timed out; public search extract used. |
| S-COMP-008 | Wadhwani AI: Kisan e-Mitra | https://www.wadhwaniai.org/impact/agriculture-solutions/kisan-e-mitra/ | Partner / Tier 2 | "AI grievance redressal for PM-Kisan beneficiaries nationwide"; "immediate answers and grievance redressal"; "11 Indic languages" | 2026-08-18 | Partner page; not statutory authority. |
| S-COMP-009 | Kisan Sarathi About | https://ks-aams-web.digitalindiacorporation.in/about-us | Official initiative / Tier 1 | "largest integrated digital agro-advisory platform"; MeitY/ICAR/DIC; KVKs; Kisan Call Centre, CSC, IMD, MyScheme, Bhashini | 2026-08-18 | Direct fetched. |
| S-COMP-010 | Kisan Sarathi FAQ/helpdesk | https://ks-aams-web.digitalindiacorporation.in/helpdesk/landing-page | Official initiative / Tier 1 | IIDS; mobile app/web/IVRS; voice/text/image/video; "Government scheme, PM KISAN Status"; KVK expert queries | 2026-08-18 | Direct fetched. |
| S-COMP-011 | UMANG, NeGD | https://negd.gov.in/our_projects/umang/ | Official / Tier 1 | Unified portal aggregating central, state, local, autonomous and statutory services through Android/iOS/web | 2026-08-18 | Direct fetched; PM-KISAN-specific UMANG service details not verified from this page. |
| S-COMP-012 | Mobile Seva About | https://www.mgov.gov.in/about | Official / Tier 1 | Whole-of-government mobile platform; SMS, USSD, IVRS, CBS, LBS, mobile applications; C-DAC implementation; AppStore | 2026-08-18 | Direct fetched. |
| S-COMP-013 | Mobile Seva FAQ and Pull SMS | https://www.mgov.gov.in/CitizenServiceFAQS and https://www.mgov.gov.in/ServicesAvailableOnPullSMS | Official / Tier 1 | Push SMS for approved government departments; Pull SMS via 166/51969/9223166166; IVRS; mobile app store | 2026-08-18 | Direct fetched. |
| S-COMP-014 | CPGRAMS homepage | https://pgportal.gov.in/ | Official / Tier 1 | 24x7 grievance platform; connected to Ministries/Departments and States; mobile app/UMANG; unique registration ID; feedback and appeal | 2026-08-18 | Direct fetched. |
| S-COMP-015 | Lok Sabha answer on CPGRAMS and Samadhan Didi | https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU2872_VEeX1H.pdf | Official / Tier 1 | Answer part (c): AI-enabled CPGRAMS chatbot "Samadhan Didi" launched 30 May 2026; multilingual voice grievance registration in 22 official languages; AI routing | 2026-08-18 | Direct fetch timed out; seed brief and public search extract used. |
| S-COMP-016 | DeHaat Farmer App | https://agrevolution.in/solution-for-farmers/ | Private / Tier 3 | Crop reminders, regional-language voice calls, advisories, weather, mandi rates, expert consultation, input/output purchase/sale, insurance, credit | 2026-08-18 | Direct fetched; private product scope may be broader inside app. |
| S-COMP-017 | AgroStar | https://agrostar.in/ | Private / Tier 3 | Farm advisory, agri inputs, omnichannel access via Farmer App/Advisory Centre/Saathi Stores, market linkages | 2026-08-18 | Direct fetched; private product scope may be broader inside app. |
| S-COMP-018 | NIC PM-KISAN project page | https://www.nic.gov.in/project/pm-kisan/ | Official / Tier 1 | Public search extract: portal features include Farmers Corner, eKYC, beneficiary status, helpdesk, chatbot, PFMS/NPCI/UIDAI/CSC/e-Mitra/UMANG linkages, IVRS, SMS alerts | 2026-08-18 | Direct fetch timed out; corroboration only. |
| S-COMP-019 | Seed brief: India Public-Service Opportunity Research | ../india-public-digital-services-decision-brief.md | Internal synthesis | Lines 16-29 product rationale; lines 203-213 systemic patterns; lines 708-712 PM-KISAN evidence; lines 1061-1065 source list | 2026-08-18 | Internal synthesis, not primary authority. |

Public-copy caveat: some exact competitor feature claims come from public search-rendered extracts, partner pages, or official pages that timed out on direct fetch. Keep those claims at their stated confidence level and reverify exact wording before using them in public positioning, UI copy, or deterministic product behavior.

## Claim Register

| claim_id | Claim | Class | Confidence | Source IDs | Locator | Implementation consequence |
|---|---|---|---|---|---|---|
| C-COMP-001 | PM-KISAN already provides official digital surfaces for registration, status, e-KYC, beneficiary lists, helpdesk/grievance handling and chatbot support. | OFFICIAL_FACT | VERIFIED | S-COMP-001, S-COMP-004, S-COMP-005, S-COMP-018 | Homepage snippets; PIB digital delivery section; grievance Query Form; NIC feature extract | Do not pitch Kisan Sahayak as a basic status checker, registration tool, helpdesk or chatbot replacement. |
| C-COMP-002 | PM-KISAN benefit flow depends on state/UT identification, land records, bank/Aadhaar data and e-KYC, which a third-party prototype cannot control. | OFFICIAL_FACT | VERIFIED | S-COMP-003, S-COMP-004 | Guidelines sections 5.1-6.4; PIB land/e-KYC/Aadhaar-bank dependency statements | All production integrations must remain mocked unless authorized; deterministic rules need official-source traceability. |
| C-COMP-003 | A farmer whose installment is delayed may be entitled to due installments after the cause of delay is resolved, except rejection under exclusion criteria. | OFFICIAL_FACT | VERIFIED | S-COMP-002 | FAQ Q27 | Supports "recovery" framing, but not a guarantee of payment timing or eligibility. |
| C-COMP-004 | Kisan eMitra is an official PM-KISAN AI chatbot integrated with the PM-KISAN digital ecosystem for payment, registration, eligibility, application status and payment-update queries in multiple languages. | OFFICIAL_FACT | VERIFIED | S-COMP-004, S-COMP-007 | PIB Kisan-eMitra sections and launch release | Highest overlap risk; Kisan Sahayak cannot claim "first AI PM-KISAN assistant". |
| C-COMP-005 | Partner material describes Kisan eMitra as AI grievance redressal for PM-KISAN beneficiaries, with immediate answers, personalized information and 11 Indic languages. | SECONDARY_EVIDENCE | SUPPORTED | S-COMP-008 | Wadhwani page heading and "Our AI Solution" | Treat Kisan eMitra as a serious competitor to grievance-diagnosis features. |
| C-COMP-006 | PM-KISAN mobile app already supports self-registration, benefit-transfer tracking and e-KYC, including face authentication. | OFFICIAL_FACT | VERIFIED | S-COMP-004, S-COMP-006 | PIB mobile-app sections | Kisan Sahayak should explain e-KYC routes, not duplicate or simulate official e-KYC as real. |
| C-COMP-007 | Kisan Sarathi provides farmer advisory, expert query exchange and access to government schemes and PM-KISAN status. | OFFICIAL_FACT | VERIFIED | S-COMP-009, S-COMP-010 | About page; FAQ "PM KISAN Status" | Differentiate as payment recovery workflow, not general farmer advisory. |
| C-COMP-008 | UMANG is a broad government service aggregator, not proven from reviewed official sources to be a PM-KISAN-specific recovery engine. | OFFICIAL_FACT / INFERENCE | SUPPORTED | S-COMP-011 | NeGD UMANG project page | Do not claim UMANG integration; position Kisan Sahayak as problem-specific. |
| C-COMP-009 | Mobile Seva is government mobile delivery infrastructure, not a PM-KISAN-specific remediation assistant. | OFFICIAL_FACT / INFERENCE | VERIFIED | S-COMP-012, S-COMP-013 | Mobile Seva About/FAQ/Pull SMS pages | SMS/voice prototype must be mocked, not official Mobile Seva use. |
| C-COMP-010 | CPGRAMS already offers 24x7 grievance lodging/tracking/appeal; Samadhan Didi adds AI multilingual voice grievance registration and routing. | OFFICIAL_FACT | VERIFIED | S-COMP-014, S-COMP-015 | CPGRAMS homepage; Lok Sabha answer part (c) | Kisan Sahayak may prepare a grievance packet, but must not file live grievances. |
| C-COMP-011 | Private agri apps such as DeHaat and AgroStar compete for farmer attention and trust in advisory, inputs, weather, market linkage and expert help, but public pages do not show PM-KISAN DBT recovery as their core product. | SECONDARY_EVIDENCE / INFERENCE | SUPPORTED | S-COMP-016, S-COMP-017 | DeHaat farmer app page; AgroStar homepage | They are indirect competitors unless they add PM-KISAN support in logged-in/private flows. |
| C-COMP-012 | Kisan Sahayak's defendable differentiation is structured recovery orchestration across PM-KISAN status, land/e-KYC/bank/NPCI dependencies, CSC/bank/office tasks and grievance-ready evidence. | DESIGN_DECISION | SUPPORTED | S-COMP-001 through S-COMP-019 | Cross-source synthesis | Build a case workspace, not another generic chatbot. |

## Competitor Map

| Competitor / channel | What it already does | What it does not clearly do from public sources | Differentiation available to Kisan Sahayak | Risk |
|---|---|---|---|---|
| PM-KISAN portal and FAQ | Official scheme info, registration, status, beneficiary lists, e-KYC notices, grievance/query page, state/UT workflows. [C-COMP-001] [C-COMP-002] | A farmer-owned recovery case that explains blocker, actor, next document, next office/channel and escalation path. | Status-to-action planner using synthetic status snapshots. | High if portal status already explains enough for most users. |
| PM-KISAN mobile app | Self-registration, transfer tracking, e-KYC, face authentication and status indicators. [C-COMP-006] | Persistent payment rescue task tracker or evidence packet. | Prepare the farmer before app/CSC/bank/office action. | Medium-high. |
| Kisan eMitra | AI PM-KISAN assistant for payment, registration, eligibility, application status, payment updates and multilingual Q&A; partner page claims grievance redressal. [C-COMP-004] [C-COMP-005] | Public sources do not prove a full recovery workspace with case timeline, documents, actor map and evidence bundle. | Narrow case-management UX around recovery, not Q&A. | Very high. This is the primary overlap threat. |
| Kisan Sarathi | Broad agri advisory, KVK expert support, app/web/IVRS, schemes, weather, market info and PM-KISAN status. [C-COMP-007] | PM-KISAN DBT failure remediation across land/e-KYC/bank/NPCI/grievance. | Payment rescue, not agronomy or expert advisory. | Medium. |
| CSC / assisted access / PACS | Assisted digital access, biometric e-KYC paths, service convergence and grassroots channels. [C-COMP-001] [C-COMP-004] [C-COMP-018] | Transparent preflight for whether a CSC visit is needed and what to ask for. | Visit-prep checklist and fee/trust guard. | Medium. CSC remains necessary for biometric/assisted actions. |
| UMANG | Broad government service aggregation on app/web. [C-COMP-008] | PM-KISAN-specific diagnosis or evidence preparation. | Narrow workflow assistant. | Low-medium. |
| Mobile Seva | SMS/USSD/IVRS/mobile-app infrastructure for government services. [C-COMP-009] | PM-KISAN-specific recovery logic or third-party public use without authorization. | Mocked SMS/voice-first accessibility pattern. | Low-medium, mostly channel risk. |
| CPGRAMS / Samadhan Didi | 24x7 grievance lodging, tracking, feedback/appeal; AI multilingual voice grievance registration/routing. [C-COMP-010] | PM-KISAN-specific pre-grievance diagnosis and evidence assembly. | Better grievance facts and chronology before official filing. | High if Samadhan Didi expands into scheme-specific recovery. |
| DeHaat / AgroStar and similar private apps | Farmer advisory, inputs, weather, mandi/market links, expert help, credit/insurance or omnichannel support. [C-COMP-011] | Public pages do not show PM-KISAN DBT payment recovery as core product. | Public-service recovery utility rather than agritech commerce/advisory. | Medium for farmer attention; low for direct PM-KISAN recovery from public evidence. |

## Kisan eMitra Overlap Risk

This is the make-or-break competitive issue.

Kisan eMitra already occupies the headline story of "AI chatbot for PM-KISAN". Official sources say it is integrated with the PM-KISAN ecosystem and gives real-time information on payments, registrations and eligibility in 11 languages; the launch source says the first phase assists farmers with application status, payment details, ineligibility status and scheme updates. [C-COMP-004] Partner material goes further and describes it as "AI grievance redressal for PM-Kisan beneficiaries nationwide" with immediate answers and personalized information. [C-COMP-005]

Risk if overlap is broad:

- If Kisan eMitra already tells farmers exactly why their payment stopped and what to do next, Kisan Sahayak is mostly a UX clone.
- If Kisan eMitra already maintains grievance history or routes grievances end-to-end, Kisan Sahayak should avoid grievance filing as a differentiator.
- If Kisan eMitra exposes personalized status using official data, Kisan Sahayak cannot compete on live data access.

Defensive response:

- Position Kisan Sahayak as a synthetic recovery planner and demonstration harness, not an official PM-KISAN AI service.
- Make the unique demo artifact a recovery case file: blocker classification, actor map, documents, task checklist, timeline and grievance-ready packet.
- Avoid claims of direct integration, status lookup, eligibility determination or official grievance redressal.

## Defensible Product Claims

Use these claims:

- "Kisan Sahayak helps explain and organize the recovery path for a stopped PM-KISAN installment using synthetic status data." [C-COMP-012]
- "It converts PM-KISAN-like status signals into a likely blocker, responsible actor, checklist, timeline and grievance-ready evidence packet." [C-COMP-012]
- "It is an independent hackathon prototype and does not query live government records or file live grievances."

Avoid these claims:

- "First AI assistant for PM-KISAN."
- "Official PM-KISAN support."
- "Checks your real PM-KISAN status."
- "Completes e-KYC."
- "Fixes Aadhaar-bank linking, land seeding or NPCI mapping."
- "Files grievances with PM-KISAN or CPGRAMS."
- "Integrates with Kisan eMitra, UMANG, Mobile Seva, CSC, UIDAI, PFMS, NPCI or banks."

## Recommended Build Implication

The demo should make the differentiation visible in one screen: a synthetic farmer status says `eKYC: Done`, `Land seeding: No`, `Aadhaar-bank/NPCI: Unknown`, `Installment: Withheld`. Kisan Sahayak should not just answer a question. It should create a case with:

- likely blocker and confidence,
- source-backed explanation,
- official channel to verify,
- next office or actor,
- documents to carry,
- questions to ask at CSC/bank/revenue/agriculture office,
- expected "wait vs act" decision,
- draft grievance/evidence packet if unresolved.

That workflow is the strongest defendable gap left after accounting for Kisan eMitra.
