# PM-KISAN Payment Failure Mode Database

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Boundary And Use

This artifact supports a synthetic PM-KISAN payment rescue prototype. It is based on passive public-source reading only. It does not use real beneficiary records, submit forms, query beneficiary status, authenticate, call government APIs, scrape at scale, or interact with live government systems.

Deterministic product rules may use only `VERIFIED` official claims. Items marked `HYPOTHESIS`, `INFERENCE`, `TENTATIVE`, or `SECONDARY_EVIDENCE` can shape demo scenarios and research questions, but must not determine mandatory citizen actions.

## Source Register

| source_id | title / URL | type / tier | locator | date | access date | limitations |
|---|---|---|---|---|---|---|
| S-PMK-001 | PM-KISAN Operational Guidelines, revised as on 29.03.2020, https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf | Official PM-KISAN guideline / Tier 1 | Sections 2, 5, 6, 7, 9, 10; especially paras 6.1, 6.3-6.4, 7.2, 9.2, 10.1-10.5 | 2020-03-29 | 2026-08-18 | Revised 2020; later mandatory eKYC/land-seeding language comes from newer official sources. |
| S-PMK-002 | Lok Sabha Unstarred Question 259, 23rd instalment of PM-KISAN, https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU259_ek6QhP.pdf | Parliament answer / Tier 1 | Answer parts (a), (d) and (e) | 2026-07-21 | 2026-08-18 | Maharashtra question context, but answer states national scheme conditions. |
| S-PMK-003 | PIB, 22nd Instalment of PM-KISAN factsheet, https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/mar/doc2026319829701.pdf | PIB / Tier 1 | "Direct Income Support", "Institutional Framework", "Technology-Enabled Service Delivery", "Monitoring and Grievance Redressal" | 2026-03-19 | 2026-08-18 | Public factsheet; not a transaction operations manual. |
| S-PMK-004 | PM-KISAN public homepage, https://www.pmkisan.gov.in/ | Official portal / Tier 1 | Homepage notices: mandatory eKYC, physical-verification withholding for suspected exclusion, KYS/mobile app/Kisan eMitra | page last seen in search index 2026-08-18 | 2026-08-18 | Direct fetch timed out; used only for general homepage notices surfaced by search, not live beneficiary data. |
| S-PMK-005 | PIB PM-KISAN FAQ brief, https://static.pib.gov.in/WriteReadData/specificdocs/documents/2021/nov/doc2021112361.pdf | PIB FAQ / Tier 1 | FAQ Q27 on delayed instalments; scheme/payment FAQ sections | 2021-11 | 2026-08-18 | Older FAQ brief; still useful for delayed-instalment principle unless superseded. |
| S-DBT-001 | DBT Bharat, Standard Operating Procedure for DBT Payments, https://dbtbharat.gov.in/data/documents/SOP%20for%20DBT%20Payments.pdf | DBT Mission SOP / Tier 1 | Paras 3-20; Annexure A notes | 2019-01 | 2026-08-18 | Generic DBT through PFMS, not PM-KISAN-specific. |
| S-DBT-002 | DBT Bharat, Standard Operating Procedures Modules for DBT, https://dbtbharat.gov.in/data/documents/Standard-Operating-Procedures.pdf | DBT Mission SOP / Tier 1 | DBT framework, SOP I, beneficiary validation, payment and feedback loop | undated public PDF | 2026-08-18 | Generic DBT architecture; OCR quality is imperfect. |
| S-DBT-003 | PFMS FAQ, https://pfms.nic.in/Static/FAQs.aspx | PFMS FAQ / Tier 1 | Beneficiary Management Q7, Q8, Q13, Q16, Q19; E-Payment Q3, Q4, Q21, Q22, Q24-Q27 | not stated | 2026-08-18 | Written for agencies/users of PFMS, not citizen UX. |
| S-DBT-004 | Aadhaar Payments Bridge System SOP, https://dbtbharat.gov.in/data/dbt_payments/Standard-Operating-Procedure-of-Aadhaar-Payments-Bridge-%28APB%29.pdf | NPCI/APB SOP hosted by DBT Bharat / Tier 1/2 | Sections 1, 3, 4, 6, 9-13; APB return codes | 2021-02-17 | 2026-08-18 | Bank operations document; not PM-KISAN-specific. |
| S-DBT-005 | DBT Bharat Aadhaar seeding process, https://dbtbharat.gov.in/data/aadhaar-uidai/Aadhaar-seeding-process.pdf | DBT/NPCI public guide / Tier 1/2 | Aadhaar seeding process; Role of bank/branch; Responsibility of NPCI; Customer grievance; Additional information | not stated | 2026-08-18 | Generic DBT Aadhaar mapper guidance; examples mention LPG/OMC but mapper principles apply to DBT. |
| S-DBT-006 | DBT Bharat DBT Payments document index, https://dbtbharat.gov.in/static-page-content/spagecont?id=4 | DBT Bharat official index / Tier 1 | Citizen Corner, DBT Process Flow, PFMS Related, NPCI Related, DBT Returns / Failures | not stated | 2026-08-18 | Index page, not detailed rules. |

## Claim Register

