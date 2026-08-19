# Agent 02 Work Notes - PM-KISAN Payment Failures

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Task Scope

Wave 1 Agent 02 researched the PM-KISAN instalment/payment lifecycle and failure modes using passive public-source reading only. No beneficiary lookup, login, form submission, API use, scraping at scale, or live portal interaction was performed.

Target outputs:

- `research/kisan-sahayak/06_FAILURE_MODE_DATABASE.md`
- `research/kisan-sahayak/_work/agent02_payment_failures.md`

No plan file was edited.

## Protocol Applied

Research followed `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`:

- Tier 1 official sources were prioritized: PM-KISAN, PIB, Parliament, DBT Bharat, PFMS, NPCI/APB documents.
- Claims were classified as `OFFICIAL_FACT`, `INFERENCE`, or `HYPOTHESIS`.
- Deterministic rules were limited to `VERIFIED` official claims.
- Public complaint/user evidence was not used.
- Real or realistic sensitive identifiers were not copied.

## Core Official Sources Read

| source_id | source | why it matters | locator notes |
|---|---|---|---|
| S-PMK-001 | PM-KISAN Operational Guidelines, revised 29.03.2020, https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf | PM-KISAN scheme structure, state responsibility, land records, PFMS integration, FTO/sanction/payment/failure/reprocessing flow, grievance committees. | Sections 2, 5, 6, 7, 9, 10; especially paras 6.1, 6.3-6.4, 7.2, 9.2, 10.1-10.5. |
| S-PMK-002 | Lok Sabha Unstarred Question 259, 23rd instalment, https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU259_ek6QhP.pdf | Recent official confirmation that land seeding, eKYC, and Aadhaar-bank linking are mandatory for eligibility and to receive benefits; subsequent instalment transfer after State verification. | Answer parts (a), (d), (e). |
| S-PMK-003 | PIB 22nd instalment factsheet, https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/mar/doc2026319829701.pdf | Current scale, DBT framing, land/eKYC/Aadhaar-bank prerequisite wording, PM-KISAN portal/PFMS integration, app/eKYC/Kisan-eMitra/grievance facts. | "Direct Income Support", "Institutional Framework", "Technology-Enabled Service Delivery", "Monitoring and Grievance Redressal". |
| S-PMK-004 | PM-KISAN homepage, https://www.pmkisan.gov.in/ | Public notice on mandatory eKYC and physical verification withholding for suspected exclusion cases. | Direct fetch timed out; used search-indexed official homepage text only. |
| S-PMK-005 | PIB PM-KISAN FAQ brief, https://static.pib.gov.in/WriteReadData/specificdocs/documents/2021/nov/doc2021112361.pdf | Delayed instalment recovery principle: dues are payable after delay cause is resolved unless rejected for exclusion criteria. | FAQ Q27. |
| S-DBT-001 | DBT Bharat SOP for DBT Payments, https://dbtbharat.gov.in/data/documents/SOP%20for%20DBT%20Payments.pdf | Generic official DBT payment lifecycle, validation, APB/NACH routing, response files, T+4 timing, alternate channel principle. | Paras 3-20; Annexure A notes. |
| S-DBT-002 | DBT Bharat SOP Modules for DBT, https://dbtbharat.gov.in/data/documents/Standard-Operating-Procedures.pdf | DBT stakeholder roles, PFMS platform role, validation/rectification/resend loop, complaint/grievance design expectation. | DBT Framework; SOP I; beneficiary validation; fund transfer architecture. |
| S-DBT-003 | PFMS FAQ, https://pfms.nic.in/Static/FAQs.aspx | PFMS-specific validation/payment FAQ: bank validation, Aadhaar priority, account fallback, changing account after rejection, approval errors. | Beneficiary Management Q7, Q8, Q13, Q16, Q19; E-Payment Q3, Q4, Q21, Q22, Q24-Q27. |
| S-DBT-004 | APB SOP hosted by DBT Bharat, https://dbtbharat.gov.in/data/dbt_payments/Standard-Operating-Procedure-of-Aadhaar-Payments-Bridge-%28APB%29.pdf | Aadhaar mapper, bank seeding/de-seeding/reseeding, APB status flags, return codes, reconciliation/corrective actions. | Sections 1, 3, 4, 6, 9-13. |
| S-DBT-005 | DBT Bharat Aadhaar seeding process, https://dbtbharat.gov.in/data/aadhaar-uidai/Aadhaar-seeding-process.pdf | Citizen-readable mapper guidance: bank branch consent, CBS link is not mapper update, only banks update/remove mapper records, last seeded active bank receives DBT. | "Aadhaar seeding process", "Role of Bank / Branch", "Responsibility of NPCI", "Customer grievance", "Additional information". |
| S-DBT-006 | DBT Bharat DBT Payments index, https://dbtbharat.gov.in/static-page-content/spagecont?id=4 | Confirms official document ecosystem and citizen corner links for DBT payment status, bank-Aadhaar linking status and return/failure references. | DBT Payments page sections. |

