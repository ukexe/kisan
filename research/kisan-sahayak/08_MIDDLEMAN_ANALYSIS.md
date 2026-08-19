# Middleman Analysis

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

## Boundary Notes

- Passive public-source reading only. No live PM-KISAN, CSC, bank, agriculture, revenue, or grievance system interaction was performed.
- No real PII, complaint details, beneficiary references, Aadhaar, bank information, phone numbers, OTPs, or names are reproduced.
- "Middleman" is used broadly for intermediaries between the citizen and the official workflow. This includes legitimate assisted-access actors such as CSCs and family helpers, as well as unofficial brokers or fee-charging agents.
- Public user evidence is treated only as pain discovery and is not used to make prevalence claims.

## Source Inventory

- `S-PMK-001` - PM-KISAN Operational Guidelines, revised 2020. Official government scheme guidelines, Tier 1. URL: https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf. Locator: sections 5.1-5.6, 6.1-6.4, 7.1-7.2, 8.3, 9.1-9.6, 10.2-10.5. Date: revised 2020-03-29. Accessed: 2026-08-18.
- `S-PMK-002` - PM-KISAN FAQ. Official PM-KISAN FAQ, Tier 1. URL: https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf. Locator: state responsibility, beneficiary database, Aadhaar and bank details, delayed installments. Date: not stated. Accessed: 2026-08-18.
- `S-PMK-003` - PM-KISAN official homepage. Official portal, Tier 1. URL: https://www.pmkisan.gov.in/. Locator: homepage eKYC notice and KYS / mobile app / Kisan e-Mitra references captured in public search result because direct page fetch timed out. Date: live portal. Accessed: 2026-08-18.
- `S-PMK-004` - Lok Sabha answer AU259 on PM-KISAN 23rd installment and mandatory conditions. Official Parliament answer, Tier 1. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU259_ek6QhP.pdf. Locator: answer parts (a), (d), and (e). Date: 2026-07-21. Accessed: 2026-08-18.
- `S-PMK-005` - Lok Sabha answer AU3787 on PM-KISAN verification and saturation drives. Official Parliament answer, Tier 1. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU3787_cyiPAP.pdf. Locator: answer on DBT, States/UT verification, land seeding, Aadhaar-bank linking, eKYC, grievance redressal, and saturation drives. Date: 2026 session source. Accessed: 2026-08-18.
- `S-UX-001` - Digital India Common Services Centres page. Official MeitY/Digital India page, Tier 1. URL: https://www.digitalindia.gov.in/initiative/common-services-centres/. Locator: "Common Services Centres" description. Date: not stated. Accessed: 2026-08-18.
- `S-UX-002` - PIB Digital Infrastructure factsheet. Official PIB factsheet, Tier 1. URL: https://www.pib.gov.in/FactsheetDetails.aspx?Id=149256&lang=2&reg=3. Locator: Internet and Digital Connectivity; Building Digital Skills; Breaking Language Barriers. Date: 2025-08-15. Accessed: 2026-08-18.
- `S-UX-003` - PIB release on Kisan e-Mitra and IoT enabled systems. Official PIB/Lok Sabha written reply summary, Tier 1. URL: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2117392. Locator: paragraph 1 under initiatives. Date: 2025-04-01. Accessed: 2026-08-18.
- `S-UX-004` - Foundation for Agrarian Studies analysis of NSSO 2025 telecom data for digital agriculture adoption. Institutional secondary research, Tier 3. URL: https://agrarianstudies.org/examining-the-ground-for-adoption-of-digital-technologies-in-agricultural-production-in-india/. Locator: Digital Infrastructure, Digital Literacy, Basic ICT Skills, Concluding Remarks. Date: 2026-03-06. Accessed: 2026-08-18.
- `S-UX-005` - The Wire / LibTech India reporting on PM-KISAN eKYC failures. Reputable journalism and field evidence, Tier 3. URL: https://m.thewire.in/article/government/ekyc-failures-leave-millions-of-farmers-cut-off-from-pm-kisan-payments. Locator: "Scheme undermined by digital hurdles", "Systemic failures behind technology", "Viksit Bharat Sankalp Yatra versus eKYC failures". Date: 2026-01-07. Accessed: 2026-08-18. PII handling: no names, locations, or case details reproduced.
- `S-UX-006` - PMKISAN GoI Google Play listing and public reviews. Official app listing plus public user evidence, Tier 4 for review content. URL: https://play.google.com/store/apps/details?id=com.nic.project.pmkisan&hl=en_US. Locator: app description, data safety, review category snippets. App updated: 2026-04-25. Accessed: 2026-08-18. PII handling: no user names, handles, or exact identifiable complaint details reproduced.