| claim_id | exact claim | class | confidence | source_id | locator | limitations | contradiction status | implementation consequence |
|---|---|---|---|---|---|---|---|---|
| C-PMK-001 | PM-KISAN provides Rs 6,000 per year in three Rs 2,000 instalments through DBT into eligible farmers' bank accounts. | OFFICIAL_FACT | VERIFIED | S-PMK-001 | paras 2, 10.1 | Eligibility exclusions apply. | No contradiction found. | Model instalment lifecycle as three trimesters: Apr-Jul, Aug-Nov, Dec-Mar. |
| C-PMK-002 | State/UT governments identify eligible landholder farmer families and upload beneficiary details, including Aadhaar, bank account and IFSC details, to PM-KISAN. | OFFICIAL_FACT | VERIFIED | S-PMK-001 | paras 6.1, 9.3-9.6, 10.4(A) | Some exceptions for states/land systems in guidelines. | No contradiction found. | State record quality is a root cause category. |
| C-PMK-003 | The PM-KISAN portal provides a unified platform for transferring cash benefits through PFMS integration and monitoring fund transactions. | OFFICIAL_FACT | VERIFIED | S-PMK-001 | para 9.2 | Does not expose citizen-level internals. | No contradiction found. | Use synthetic PFMS adapter only. |
| C-PMK-004 | For PM-KISAN payment, the State/UT signs an FTO; DAC&FW issues a sanction order; the beneficiary account is credited; credit confirmation and failed transactions flow back to DAC&FW; failed details go to States/UTs for verification and reprocessing. | OFFICIAL_FACT | VERIFIED | S-PMK-001 | para 10.4(A)-(B) | Exact reprocessing cadence is not public. | No contradiction found. | Model payment states from `FTO_SIGNED` to `BANK_RESPONSE_FAILED` to `STATE_REPROCESSING_REQUIRED`. |
| C-PMK-005 | Land seeding, eKYC, and linking Aadhaar with bank account are mandatory conditions for PM-KISAN eligibility and receiving benefits; verified eligible beneficiaries receive benefits in subsequent instalments. | OFFICIAL_FACT | VERIFIED | S-PMK-002 | answer (d) and (e) | Parliament answer is concise; operational details are elsewhere. | No contradiction found. | Deterministic prerequisite checks can use these three flags. |
| C-PMK-006 | PM-KISAN benefits are provided after land records are seeded in the portal, bank accounts are linked with Aadhaar, and e-KYC verification is completed. | OFFICIAL_FACT | VERIFIED | S-PMK-003 | "Direct Income Support" | Factsheet language aligns with Lok Sabha answer. | No contradiction found. | Reinforces prerequisite gate. |
| C-PMK-007 | The PM-KISAN portal/mobile app allows registration, benefit-transfer status tracking and eKYC; the portal is integrated with PFMS. | OFFICIAL_FACT | VERIFIED | S-PMK-003 | "Technology-Enabled Service Delivery System" | Does not authorize third-party integration. | No contradiction found. | Prototype must mock status and eKYC. |
| C-PMK-008 | Farmers can register PM-KISAN grievances through the PM-KISAN portal and CPGRAMS; FY 2024-25 recorded 24,605 grievances on the PM-KISAN portal. | OFFICIAL_FACT | VERIFIED | S-PMK-003 | "Monitoring and Grievance Redressal Framework" | Does not state payment-specific grievance outcomes. | No contradiction found. | Grievance packet may be generated, but filing remains outside prototype. |
| C-PMK-009 | State and district grievance committees are to dispose PM-KISAN grievances on merit, preferably within two weeks. | OFFICIAL_FACT | SUPPORTED | S-PMK-001 | para 7.2 | 2020 guideline; local practice may differ. | No contradiction found. | Use as soft expectation, not guaranteed SLA. |
| C-PMK-010 | Eligible beneficiaries whose names are uploaded for a four-monthly period are entitled to due instalments once delay causes are resolved, except where rejection is due to exclusion criteria. | OFFICIAL_FACT | VERIFIED | S-PMK-005 | FAQ Q27 | Older FAQ brief; still consistent with operational guidelines and Parliament answer. | No contradiction found. | Back-payment simulation can occur after a verified correctable blocker is cleared, but not after confirmed exclusion. |
| C-PMK-011 | PM-KISAN homepage notices say eKYC is mandatory; OTP eKYC is available on the portal and CSCs can be contacted for biometric eKYC. | OFFICIAL_FACT | SUPPORTED | S-PMK-004 | homepage notice | Search-indexed homepage text; direct fetch timed out. | No contradiction found. | Give two public recovery channels for eKYC in demo. |
| C-PMK-012 | PM-KISAN has temporarily withheld benefits for suspected exclusion cases such as land acquired after 01-02-2019 or multiple family members receiving benefits until physical verification is completed. | OFFICIAL_FACT | SUPPORTED | S-PMK-004 | homepage notice | Search-indexed homepage text; direct fetch timed out. | No contradiction found. | Model physical verification as a withhold state, not a final rejection. |
| C-DBT-001 | DBT payment processing has four broad parts: beneficiary identification/enrolment, beneficiary validation/registration on PFMS, payment-file generation, and payment-file processing/payment to beneficiary. | OFFICIAL_FACT | VERIFIED | S-DBT-001 | paras 2-20 | Generic DBT. | No contradiction found. | Use this lifecycle scaffold for PM-KISAN payment states. |
| C-DBT-002 | PFMS registers a beneficiary after successful validation of at least one financial address: bank/postal account validation or Aadhaar validation on the NPCI mapper. | OFFICIAL_FACT | VERIFIED | S-DBT-001 | paras 6-11 | Generic DBT. | No contradiction found. | Validation failure can block payment before file generation. |
| C-DBT-003 | If an Aadhaar number mapped to a bank account on NPCI mapper is provided, PFMS prioritizes APB; if only account number is provided, bank account is validated; if both are provided, both are checked. | OFFICIAL_FACT | VERIFIED | S-DBT-001 | para 11(a) | Scheme-specific channel preferences may vary. | No contradiction found. | Product should distinguish APB/Aadhaar-based and account-based paths. |
| C-DBT-004 | If a prioritized payment channel fails, the system should allow seamless routing through an alternate channel if validated details exist. | OFFICIAL_FACT | SUPPORTED | S-DBT-001 | para 20(c) | "Should allow"; implementation may depend on scheme/system readiness. | No contradiction found. | Treat alternate-channel routing as possible, not guaranteed. |
| C-DBT-005 | DBT payment response files include credit/debit status; returned transactions include failure codes and IIN for APB cases; maximum total time for success/failure response is T+4 working days. | OFFICIAL_FACT | VERIFIED | S-DBT-001 | paras 15-19 | Actual settlement may be faster; this is maximum SOP timing. | No contradiction found. | Avoid telling users payment state is final before response window unless source says so. |
| C-DBT-006 | PFMS shares final payment responses with Ministries/Departments and establishes a reverse feedback loop; banks/post offices update bank/Aadhaar beneficiary data, carry out payments, generate status response files, and send SMS alerts. | OFFICIAL_FACT | VERIFIED | S-DBT-002 | DBT Framework roles | Generic DBT. | No contradiction found. | Model system feedback as ministry/state-facing, not fully citizen-facing. |
| C-DBT-007 | PFMS sends account and Aadhaar details to banks/NPCI for validation; Ministries/Departments/States rectify unvalidated beneficiary data and resend it to PFMS. | OFFICIAL_FACT | VERIFIED | S-DBT-002 | SOP I, validation step; lines around "rectify data" | Generic DBT. | No contradiction found. | Reprocessing after correction is a validated DBT pattern. |
| C-DBT-008 | PFMS gives first priority to Aadhaar-based payment; after Aadhaar-based payment rejection, the beneficiary becomes available for account-based payment. | OFFICIAL_FACT | SUPPORTED | S-DBT-003 | E-Payment Q3, Q4, Q21 | PFMS FAQ language; scheme may configure details. | No contradiction found. | Product can explain fallback as possible when account details are valid. |
| C-DBT-009 | Account-based payment rejection can require updating the beneficiary account number; the new account number is sent for bank verification before account-based payment can be made. | OFFICIAL_FACT | VERIFIED | S-DBT-003 | E-Payment Q22 | Agency-facing path. | No contradiction found. | Recovery path may include updating details with scheme owner/state office. |
| C-DBT-010 | Aadhaar seeding for DBT requires both bank CBS linking and NPCI mapper update; linking Aadhaar in bank CBS alone does not mean mapper update is complete. | OFFICIAL_FACT | VERIFIED | S-DBT-005 | Role of bank/branch; customer query handling | Generic DBT. | No contradiction found. | Bank task must explicitly say "NPCI mapper / DBT seeding", not only KYC. |
| C-DBT-011 | NPCI mapper records can be updated or removed only by banks; NPCI does not update mapper records on its own. | OFFICIAL_FACT | VERIFIED | S-DBT-005 | Responsibility of NPCI | Generic DBT. | No contradiction found. | Route mapper correction to bank branch/customer service, not NPCI first. |
| C-DBT-012 | APB response statuses include Successful, Returned, Extended, Rejected, and Deemed Accepted; sponsor banks provide final response files to originating departments. | OFFICIAL_FACT | VERIFIED | S-DBT-004 | section 10, processing as sponsor bank | APB-specific. | No contradiction found. | Normalize these to product payment states. |
| C-DBT-013 | APB return reasons include account closed, KYC documents pending, account inoperative, dormant account, account holder expired, Aadhaar not mapped to account number, account blocked/frozen, invalid account type, invalid Aadhaar format, and Aadhaar mapping not existing/not mapped to IIN. | OFFICIAL_FACT | VERIFIED | S-DBT-004 | section 13, return codes | APB return reasons, not exhaustive for all PM-KISAN failures. | No contradiction found. | Populate bank/NPCI failure reason families. |
| C-DBT-014 | If Aadhaar status is inactive, the customer should visit the bank branch in person and submit the filled consent form; if multiple banks are seeded, subsidy credits go to the last seeded active bank. | OFFICIAL_FACT | VERIFIED | S-DBT-005 | Additional information | Generic DBT. | No contradiction found. | Explains "success but not in expected account" hypothesis. |
| C-DBT-015 | PFMS FAQ states PFMS does not carry out Aadhaar seeding with bank account at NPCI. | OFFICIAL_FACT | VERIFIED | S-DBT-003 | Beneficiary Management Q13 | Agency-facing FAQ. | No contradiction found. | Do not represent PFMS as the place to fix NPCI seeding. |

