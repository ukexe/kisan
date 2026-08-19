# PM-KISAN Domain Model

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

This file documents the official PM-KISAN domain model for a synthetic Kisan Sahayak prototype. It is based on passive public-source reading only. It does not authorize live portal interaction, beneficiary lookup, form submission, government API access, scraping, login, Aadhaar/eKYC use, payment recovery, or grievance filing.

## Source Register

- S-PMK-001: PM-KISAN, "Revised PM-KISAN Operational Guidelines (English)", Ministry of Agriculture & Farmers' Welfare, revised 29.03.2020. Tier 1. URL: https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf. Locators used: sections 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11. Accessed 2026-08-18.
- S-PMK-002: Official PM-KISAN homepage, "PM-Kisan Samman Nidhi". Tier 1. URL: https://www.pmkisan.gov.in/. Locators used: homepage scheme summary, "Farmers Corner", eKYC notice, exclusion/suspected-cases notice. Accessed 2026-08-18.
- S-PMK-003: PIB, "21st Instalment of PM-KISAN", Release ID 2191651, posted 19 Nov 2025. Tier 1. URL: https://www.pib.gov.in/PressReleasePage.aspx?lang=2&PRID=2191651&reg=3. Locators used: "About PM-KISAN", "Eligibility Criteria to Enroll", "Implementation Strategy", "Monitoring and Grievance Redressal", "Aadhar-Based Linkages", "PM KISAN Web Portal", "PM KISAN Mobile Application", "Facilitation Centres", "Kisan-eMitra". Accessed 2026-08-18.
- S-PMK-004: PIB, "22nd Instalment of PM-KISAN", Release ID 2242295, posted 19 Mar 2026. Tier 1. URL: https://www.pib.gov.in/PressReleasePage.aspx?lang=1&PRID=2242295&reg=1. Locators used: "Direct Income Support", "Targeting, Beneficiary Identification, and Database Management", "Technology-Enabled Service Delivery System", "Multi-Tier Monitoring and Grievance Redressal Framework". Accessed 2026-08-18.
- S-PMK-005: PIB, "Implementation of PM-KISAN Yojana", Release ID 1941402, posted 21 Jul 2023. Tier 1. URL: https://www.pib.gov.in/PressReleasePage.aspx?PRID=1941402. Locators used: opening paragraphs on State/UT responsibility, verification/validation, land-seeded farmers, Aadhaar-seeded accounts, KYC pending. Accessed 2026-08-18.
- S-PMK-006: Lok Sabha, Unstarred Question answer on 23rd instalment/Maharashtra, AU259, 188th session. Tier 1. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU259_ek6QhP.pdf. Locators used: answers to parts (a), (d), and (e). Accessed 2026-08-18.
- S-PMK-007: Lok Sabha, Unstarred Question No. 448, "Beneficiaries under PM-KISAN", answered 21 Jul 2026. Tier 1. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU448_DBxjVV.pdf. Locators used: answers to parts (b), (c), and (d). Accessed 2026-08-18.
- S-PMK-008: PM-KISAN, "FAQ PM-KISAN". Tier 1. URL: https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf. Locators used: questions on eligible families, database fields, Aadhaar, beneficiary list, Aadhaar edit, beneficiary status. Accessed 2026-08-18.
- S-PMK-009: PM-KISAN, "Additional FAQ in respect of PM-KISAN Scheme", dated 13.02.2019. Tier 1. URL: https://www.pmkisan.gov.in/Documents/ADDITIONAL-FAQ-IN-RESPECTIVE-OF-THE-PM2.pdf. Locators used: items 1-5 on urban/rural cultivable land, non-cultivable micro holdings, validation authority, minor-major cut-off, non-agricultural land use. Accessed 2026-08-18.
- S-PMK-010: Official PM-KISAN grievance query form. Tier 1. URL: https://pmkisan.gov.in/grievance.aspx. Locator used: "Query Form", "Register Query", "Know the Query Status"; page last updated 17/02/2026. Accessed 2026-08-18.
- S-PMK-011: Official PM-KISAN address correction form. Tier 1. URL: https://pmkisan.gov.in/UpdationOfAddressForIneligible.aspx. Locator used: "Important Note"; page last updated 17/02/2026. Accessed 2026-08-18.
- S-PMK-012: Official PM-KISAN missing beneficiary information update page. Tier 1. URL: https://pmkisan.gov.in/SearchBeneficiaryinformationUpdate.aspx. Locator used: "Update of Missing Beneficiary Information"; page last updated 17/02/2026. Accessed 2026-08-18.
- S-PMK-013: Official PM-KISAN new farmer registration form. Tier 1. URL: https://fw.pmkisan.gov.in/RegistrationFormNew.aspx. Locator used: "New Farmer Registration Form", Rural/Urban Farmer Registration, Aadhaar/mobile/state fields, Aadhaar authentication notice. Accessed 2026-08-18.
- S-PMK-014: Lok Sabha answer AU1637, 187th session. Tier 1. URL: https://sansad.in/getFile/loksabhaquestions/annex/187/AU1637_cDbzTl.pdf. Locators used: answers on State/UT verification, self-registration through portal/CSCs, mandatory land seeding/Aadhaar-based payments/eKYC, resumption after completion. Accessed 2026-08-18.

