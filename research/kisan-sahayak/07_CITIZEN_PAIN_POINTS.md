# Citizen Pain Points

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

## Boundary Notes

- Passive public-source reading only. No PM-KISAN portal action, beneficiary lookup, form submission, authentication, API probing, scraping, or live government integration was performed.
- No real Aadhaar, bank account, phone number, beneficiary ID, complaint ID, location-specific complaint, or other individual PII is reproduced here.
- Public app reviews and journalism are used only as pain discovery. They are not used as prevalence, policy authority, or deterministic workflow rules.

## Source Inventory

- `S-PMK-001` - PM-KISAN Operational Guidelines, revised 2020. Official government scheme guidelines, Tier 1. URL: https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf. Locator: sections 5.1-5.6, 6.1-6.4, 7.1-7.2, 9.1-9.6, 10.2-10.5. Date: revised 2020-03-29. Accessed: 2026-08-18.
- `S-PMK-002` - PM-KISAN FAQ. Official PM-KISAN FAQ, Tier 1. URL: https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf. Locator: beneficiary database, Aadhaar, bank account, state responsibility, delayed installment answers. Date: not stated in source. Accessed: 2026-08-18.
- `S-PMK-003` - PM-KISAN official homepage. Official portal, Tier 1. URL: https://www.pmkisan.gov.in/. Locator: homepage scheme summary, eKYC notice, Know Your Status / mobile app / Kisan e-Mitra references captured in public search result because direct page fetch timed out. Date: live portal. Accessed: 2026-08-18.
- `S-PMK-004` - Lok Sabha answer AU259 on PM-KISAN 23rd installment and mandatory conditions. Official Parliament answer, Tier 1. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU259_ek6QhP.pdf. Locator: answer parts (a), (d) and (e). Date: 2026-07-21. Accessed: 2026-08-18.
- `S-PMK-005` - Lok Sabha answer AU3787 on PM-KISAN verification, saturation drives, and mandatory requirements. Official Parliament answer, Tier 1. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU3787_cyiPAP.pdf. Locator: answer on DBT, States/UT verification, land seeding, Aadhaar-bank linking, eKYC, grievance redressal, saturation drives. Date: 2026-08 session source; exact answer date in PDF locator. Accessed: 2026-08-18.
- `S-UX-001` - Digital India Common Services Centres page. Official MeitY/Digital India page, Tier 1. URL: https://www.digitalindia.gov.in/initiative/common-services-centres/. Locator: "Common Services Centres" description. Date: not stated in page. Accessed: 2026-08-18.
- `S-UX-002` - PIB Digital Infrastructure factsheet. Official PIB factsheet, Tier 1. URL: https://www.pib.gov.in/FactsheetDetails.aspx?Id=149256&lang=2&reg=3. Locator: Internet and Digital Connectivity; Building Digital Skills; Breaking Language Barriers. Date: 2025-08-15. Accessed: 2026-08-18.
- `S-UX-003` - PIB release on Kisan e-Mitra and IoT enabled systems. Official PIB/Lok Sabha written reply summary, Tier 1. URL: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2117392. Locator: paragraph 1 under initiatives. Date: 2025-04-01. Accessed: 2026-08-18.
- `S-UX-004` - Foundation for Agrarian Studies analysis of NSSO 2025 telecom data for digital agriculture adoption. Institutional secondary research, Tier 3. URL: https://agrarianstudies.org/examining-the-ground-for-adoption-of-digital-technologies-in-agricultural-production-in-india/. Locator: Digital Infrastructure, Digital Literacy, Basic ICT Skills, Concluding Remarks. Date: 2026-03-06. Accessed: 2026-08-18.
- `S-UX-005` - The Wire / LibTech India reporting on PM-KISAN eKYC failures. Reputable journalism and field evidence, Tier 3. URL: https://m.thewire.in/article/government/ekyc-failures-leave-millions-of-farmers-cut-off-from-pm-kisan-payments. Locator: "Scheme undermined by digital hurdles", "Systemic failures behind technology", "Viksit Bharat Sankalp Yatra versus eKYC failures". Date: 2026-01-07. Accessed: 2026-08-18. PII handling: article contains individual examples; this artifact does not reproduce names, villages, case details, or exact complaint narratives.
- `S-UX-006` - PMKISAN GoI Google Play listing and public reviews. Official app listing plus public user evidence, Tier 4 for review content. URL: https://play.google.com/store/apps/details?id=com.nic.project.pmkisan&hl=en_US. Locator: app description, data safety, review category snippets. App updated: 2026-04-25. Accessed: 2026-08-18. PII handling: no user names, handles, locations, or exact identifiable complaint details reproduced.