Implementation note: the lifecycle sketch below is conceptual payment-failure analysis. Use `05_PMKISAN_STATE_MACHINE.md` as the controlling source for concrete `PMK_LIFECYCLE_*` enum names, actor IDs, event IDs, and transition guards.

## Lifecycle Model

```text
PMK_LIFECYCLE_IDENTIFIED_BY_STATE
  -> PMK_LIFECYCLE_LAND_AND_IDENTITY_VERIFIED
  -> PMK_LIFECYCLE_PREREQUISITES_CHECKED
     (land seeding, eKYC, Aadhaar-bank/NPCI)
  -> PMK_LIFECYCLE_FTO_SIGNED_BY_STATE
  -> PMK_LIFECYCLE_SANCTION_ORDER_ISSUED
  -> PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING
  -> PMK_LIFECYCLE_BANK_RESPONSE_PENDING
  -> PMK_LIFECYCLE_PAYMENT_SUCCESS
  -> PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED
  -> PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING
  -> PMK_LIFECYCLE_DELAY_RESOLVED_AND_DUES_RELEASED
```

Kisan Sahayak case states should remain synthetic and advisory:

```text
KS_CASE_DIAGNOSED
KS_CASE_NEEDS_EKYC
KS_CASE_NEEDS_LAND_SEEDING
KS_CASE_NEEDS_BANK_NPCI
KS_CASE_NEEDS_BANK_ACCOUNT_CORRECTION
KS_CASE_WITHHELD_PHYSICAL_VERIFICATION
KS_CASE_WAITING_PAYMENT_RESPONSE
KS_CASE_REPROCESSING_ELIGIBLE
KS_CASE_GRIEVANCE_PACKET_READY
KS_CASE_EXCLUDED_NO_PAYMENT_RULE
```

## Failure Mode Database

### PMK-F001 - eKYC Missing Or Not Completed

| field | value |
|---|---|
| failure_id | PMK-F001 |
| failure_name | eKYC missing or not completed |
| lifecycle_stage | `PMK_LIFECYCLE_PREREQUISITES_CHECKED` |
| public symptom / status family | "eKYC not done", "eKYC pending", instalment withheld until eKYC completion. Exact portal labels may vary. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for eKYC as mandatory; SUPPORTED for public channel wording. |
| claim_ids | C-PMK-005, C-PMK-006, C-PMK-011 |
| source_ids | S-PMK-002, S-PMK-003, S-PMK-004 |
| source URLs / locators | S-PMK-002 answer (d)-(e); S-PMK-003 "Direct Income Support" and "Technology-Enabled Service Delivery"; S-PMK-004 homepage eKYC notice. |
| likely root cause | Farmer has not completed PM-KISAN eKYC, or the PM-KISAN record does not show completed eKYC. |
| responsible actor | Beneficiary/assisted-service channel for completion; PM-KISAN system for status reflection. |
| public recovery path | Complete OTP eKYC on the PM-KISAN portal if available, or use biometric eKYC at a CSC. Face authentication exists in the PM-KISAN mobile app per PIB factsheet, but prototype must not perform it. |
| reprocessing / delayed-instalment rule | If the farmer is otherwise eligible and not rejected under exclusion criteria, delayed dues can be released once the cause of delay is resolved (C-PMK-010). Exact release timing is not public. |
| product consequence | Deterministic rule: if synthetic status has `eKycStatus = not_done`, create `KS_CASE_NEEDS_EKYC` task with CSC/OTP/face-app explanation and no eligibility decision. |
| unverified hypotheses / limitations | H-PMK-001: Some farmers may believe eKYC was completed but status remains pending due to sync or assisted-channel errors; no official public status-sync SLA found. |
| safety boundary | Do not collect OTP, Aadhaar, biometric, face image, or real PM-KISAN registration data. |