## Claim Summary

- C-PMK-001: PM-KISAN is an official national income-support DBT scheme for landholding farmer families with cultivable land. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 sections 1-2; S-PMK-003 "About PM-KISAN"; S-PMK-004 "Direct Income Support". Limitation: PIB 2026 calls it "centrally sponsored" in one passage, while the operational guidelines and official homepage identify it as a Central Sector scheme with 100% Government of India funding. Product consequence: use "Central Sector scheme" as canonical terminology and note the PIB wording conflict.
- C-PMK-002: The scheme objective is to supplement farmers' financial needs for agriculture/allied inputs, crop health/yield, and domestic needs. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 section 2; S-PMK-003 "Objectives"; S-PMK-004 "Direct Income Support". Product consequence: explain the benefit as income support, not as crop insurance, loan waiver, or compensation.
- C-PMK-003: The official family unit is husband, wife, and minor children, where the family owns cultivable land as per State/UT land records. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 section 3; S-PMK-002 homepage scheme summary. Product consequence: synthetic persona eligibility should model the family, not only an individual applicant.
- C-PMK-004: The annual benefit is Rs. 6,000 per eligible family, paid in three equal installments of Rs. 2,000. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 section 10.1; S-PMK-003 "About PM-KISAN"; S-PMK-004 "Direct Income Support"; S-PMK-006 answer (a). Product consequence: the demo should model Rs. 2,000 installment recovery, not arbitrary benefit amounts.
- C-PMK-005: The operational guidelines define installment trimesters as April-July, August-November, and December-March. Class: OFFICIAL_FACT. Confidence: VERIFIED. Source: S-PMK-001 section 10.1. Product consequence: timeline states can use these trimester labels.
- C-PMK-006: State/UT Governments identify eligible farmer families, prepare/upload verified beneficiary data, prevent duplicate payments, and reconcile wrong/incomplete bank details. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 sections 6.1, 9.1, 10.4; S-PMK-004 "Targeting"; S-PMK-005 opening paragraphs. Product consequence: Kisan Sahayak should route land/beneficiary-record issues to State/UT or local agriculture/revenue actors, not to a fictitious central-only process.
- C-PMK-007: Beneficiary identification is primarily based on existing State/UT land-ownership records, which should be clear, updated, digitized, and linked with Aadhaar and bank details. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 sections 3, 5.1, 6.3; S-PMK-004 "Targeting"; S-PMK-003 "Implementation Strategy". Product consequence: land-record status is a first-class domain dependency.
- C-PMK-008: Post-01.02.2019 land ownership changes are treated restrictively, with succession due to death handled as an exception and non-succession transferees after that date not entitled under the guideline language; the official homepage also identifies land acquired after 01-02-2019 as a suspected case pending physical verification. Class: OFFICIAL_FACT. Confidence: SUPPORTED. Sources: S-PMK-001 sections 5.2-5.3.4; S-PMK-002 suspected-cases notice. Limitation: section 5.2 includes time-bounded wording ("next 5 years"), while later portal material still treats post-2019 acquisition as a suspected case. Product consequence: do not automate a final rejection; surface it as a "needs official verification" risk in synthetic flows.
- C-PMK-009: All institutional landholders are excluded. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 section 4.1(a); S-PMK-002 "Scheme Exclusion"; S-PMK-008 FAQ. Product consequence: deterministic eligibility examples may include this exclusion with citation.
- C-PMK-010: Farmer families are excluded if one or more members fall into specified higher-economic-status categories, including constitutional post holders, ministers/legislators/mayors/district panchayat chairpersons, most serving/retired government/PSU/local-body employees except MTS/Class IV/Group D, retired pensioners with monthly pension Rs. 10,000 or more except the same categories, income-tax payers in the last assessment year, and registered practicing professionals such as doctors, engineers, lawyers, chartered accountants, and architects. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 section 4.1(b); S-PMK-002 "Scheme Exclusion"; S-PMK-008 FAQ. Product consequence: if eligibility explanation is included, it must be citation-grounded and non-authoritative.
- C-PMK-011: New beneficiaries uploaded on the PM-KISAN portal who are NRIs under the Income Tax Act, 1961 are excluded from benefit. Class: OFFICIAL_FACT. Confidence: VERIFIED. Source: S-PMK-001 section 4.1(c). Product consequence: include as exclusion terminology if building synthetic edge cases.
- C-PMK-012: State/UT Governments may rely on beneficiary self-declaration for exclusion certification, and incorrect self-declaration can lead to recovery and legal/penal action. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 sections 4.2 and 6.2; S-PMK-003 "Implementation Strategy"; S-PMK-004 "Targeting". Product consequence: the prototype must avoid deciding eligibility and should tell users to verify official declarations.
- C-PMK-013: Eligible beneficiary lists are to be published/displayed at village level, and eligible families left out should have an opportunity to represent their case. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 sections 6.4 and 10.5; S-PMK-003 "Implementation Strategy"; S-PMK-004 "Targeting". Product consequence: journey model should include "left out of list" and "representation/grievance" concepts.
- C-PMK-014: PM-KISAN requires a beneficiary/farmer database with essential attributes including State, District, Sub-District/Block, Village, Farmer Name, identity type/Aadhaar or Aadhaar enrollment plus alternate ID if Aadhaar unavailable, gender, category, IFSC, and bank account number; optional attributes include father name, address, mobile number, DOB/age, farm size, survey number, and khasra number. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 section 9.3; S-PMK-008 FAQ. Product consequence: synthetic records may use this data model, but must not use real or realistic sensitive identifiers.
- C-PMK-015: Mobile number is useful for SMS/status communication but is not essential for money transfer in the operational guideline's portal attribute model. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 section 9.3; S-PMK-008 FAQ. Product consequence: demo can model phone/SMS as helpful but not as the legal basis of payment.
- C-PMK-016: PM-KISAN payments are made through DBT, using PM-KISAN/PFMS/state banking workflows, into beneficiary bank accounts; the guidelines describe FTOs, State/UT sponsoring banks, destination banks, successful/failed transaction reporting, and reprocessing after verification. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 sections 10.3-10.5; S-PMK-003 "PM KISAN Web Portal"; S-PMK-005 opening paragraphs. Product consequence: model payment as a multi-actor state machine, not a single portal flag.
- C-PMK-017: Land seeding, Aadhaar-based payment/linking, and eKYC are current mandatory conditions for receiving benefits. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-003 "About PM-KISAN" and "Aadhar-Based Linkages"; S-PMK-004 "Direct Income Support" and "Technology-Enabled Service Delivery"; S-PMK-006 answer (d)-(e); S-PMK-007 answer (b); S-PMK-014 answer. Product consequence: these are first-wave deterministic blockers only when shown by official/synthetic status, not inferred from user identity data.
- C-PMK-018: Farmers can complete eKYC through OTP-based, biometric-based, or face-authentication-based methods; official material says OTP eKYC is available on the PM-KISAN portal and biometric eKYC via CSC, while PIB also describes face authentication via the app. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-002 eKYC notice; S-PMK-003 "Aadhar-Based Linkages" and "PM KISAN Mobile Application"; S-PMK-004 "Technology-Enabled Service Delivery". Product consequence: prototype may explain eKYC options but must never perform or simulate real Aadhaar/eKYC.
- C-PMK-019: Farmers can self-register through the PM-KISAN portal/mobile app and Common Service Centres, but applications are approved by the concerned States/UTs after verification. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-003 "PM KISAN Mobile Application" and "Facilitation Centres"; S-PMK-013 registration form; S-PMK-014 answer. Product consequence: registration journey should include "submitted/pending State verification", not instant entitlement.
- C-PMK-020: The official PM-KISAN portal provides citizen-visible service concepts including New Farmer Registration, Know Your Status, eKYC, grievance/query registration/status, address correction for a specific ineligible-location case, and missing beneficiary information update. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-002 homepage; S-PMK-010; S-PMK-011; S-PMK-012; S-PMK-013. Product consequence: align UI language to these terms while clearly labeling all demo screens synthetic.
- C-PMK-021: The official address correction page is narrowly framed for beneficiaries marked ineligible because "Beneficiary does not belong to our State/District"; it says address means location of cultivable land, payment under process may delay change processing until current-trimester disbursal, and cultivable-land proof in the beneficiary's name is required. Class: OFFICIAL_FACT. Confidence: VERIFIED. Source: S-PMK-011 "Important Note". Product consequence: do not generalize this form as a universal correction route.
- C-PMK-022: Monitoring exists at National, State, and District levels; States should notify State and District review/monitoring committees and State/District grievance redressal monitoring committees, and grievances should be disposed on merit preferably within two weeks. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 sections 7.1-7.2; S-PMK-003 "Monitoring and Grievance Redressal"; S-PMK-004 "Multi-Tier Monitoring". Product consequence: grievance concepts should be "prepare, track, escalate outside prototype", not "guarantee resolution".
- C-PMK-023: Farmers can raise concerns on the PM-KISAN portal and CPGRAMS according to PIB; the official PM-KISAN grievance page exposes "Register Query" and "Know the Query Status". Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-003 "Monitoring and Grievance Redressal"; S-PMK-004 "Multi-Tier Monitoring"; S-PMK-010. Product consequence: Kisan Sahayak may draft a grievance packet but must not file it unless future authorized integration exists and the user explicitly reviews.
- C-PMK-024: The official Kisan-eMitra chatbot provides information on payments, registration, and eligibility in multiple Indian languages; it is not evidence that public API access is available to third-party prototypes. Class: OFFICIAL_FACT plus INFERENCE. Confidence: SUPPORTED. Sources: S-PMK-003 "PM-KISAN AI Chatbot: Kisan-eMitra"; S-PMK-004 "Artificial Intelligence Support System". Product consequence: Kisan Sahayak should be positioned as an independent prototype, not as a replacement for or integration with Kisan-eMitra.
- C-PMK-025: Official PM-KISAN documents use "land seeding", "eKYC/e-KYC", "Aadhaar seeded bank account", "Aadhaar-based payment", "Know Your Status", "Register Query", "Fund Transfer Order (FTO)", "PFMS", "State Notional Account", "sponsoring bank", "destination bank", "beneficiary list", and "self-registration" as important terms. Class: OFFICIAL_FACT. Confidence: VERIFIED. Sources: S-PMK-001 sections 9-10; S-PMK-002 homepage; S-PMK-003; S-PMK-010. Product consequence: use this vocabulary in synthetic status labels and explanations.
- C-PMK-026: The additional FAQ says there is no distinction between urban and rural cultivable land under the scheme if urban land is under actual cultivation, while agricultural land used for non-agricultural purposes is not covered. Class: OFFICIAL_FACT. Confidence: VERIFIED. Source: S-PMK-009 items 1 and 5. Product consequence: explain "cultivable/actual cultivation" separately from rural-vs-urban location.
- C-PMK-027: The additional FAQ says micro landholdings that are not cultivable are excluded from benefit. Class: OFFICIAL_FACT. Confidence: VERIFIED. Source: S-PMK-009 item 2. Product consequence: do not treat every landholding as qualifying land without the cultivable-land condition.

