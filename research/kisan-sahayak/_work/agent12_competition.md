# Agent 12 Competition Notes

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Research boundary followed: passive public-source reading/citation only. No live PM-KISAN status lookup, no beneficiary query, no login, no form submission, no grievance filing, no portal automation, no private identifier use.

## Adversarial Bottom Line

Kisan Sahayak is not unique as "AI for PM-KISAN", "PM-KISAN status help", "local-language farmer assistant", "grievance chatbot", or "mobile government-service channel". Official PM-KISAN already has portal, mobile app, status, e-KYC, grievance and chatbot surfaces. Kisan eMitra is the strongest overlap because official/partner material describes it as an AI-enabled PM-KISAN chatbot for payments, registration, eligibility, application status, payment updates, and grievance redressal in 11 languages.

The defendable wedge is narrower: a synthetic "payment rescue desk" that takes a known or user-provided status pattern and turns it into a structured recovery case: likely blocker, responsible actor, office/channel route, document checklist, task tracker, evidence packet and escalation draft. It must not claim to replace the PM-KISAN portal, Kisan eMitra, CSC, bank, state land office, district grievance committee or CPGRAMS.

## Source Register

| source_id | Source | URL | Type / tier | Locator | Access date | Notes |
|---|---|---|---|---|---|---|
| S-COMP-001 | PM-KISAN official homepage | https://www.pmkisan.gov.in/ | Official / Tier 1 | Homepage notices and Farmers Corner snippets: "New Farmer Registration"; "Know Your Status"; "eKYC is MANDATORY"; CSC biometric eKYC; eligibility status through KYS website/mobile app/Kisan eMitra; scheme summary | 2026-08-18 | Direct WebFetch timed out; public search extract captured content. Used for portal feature scope only. |
| S-COMP-002 | PM-KISAN FAQ PDF | https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf | Official / Tier 1 | FAQ Q15 mandatory information; Q23 Aadhaar; Q27 delayed installments due once cause resolved | 2026-08-18 | Seed brief and search extract. |
| S-COMP-003 | PM-KISAN Revised Operational Guidelines, 2020 | https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf | Official / Tier 1 | Sections 5.1-5.6 eligibility/land records; 6.1-6.4 state database and land/bank/Aadhaar linkage; 7.1-7.2 grievance committees | 2026-08-18 | Read via public PDF text extraction. |
| S-COMP-004 | PIB backgrounder: 22nd Instalment of PM-KISAN | https://www.pib.gov.in/PressReleasePage.aspx?lang=1&noshow=1&PRID=2242295&reg=3 | Official / Tier 1 | Sections "Technology-Enabled Service Delivery System", "Artificial Intelligence (AI) Support System: Kisan-eMitra", "Multi-Tier Monitoring and Grievance Redressal Framework" | 2026-08-18 | Strong current official source for PM-KISAN digital ecosystem. |
| S-COMP-005 | PM-KISAN grievance page | https://www.pmkisan.gov.in/Grievance.aspx | Official / Tier 1 | Page title "Query Form"; tabs "Register Query" and "Know the Query Status"; registration/mobile fields; page last updated 17/02/2026 | 2026-08-18 | Direct fetch timed out; public search extract captured page content. No form used. |
| S-COMP-006 | PIB PM-KISAN mobile app face authentication launch | https://www.pib.gov.in/PressReleasePage.aspx?PRID=1934517 | Official / Tier 1 | Press release: launched PM-Kisan Mobile App with Face Authentication Feature; e-KYC by face without OTP/fingerprint; status of land seeding, Aadhaar-bank linking and e-KYC using status module | 2026-08-18 | Public search extract; direct fetch timed out. |
| S-COMP-007 | PIB AI Chatbot for PM-KISAN launch | https://www.pib.gov.in/PressReleasePage.aspx?PRID=1959461 | Official / Tier 1 | Press release dated 21 Sep 2023; "first AI Chatbot integrated with a major flagship scheme"; first phase covers application status, payment details, ineligibility status and scheme updates | 2026-08-18 | Public search extract; direct fetch timed out. |
| S-COMP-008 | Wadhwani AI: Kisan e-Mitra | https://www.wadhwaniai.org/impact/agriculture-solutions/kisan-e-mitra/ | Partner / Tier 2 | Page heading "AI grievance redressal for PM-Kisan beneficiaries nationwide"; "immediate answers and grievance redressal"; "11 Indic languages"; impact metrics | 2026-08-18 | Non-government partner page; use for overlap risk, not statutory workflow rules. |
| S-COMP-009 | Kisan Sarathi About | https://ks-aams-web.digitalindiacorporation.in/about-us | Official initiative / Tier 1 | About page: "largest integrated digital agro-advisory platform"; MeitY/ICAR/DIC; 730+ KVKs; Kisan Call Centre, CSC, IMD, MyScheme, Bhashini; multiple access options | 2026-08-18 | Direct fetched. |
| S-COMP-010 | Kisan Sarathi FAQ / helpdesk | https://ks-aams-web.digitalindiacorporation.in/helpdesk/landing-page | Official initiative / Tier 1 | FAQ: IIDS; mobile app, web portal, IVRS; voice/text/image/video; "Government scheme, PM KISAN Status"; raise queries to KVK experts | 2026-08-18 | Direct fetched. |
| S-COMP-011 | UMANG, NeGD | https://negd.gov.in/our_projects/umang/ | Official / Tier 1 | "unified portal aggregating major citizen-centric services"; single mobile app/web for central/state/local/statutory services | 2026-08-18 | Direct fetched. |
| S-COMP-012 | Mobile Seva About | https://www.mgov.gov.in/about | Official / Tier 1 | "integrated whole-of-government platform"; SMS, USSD, IVRS, CBS, LBS, mobile applications; C-DAC implementing agency; AppStore | 2026-08-18 | Direct fetched. |
| S-COMP-013 | Mobile Seva FAQ and Pull SMS | https://www.mgov.gov.in/CitizenServiceFAQS and https://www.mgov.gov.in/ServicesAvailableOnPullSMS | Official / Tier 1 | Push SMS for approved government departments; Pull SMS via 166/51969/9223166166; IVRS; mobile app store; service counts | 2026-08-18 | Direct fetched. |
| S-COMP-014 | CPGRAMS official homepage | https://pgportal.gov.in/ | Official / Tier 1 | About CPGRAMS: 24x7 grievance platform; connected to Ministries/Departments and States; mobile app/UMANG; unique registration ID; feedback/appeal after closure | 2026-08-18 | Direct fetched. |
| S-COMP-015 | Lok Sabha answer on CPGRAMS and Samadhan Didi | https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU2872_VEeX1H.pdf | Official / Tier 1 | Answer part (c): AI-enabled CPGRAMS chatbot "Samadhan Didi" launched 30 May 2026; multilingual voice registration in 22 official languages; AI identifies ministry/department/category | 2026-08-18 | Direct fetch timed out; seed brief and search extract. |
| S-COMP-016 | DeHaat Farmer App | https://agrevolution.in/solution-for-farmers/ | Private / Tier 3 | "one stop platform"; crop reminders, voice calls, crop advisories, weather, mandi rates, expert consultation, input/output purchase/sale, insurance, formal credit | 2026-08-18 | Direct fetched; private scope comparator. |
| S-COMP-017 | AgroStar | https://agrostar.in/ | Private / Tier 3 | Homepage: advisory, inputs, omnichannel access, Farmer App/Advisory Centre/Saathi Stores, market linkages; 12+ million farmers claimed | 2026-08-18 | Direct fetched; private scope comparator. |
| S-COMP-018 | NIC PM-KISAN project page | https://www.nic.gov.in/project/pm-kisan/ | Official / Tier 1 | Public search extract: portal features include Farmers Corner, self-registration, eKYC, Aadhaar correction, beneficiary/self-registration status, helpdesk, chatbot, PFMS/NPCI/UIDAI/CSC/e-Mitra/UMANG linkages, IVRS, SMS alerts | 2026-08-18 | Direct fetch timed out; use only as corroboration. |
| S-COMP-019 | Seed brief: India Public-Service Opportunity Research | ../india-public-digital-services-decision-brief.md | Internal synthesis | Lines 16-29 recommended product; lines 203-213 systemic patterns; lines 708-712 PM-KISAN evidence summary; lines 1061-1065 source list | 2026-08-18 | Secondary internal artifact with official-source citations. |