### PMK-F002 - Land Seeding Or Land Record Verification Missing

| field | value |
|---|---|
| failure_id | PMK-F002 |
| failure_name | Land seeding or land record verification missing |
| lifecycle_stage | `PMK_LIFECYCLE_LAND_AND_IDENTITY_VERIFIED` / `PMK_LIFECYCLE_PREREQUISITES_CHECKED` |
| public symptom / status family | "land seeding no", "land record pending", "state verification pending", "beneficiary not verified by state". Exact labels require synthetic examples only. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for land records and land seeding requirement. |
| claim_ids | C-PMK-002, C-PMK-005, C-PMK-006 |
| source_ids | S-PMK-001, S-PMK-002, S-PMK-003 |
| source URLs / locators | S-PMK-001 paras 5.1, 6.1, 6.3-6.4, 9.6; S-PMK-002 answer (d)-(e); S-PMK-003 "Direct Income Support". |
| likely root cause | Beneficiary family is not confirmed against state land records, land details are not seeded in PM-KISAN, mutation/succession records are not updated, or state-uploaded data is incomplete. |
| responsible actor | State/UT revenue/agriculture machinery; beneficiary may need to provide correction evidence through local official route. |
| public recovery path | Check official status; if land details are missing or wrong, prepare land-record/mutation evidence and approach the appropriate local agriculture/revenue office or state-designated PM-KISAN channel. |
| reprocessing / delayed-instalment rule | State/UTs verify beneficiary details; failed/missing details can be corrected and reprocessed. Due instalments are recoverable after delay cause is resolved unless exclusion applies. |
| product consequence | Create `KS_CASE_NEEDS_LAND_SEEDING` task. Show documents as synthetic placeholders only, because state land-record correction varies. |
| unverified hypotheses / limitations | H-PMK-002: Exact land-seeding correction process and office labels vary by state/district and were not exhaustively researched in Wave 1. |
| safety boundary | Do not ask for real land parcel numbers, survey numbers, mutation documents, or identity documents in prototype. |

### PMK-F003 - Aadhaar Not Mapped To Bank / NPCI Mapper Missing

| field | value |
|---|---|
| failure_id | PMK-F003 |
| failure_name | Aadhaar not mapped to bank account in NPCI mapper |
| lifecycle_stage | `PMK_LIFECYCLE_PREREQUISITES_CHECKED` / `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING` |
| public symptom / status family | "Aadhaar-bank linking not done", "Aadhaar mapping does not exist", "Aadhaar number not mapped to IIN", "UID not enabled for DBT", APB return/rejection. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for DBT/NPCI mapper mechanics; PM-KISAN application is VERIFIED by mandatory Aadhaar-bank linking claim. |
| claim_ids | C-PMK-005, C-PMK-006, C-DBT-003, C-DBT-010, C-DBT-011, C-DBT-013, C-DBT-015 |
| source_ids | S-PMK-002, S-PMK-003, S-DBT-001, S-DBT-004, S-DBT-005, S-DBT-003 |
| source URLs / locators | S-PMK-002 answer (d)-(e); S-DBT-005 Role of Bank/Branch and Responsibility of NPCI; S-DBT-004 section 13 return codes; S-DBT-003 Beneficiary Management Q13. |
| likely root cause | Aadhaar is not seeded in NPCI mapper, mapper points to a different bank, bank CBS link exists but NPCI mapper update did not complete, or APB lookup failed. |
| responsible actor | Bank/branch and its Aadhaar mapper operations team; scheme owner/state may need updated validated details for reprocessing. |
| public recovery path | Visit/contact the bank that should receive DBT, submit Aadhaar seeding/NPCI mapping consent, ask specifically for NPCI mapper DBT seeding, obtain acknowledgement, and verify mapper status through official bank-supported channels. |
| reprocessing / delayed-instalment rule | Once mapper issue is corrected, payment can be reprocessed through PM-KISAN/PFMS/state flow; exact citizen-visible trigger is not public. Delayed dues principle applies if eligibility remains valid. |
| product consequence | Create `KS_CASE_NEEDS_BANK_NPCI`. Explain that normal Aadhaar KYC is not the same as NPCI mapper DBT seeding. |
| unverified hypotheses / limitations | H-PMK-003: PM-KISAN may not expose the exact mapper failure reason to the citizen in every status view; Kisan Sahayak must label exact diagnosis as based on the synthetic status shown. |
| safety boundary | Do not ask user to enter real Aadhaar, account number, IFSC, passbook image, OTP, or bank credentials. |

### PMK-F004 - Wrong Or Incomplete Bank Account / IFSC Details

| field | value |
|---|---|
| failure_id | PMK-F004 |
| failure_name | Wrong or incomplete bank account/IFSC details |
| lifecycle_stage | `PMK_LIFECYCLE_PREREQUISITES_CHECKED` / `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` |
| public symptom / status family | "account invalid", "IFSC invalid", "wrong/incomplete bank details", account validation rejected, account-based payment failed. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED |
| claim_ids | C-PMK-002, C-PMK-004, C-DBT-002, C-DBT-007, C-DBT-009 |
| source_ids | S-PMK-001, S-DBT-001, S-DBT-002, S-DBT-003 |
| source URLs / locators | S-PMK-001 paras 6.1, 10.4; S-DBT-001 paras 6-11; S-DBT-002 validation/rectification steps; S-DBT-003 Beneficiary Management Q7 and E-Payment Q22. |
| likely root cause | Bank account number or IFSC in beneficiary database is invalid, incomplete, obsolete after branch merger, or rejected by bank validation. |
| responsible actor | State/scheme owner for correcting beneficiary record; bank validates account details. |
| public recovery path | Provide corrected bank details to the authorized PM-KISAN/state channel. The prototype can generate a checklist, but must not update official records. |
| reprocessing / delayed-instalment rule | PM-KISAN guidelines say failed transactions are made available to States/UTs for further verification and reprocessing; PFMS FAQ says a new account number is sent for verification before account-based payment. |
| product consequence | Create `KS_CASE_NEEDS_BANK_ACCOUNT_CORRECTION`, then move synthetic case to `KS_CASE_REPROCESSING_ELIGIBLE` after correction evidence is marked. |
| unverified hypotheses / limitations | H-PMK-004: The exact route for citizen-initiated PM-KISAN bank-detail correction may differ by state and by portal release. |
| safety boundary | Use only fake bank labels and masked synthetic details. |