Public-copy caveat: some official-page details in this file were captured from public search-rendered extracts after direct fetch timeouts. Reverify exact wording before using it in public UI text, SMS templates, deterministic product copy, or source-of-truth rule definitions.

## Executive Findings

PM-KISAN citizen pain is not one broken screen. It is a comprehension and coordination gap across an official workflow that depends on land records, eKYC, Aadhaar-bank mapping, state verification, PFMS/bank payment processing, and local grievance handling.

The citizen-facing problem is that official prerequisites are real and mandatory, but the visible status language often points to backend concepts rather than a next step. A farmer or family helper may learn that `eKYC`, `land seeding`, `Aadhaar seeded bank account`, `PFMS`, `FTO`, `physical verification`, or `state approval` matters, without knowing which actor can fix it: the farmer, CSC, bank, revenue office, agriculture office, state nodal authority, or system processing queue.

Assisted access is an intended part of the ecosystem. CSCs are official rural access points, and PM-KISAN itself recognizes CSC biometric eKYC and portal/app/Kisan e-Mitra channels. The pain emerges when assistance is needed merely to decode the problem, when the helper cannot see the full state either, or when unofficial helpers convert information asymmetry into fees, misinformation, privacy risk, or repeated visits.

## Pain Pattern 1: Mandatory Prerequisites Are Hard To Translate Into Action

Official sources show that PM-KISAN benefits depend on multiple mandatory conditions. Parliament answers state that land seeding, eKYC, and Aadhaar-bank linking are mandatory conditions for eligibility and receipt of benefits. The operational guidelines also anchor eligibility in land records, state/UT beneficiary identification, Aadhaar-linked databases, bank/payment details, and PFMS/bank transfer mechanics.

Citizen comprehension gap:

- `Land seeding` is not self-explanatory to a farmer. It means the scheme record must connect to acceptable land-record evidence handled by state/revenue systems.
- `Aadhaar-bank linking` can be confused with having a bank account, having given bank details once, or having Aadhaar somewhere in the bank file. The citizen may not know whether the relevant failure is at the bank, NPCI mapper, PM-KISAN record, or PFMS/bank return layer.
- `eKYC` is presented as one requirement but can involve OTP, biometric CSC authentication, or face-auth/app routes, each with different access barriers.
- `Physical verification` is an official safeguard, but from the citizen side it can look like unexplained withholding until an office or portal tells them what to do.

Claim record:

- claim_id: `C-UX-001`
- exact claim: PM-KISAN has multiple mandatory prerequisites, including land seeding, eKYC, and linking Aadhaar with a bank account, and these prerequisites can stop benefit receipt until completed and validated.
- class: `OFFICIAL_FACT`
- confidence: `VERIFIED`
- source_id: `S-PMK-004`, `S-PMK-005`
- source URL/title: Lok Sabha AU259 and AU3787 on PM-KISAN mandatory conditions.
- source type/tier: Official Parliament answers, Tier 1.
- page/section/locator: AU259 answer parts (a), (d), (e); AU3787 answer on DBT, States/UT verification, and mandatory requirements.
- date published or updated: 2026-07-21 for AU259; 2026 session for AU3787.
- access date: 2026-08-18.
- limitations: Parliamentary answers establish requirements but do not describe every citizen-facing status string or state-specific correction path.
- contradiction status: No contradiction found in reviewed official sources.
- implementation consequence: Kisan Sahayak can explain prerequisites and route tasks, but deterministic rules must cite official PM-KISAN sources and remain advisory until reviewed.

Claim record:

- claim_id: `C-UX-002`
- exact claim: The official PM-KISAN workflow relies on state/UT identification and verification of eligible landholder farmer families, clear land records, beneficiary data upload, e-signing by district/block/tehsil/taluka officials, PFMS integration, banks, SMS intimation, and failed transaction reprocessing.
- class: `OFFICIAL_FACT`
- confidence: `VERIFIED`
- source_id: `S-PMK-001`
- source URL/title: PM-KISAN Operational Guidelines.
- source type/tier: Official scheme guideline, Tier 1.
- page/section/locator: sections 6.1-6.4, 9.1-9.6, 10.2-10.5.
- date published or updated: revised 2020-03-29.
- access date: 2026-08-18.
- limitations: Guidelines are revised 2020 and may not include every current portal feature or post-2020 operational change.
- contradiction status: Later Parliament answers reinforce the same mandatory dependency pattern.
- implementation consequence: Model PM-KISAN as a multi-actor state machine, not as a single portal status page.

Claim record:

- claim_id: `C-UX-003`
- exact claim: Terms such as land seeding, Aadhaar seeded database/account, FTO, PFMS, district-wise e-signed list, and failed transaction reprocessing are official workflow concepts but are not inherently citizen-actionable.
- class: `INFERENCE`
- confidence: `SUPPORTED`
- source_id: `S-PMK-001`, `S-PMK-004`, `S-PMK-005`
- source URL/title: PM-KISAN Operational Guidelines; Lok Sabha AU259; Lok Sabha AU3787.
- source type/tier: Tier 1 official sources.
- page/section/locator: Operational Guidelines sections 9.1-10.5; Parliament answer mandatory conditions.
- date published or updated: 2020-03-29 and 2026 parliamentary answers.
- access date: 2026-08-18.
- limitations: The inference is about citizen comprehension risk; it is not a measured usability study of the official portal.
- contradiction status: No official source reviewed states that these terms are sufficient as plain-language citizen instructions.
- implementation consequence: Kisan Sahayak should translate backend terms into actor, document, location/channel, expected wait, and escalation packet.

## Pain Pattern 2: Information Is Fragmented Across Channels And Actors

A citizen can encounter PM-KISAN information through the portal, mobile app, Kisan e-Mitra chatbot, CSC, bank, agriculture office, revenue office, state/district nodal channels, SMS, and public explainers. The scheme is intentionally distributed: the central programme depends on state/UT verification, local land systems, banks, PFMS, and official grievance mechanisms.

Fragmentation becomes painful because each channel answers a different slice:

- Portal/app status can expose a flag but may not explain the local correction route.
- CSCs can perform assisted eKYC, but may not resolve bank/NPCI mapping or land record mismatch.
- Banks can act on account and Aadhaar mapping issues, but cannot correct land seeding or state approval.
- Revenue or agriculture offices can address local land/verification dependencies, but cannot necessarily diagnose app, bank, or PFMS failures.
- Family members often bridge language, phone, and document gaps, but may not know the official rule or risk of sharing sensitive data.

Claim record:

- claim_id: `C-UX-004`
- exact claim: PM-KISAN exposes multiple official access/help channels, including portal/app status, CSC-assisted routes, and Kisan e-Mitra, but the underlying workflow still spans state verification, land records, eKYC, bank/PFMS transfer, failed transaction verification, and grievances.
- class: `INFERENCE`
- confidence: `SUPPORTED`
- source_id: `S-PMK-001`, `S-PMK-003`, `S-UX-003`
- source URL/title: PM-KISAN Operational Guidelines; PM-KISAN homepage; PIB Kisan e-Mitra release.
- source type/tier: Official sources, Tier 1.
- page/section/locator: Operational Guidelines sections 6, 7, 9, 10; PM-KISAN homepage eKYC/KYS/Kisan e-Mitra references; PIB paragraph on Kisan e-Mitra.
- date published or updated: 2020-03-29, live portal, 2025-04-01.
- access date: 2026-08-18.
- limitations: PM-KISAN homepage direct fetch timed out; official homepage claims rely on public search capture and should be rechecked before deterministic product copy.
- contradiction status: No contradiction found.
- implementation consequence: The product should not merely replicate portal/app status; it should connect status to the likely responsible actor.

## Pain Pattern 3: Repeated Visits Are A Structural Risk

Repeated visits are likely when a citizen goes to the wrong helper first. The same stopped installment can require different routes:

- CSC or app route for eKYC.
- Bank branch or banking correspondent route for Aadhaar-bank/NPCI mapping or inactive/closed account correction.
- Revenue or agriculture office route for land seeding, land record mutation, succession, or verification.
- State/district nodal or grievance route for unresolved scheme data or failed transaction reprocessing.
- Family member route for phone access, lineage/family records, language support, and document assembly.

The operational guidelines make this structural: eligibility comes from state/UT identification, local land records, official upload/e-sign, bank/PFMS transfer, and failed transaction reporting back for verification and reprocessing.

Claim record:

- claim_id: `C-UX-005`
- exact claim: PM-KISAN's official implementation creates dependencies on local land/revenue records, state/district/block/tehsil/taluka officials, sponsoring and destination banks, PFMS, and grievance monitoring committees.
- class: `OFFICIAL_FACT`
- confidence: `VERIFIED`
- source_id: `S-PMK-001`
- source URL/title: PM-KISAN Operational Guidelines.
- source type/tier: Official scheme guideline, Tier 1.
- page/section/locator: sections 5.3.4, 5.6, 6.1-6.4, 7.1-7.2, 9.6, 10.2-10.5.
- date published or updated: revised 2020-03-29.
- access date: 2026-08-18.
- limitations: State-specific office names and land-record procedures vary and are not fully enumerated here.
- contradiction status: No contradiction found.
- implementation consequence: Kisan Sahayak should display "next actor" and "why this actor" before sending a user to a physical location.

## Pain Pattern 4: Assisted Digital Access Is Necessary, But Not Sufficient

CSCs are officially designed as rural access points for government and public utility services, financial services, education, healthcare, agriculture, and other services. For PM-KISAN, CSCs are also visible in the eKYC support path. This means assisted access is not a workaround; it is part of the public-service model.

But assisted access does not automatically solve comprehension:

- A CSC can help complete a transaction, but the citizen may still not understand the case state.
- If the underlying blocker is bank/NPCI or land seeding, a CSC visit may become one more stop rather than resolution.
- If the citizen does not know official fees, official URLs, required documents, or data-safety limits, they may overpay or overshare.

Claim record:

- claim_id: `C-UX-006`
- exact claim: CSCs are official access points for delivering essential government and public utility services, including services for rural and remote areas.
- class: `OFFICIAL_FACT`
- confidence: `VERIFIED`
- source_id: `S-UX-001`
- source URL/title: Digital India Common Services Centres.
- source type/tier: Official MeitY/Digital India page, Tier 1.
- page/section/locator: "Common Services Centres" description.
- date published or updated: not stated.
- access date: 2026-08-18.
- limitations: The page describes CSC purpose; it does not assess quality, fees, or specific PM-KISAN outcomes.
- contradiction status: No contradiction found.
- implementation consequence: Kisan Sahayak should treat CSCs as legitimate assisted channels while adding preparation, fee/trust, and privacy guidance.

## Pain Pattern 5: Accessibility, Language, And Digital Literacy Barriers Persist

Digital India and PM-KISAN have recognized access and language needs through CSCs, PMGDISHA, BHASHINI, UMANG language support, and Kisan e-Mitra. Kisan e-Mitra is explicitly voice-based, supports 11 regional languages, handles more than 20,000 farmer queries daily, and had answered more than 92 lakh queries as of the PIB release.

Those initiatives are strong evidence that language and comprehension are not edge cases. They are central design requirements.

Institutional research using NSSO 2025 data further cautions that rural digital access is not the same as productive digital ability. The FAS analysis reports that internet access among rural households is not universal, broadband availability is low, individual smartphone ownership/access differs sharply by gender and social group, and many rural adults cannot use the internet for informational tasks or basic ICT tasks.

Claim record:

- claim_id: `C-UX-007`
- exact claim: The government has deployed multilingual and assisted-access initiatives, including Kisan e-Mitra, PMGDISHA, CSCs, BHASHINI, and multilingual public-service channels, which indicates that language and digital-use barriers are recognized public-service design problems.
- class: `OFFICIAL_FACT`
- confidence: `SUPPORTED`
- source_id: `S-UX-002`, `S-UX-003`
- source URL/title: PIB Digital Infrastructure factsheet; PIB Kisan e-Mitra release.
- source type/tier: Official PIB sources, Tier 1.
- page/section/locator: Factsheet sections "Building Digital Skills" and "Breaking Language Barriers"; Kisan e-Mitra release paragraph 1.
- date published or updated: 2025-08-15 and 2025-04-01.
- access date: 2026-08-18.
- limitations: These sources show programmes and scale, not PM-KISAN-specific usability outcomes.
- contradiction status: No contradiction found.
- implementation consequence: Kisan Sahayak should default to simple language, voice-friendly scripts, multilingual support, and low-bandwidth interaction.