## Claim Register

| claim_id | Exact claim | Class | Confidence | Source(s) | Locator | Limitations | Contradiction status | Implementation consequence |
|---|---|---|---|---|---|---|---|---|
| C-COMP-001 | PM-KISAN already provides official digital surfaces for registration, status, e-KYC, beneficiary lists and grievance/query handling. | OFFICIAL_FACT | VERIFIED | S-COMP-001, S-COMP-004, S-COMP-005, S-COMP-018 | PM-KISAN homepage service snippets; PIB Technology-Enabled Service Delivery System; grievance Query Form | Some page details came from search extracts because official pages timed out in fetch. | No contradiction found. | Kisan Sahayak must not pitch itself as merely a PM-KISAN status or registration tool. |
| C-COMP-002 | PM-KISAN benefits depend on state/UT beneficiary identification and records, land records, bank/Aadhaar data and e-KYC; these are not controlled by a third-party prototype. | OFFICIAL_FACT | VERIFIED | S-COMP-003, S-COMP-004 | Guidelines sections 5.1-6.4; PIB lines on land record seeding, Aadhaar-bank linking, e-KYC | Jurisdictional exceptions exist for some land systems and historical Aadhaar exemptions. | No contradiction found. | Prototype must model, not perform, backend correction. |
| C-COMP-003 | PM-KISAN delayed installments may be payable later once the cause of delay is removed/resolved, except where rejected for exclusion criteria. | OFFICIAL_FACT | VERIFIED | S-COMP-002 | FAQ Q27 | Does not guarantee timing or all cases; exclusion criteria can block recovery. | No contradiction found. | Supports a "rescue" narrative, but only as guidance and evidence preparation. |
| C-COMP-004 | Kisan eMitra is an official PM-KISAN AI chatbot integrated with the PM-KISAN digital ecosystem and supports payment, registration, eligibility, application status and payment-update queries in multiple Indian languages. | OFFICIAL_FACT | VERIFIED | S-COMP-004, S-COMP-007 | PIB Kisan-eMitra sections; launch press release | Public sources describe capabilities, not full actual UX or resolution depth. | No contradiction found. | Primary overlap risk: do not claim first AI PM-KISAN assistant or first multilingual status assistant. |
| C-COMP-005 | Kisan eMitra is described by a partner as AI grievance redressal for PM-KISAN beneficiaries nationwide, with immediate answers, personalized information and grievance redressal. | SECONDARY_EVIDENCE | SUPPORTED | S-COMP-008 | Wadhwani page heading and "Our AI Solution" / "Real-World Impact" | Partner marketing language may be broader than audited official capability. | Strongly overlaps with official source but uses stronger "grievance redressal" wording. | Kisan Sahayak must disclose that its grievance/evidence packet may overlap and should be framed as a demo workflow, not a unique deployed capability. |
| C-COMP-006 | PM-KISAN mobile app already includes self-registration, benefit-transfer tracking and e-KYC, including face authentication. | OFFICIAL_FACT | VERIFIED | S-COMP-004, S-COMP-006 | PIB Technology-Enabled Service Delivery; mobile app launch release | Does not prove all device/user journeys succeed. | No contradiction found. | Kisan Sahayak should not duplicate e-KYC flow; it can explain which route to use and prepare the user. |
| C-COMP-007 | Kisan Sarathi provides a broader agri-advisory and expert-query ecosystem, and its FAQ says farmers can access government schemes and PM-KISAN status. | OFFICIAL_FACT | VERIFIED | S-COMP-009, S-COMP-010 | About page; FAQ "PM KISAN Status" and raise queries to KVK experts | It is not documented as a PM-KISAN payment recovery case manager. | No contradiction found. | Distinguish from agronomy/expert advisory; avoid claiming exclusive farmer helpdesk. |
| C-COMP-008 | UMANG is a government service aggregator across central, state, local and statutory bodies; it is a delivery/discovery channel rather than a PM-KISAN-specific failure-recovery engine. | OFFICIAL_FACT / INFERENCE | SUPPORTED | S-COMP-011 | NeGD UMANG project page | PM-KISAN-specific UMANG service details were found mostly in secondary sources, not official UMANG page. | No contradiction found. | Kisan Sahayak can link conceptually to service discovery but should not claim UMANG integration. |
| C-COMP-009 | Mobile Seva provides government mobile delivery infrastructure via SMS, USSD, IVRS and mobile apps, but is a channel platform for departments rather than a domain-specific PM-KISAN remediation assistant. | OFFICIAL_FACT / INFERENCE | VERIFIED | S-COMP-012, S-COMP-013 | Mobile Seva About and FAQ; Pull SMS page | Does not enumerate every PM-KISAN message/service. | No contradiction found. | SMS/IVRS prototype can borrow channel pattern, but not use government gateways. |
| C-COMP-010 | CPGRAMS already offers 24x7 public grievance lodging, tracking with unique ID, feedback and appeal; Samadhan Didi adds AI multilingual voice grievance registration and routing. | OFFICIAL_FACT | VERIFIED | S-COMP-014, S-COMP-015 | CPGRAMS homepage; Lok Sabha answer part (c) | Samadhan Didi source was search/seed extract due PDF timeout. | No contradiction found. | Kisan Sahayak should prepare grievance drafts/evidence only, not present itself as a grievance portal. |
| C-COMP-011 | Private agri apps such as DeHaat and AgroStar are credible farmer-facing digital competitors for advisory, inputs, weather, market linkages and expert support, but public pages do not show PM-KISAN DBT status rescue as their core product. | SECONDARY_EVIDENCE / INFERENCE | SUPPORTED | S-COMP-016, S-COMP-017 | DeHaat farmer app page; AgroStar homepage | Private product pages may omit support features; no exhaustive app testing performed. | No contradiction found. | They compete for farmer trust and attention, not directly for PM-KISAN recovery. |
| C-COMP-012 | Kisan Sahayak's defendable differentiation is not data access or AI chat, but structured recovery orchestration across PM-KISAN status, land/e-KYC/bank/NPCI dependencies, CSC/bank/office tasks and grievance-ready evidence. | DESIGN_DECISION | SUPPORTED | S-COMP-001 through S-COMP-019 | Cross-source synthesis | It remains vulnerable if Kisan eMitra already provides personalized, step-by-step remediation and evidence capture. | No contradiction, but high overlap risk. | Product must show a richer case workspace than an FAQ/status chatbot and label all integrations as synthetic. |