## Canonical Entities

### Farmer Family

The central eligibility unit is the landholder farmer family, defined as husband, wife, and minor children owning cultivable land as per State/UT land records [C-PMK-003 | S-PMK-001 | VERIFIED]. The model should store the family as a domain object, with individual members as attributes or related records in synthetic data.

Synthetic fields:

- `family_id`: synthetic internal identifier.
- `members`: husband/wife/minor children labels only; no real names required.
- `cultivable_land_status`: seeded, not seeded, pending verification, disputed, not cultivable, post-cutoff/suspected, succession.
- `exclusion_flags`: institutional landholder, government employee, pension threshold, income tax payer, professional, constitutional/political office, NRI, duplicate-family suspicion, unknown.

### Beneficiary

The beneficiary is the farmer/family record uploaded or verified for payment. Official data attributes include geography, farmer name, identity type, gender, category, IFSC, bank account number, and optional land/address/mobile details [C-PMK-014 | S-PMK-001 | VERIFIED]. In the prototype, all such records must be fake, visibly synthetic, and must not resemble real Aadhaar, bank account, IFSC, mobile, or registration data.

### State/UT and Local Officials

States/UTs identify beneficiaries, upload verified data, maintain land-record linkage, prevent duplicate payment, reconcile incorrect bank details, notify committees, and support grievance handling [C-PMK-006, C-PMK-007, C-PMK-022 | S-PMK-001 | VERIFIED]. Local revenue/agriculture officials matter because land ownership, mutation, verification, beneficiary lists, and representation are State/UT-administered workflows.