## Lifecycle Reconstruction

The strongest verified PM-KISAN lifecycle comes from S-PMK-001 para 10.4:

1. State/UT identifies eligible beneficiaries and uploads/ensures correctness of details.
2. State/UT signs a Fund Transfer Order (FTO) for a batch of beneficiaries on the PM-KISAN portal.
3. DAC&FW issues a sanction order on the basis of FTOs received from States/UTs.
4. Beneficiary account is credited periodically after sanction.
5. Beneficiary is informed about credit by SMS.
6. Credit confirmation comes back to DAC&FW on the day next to credit.
7. Failed/unsuccessful transactions are reported back by the banking system to DAC&FW.
8. Failed transaction details are made available to States/UTs for verification and reprocessing.

DBT/PFMS documents add the generic backend layers:

1. Beneficiary identification/enrolment in scheme system.
2. Validation/registration on PFMS after at least one financial address validates.
3. Payment-file generation and authorization.
4. Sponsor bank/NPCI/destination bank processing.
5. Response file with success/failure reasons, normally within the T+4 maximum response window in the DBT SOP.

## Failure Families Identified

The final database includes 15 failure records:

| failure_id | failure family | confidence |
|---|---|---|
| PMK-F001 | eKYC missing or not completed | VERIFIED for prerequisite |
| PMK-F002 | Land seeding or land record verification missing | VERIFIED |
| PMK-F003 | Aadhaar not mapped to bank/NPCI mapper | VERIFIED generic DBT + PM-KISAN prerequisite |
| PMK-F004 | Wrong or incomplete bank account/IFSC details | VERIFIED |
| PMK-F005 | Bank account closed/frozen/dormant/inoperative/KYC pending | VERIFIED generic DBT, PM-KISAN mapping supported |
| PMK-F006 | Aadhaar invalid/de-seeded/disabled/cancelled for DBT | VERIFIED generic DBT, PM-KISAN mapping supported |
| PMK-F007 | Suspected exclusion pending physical verification | SUPPORTED official homepage notice |
| PMK-F008 | Confirmed exclusion or ineligibility | VERIFIED |
| PMK-F009 | FTO/payment generated but processing pending | VERIFIED lifecycle, tentative exact public labels |
| PMK-F010 | Payment returned/rejected after processing | VERIFIED |
| PMK-F011 | Beneficiary validation pending or no bank response | VERIFIED generic PFMS, PM-KISAN mapping supported |
| PMK-F012 | Success reported but credit not visible in expected account | VERIFIED generic DBT, PM-KISAN symptom tentative |
| PMK-F013 | State upload/approval/inclusion delay | VERIFIED for state role, status phrases tentative |
| PMK-F014 | Structural payment file or authorization error | VERIFIED generic DBT/PFMS, citizen impact tentative |
| PMK-F015 | Grievance/query needed after unresolved delay | VERIFIED grievance channels, scenario tentative |

## Evidence Highlights

### PM-KISAN Prerequisites

S-PMK-002 directly states that land seeding, eKYC, and Aadhaar-bank account linking are mandatory conditions for eligibility and receiving benefits under PM-KISAN. S-PMK-003 repeats the same dependency in a 2026 factsheet: benefits are provided after land records are seeded, bank accounts are linked with Aadhaar, and e-KYC verification is complete.

Build implication: `landSeedingStatus`, `eKycStatus`, and `aadhaarBankStatus` can be deterministic synthetic prerequisite flags when cited to these claims.

### Payment Generation And Reprocessing

S-PMK-001 gives the clearest PM-KISAN payment path:

- State/UT signs FTO.
- DAC&FW issues sanction order.
- Account is credited.
- Credit/failure response returns to DAC&FW.
- Failed transactions go to States/UTs for verification and reprocessing.

Build implication: a stopped instalment should not be modeled as a single boolean. It should have at least state/FTO/sanction/PFMS/bank response/reprocessing states.

### Delayed Instalments

S-PMK-005 FAQ Q27 supports the delayed-instalment recovery rule: if an eligible farmer does not receive an instalment for a four-monthly period or subsequent instalments for any reason except rejection under exclusion criteria, the farmer is entitled to due benefits when the delay cause is removed/resolved.

Build implication: re-credit/back-payment can be simulated only for correctable blockers and must exclude confirmed ineligibility.

### DBT/PFMS Status Semantics

S-DBT-001 states the DBT payment process includes validation/registration, payment-file generation, payment processing, returned transaction failure codes and success/failure response. It gives a maximum total time for receiving payment response of T+4 working days.

