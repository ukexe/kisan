# Agent 05 Work Log: Citizen Pain + Middlemen

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

## Assignment

Implement Wave 1 Agent 05 for Kisan Sahayak.

Scope researched:

- citizen comprehension gap
- confusing terminology
- fragmented information
- repeated visits
- CSC / cyber cafe / bank / agriculture / revenue / family dependencies
- accessibility and language barriers
- why middlemen may be useful or harmful

Files created:

- `research/kisan-sahayak/07_CITIZEN_PAIN_POINTS.md`
- `research/kisan-sahayak/08_MIDDLEMAN_ANALYSIS.md`
- `research/kisan-sahayak/_work/agent05_citizen_pain_middlemen.md`

Plan file was not edited.

## Protocol Compliance

- Read `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`.
- Read seed brief `research/india-public-digital-services-decision-brief.md`.
- Used passive public-source reading and citation only.
- Did not submit forms, authenticate, query beneficiary status, call government APIs, scrape at scale, discover undocumented endpoints, or interact with live government systems.
- Did not reproduce real Aadhaar, PAN, bank, OTP, password, beneficiary, payment, credential, account, complaint, phone, or other individual PII.
- Public complaint/app-review material was summarized only as pain categories and labeled as `USER_EVIDENCE`.

## Sources Used

Official / institutional sources:

- `S-PMK-001` - PM-KISAN Operational Guidelines, revised 2020. URL: https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf. Locator: sections 5.1-5.6, 6.1-6.4, 7.1-7.2, 8.3, 9.1-9.6, 10.2-10.5. Use: land records, state verification, grievance committees, PM-KISAN portal workflow, PFMS/bank dependency, failed transactions.
- `S-PMK-002` - PM-KISAN FAQ. URL: https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf. Locator: state beneficiary database, Aadhaar and bank data, delayed installments. Use: official beneficiary data and payment requirements.
- `S-PMK-003` - PM-KISAN official homepage. URL: https://www.pmkisan.gov.in/. Locator: homepage eKYC, KYS, mobile app, Kisan e-Mitra references captured through public search result because direct fetch timed out. Use: official channel map with limitation.
- `S-PMK-004` - Lok Sabha AU259. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU259_ek6QhP.pdf. Locator: answer parts (a), (d), and (e). Use: 23rd installment scale and mandatory land seeding/eKYC/Aadhaar-bank linking.
- `S-PMK-005` - Lok Sabha AU3787. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU3787_cyiPAP.pdf. Locator: answer on DBT, States/UT verification, mandatory requirements, grievance redressal, saturation drives. Use: validation and government mitigation context.
- `S-UX-001` - Digital India Common Services Centres. URL: https://www.digitalindia.gov.in/initiative/common-services-centres/. Locator: CSC description. Use: CSCs as official assisted-access infrastructure.
- `S-UX-002` - PIB Digital Infrastructure factsheet. URL: https://www.pib.gov.in/FactsheetDetails.aspx?Id=149256&lang=2&reg=3. Locator: internet connectivity, PMGDISHA, BHASHINI. Use: official access/literacy/language context.
- `S-UX-003` - PIB Kisan e-Mitra release. URL: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2117392. Locator: Kisan e-Mitra paragraph. Use: official PM-KISAN language/voice support evidence.
- `S-UX-004` - Foundation for Agrarian Studies digital agriculture analysis using NSSO 2025 data. URL: https://agrarianstudies.org/examining-the-ground-for-adoption-of-digital-technologies-in-agricultural-production-in-india/. Locator: Digital Infrastructure, Digital Literacy, Basic ICT Skills, Concluding Remarks. Use: secondary evidence that rural digital access does not equal productive digital ability.

Pain discovery sources:

- `S-UX-005` - The Wire / LibTech India PM-KISAN eKYC reporting. URL: https://m.thewire.in/article/government/ekyc-failures-leave-millions-of-farmers-cut-off-from-pm-kisan-payments. Locator: eKYC hurdles, systemic failures, saturation-drive sections. Use: pain discovery around eKYC/app/office loops. Handling: no names, villages, individual narratives, or case details reproduced.
- `S-UX-006` - PMKISAN GoI Google Play listing/reviews. URL: https://play.google.com/store/apps/details?id=com.nic.project.pmkisan&hl=en_US. Locator: app description and public review category snippets. Use: pain discovery around app reliability, eKYC, status inconsistency. Handling: no user names, handles, exact complaint identities, or identifiable details reproduced.

## Claim IDs Created