Public-copy caveat: some official-page details in this file were captured from public search-rendered extracts after direct fetch timeouts. Reverify exact wording before using it in public UI text, SMS templates, deterministic product copy, or source-of-truth rule definitions.

## Middleman Map

Kisan Sahayak should not assume all intermediaries are bad. PM-KISAN and Digital India already rely on assisted access. The safer framing is: intermediaries are useful when they add authorized access, translation, device support, document organization, or local workflow knowledge; they are harmful when they exploit information asymmetry, collect unnecessary sensitive data, charge opaque fees, submit incorrect data, or leave the citizen less able to understand the official case state.

Key intermediary types:

- CSC / Village Level Entrepreneur: legitimate assisted digital access point; useful for biometric eKYC, form help, printing, scanning, and rural access.
- Cyber cafe / private form filler: useful for device, internet, printing, and language help; riskier because official authorization and fee boundaries vary by service and location.
- Bank branch / banking correspondent: necessary for bank account, Aadhaar-bank mapping, inactive/closed account, DBT readiness, or transaction-return follow-up.
- Agriculture office / state nodal channel: relevant for scheme registration, beneficiary approval, local scheme data, and grievance follow-up.
- Revenue office / local land-record functionary: relevant for land seeding, mutation, succession, family/lineage verification, village-level lists, and state land-record mismatch.
- Family helper: often necessary for phone ownership, literacy, language, travel, document gathering, and shared family land context.
- Informal broker / agent: may know local process and reduce uncertainty, but can also create fee, privacy, misinformation, and dependency risk.

## Why Middlemen May Be Useful

1. They provide access to devices, internet, printing, scanning, and biometric hardware.

Official Digital India material describes CSCs as rural and remote access points for government, public utility, financial, education, healthcare, agriculture, and other services. That makes assisted access a designed part of the ecosystem, not a failure by itself.

2. They translate official language into local practice.

PM-KISAN sources use administrative terms such as land records, Aadhaar seeded data, eKYC, district-wise e-signed lists, PFMS, failed transaction reprocessing, and state/district grievance committees. A citizen may need someone who can map these terms to "go to CSC", "go to bank", "talk to revenue office", or "wait for state approval".

3. They bridge fragmented authority.

No single actor can fix every PM-KISAN blocker. CSCs may help eKYC, banks may help Aadhaar-bank mapping, revenue offices may help land records, agriculture/state offices may help scheme approval, and family members may help lineage, phone, and documents.

4. They reduce transaction costs for low-literacy or low-connectivity users.

Digital India and PIB sources point to major public investment in digital literacy, CSCs, mobile connectivity, and language tools. FAS/NSSO analysis still cautions that rural digital ability for productive/informational tasks is uneven, especially for women and marginalized groups. A trusted helper can reduce the burden of reading, typing, uploading, and interpreting.

5. They support language and voice needs.

Kisan e-Mitra's voice-based and 11-language design is strong official evidence that farmers need assistance beyond English portal text. Human helpers can similarly bridge dialect, literacy, and official terminology.

Claim record:

- claim_id: `C-UX-010`
- exact claim: CSCs are legitimate assisted-access infrastructure for rural public-service delivery, and PM-KISAN's eKYC/status ecosystem makes assisted access relevant for farmers who cannot complete a digital step alone.
- class: `OFFICIAL_FACT`
- confidence: `SUPPORTED`
- source_id: `S-UX-001`, `S-PMK-003`
- source URL/title: Digital India Common Services Centres; PM-KISAN official homepage.
- source type/tier: Official sources, Tier 1.
- page/section/locator: CSC description; PM-KISAN homepage eKYC/KYS references captured in public search result.
- date published or updated: not stated for CSC page; live portal for PM-KISAN.
- access date: 2026-08-18.
- limitations: PM-KISAN homepage direct fetch timed out; reverify exact wording before using in product copy.
- contradiction status: No contradiction found.
- implementation consequence: Kisan Sahayak should include CSC as a legitimate next actor when the blocker is eKYC or assisted digital access.