Claim record:

- claim_id: `C-UX-008`
- exact claim: In rural digital agriculture contexts, access to phones or mobile internet does not guarantee ability to use digital services productively; gender, social group, broadband, smartphone access, and basic ICT skills remain important barriers.
- class: `SECONDARY_EVIDENCE`
- confidence: `SUPPORTED`
- source_id: `S-UX-004`
- source URL/title: Foundation for Agrarian Studies, "Examining the Ground for Adoption of Digital Technologies in Agricultural Production in India."
- source type/tier: Institutional secondary research using NSSO 2025 data, Tier 3.
- page/section/locator: Digital Infrastructure, Digital Literacy, Basic ICT Skills, Concluding Remarks.
- date published or updated: 2026-03-06.
- access date: 2026-08-18.
- limitations: This is not PM-KISAN-specific and is a secondary analysis rather than raw survey tables.
- contradiction status: It complements official Digital India access statistics rather than contradicting them.
- implementation consequence: Do not assume every farmer can upload screenshots, read English/Hindi official text, navigate OTPs, or distinguish browser/app/cyber cafe states.

## Pain Pattern 6: User Evidence Shows Failure Categories, Not Prevalence

Public app reviews and reporting surface recurring pain categories: app loading/crashes, eKYC/face-auth failures, missing or inconsistent status details, OTP/authentication confusion, and repeated assisted visits. This evidence is useful to choose demo pain scenarios but must not be treated as prevalence or official truth.

The Wire/LibTech reporting includes individual narratives and field findings. This artifact deliberately does not reproduce names, villages, exact narratives, or case details. It records only generalized pain categories.

Claim record:

- claim_id: `C-UX-009`
- exact claim: Public user evidence and reporting indicate pain categories around PM-KISAN app reliability, eKYC/face-auth failure, inconsistent or reverted status, repeated visits, and unresolved local-office/CSC follow-up.
- class: `USER_EVIDENCE`
- confidence: `TENTATIVE`
- source_id: `S-UX-005`, `S-UX-006`
- source URL/title: The Wire / LibTech India eKYC reporting; PMKISAN GoI Google Play listing/reviews.
- source type/tier: Reputable journalism and public app reviews; Tier 3/Tier 4 for pain discovery.
- page/section/locator: The Wire sections "Scheme undermined by digital hurdles" and "Systemic failures behind technology"; Google Play review snippets.
- date published or updated: 2026-01-07; app updated 2026-04-25.
- access date: 2026-08-18.
- limitations: Public reviews are self-selected and may be noisy; article contains individual case details not reproduced here; no prevalence inferred.
- contradiction status: No direct contradiction; pain categories align with official complexity and assisted-access design.
- implementation consequence: Use these categories to build synthetic personas only, with clear `USER_EVIDENCE` labeling and no real complaint reproduction.

## Product Implications For Kisan Sahayak

- Use a "what this means" layer for every official term: `eKYC`, `land seeding`, `Aadhaar-bank linking`, `PFMS`, `FTO`, `physical verification`, `state approval`, `failed transaction`.
- Show the responsible actor before suggesting a visit: farmer/family, CSC, bank/BC, agriculture office, revenue office, state nodal/grievance, or waiting for system processing.
- Avoid eligibility decisions. Say "based on this synthetic status, the likely next step is..." and cite the source ID.
- Provide local-language and voice-friendly explanations; avoid English-only backend vocabulary.
- Support assisted mode for a family helper or CSC helper, but include privacy warnings and redaction prompts.
- Separate official facts from pain discovery. App review and article-derived pain points can shape synthetic scenarios but cannot become deterministic rules.
- Never ask for real Aadhaar, bank account, OTP, password, phone number, beneficiary ID, or real complaint text in the prototype.