## Competitor Notes

### PM-KISAN Portal, Mobile App and FAQ

Already does:

- Scheme explanation, eligibility/exclusion information, beneficiary registration and state/UT data workflows. [S-COMP-001], [S-COMP-002], [S-COMP-003]
- Status visibility via "Know Your Status", beneficiary list/status surfaces, and grievance/query page. [S-COMP-001], [S-COMP-005], [S-COMP-018]
- Mandatory e-KYC routes and mobile app support, including face authentication according to PIB. [S-COMP-004], [S-COMP-006]
- Official monitoring and grievance framework through national/state/district committees and PM-KISAN/CPGRAMS grievance channels. [S-COMP-003], [S-COMP-004], [S-COMP-014]

Does not clearly do, from public sources:

- A citizen-readable "why did my installment stop" decision tree with explicit actor responsibility across PM-KISAN, state land records, Aadhaar/e-KYC, bank/NPCI and CPGRAMS.
- A document/evidence packet builder that prepares a farmer for CSC, bank branch, agriculture/revenue office or grievance escalation.
- A case tracker that separates "my task", "bank task", "state/revenue task", "district grievance task" and "wait for next release cycle".

Adversarial note: The portal/app may already expose enough raw statuses for many users. Kisan Sahayak only adds value where status is confusing or recovery spans several institutions.