### PM-KISAN Portal

The portal is the integrated platform for uploading farmer details in a uniform structure, providing a single source of truth, transferring cash benefits through PFMS integration, listing benefited farmers by location, and monitoring fund transaction details [C-PMK-016, C-PMK-020, C-PMK-025 | S-PMK-001 | VERIFIED]. Public-facing portal concepts include New Farmer Registration, Know Your Status, eKYC, query/grievance, and selected correction/update windows [C-PMK-020 | S-PMK-002, S-PMK-010, S-PMK-011, S-PMK-012, S-PMK-013 | VERIFIED].

### Payment Infrastructure

The payment model includes Government of India sanctioning, State/UT certified beneficiary lists and FTOs, PFMS, State Notional Account/sponsoring bank/destination bank, beneficiary bank account, SMS intimation, failed-transaction reporting, verification, and reprocessing [C-PMK-016 | S-PMK-001 | VERIFIED]. Kisan Sahayak should model payment status as a state machine with actors, not as a guaranteed credit.

## Eligibility Rules

Verified baseline eligibility:

- The family must be a landholding farmer family with cultivable land [C-PMK-001, C-PMK-003, C-PMK-007 | S-PMK-001 | VERIFIED].
- Beneficiary identification is based on State/UT land records, with alternate mechanisms documented for some community-land or land-record contexts such as North Eastern States and Jharkhand [C-PMK-007 | S-PMK-001 sections 5.5-5.6 | VERIFIED].
- State/UT verification and beneficiary upload are required before benefit processing [C-PMK-006, C-PMK-019 | S-PMK-001, S-PMK-014 | VERIFIED].
- Land seeding, Aadhaar-based payment/linking, and eKYC are current mandatory conditions for receiving benefits [C-PMK-017 | S-PMK-003, S-PMK-004, S-PMK-006, S-PMK-007, S-PMK-014 | VERIFIED].