### PMK-F005 - Bank Account Closed, Frozen, Dormant, Inoperative Or KYC-Pending

| field | value |
|---|---|
| failure_id | PMK-F005 |
| failure_name | Bank account cannot receive DBT credit |
| lifecycle_stage | `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` / `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` |
| public symptom / status family | "account closed", "account blocked/frozen", "KYC documents pending", "account inoperative", "dormant account", "invalid account type", "account holder expired". |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for APB return categories; INFERENCE / SUPPORTED for PM-KISAN-specific citizen symptom mapping. |
| claim_ids | C-DBT-012, C-DBT-013, C-DBT-014, C-PMK-004 |
| source_ids | S-DBT-004, S-DBT-005, S-PMK-001 |
| source URLs / locators | S-DBT-004 section 4 deseeding and section 13 APB return codes; S-DBT-005 Additional information; S-PMK-001 para 10.4. |
| likely root cause | Destination bank returns the credit because account status or product type cannot receive DBT, or bank has de-seeded the Aadhaar because the account became ineligible. |
| responsible actor | Bank/branch for account reactivation/KYC/valid account and NPCI mapper status; state/scheme owner for updated validated details if account changes. |
| public recovery path | Ask the bank for the exact DBT return reason; complete KYC/reactivation if allowed, or use another eligible account and update PM-KISAN/state records through authorized channels. |
| reprocessing / delayed-instalment rule | Failed PM-KISAN transactions are sent back for state verification and reprocessing. Due instalment release after correction is supported unless exclusion applies. |
| product consequence | Create reason-specific tasks under `KS_CASE_NEEDS_BANK_ACCOUNT_CORRECTION`. |
| unverified hypotheses / limitations | H-PMK-005: Some return categories may be collapsed or hidden in PM-KISAN public status; exact user-facing text must be synthetic. |
| safety boundary | Do not provide bank-specific legal advice; tell users to confirm with their bank/official channel. |

### PMK-F006 - Invalid, De-Seeded, Disabled Or Cancelled Aadhaar For DBT

| field | value |
|---|---|
| failure_id | PMK-F006 |
| failure_name | Aadhaar validation or DBT enablement failure |
| lifecycle_stage | `PMK_LIFECYCLE_PREREQUISITES_CHECKED` / `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING` |
| public symptom / status family | "invalid Aadhaar format", "Aadhaar de-seeded", "UID disabled for DBT", "UID cancelled by UIDAI", "UID/account both invalid". |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for DBT failure categories; PM-KISAN application is INFERENCE / SUPPORTED unless official PM-KISAN status explicitly shows the code. |
| claim_ids | C-PMK-005, C-DBT-002, C-DBT-010, C-DBT-011, C-DBT-013, C-DBT-014 |
| source_ids | S-PMK-002, S-DBT-001, S-DBT-004, S-DBT-005 |
| source URLs / locators | S-PMK-002 answer (d)-(e); S-DBT-004 section 13 return codes; S-DBT-005 Aadhaar seeding process and Additional information. |
| likely root cause | Aadhaar data fails validation, Aadhaar is not active for DBT mapper use, or the mapper was de-seeded by bank because account became ineligible. |
| responsible actor | Bank for DBT seeding/reseeding where mapper issue; UIDAI/official identity process for invalid/cancelled Aadhaar status; scheme/state for corrected beneficiary details. |
| public recovery path | For DBT mapper issues, approach bank with consent form and acknowledgement. For identity/Aadhaar validity issues, use official UIDAI/authorized channels. Kisan Sahayak should only route the next actor. |
| reprocessing / delayed-instalment rule | Reprocessing after correction is supported through DBT/PFMS patterns and PM-KISAN failed-transaction workflow; exact schedule is not public. |
| product consequence | Split into synthetic sub-reasons: `AADHAAR_MAPPER_MISSING`, `AADHAAR_DESEEDED`, `AADHAAR_INVALID`, `UID_DISABLED_FOR_DBT`. |
| unverified hypotheses / limitations | H-PMK-006: Whether PM-KISAN public UX exposes all DBT/PFMS reason codes is unverified. |
| safety boundary | Do not validate real Aadhaar numbers or store Aadhaar images. |

### PMK-F007 - Suspected Exclusion Pending Physical Verification

| field | value |
|---|---|
| failure_id | PMK-F007 |
| failure_name | Temporarily withheld due to suspected exclusion pending physical verification |
| lifecycle_stage | `PMK_LIFECYCLE_LAND_AND_IDENTITY_VERIFIED` / `PMK_LIFECYCLE_PREREQUISITES_CHECKED` |
| public symptom / status family | "benefits temporarily withheld", "physical verification pending", "suspected exclusion". |
| evidence class / confidence | OFFICIAL_FACT / SUPPORTED |
| claim_ids | C-PMK-012, C-PMK-002, C-PMK-009 |
| source_ids | S-PMK-004, S-PMK-001 |
| source URLs / locators | S-PMK-004 homepage notice; S-PMK-001 paras 4, 5, 7.2. |
| likely root cause | Public PM-KISAN notice cites suspected cases such as land ownership acquired after 01-02-2019 or more than one family member receiving benefits. |
| responsible actor | State/district physical verification mechanism; beneficiary may need to present facts to official channel. |
| public recovery path | Check official KYS/mobile app/Kisan eMitra status; prepare evidence; follow state/district verification or grievance route. Do not assume eligibility. |
| reprocessing / delayed-instalment rule | If verification clears the beneficiary as eligible and delay cause is resolved, due instalment principle may apply. If exclusion is confirmed, delayed benefits are not due under C-PMK-010. |
| product consequence | Create `KS_CASE_WITHHELD_PHYSICAL_VERIFICATION` and show "verification pending, not final rejection". |
| unverified hypotheses / limitations | H-PMK-007: Exact documents and officer path for physical verification vary and were not publicly specified in the homepage notice. |
| safety boundary | Avoid advising how to evade exclusion checks; product must not decide eligibility. |