### Kisan eMitra

Already does:

- AI chatbot integrated with PM-KISAN digital ecosystem. [S-COMP-004], [S-COMP-007]
- Real-time information on payments, registrations and eligibility in multiple Indian languages. [S-COMP-004]
- Voice/text query support and status/payment update access. [S-COMP-004], [S-COMP-007]
- Partner-described "AI grievance redressal" and personalized information. [S-COMP-008]

Does not clearly do, from public sources:

- Persist a farmer-facing recovery case with a task timeline and evidence bundle.
- Explain the dependency graph as "blocker -> responsible actor -> next document -> where to go -> expected follow-up".
- Generate a mock/synthetic but demo-ready grievance packet with attachments checklist and appeal-ready chronology.

Explicit overlap risk:

- High. If Kisan eMitra already classifies the exact cause of a stopped installment and returns personalized corrective steps, Kisan Sahayak's core differentiation shrinks to UX packaging.
- Very high if Kisan eMitra handles grievance registration/redressal end-to-end or maintains a case history.
- Product response: position Kisan Sahayak as a hackathon "rescue-workflow layer" and testing harness, not a competing official chatbot. Show inputs as synthetic status snapshots and outputs as evidence/task orchestration.

### Kisan Sarathi

Already does:

- Broad agri advisory through MeitY/ICAR/DIC, KVKs, Kisan Call Centre, CSC, IMD, MyScheme and Bhashini. [S-COMP-009]
- Farmer-to-expert query exchange over mobile app, web portal and IVRS with voice/text/image/video. [S-COMP-010]
- Access to weather, market information, government schemes and PM-KISAN status. [S-COMP-010]

Does not clearly do:

- PM-KISAN payment failure diagnosis across e-KYC, land seeding, bank/NPCI and grievance routes.
- DBT-specific recovery packets.

Differentiation:

- Kisan Sarathi is expert advisory and agri knowledge support. Kisan Sahayak should be service-recovery workflow support.