Eligibility limits and caveats:

- Older PM-KISAN FAQ/source language refers to "Small and Marginal" farmers and a two-hectare limit, but revised/current sources say "all landholding farmer families" subject to exclusions [C-PMK-001 | S-PMK-001, S-PMK-003, S-PMK-004, S-PMK-008 | SUPPORTED conflict note]. Product consequence: do not hard-code a two-hectare cap unless reproducing a historical source explanation.
- Urban cultivable land can be covered if it is under actual cultivation, while agricultural land used for non-agricultural purposes is not covered [C-PMK-026 | S-PMK-009 items 1 and 5 | VERIFIED]. Product consequence: distinguish "urban" from "non-cultivable/non-agricultural use".
- Micro landholdings that are not cultivable are excluded [C-PMK-027 | S-PMK-009 item 2 | VERIFIED]. Product consequence: explain "cultivable" as the key criterion, not merely land size.

## Exclusion Rules

The following exclusion categories are official and may be represented in synthetic examples, but the prototype must not make final eligibility determinations for real users:

- Institutional landholder [C-PMK-009 | S-PMK-001 | VERIFIED].
- Constitutional post holder, minister/state minister, current/former MP/MLA/MLC, mayor, or district panchayat chairperson in the family [C-PMK-010 | S-PMK-001 | VERIFIED].
- Serving/retired Central/State Government, PSU, attached/autonomous institution, or regular local-body employee, except MTS/Class IV/Group D categories [C-PMK-010 | S-PMK-001 | VERIFIED].
- Retired pensioner with monthly pension Rs. 10,000 or more, except MTS/Class IV/Group D categories [C-PMK-010 | S-PMK-001 | VERIFIED].
- Income-tax payer in the last assessment year [C-PMK-010 | S-PMK-001 | VERIFIED].
- Registered practicing professional such as doctor, engineer, lawyer, chartered accountant, or architect [C-PMK-010 | S-PMK-001 | VERIFIED].
- NRI for new beneficiaries uploaded on the PM-KISAN portal [C-PMK-011 | S-PMK-001 | VERIFIED].
- Suspected post-01.02.2019 acquisition or multiple family-member benefit cases can lead to temporary withholding pending physical verification, according to official portal text [C-PMK-008 | S-PMK-002 | SUPPORTED].