### PMK-F008 - Confirmed Exclusion Or Ineligibility

| field | value |
|---|---|
| failure_id | PMK-F008 |
| failure_name | Confirmed exclusion or ineligibility |
| lifecycle_stage | `PMK_LIFECYCLE_LAND_AND_IDENTITY_VERIFIED` / `PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING` |
| public symptom / status family | "rejected", "ineligible", "excluded", "benefit stopped", "recovery proceedings" in official contexts. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED |
| claim_ids | C-PMK-001, C-PMK-010, C-PMK-012 |
| source_ids | S-PMK-001, S-PMK-003, S-PMK-005 |
| source URLs / locators | S-PMK-001 section 4 exclusions and para 5; S-PMK-003 "Targeting, Beneficiary Identification, and Database Management"; S-PMK-005 FAQ Q27. |
| likely root cause | Farmer family falls under exclusion categories, is not a landholding farmer family under the guidelines, duplicate/ineligible family data is confirmed, or post-cutoff land ownership rule applies without exception. |
| responsible actor | State/UT and PM-KISAN authorities. |
| public recovery path | If classification is wrong, use official representation/grievance routes with evidence. If exclusion is correct, there is no payment recovery path. |
| reprocessing / delayed-instalment rule | C-PMK-010 explicitly excludes rejection under exclusion criteria from delayed-instalment recovery. |
| product consequence | Use `KS_CASE_EXCLUDED_NO_PAYMENT_RULE` only when synthetic official status says confirmed exclusion. AI wording must say "the status indicates" rather than making its own eligibility decision. |
| unverified hypotheses / limitations | H-PMK-008: Detailed appeal outcomes and state-specific review practice were not researched. |
| safety boundary | Never provide legal/eligibility determination beyond explaining the official status and source. |

### PMK-F009 - FTO Signed / Payment Generated But Processing Pending

| field | value |
|---|---|
| failure_id | PMK-F009 |
| failure_name | FTO/payment generated but payment response pending |
| lifecycle_stage | `PMK_LIFECYCLE_FTO_SIGNED_BY_STATE` / `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING` / `PMK_LIFECYCLE_BANK_RESPONSE_PENDING` |
| public symptom / status family | "FTO generated", "payment generated", "transferred to PFMS", "processing", "pending bank response". Exact public labels are not cited as official rules. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for lifecycle; HYPOTHESIS / TENTATIVE for exact user-facing label mapping. |
| claim_ids | C-PMK-004, C-DBT-001, C-DBT-005, C-DBT-012 |
| source_ids | S-PMK-001, S-DBT-001, S-DBT-004 |
| source URLs / locators | S-PMK-001 para 10.4; S-DBT-001 paras 14-19; S-DBT-004 section 10 APB statuses. |
| likely root cause | Payment file has entered official payment pipeline but final success/return response has not yet completed. |
| responsible actor | PM-KISAN/PFMS/sponsor bank/NPCI/destination bank pipeline. |
| public recovery path | If still within DBT response window or normal instalment release period, wait and recheck official status. If delayed beyond expected window, prepare a factual query/grievance packet rather than retrying any live transaction. |
| reprocessing / delayed-instalment rule | Not a failure until response returns or delay exceeds expected processing; maximum DBT response timing is T+4 working days in the DBT SOP. |
| product consequence | Create `KS_CASE_WAITING_PAYMENT_RESPONSE`; avoid showing bank-visit tasks until failure reason is known. |
| unverified hypotheses / limitations | H-PMK-009: PM-KISAN public status may use "FTO generated and payment confirmation pending" or similar phrases, but exact labels were not sourced from non-PII official docs. |
| safety boundary | Do not query live status or use real registration numbers. |

### PMK-F010 - Payment Returned Or Rejected By Bank/NPCI/PFMS

| field | value |
|---|---|
| failure_id | PMK-F010 |
| failure_name | Payment returned/rejected after processing |
| lifecycle_stage | `PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED` |
| public symptom / status family | "payment failed", "payment rejected", "returned transaction", APB status Returned/Rejected, bank rejection reason. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED |
| claim_ids | C-PMK-004, C-DBT-005, C-DBT-012, C-DBT-013 |
| source_ids | S-PMK-001, S-DBT-001, S-DBT-004 |
| source URLs / locators | S-PMK-001 para 10.4(B)(V)-(VI); S-DBT-001 paras 15-18; S-DBT-004 section 10 and section 13. |
| likely root cause | Destination bank or payment network returns transaction with a reason code; reasons overlap PMK-F003 through PMK-F006. |
| responsible actor | Depends on return reason: bank for account/mapper/KYC status; state/scheme owner for beneficiary data correction; PFMS/payment system for structural/payment-file errors. |
| public recovery path | Identify return reason from official status, bank, or scheme channel; correct the responsible record; then wait for state/PFMS reprocessing. |
| reprocessing / delayed-instalment rule | PM-KISAN guidelines explicitly say failed transaction details go to States/UTs for further verification and reprocessing. |
| product consequence | Route to subfailure diagnosis; produce an evidence packet showing instalment, status text, synthetic bank/PFMS reason, and next actor. |
| unverified hypotheses / limitations | H-PMK-010: Citizen-facing PM-KISAN status may not expose all failure-code details visible to departments. |
| safety boundary | Do not invent a rejection reason if status is generic; label as unknown and suggest official confirmation. |

### PMK-F011 - Beneficiary Validation Pending Or No Bank Response