### CSC / assisted workflows / PACS

Already does:

- CSCs are part of the assisted rural access model, including biometric e-KYC routes referenced by PM-KISAN public material. [S-COMP-001], [S-COMP-012], [S-COMP-018]
- PM-KISAN official material references integration with CSC/e-Mitra and PACS for farmer-centric service convergence. [S-COMP-004], [S-COMP-018]

Does not clearly do:

- Provide a transparent, farmer-owned preflight checklist for whether a CSC visit is actually needed.
- Prevent repeated visits caused by missing documents, unclear blocker ownership or misunderstanding between bank/land/e-KYC status.

Differentiation:

- Kisan Sahayak can help the farmer arrive prepared and ask for the right action, but cannot replace CSC biometric authentication or official assisted access.

### UMANG

Already does:

- Unified mobile/web access to aggregated government services across central, state, local, autonomous and statutory bodies. [S-COMP-011]

Does not clearly do:

- Deep PM-KISAN payment rescue logic or evidence preparation.

Differentiation:

- UMANG is a broad service channel. Kisan Sahayak is a narrow, problem-specific workflow assistant.

### Mobile Seva

Already does:

- Government mobile delivery infrastructure through SMS, USSD, IVRS, CBS, LBS and mobile applications. [S-COMP-012]
- Pull SMS and IVRS access patterns for public services and push SMS for approved government departments/agencies. [S-COMP-013]

Does not clearly do:

- PM-KISAN-specific recovery triage.
- Third-party hackathon access to send official messages or query government systems.

Differentiation:

- Kisan Sahayak may demo SMS/voice-first accessibility using mocked channels only; production integration would require authorized government/telecom pathways.

### CPGRAMS and Samadhan Didi

Already does:

- 24x7 grievance lodging, routing, tracking with unique registration ID, feedback and appeal. [S-COMP-014]
- AI-enabled multilingual voice grievance registration/routing through Samadhan Didi. [S-COMP-015]

Does not clearly do:

- PM-KISAN-specific pre-grievance diagnosis: "is this actually e-KYC, bank/NPCI, land seeding, state verification, exclusion review or payment reconciliation?"
- Scheme-specific evidence checklist before grievance filing.

Differentiation:

- Kisan Sahayak should feed better facts into CPGRAMS/PM-KISAN grievances; it should not file live grievances in the prototype.

### Private agri apps

Already do:

- DeHaat: crop reminders, voice calls in regional languages, crop advisories, weather, mandi rates, agri-expert consultation, input/output commerce, insurance and formal credit. [S-COMP-016]
- AgroStar: farm advisory, agri inputs, omnichannel access through app/advisory centre/stores and market linkages. [S-COMP-017]

Do not clearly do:

- Official PM-KISAN status/payment recovery across government backends.

Differentiation:

- They are trust and attention competitors in farmers' phones. They do not appear to be direct PM-KISAN DBT rescue products from public pages reviewed.

## Differentiation Test

Kisan Sahayak can defendably claim:

- "We help explain and organize the recovery path for a stopped PM-KISAN installment using synthetic status data."
- "We convert confusing PM-KISAN-like statuses into a checklist, actor map, timeline and grievance-ready evidence packet."
- "We do not decide eligibility, perform e-KYC, query live beneficiary records, file grievances, or represent government authority."

Kisan Sahayak cannot defendably claim:

- First AI assistant for PM-KISAN.
- First local-language farmer PM-KISAN support.
- First PM-KISAN status checker.
- First grievance chatbot.
- Direct integration with PM-KISAN, Kisan eMitra, CPGRAMS, UMANG, Mobile Seva, CSC, UIDAI, PFMS, NPCI or banks.

## Recommended Positioning

"Kisan Sahayak is an independent hackathon prototype for PM-KISAN payment recovery literacy. It uses synthetic PM-KISAN-like statuses to show farmers what may be blocking a stopped installment, what evidence to gather, which official channel or office may own the next action, and how to prepare a clear grievance if official channels do not resolve the issue."

## Open Risks

1. Kisan eMitra may already do more personalized diagnosis than public pages reveal. This is the largest competitive risk.
2. Official PM-KISAN status pages may already display the relevant e-KYC, land and Aadhaar-bank indicators in a way that makes a simple explainer less compelling.
3. State-level PM-KISAN or agriculture portals may offer local workflows not reviewed here.
4. Private apps may add PM-KISAN support inside logged-in app flows not visible from public pages.
5. Any real production integration would require authorization and strict handling of Aadhaar, bank, mobile, beneficiary and grievance data.