## Registration and Identification

Official registration/identification flow:

1. Farmer or assisted channel initiates new registration through PM-KISAN portal/mobile app/CSC [C-PMK-019, C-PMK-020 | S-PMK-003, S-PMK-013, S-PMK-014 | VERIFIED].
2. Registration captures required identity, geography, bank, category, and optional contact/land details [C-PMK-014, C-PMK-015 | S-PMK-001, S-PMK-008 | VERIFIED].
3. Aadhaar authentication is part of the new registration form flow shown by the official form [C-PMK-020 | S-PMK-013 | VERIFIED], but the prototype must not perform it.
4. State/UT officials verify and approve applications, using land records and exclusion/self-declaration checks [C-PMK-006, C-PMK-012, C-PMK-019 | S-PMK-001, S-PMK-014 | VERIFIED].
5. Data passes through validation/verification levels including Aadhaar/PFMS/Income Tax database checks according to PIB [C-PMK-016 | S-PMK-005 | VERIFIED].
6. Benefit is processed into an installment after mandatory requirements are complete and the beneficiary is verified [C-PMK-017, C-PMK-019 | S-PMK-014 | VERIFIED].

## Benefit and Payment Lifecycle

Canonical payment stages for synthetic modeling:

- `PMK_LIFECYCLE_NOT_REGISTERED`: no synthetic PM-KISAN record exists.
- `PMK_LIFECYCLE_REGISTRATION_STARTED`: farmer starts a synthetic new-registration path; official equivalent is portal/app/CSC registration [C-PMK-019 | VERIFIED].
- `PMK_LIFECYCLE_PENDING_STATE_VERIFICATION`: application is awaiting State/UT verification [C-PMK-006, C-PMK-019 | VERIFIED].
- `PMK_LIFECYCLE_BENEFICIARY_UPLOADED`: State/UT has uploaded/certified beneficiary details [C-PMK-006, C-PMK-016 | VERIFIED].
- `PMK_LIFECYCLE_LAND_SEEDING_PENDING`: land details are not seeded or validated in PM-KISAN [C-PMK-017 | VERIFIED].
- `PMK_LIFECYCLE_EKYC_PENDING`: eKYC not complete [C-PMK-017, C-PMK-018 | VERIFIED].
- `PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING`: Aadhaar-based payment/bank linking condition is not complete [C-PMK-017 | VERIFIED].
- `PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING`: suspected exclusion/duplicate/post-cutoff or other verification case is pending [C-PMK-008 | SUPPORTED].
- `PMK_LIFECYCLE_FTO_PENDING`: State/UT FTO/certified payment batch not yet ready [C-PMK-016 | VERIFIED].
- `PMK_LIFECYCLE_PAYMENT_PROCESSING`: benefit is moving through sanction/PFMS/banking path [C-PMK-016 | VERIFIED].
- `PMK_LIFECYCLE_PAYMENT_FAILED`: failed/unsuccessful transaction reported by banking system for State/UT verification and reprocessing [C-PMK-016 | VERIFIED].
- `PMK_LIFECYCLE_PAYMENT_CREDITED`: installment credited to beneficiary account; SMS intimation may occur [C-PMK-016 | VERIFIED].
- `PMK_LIFECYCLE_GRIEVANCE_QUERY_READY`: citizen has an unresolved issue and can prepare a query/grievance via official channels [C-PMK-022, C-PMK-023 | VERIFIED].
- `PMK_LIFECYCLE_CLOSED`: synthetic case resolved or closed after user review.