S-DBT-004 APB SOP names APB statuses: Successful, Returned, Extended, Rejected and Deemed Accepted. It also lists return reasons such as account closed, KYC pending, inoperative/dormant account, account holder expired, Aadhaar not mapped to account, blocked/frozen account, invalid account type, invalid Aadhaar format, and Aadhaar mapping not existing/not mapped to IIN.

Build implication: Kisan Sahayak should normalize payment statuses but preserve uncertainty when the public PM-KISAN status only says "pending" or "failed".

### Aadhaar-Bank/NPCI Mapper

S-DBT-005 is the clearest citizen-facing public guide:

- Customer submits consent to bank.
- Bank links Aadhaar to CBS and updates NPCI mapper.
- Linking Aadhaar in the bank account is not the same as mapper update.
- Only banks update/remove mapper records; NPCI does not do it on its own.
- If multiple banks are seeded, subsidy goes to the last seeded active bank.

Build implication: the product should tell the user to ask specifically for "NPCI mapper / DBT seeding", not just "Aadhaar KYC".

## Excluded Or Downweighted Evidence

Excluded:

- A search result surfaced an individual-style PM-KISAN status-detail page with account-like details. It was not fetched, cited or copied.
- No beneficiary registration number was entered anywhere.
- No live portal form was submitted.
- No real Aadhaar, bank account, mobile number, OTP, land record, or beneficiary identity data was used.
- No public complaints or social posts were used.

Downweighted:

- Secondary reporting in the seed brief is useful for problem salience but not for deterministic payment rules.
- Search-indexed PM-KISAN homepage notices were used cautiously because direct page fetch timed out.
- Generic DBT/PFMS/NPCI sources were marked as official but not always PM-KISAN-specific; PM-KISAN application is noted as `INFERENCE` or `SUPPORTED` where appropriate.

## Open Questions For Later Waves

| question | why it matters | current status |
|---|---|---|
| What exact public PM-KISAN status labels appear for every failure? | Needed for UI parser and synthetic screenshot text. | Not verified without live beneficiary lookup; use synthetic labels and confidence warnings. |
| What is the current PM-KISAN official correction path for bank details by state? | Needed for precise "where to go" routing. | Not fully mapped; final database keeps this generic. |
| Does PM-KISAN expose PFMS/APB return codes directly to beneficiaries? | Determines whether diagnosis can be exact or only probabilistic. | Unverified; assume not always exposed. |
| What is the typical reprocessing cadence after correction? | Needed for reminders and timeline copy. | Not publicly verified; cite delayed-dues rule but do not promise timing. |
| What documents are required for physical verification in suspected exclusion cases? | Needed for checklist. | Not verified nationally; likely state/local variation. |

## Recommended Synthetic Demo Cases

All cases must be marked `SYNTHETIC` and use clearly fake identifiers.

| demo_case_id | mapped failures | story |
|---|---|---|
| SYNTH-PMK-001 | PMK-F001 + PMK-F003 | eKYC missing and Aadhaar not mapped to bank; product separates CSC/OTP eKYC from bank NPCI mapper task. |
| SYNTH-PMK-002 | PMK-F002 | land seeding pending after inheritance mutation; product routes to local revenue/agriculture office checklist without deciding eligibility. |
| SYNTH-PMK-003 | PMK-F005 | payment returned because account dormant/KYC pending; product asks for bank reason and account reactivation/new valid account path. |
| SYNTH-PMK-004 | PMK-F007 | benefit temporarily withheld for physical verification; product explains "pending verification, not final rejection". |
| SYNTH-PMK-005 | PMK-F009 + PMK-F015 | FTO/payment generated but still pending beyond synthetic window; product creates grievance packet. |
| SYNTH-PMK-006 | PMK-F012 | status says success but farmer checks wrong account; product explains last seeded active bank hypothesis with uncertainty. |

## Implementation Notes

- Use source IDs and claim IDs directly in rules, UI explanations and test fixtures.
- Every AI explanation should return a confidence level and a cited reason.
- Keep "what we know" separate from "what to check next".
- Do not make any call to PM-KISAN, PFMS, NPCI, UIDAI, bank, CSC, CPGRAMS or other live systems.
- Mock adapters should be named plainly: `mockPmkisanStatus`, `mockPfmsPayment`, `mockBankMapper`, `mockLandRecord`, `mockGrievance`.
- User-facing labels should include: `SYNTHETIC`, `MOCKED`, and `Independent hackathon prototype - not an official government service.`

## Final Output Summary

`06_FAILURE_MODE_DATABASE.md` now contains:

- Official source register.
- Claim register with claim/source IDs, confidence, locators, limitations, contradiction status and implementation consequence.
- PM-KISAN/DBT lifecycle model.
- Fifteen failure-mode records with fields for lifecycle stage, public symptom, evidence class, root cause, responsible actor, recovery path, reprocessing rule, product consequence, hypotheses/limitations and safety boundary.
- Recovery path table.
- Hypothesis firewall.
- Excluded-evidence note and product guardrails.
