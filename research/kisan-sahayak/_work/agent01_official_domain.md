# Agent 01 Official PM-KISAN Domain Memo

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

## Scope Completed

Wave 1 Agent 01 researched the official PM-KISAN domain model through passive public-source reading only. No forms were submitted, no beneficiary lookup was attempted, no login/API/scraping/live portal interaction was performed, and no real PII was used.

Files created:

- `research/kisan-sahayak/03_PMKISAN_DOMAIN_MODEL.md`
- `research/kisan-sahayak/04_PMKISAN_CITIZEN_JOURNEY.md`
- `research/kisan-sahayak/_work/agent01_official_domain.md`

## Official Source Set

Core Tier 1 sources used:

- S-PMK-001: PM-KISAN Revised Operational Guidelines, revised 29.03.2020. URL: https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf
- S-PMK-002: Official PM-KISAN homepage. URL: https://www.pmkisan.gov.in/
- S-PMK-003: PIB 21st Instalment of PM-KISAN, Release ID 2191651, 19 Nov 2025. URL: https://www.pib.gov.in/PressReleasePage.aspx?lang=2&PRID=2191651&reg=3
- S-PMK-004: PIB 22nd Instalment of PM-KISAN, Release ID 2242295, 19 Mar 2026. URL: https://www.pib.gov.in/PressReleasePage.aspx?lang=1&PRID=2242295&reg=1
- S-PMK-005: PIB Implementation of PM-KISAN Yojana, Release ID 1941402, 21 Jul 2023. URL: https://www.pib.gov.in/PressReleasePage.aspx?PRID=1941402
- S-PMK-006: Lok Sabha AU259 on 23rd instalment and mandatory land/eKYC/Aadhaar-bank conditions. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU259_ek6QhP.pdf
- S-PMK-007: Lok Sabha AU448, Beneficiaries under PM-KISAN, answered 21 Jul 2026. URL: https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU448_DBxjVV.pdf
- S-PMK-008: PM-KISAN FAQ. URL: https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf
- S-PMK-009: PM-KISAN Additional FAQ, 13.02.2019. URL: https://www.pmkisan.gov.in/Documents/ADDITIONAL-FAQ-IN-RESPECTIVE-OF-THE-PM2.pdf
- S-PMK-010: PM-KISAN grievance/query form. URL: https://pmkisan.gov.in/grievance.aspx
- S-PMK-011: PM-KISAN address correction form. URL: https://pmkisan.gov.in/UpdationOfAddressForIneligible.aspx
- S-PMK-012: PM-KISAN missing beneficiary information update. URL: https://pmkisan.gov.in/SearchBeneficiaryinformationUpdate.aspx
- S-PMK-013: PM-KISAN new farmer registration form. URL: https://fw.pmkisan.gov.in/RegistrationFormNew.aspx
- S-PMK-014: Lok Sabha AU1637 on State/UT verification, registration, mandatory gates, and resumption. URL: https://sansad.in/getFile/loksabhaquestions/annex/187/AU1637_cDbzTl.pdf

## Main Findings

- PM-KISAN is best modeled as a Central Sector income-support DBT scheme for landholding farmer families with cultivable land, subject to exclusions [C-PMK-001 | VERIFIED]. PIB 2026 uses "centrally sponsored" in one passage, but official guidelines/homepage support "Central Sector"; use "Central Sector" and note the conflict.
- The canonical benefit is Rs. 6,000 per year in three installments of Rs. 2,000, with operational guideline trimesters April-July, August-November, and December-March [C-PMK-004, C-PMK-005 | VERIFIED].
- The key family unit is husband, wife, and minor children owning cultivable land as per State/UT land records [C-PMK-003 | VERIFIED].
- State/UT Governments are responsible for identifying beneficiaries, uploading/approving verified data, maintaining land-record linkage, preventing duplicates, and reconciling wrong/incomplete bank details [C-PMK-006, C-PMK-007 | VERIFIED].
- Current official sources make land seeding, Aadhaar-based payment/linking, and eKYC mandatory to receive benefits [C-PMK-017 | VERIFIED].
- eKYC channels in official sources include OTP-based, biometric-based through CSC, and face-authentication-based methods via app/mobile ecosystem [C-PMK-018 | VERIFIED].
- The payment path is multi-actor: State/UT certified lists/FTOs, Government sanction, PFMS, sponsoring/destination banks, SMS intimation, failed-transaction reporting, and reprocessing after verification [C-PMK-016 | VERIFIED].
- Official correction concepts exist but are fragmented: authorized official correction windows, missing beneficiary information update, and a narrow address correction page for the "does not belong to our State/District" ineligibility condition [C-PMK-020, C-PMK-021 | VERIFIED].
- Official grievance concepts include State/District grievance redressal monitoring committees, PM-KISAN portal query registration/status, and CPGRAMS references in PIB [C-PMK-022, C-PMK-023 | VERIFIED].

## Product Consequences

- Kisan Sahayak should be a synthetic status explainer and recovery planner, not an eligibility or payment authority.
- The first-wave blocker model should include eKYC pending, land seeding pending, Aadhaar-based payment/bank linking pending, State verification pending, suspected exclusion/physical verification pending, payment failed/reprocessing, and query/grievance packet needed.
- Future app states should use official-adjacent but synthetic namespaces: `PMK_LIFECYCLE_*`, `KS_CASE_*`, and `PMK-F*`.
- Deterministic rules should only use VERIFIED claims from `03_PMKISAN_DOMAIN_MODEL.md`; all unsupported status mappings should be labeled INFERENCE.
- The prototype must not perform registration, eKYC, Aadhaar authentication, bank/NPCI/PFMS lookup, portal status lookup, or grievance filing.

## Explicit Gaps

- No official public status-code dictionary was found that maps every "Know Your Status" value to a citizen next action [G-PMK-001].
- No reviewed official source authorizes third-party API access for PM-KISAN status, eKYC, land seeding, Aadhaar-bank mapping, PFMS state, or grievance filing [G-PMK-002].
- State-specific land-record correction routes are not fully specified in national PM-KISAN materials [G-PMK-005].
- Older FAQ/source language about "Small and Marginal" farmers/two-hectare cap conflicts with revised/current all-landholding-family sources. The revised/current model should be used, with the conflict noted [G-PMK-004].
- Address correction is officially documented for one narrow condition; it should not be generalized into a universal correction route [G-PMK-006].

## Safety Notes

- All demo data must be synthetic and visibly labeled.
- Do not request or store Aadhaar, bank account, IFSC, OTP, mobile number, registration number, beneficiary ID, passbook screenshot, land document, or real grievance details.
- Required disclosure: "Independent hackathon prototype - not an official government service."
- Any production PM-KISAN, Aadhaar/eKYC, PFMS, banking, DigiLocker, Kisan-eMitra, or CPGRAMS integration would require explicit authorization and consented official channels.