## Correction Concepts

Verified correction/update concepts:

- Authorized State/District/Block officials can use portal correction windows when State/UT data needs editing/finalization [C-PMK-006 | S-PMK-001 section 9.4 | VERIFIED].
- Farmers can use official "Know Your Status" and related public services to understand registration/payment state [C-PMK-020 | S-PMK-002 | VERIFIED].
- The official address correction form is specific to beneficiaries marked ineligible because they do not belong to the relevant State/District, and it requires cultivable-land proof in the beneficiary's name [C-PMK-021 | S-PMK-011 | VERIFIED].
- The official missing-beneficiary-information page supports "Update of Missing Beneficiary Information" by Aadhaar number or registration number [C-PMK-020 | S-PMK-012 | VERIFIED].
- PIB/FAQ material describes self-service Aadhaar-name editing and beneficiary status checks by Aadhaar/bank account/registered mobile, but public availability and current UX may vary [C-PMK-020 | S-PMK-008 | SUPPORTED].

Design consequence: Kisan Sahayak can prepare a correction checklist and route the user to the likely actor, but it must not submit corrections, authenticate Aadhaar, collect real identifiers, or claim that a correction has been made.

## Grievance Concepts

Official grievance concepts:

- State and District Grievance Redressal Monitoring Committees are to look into grievances related to implementation, preferably disposing grievances on merit within two weeks [C-PMK-022 | S-PMK-001 | VERIFIED].
- Farmers can raise concerns on the PM-KISAN portal and CPGRAMS according to PIB [C-PMK-023 | S-PMK-003, S-PMK-004 | VERIFIED].
- The official PM-KISAN query page exposes "Register Query" and "Know the Query Status" using registration number/mobile number fields [C-PMK-023 | S-PMK-010 | VERIFIED].

Synthetic product rule: Kisan Sahayak may create `GRIEVANCE_DRAFTED` or `QUERY_PACKET_READY` states only. It must label any real filing as FUTURE / AUTHORIZED PRODUCTION INTEGRATION.

## Terminology Glossary