Claim record:

- claim_id: `C-UX-011`
- exact claim: PM-KISAN workflow dependencies span actors that a citizen cannot substitute with software alone: state/UT verification, local land/revenue functionaries, banks, PFMS/banking systems, and grievance committees.
- class: `OFFICIAL_FACT`
- confidence: `VERIFIED`
- source_id: `S-PMK-001`, `S-PMK-004`, `S-PMK-005`
- source URL/title: PM-KISAN Operational Guidelines; Lok Sabha AU259; Lok Sabha AU3787.
- source type/tier: Official guideline and Parliament answers, Tier 1.
- page/section/locator: Operational Guidelines sections 6.1-6.4, 7.1-7.2, 9.1-10.5; Parliament answer mandatory conditions and verification statements.
- date published or updated: 2020-03-29; 2026 parliamentary answers.
- access date: 2026-08-18.
- limitations: Does not provide every current state office workflow or local procedure.
- contradiction status: No contradiction found.
- implementation consequence: The prototype should remove unnecessary diagnostic dependence, but must not claim to replace bank, CSC, revenue, agriculture, or official grievance functions.

Claim record:

- claim_id: `C-UX-012`
- exact claim: Language and digital-literacy support are material access issues for PM-KISAN-like digital agriculture services.
- class: `OFFICIAL_FACT`
- confidence: `SUPPORTED`
- source_id: `S-UX-002`, `S-UX-003`, `S-UX-004`
- source URL/title: PIB Digital Infrastructure factsheet; PIB Kisan e-Mitra release; FAS digital agriculture analysis.
- source type/tier: Official PIB sources plus institutional secondary research.
- page/section/locator: PIB "Building Digital Skills" and "Breaking Language Barriers"; PIB Kisan e-Mitra paragraph 1; FAS Digital Literacy and Basic ICT Skills sections.
- date published or updated: 2025-08-15, 2025-04-01, 2026-03-06.
- access date: 2026-08-18.
- limitations: Only the Kisan e-Mitra source is PM-KISAN-specific; FAS is broader rural digital agriculture analysis.
- contradiction status: No contradiction found.
- implementation consequence: Kisan Sahayak should support family/assisted mode, voice-friendly guidance, simple language, and no-real-PII redaction.

## Why Middlemen May Be Harmful

1. They can monetize confusion.

When a status does not explain whether the next step is CSC, bank, revenue office, agriculture office, or waiting for system processing, an unofficial helper can charge for diagnosis that should be understandable. The product opportunity is to reduce paid dependence for explanation and preparation.

2. They can create privacy and fraud risk.

PM-KISAN workflows involve identity, land, bank, phone, and family data. A helper who asks for Aadhaar, OTPs, bank details, screenshots, or app credentials creates serious risk. The prototype must refuse real sensitive identifiers and teach the user not to share OTPs or full identity/bank numbers.

3. They can submit wrong or stale information.

The operational guidelines require correctness of beneficiary details and speedy reconciliation when bank details are wrong or incomplete. If a helper submits incorrect spelling, bank, IFSC, land, family, or phone data, the citizen may face more status confusion later.

4. They can send citizens to the wrong office.

eKYC, bank mapping, land seeding, physical verification, and failed transaction follow-up require different actors. An intermediary with partial knowledge can trigger repeated visits instead of sequencing the path.

5. They can hide the citizen's own understanding.

If a middleman completes an action without explaining the status, the farmer remains dependent for every future installment, SMS, app update, or grievance.

6. They can amplify unreliable user evidence.

Public reviews and journalism point to app/eKYC failure categories, but an agent may overstate these anecdotes as guaranteed outcomes or use them to sell unnecessary services. Kisan Sahayak must label user evidence as pain discovery only.

Claim record:

- claim_id: `C-UX-013`
- exact claim: Middleman harm risk is highest where official status does not identify the responsible actor or next action, because the intermediary can convert ambiguity into fees, repeated visits, or sensitive-data collection.
- class: `INFERENCE`
- confidence: `SUPPORTED`
- source_id: `S-PMK-001`, `S-UX-005`, `S-UX-006`
- source URL/title: PM-KISAN Operational Guidelines; The Wire / LibTech PM-KISAN eKYC reporting; PMKISAN GoI Google Play listing/reviews.
- source type/tier: Official guideline plus journalism/user evidence.
- page/section/locator: Operational Guidelines sections 9.1-10.5; The Wire systemic-failure sections; Google Play review category snippets.
- date published or updated: 2020-03-29; 2026-01-07; app updated 2026-04-25.
- access date: 2026-08-18.
- limitations: Harm mechanisms are inferred from workflow complexity and pain discovery; no prevalence or misconduct rate claimed.
- contradiction status: No reviewed official source quantifies this risk.
- implementation consequence: Build a "why this actor" explanation, official-source citations, redaction, and fee/trust warnings.

Claim record:

- claim_id: `C-UX-014`
- exact claim: Public pain evidence indicates app/eKYC reliability, inconsistent status, and repeated visit categories, but it must not be used as policy authority or prevalence.
- class: `USER_EVIDENCE`
- confidence: `TENTATIVE`
- source_id: `S-UX-005`, `S-UX-006`
- source URL/title: The Wire / LibTech PM-KISAN eKYC reporting; PMKISAN GoI Google Play listing/reviews.
- source type/tier: Journalism and public app reviews; Tier 3/Tier 4.
- page/section/locator: The Wire "Scheme undermined by digital hurdles"; Google Play public review snippets.
- date published or updated: 2026-01-07; app updated 2026-04-25.
- access date: 2026-08-18.
- limitations: Self-selected complaints and field/reporting context; individual stories not reproduced; no prevalence inferred.
- contradiction status: No contradiction recorded, but source class is intentionally limited.
- implementation consequence: Use only for synthetic scenario design and UX hypotheses, never deterministic workflow rules.

## Safe Product Positioning

Kisan Sahayak should be a middleman-reduction and middleman-safety layer, not a promise to eliminate all human help.

What the product can safely do:

- Diagnose a synthetic status into likely blocker categories.
- Explain official terms in simple language with source IDs.
- Tell the user which actor is probably responsible and why.
- Generate a document/evidence checklist before the visit.
- Prepare a privacy-safe script for CSC, bank, revenue office, agriculture office, or family helper.
- Warn against sharing OTPs, full Aadhaar, full bank details, passwords, or real complaint screenshots in the prototype.
- Keep a synthetic task ledger so citizens know what happened after each visit.
- Show "official fact", "inference", and "pain discovery" labels.

What the product must not do:

- Perform live eKYC, Aadhaar authentication, payment tracking, PM-KISAN lookup, bank/NPCI lookup, grievance filing, or portal submission.
- Decide official eligibility.
- Claim that an unofficial agent is approved.
- Quote real complaint narratives or expose individual farmer details.
- Guarantee that a particular office will resolve a case.

## Design Requirements

- Add an "Assisted Mode" for family/CSC helpers with a visible privacy banner: "Do not enter real Aadhaar, OTP, bank account, or password. This demo uses synthetic data only."
- Add a "Where To Go" card that separates CSC, bank, revenue, agriculture/state office, and grievance paths.
- Add a "Why This Person Can Help" field tied to source IDs and claim IDs.
- Add a "What They Cannot Fix" field to prevent wrong-office loops.
- Add official-source and confidence badges beside every rule-backed next action.
- Add a "Middleman Risk Check" before any visit: official fee/source unknown, unnecessary sensitive data requested, promise of guaranteed payment, or request to share OTP/password.
- Add a "User Evidence Only" label to any scenario inspired by app reviews or reporting.

## Bottom Line

Middlemen are useful when they are access infrastructure or trusted helpers. They are harmful when they profit from opacity or take control of sensitive data and decisions. Kisan Sahayak should reduce dependency for diagnosis and preparation, while making necessary human steps safer, clearer, and better documented.