| field | value |
|---|---|
| failure_id | PMK-F011 |
| failure_name | Beneficiary validation pending or delayed bank response |
| lifecycle_stage | `PMK_LIFECYCLE_PREREQUISITES_CHECKED` |
| public symptom / status family | "sent to bank", "pending approval from bank", validation pending, bank not integrated, delayed response. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for PFMS; INFERENCE / SUPPORTED for PM-KISAN mapping. |
| claim_ids | C-DBT-002, C-DBT-005, C-DBT-007, C-DBT-009 |
| source_ids | S-DBT-001, S-DBT-002, S-DBT-003 |
| source URLs / locators | S-DBT-001 paras 6-11 and Annexure A note; S-DBT-002 validation/rectification steps; S-DBT-003 Beneficiary Management Q8/Q16/Q17. |
| likely root cause | Bank validation has not returned, bank/postal account validation is slow, non-integrated bank issue, or PFMS validation rejects after delayed bank response. |
| responsible actor | Bank/PFMS and scheme owner; beneficiary may only be able to confirm details and choose an integrated/valid account through official route. |
| public recovery path | Verify that account/IFSC is correct with official channel; if validation failure is confirmed, provide corrected details. If bank response delay exceeds public guidance, raise a query with official PM-KISAN/state channel. |
| reprocessing / delayed-instalment rule | DBT SOP Annexure A says if bank response delay exceeds 7 days, validation is rejected by PFMS with a separate tag and Ministry/Department is requested to reprocess. |
| product consequence | Create `KS_CASE_WAITING_PAYMENT_RESPONSE` or `KS_CASE_NEEDS_BANK_ACCOUNT_CORRECTION` depending on synthetic status age and reason. |
| unverified hypotheses / limitations | H-PMK-011: PM-KISAN may hide PFMS validation-internal pending states from citizens. |
| safety boundary | Do not advise opening/changing bank account except as an official-channel option after confirmation. |

### PMK-F012 - Status Shows Success But Farmer Cannot Find Credit

| field | value |
|---|---|
| failure_id | PMK-F012 |
| failure_name | Payment success reported but credit not visible in expected account |
| lifecycle_stage | `PMK_LIFECYCLE_PAYMENT_SUCCESS` |
| public symptom / status family | "payment success but not credited", SMS received but passbook not showing, credited to another DBT-mapped account. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for DBT mapper possibility; INFERENCE / TENTATIVE for PM-KISAN-specific symptom. |
| claim_ids | C-DBT-014, C-DBT-005, C-PMK-004 |
| source_ids | S-DBT-005, S-DBT-001, S-PMK-001 |
| source URLs / locators | S-DBT-005 Additional information; S-DBT-001 paras 15-18; S-PMK-001 para 10.4(B). |
| likely root cause | DBT may have gone to the last seeded active bank account, SMS/passbook lag, or user is checking a different account than the NPCI active mapper account. |
| responsible actor | Beneficiary's bank(s) for credit confirmation and active mapper bank; PM-KISAN/PFMS status for payment reference. |
| public recovery path | Check official payment status and bank passbooks/statements for all accounts that may be DBT-mapped. Ask bank for DBT/NPCI mapper status and credit trace. |
| reprocessing / delayed-instalment rule | Not reprocessing if payment actually succeeded; if bank confirms no credit despite official success, escalate with evidence through official grievance. |
| product consequence | Create `KS_CASE_GRIEVANCE_PACKET_READY` if synthetic evidence shows contradiction between success and no visible credit. |
| unverified hypotheses / limitations | H-PMK-012: Official PM-KISAN-specific guidance for success-but-not-found cases was not found; this is generic DBT mapper reasoning. |
| safety boundary | Do not ask for real statements; synthetic evidence only. |

### PMK-F013 - State Upload / Approval / Inclusion Delay

| field | value |
|---|---|
| failure_id | PMK-F013 |
| failure_name | State upload, approval or inclusion delay |
| lifecycle_stage | `PMK_LIFECYCLE_IDENTIFIED_BY_STATE` |
| public symptom / status family | "registration pending", "application pending at state/district/block", "beneficiary not in list", "not uploaded for trimester". |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for state responsibility and entitlement after upload; INFERENCE / SUPPORTED for status phrases. |
| claim_ids | C-PMK-002, C-PMK-004, C-PMK-010 |
| source_ids | S-PMK-001, S-PMK-005 |
| source URLs / locators | S-PMK-001 paras 6.1, 6.4, 9.4-9.6, 10.4; S-PMK-005 FAQ Q27. |
| likely root cause | Eligible family not yet identified/uploaded by State/UT, pending state officer e-sign/verification, or record correction not reflected before payment cycle. |
| responsible actor | State/UT, district/block/tehsil/taluka official users, and PM-KISAN portal workflow. |
| public recovery path | Use official status/grievance/representation channel; local agriculture/revenue office may need to verify and upload/correct details. |
| reprocessing / delayed-instalment rule | Once uploaded for a four-monthly period, eligible beneficiaries are entitled to benefit for that period and subsequent installments; delayed dues apply after delay cause is resolved unless exclusion applies. |
| product consequence | Create `KS_CASE_GRIEVANCE_PACKET_READY` or `KS_CASE_NEEDS_LAND_SEEDING` depending on synthetic root cause. |
| unverified hypotheses / limitations | H-PMK-013: Public documentation does not give a citizen-facing SLA for state upload/e-sign. |
| safety boundary | Do not name local officers or offices without state-specific verification. |

### PMK-F014 - Structural Payment File Or Authorisation Error

| field | value |
|---|---|
| failure_id | PMK-F014 |
| failure_name | Payment file structural validation, authorization or batch rejection |
| lifecycle_stage | `PMK_LIFECYCLE_FTO_SIGNED_BY_STATE` / `PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING` |
| public symptom / status family | Batch/payment file rejected, negative acknowledgement, approval failed, debit-credit mismatch, wrong amount/list. Likely not citizen-visible in detail. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for DBT/PFMS; INFERENCE / TENTATIVE for PM-KISAN citizen impact. |
| claim_ids | C-DBT-001, C-DBT-005, C-DBT-006, C-PMK-004 |
| source_ids | S-DBT-001, S-DBT-002, S-DBT-003, S-PMK-001 |
| source URLs / locators | S-DBT-001 paras 14-20; S-DBT-003 E-Payment Q24-Q27; S-PMK-001 para 10.4. |
| likely root cause | File-level validation, authorization, amount mismatch, wrong beneficiary list, insufficient funds, or sponsor-bank processing issue. |
| responsible actor | Scheme/PFMS/sponsor bank/authorizer, not beneficiary. |
| public recovery path | Citizen cannot fix this directly. Wait for official correction or raise a factual grievance if instalment remains missing beyond expected public communication. |
| reprocessing / delayed-instalment rule | DBT/PFMS process supports rejection with reasons and response loops; PM-KISAN failed details go back for verification/reprocessing where transaction-level failure occurs. |
| product consequence | Use only as a synthetic system-side delay mode; do not ask the farmer for bank/land/eKYC tasks when the status indicates a batch/system issue. |
| unverified hypotheses / limitations | H-PMK-014: No PM-KISAN-specific public document was found that exposes batch-level errors to beneficiaries. |
| safety boundary | Avoid blaming individual officials or banks without evidence. |