- Aadhaar-based payment: official language for payment directly into the bank account seeded with the beneficiary's Aadhaar [C-PMK-017 | VERIFIED].
- Aadhaar-seeded database/account: linked Aadhaar basis for beneficiary/payment processing [C-PMK-016, C-PMK-017 | VERIFIED].
- Beneficiary list: State/UT-identified list displayed at village/Panchayat level for transparency [C-PMK-013 | VERIFIED].
- DBT: Direct Benefit Transfer into beneficiary accounts [C-PMK-004, C-PMK-016 | VERIFIED].
- eKYC/e-KYC: identity verification gate, available through OTP, biometric, and face-authentication modes in official material [C-PMK-018 | VERIFIED].
- FTO: Fund Transfer Order signed by State/UT on portal for a batch of beneficiaries [C-PMK-016 | VERIFIED].
- Kisan-eMitra: official AI chatbot for payments, registration, and eligibility information [C-PMK-024 | SUPPORTED].
- Know Your Status/KYS: official citizen-facing status concept on PM-KISAN website/mobile app/chatbot [C-PMK-020 | VERIFIED].
- Land seeding: linking/recording land details in PM-KISAN portal as a mandatory condition for benefits [C-PMK-017 | VERIFIED].
- PFMS: Public Financial Management System integration used for cash benefit transfer [C-PMK-016 | VERIFIED].
- Sponsoring bank/destination bank: banking actors in the benefit-transfer workflow [C-PMK-016 | VERIFIED].

## Explicit Gaps and Conflicts

- G-PMK-001: Public official sources reviewed do not provide a complete citizen-readable mapping from every "Know Your Status" value to a required next action. Confidence: VERIFIED gap. Product consequence: only build deterministic mappings for statuses directly evidenced by official text; mark other synthetic mappings as INFERENCE.
- G-PMK-002: The public documents do not expose authorized third-party APIs for beneficiary status, land seeding, eKYC, Aadhaar-bank mapping, PFMS state, or grievance filing. Confidence: VERIFIED gap. Product consequence: all integrations remain mocked/synthetic.
- G-PMK-003: Current sources confirm mandatory land seeding/eKYC/Aadhaar-based payment, but do not fully document the timing, retry, or arrear rules for every stopped-installment case. Confidence: SUPPORTED gap. Product consequence: say "may resume/subsequent installment/due installments where official source says so"; do not promise payment.
- G-PMK-004: Older FAQ material refers to "Small and Marginal" farmers and a two-hectare cap, while revised/current operational and PIB/portal material uses all landholding farmer families subject to exclusions. Confidence: VERIFIED conflict. Product consequence: use current/revised all-landholding model and flag historical wording.
- G-PMK-005: State-specific land-record correction routes vary and are not fully specified in national PM-KISAN materials. Confidence: VERIFIED gap. Product consequence: the prototype can model generic "State revenue/agriculture office" tasks but should not present state-specific legal mutation advice unless separately sourced.
- G-PMK-006: Official address correction is documented for a specific "does not belong to our State/District" ineligibility condition; public sources do not prove it covers all address/land-location issues. Confidence: VERIFIED gap. Product consequence: keep address correction as a narrow failure state.
- G-PMK-007: Official materials mention PM-KISAN portal and CPGRAMS grievances but do not publish a full category taxonomy, SLA outcome distribution, or escalation logic in the reviewed sources. Confidence: SUPPORTED gap. Product consequence: prepare evidence packets, not automated filing/routing claims.

## Implementation Guardrails for Later Build

- Deterministic rules can use only VERIFIED official claims above.
- Synthetic status records must be visibly labeled `SYNTHETIC` and must not include real or realistic Aadhaar, bank, mobile, IFSC, OTP, registration, payment, or beneficiary identifiers.
- AI can explain official language, summarize synthetic status, prepare checklists, and draft a query packet with citations. It must not decide real eligibility, conduct eKYC, access PM-KISAN, or claim payment recovery.
- Every screen must display: "Independent hackathon prototype - not an official government service."