- `C-UX-001` - Mandatory PM-KISAN prerequisites can block benefit receipt until completed and validated. Class: `OFFICIAL_FACT`. Confidence: `VERIFIED`.
- `C-UX-002` - PM-KISAN workflow depends on state/UT verification, land records, portal upload/e-sign, PFMS, banks, SMS, and failed transaction reprocessing. Class: `OFFICIAL_FACT`. Confidence: `VERIFIED`.
- `C-UX-003` - Official backend terms are not inherently citizen-actionable. Class: `INFERENCE`. Confidence: `SUPPORTED`.
- `C-UX-004` - PM-KISAN information/help channels are fragmented across portal/app/CSC/Kisan e-Mitra/state/bank/PFMS actors. Class: `INFERENCE`. Confidence: `SUPPORTED`.
- `C-UX-005` - Dependencies on land/revenue records, officials, banks, PFMS, and grievance committees create repeated-visit risk. Class: `OFFICIAL_FACT`. Confidence: `VERIFIED`.
- `C-UX-006` - CSCs are official rural access points for government/public services. Class: `OFFICIAL_FACT`. Confidence: `VERIFIED`.
- `C-UX-007` - Official digital-literacy and language programmes show that language and digital-use barriers are recognized service-design problems. Class: `OFFICIAL_FACT`. Confidence: `SUPPORTED`.
- `C-UX-008` - Rural digital access does not guarantee productive digital ability; gender, social group, broadband, smartphone access, and ICT skill gaps matter. Class: `SECONDARY_EVIDENCE`. Confidence: `SUPPORTED`.
- `C-UX-009` - Public pain evidence indicates categories around app reliability, eKYC/face-auth, inconsistent status, repeated visits, and unresolved follow-up. Class: `USER_EVIDENCE`. Confidence: `TENTATIVE`.
- `C-UX-010` - CSCs are legitimate assisted-access infrastructure for rural public-service delivery, and PM-KISAN makes assisted access relevant for farmers who cannot complete digital steps alone. Class: `OFFICIAL_FACT`. Confidence: `SUPPORTED`.
- `C-UX-011` - Software cannot replace state verification, land/revenue functionaries, banks, PFMS/banking systems, and grievance committees. Class: `OFFICIAL_FACT`. Confidence: `VERIFIED`.
- `C-UX-012` - Language and digital-literacy support are material access issues for PM-KISAN-like digital agriculture services. Class: `OFFICIAL_FACT`. Confidence: `SUPPORTED`.
- `C-UX-013` - Middleman harm risk is highest where official status does not identify the responsible actor or next action. Class: `INFERENCE`. Confidence: `SUPPORTED`.
- `C-UX-014` - Public pain evidence must be used for scenario design only, not policy authority or prevalence. Class: `USER_EVIDENCE`. Confidence: `TENTATIVE`.

## Key Findings

1. The strongest citizen pain is not discovering that PM-KISAN has rules; it is discovering which hidden dependency failed and who can fix it.

2. Official evidence supports a multi-actor workflow:

- state/UT identification and verification
- local land records and mutation/succession handling
- Aadhaar-linked beneficiary data
- eKYC
- bank/Aadhaar mapping and payment rails
- PFMS/bank transaction processing
- district/block/tehsil/taluka e-sign and upload
- grievance committees and failed transaction follow-up

3. Confusing terminology is structurally important:

- `land seeding`
- `Aadhaar seeded data`
- `eKYC`
- `FTO`
- `PFMS`
- `failed transaction`
- `physical verification`
- `state approval`

These are official concepts, but a citizen still needs actor, document, office/channel, and expected next-state guidance.

4. Middlemen are mixed:

- Useful: CSC biometric/device access, cyber cafe internet/printing, bank/NPCI correction, revenue land-record path, agriculture/state scheme routing, family language/document support.
- Harmful: opaque fees, wrong-office routing, misinformation, data overcollection, OTP/password sharing, repeated dependency, and submission of wrong details.

5. Accessibility/language is core:

- Official Kisan e-Mitra voice and 11-language support shows farmer-facing language assistance is a recognized need.
- PMGDISHA, BHASHINI, CSCs, and Digital India connectivity programmes show institutional recognition of access and language gaps.
- FAS/NSSO analysis indicates rural digital access is uneven and productive digital literacy remains limited, especially for women and marginalized groups.

## Product Consequences

- Build Kisan Sahayak as a status-to-action translator, not a new official portal.
- Separate official facts, inferences, and user evidence in the UI.
- Convert every blocker into: what it means, who can act, what document/evidence helps, what they cannot fix, and what to do if unresolved.
- Add "Assisted Mode" for family/CSC helpers with visible privacy guardrails.
- Include a "Middleman Risk Check" before any visit or data-sharing moment.
- Use synthetic personas only; never request real government identifiers or complaint details.
- No deterministic rule should be created from `USER_EVIDENCE` or `SECONDARY_EVIDENCE`.

## Open Limitations

- PM-KISAN homepage fetch timed out; official homepage content was captured through public search result snippets. Before using exact homepage copy in product text, reverify directly in browser or manually.
- State-specific land correction workflows were not fully researched in this wave. The product should avoid state-specific deterministic advice unless a later agent sources it.
- Public user evidence is self-selected and not prevalence evidence.
- No live PM-KISAN, CSC, bank, PFMS, or grievance systems were accessed.