### PMK-F015 - Grievance Or Query Needed After Unresolved Delay

| field | value |
|---|---|
| failure_id | PMK-F015 |
| failure_name | Payment delay unresolved after visible blockers corrected |
| lifecycle_stage | `PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING` / `PMK_LIFECYCLE_DELAY_RESOLVED_AND_DUES_RELEASED` |
| public symptom / status family | All visible prerequisites appear complete in synthetic status, but instalment remains pending/not credited; grievance/query needed. |
| evidence class / confidence | OFFICIAL_FACT / VERIFIED for grievance channels; HYPOTHESIS / TENTATIVE for "all blockers corrected but still delayed" scenario. |
| claim_ids | C-PMK-008, C-PMK-009, C-PMK-010, C-DBT-005 |
| source_ids | S-PMK-003, S-PMK-001, S-PMK-005, S-DBT-001 |
| source URLs / locators | S-PMK-003 "Monitoring and Grievance Redressal"; S-PMK-001 para 7.2; S-PMK-005 FAQ Q27; S-DBT-001 paras 17-19. |
| likely root cause | Reprocessing queue, state verification not completed, payment response not reflected, or hidden bank/PFMS reason not visible to citizen. |
| responsible actor | PM-KISAN/state/PFMS/bank depending actual hidden reason. |
| public recovery path | Build a factual grievance/query packet: instalment period, synthetic status snapshots, corrected prerequisite dates, bank acknowledgement, and requested action. Filing must occur manually on official channels outside the prototype. |
| reprocessing / delayed-instalment rule | Due instalments are recoverable after delay cause is resolved unless exclusion applies; grievance committees should dispose grievances preferably within two weeks per 2020 guideline. |
| product consequence | `KS_CASE_GRIEVANCE_PACKET_READY`; no live filing. |
| unverified hypotheses / limitations | H-PMK-015: The public documents do not state exactly how long after correction PM-KISAN reprocessing takes. |
| safety boundary | The prototype drafts only; user must review and file through official channels. |

## Verified Recovery Paths

| recovery_path_id | applies_to | verified public action | source_ids | confidence | limitations |
|---|---|---|---|---|---|
| RP-PMK-001 | PMK-F001 | Complete PM-KISAN eKYC through OTP on PM-KISAN portal or biometric eKYC at CSC; PM-KISAN app supports face authentication per PIB. | S-PMK-003, S-PMK-004 | SUPPORTED | Prototype cannot perform any eKYC or collect biometric/OTP/face data. |
| RP-PMK-002 | PMK-F002, PMK-F013 | Use official PM-KISAN/state route to correct/upload land and beneficiary details; states identify and upload records. | S-PMK-001, S-PMK-002 | VERIFIED | State-specific office/document paths not fully mapped. |
| RP-PMK-003 | PMK-F003, PMK-F006 | For NPCI mapper issues, beneficiary visits bank/branch, submits consent, asks bank to update NPCI mapper; NPCI does not update mapper itself. | S-DBT-005, S-DBT-004 | VERIFIED | Aadhaar validity/cancellation issues require official identity channels, not just bank. |
| RP-PMK-004 | PMK-F004, PMK-F005 | Correct bank/account details through authorized scheme/state channel; bank validates new account details before payment. | S-PMK-001, S-DBT-003 | VERIFIED | Exact PM-KISAN correction UX may vary. |
| RP-PMK-005 | PMK-F007, PMK-F008 | For suspected exclusion, check official KYS/mobile app/Kisan eMitra and follow physical verification/grievance route; confirmed exclusion blocks delayed-instalment recovery. | S-PMK-004, S-PMK-005, S-PMK-001 | SUPPORTED | Physical verification details not fully public. |
| RP-PMK-006 | PMK-F010, PMK-F015 | Failed transactions go to States/UTs for verification/reprocessing; unresolved cases can be framed as factual grievances through official PM-KISAN/CPGRAMS channels. | S-PMK-001, S-PMK-003 | VERIFIED | No public exact reprocessing schedule found. |

## Unverified Hypotheses

| hypothesis_id | hypothesis | confidence | allowed use | not allowed use |
|---|---|---|---|---|
| H-PMK-001 | eKYC may be completed at one channel but remain pending in PM-KISAN due to sync/processing lag. | TENTATIVE | Synthetic demo story and user empathy. | Deterministic diagnosis without official status. |
| H-PMK-002 | State land-seeding correction routes vary enough that a national prototype should not hard-code office names beyond generic local agriculture/revenue office. | TENTATIVE | UI copy and state-specific future research. | State-specific legal/document instructions. |
| H-PMK-003 | PM-KISAN public status may not expose all PFMS/APB failure reason codes visible to departments. | TENTATIVE | Confidence labels and "unknown reason" fallback. | Inventing hidden rejection reasons. |
| H-PMK-004 | Reprocessing after correction often occurs with a later instalment/payment run rather than instantly. | TENTATIVE | Demo timeline explanation with uncertainty. | Promising a date or payment guarantee. |
| H-PMK-005 | "Success but not found" can be caused by last-seeded active DBT bank differing from the farmer's expected account. | SUPPORTED generic DBT, TENTATIVE PM-KISAN | Synthetic scenario; bank-check checklist. | Claiming this is the cause for a real farmer. |

## Excluded Evidence

- No live PM-KISAN beneficiary status pages were queried or cited.
- Search results that exposed individual-style status records or account details were not used as evidence.
- No public complaints, social media posts, app reviews, or forum narratives were used in this database.
- Secondary reporting from the seed brief may support pain/prevalence elsewhere, but failure rules here are grounded in official PM-KISAN/DBT/PFMS/NPCI sources.

## Product Guardrails

- All demo cases must be labeled `SYNTHETIC`.
- All adapters for PM-KISAN, eKYC, PFMS, bank/NPCI, land records and grievances must be labeled `MOCKED` or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- The assistant can say: "Based on the synthetic status shown, the likely blocker is bank/NPCI mapping."
- The assistant must not say: "You are eligible", "Your real payment will arrive", "Enter your Aadhaar", or "I checked PM-KISAN."
- Grievance output is a draft packet only. Filing happens manually on official channels.
