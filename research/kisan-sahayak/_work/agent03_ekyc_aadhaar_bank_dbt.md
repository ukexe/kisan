# Agent 03 Memo: eKYC, Aadhaar, Bank, DBT Dependencies

Status: Work memo for later build research artifacts
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

## Boundary Applied

This memo is based only on passive public-source reading and citation. I did not submit forms, query a beneficiary, log in, call government APIs, scrape at scale, check a live individual status, bypass CAPTCHA, or use real Aadhaar, bank, OTP, registration, payment, or beneficiary information.

Implementation consequence for Kisan Sahayak: every Aadhaar, eKYC, bank, NPCI, PFMS, payment, and grievance surface in the prototype must be labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.

## Executive Findings

PM-KISAN payment recovery is a dependency problem, not one single portal action. Official sources repeatedly tie benefit delivery to land details/land seeding, eKYC, Aadhaar-bank linkage, State/UT verification, and DBT payment flow through PFMS/banking rails.

The safest product model is a citizen-side explanation and task planner. It may explain what a status probably means, show which actor is usually responsible, and prepare a checklist or grievance packet, but it must not perform Aadhaar authentication, inspect real NPCI/PFMS state, submit government forms, or decide official eligibility.

The most important recovery distinction is this: "Aadhaar linked in bank CBS" and "Aadhaar updated in NPCI mapper" are documented as separate concepts. A farmer may need the bank to both link Aadhaar to the account and update the NPCI mapper; PFMS explicitly says it does not do the NPCI seeding.

## Source Catalog

| source_id | title | URL | type/tier | date published or updated | access date | exact locator used | limitations |
|---|---|---|---|---|---|---|---|
| S-PMK-301 | PM-KISAN Operational Guidelines, revised | https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf | Official scheme guideline, Tier 1 | Revised 2020-03-29 | 2026-08-18 | Sections 2, 3, 5.3, 6.1-6.4, 7.1-7.2, 9.2-9.4, 10.2-10.5 | Older than current eKYC/face-auth updates; state Aadhaar exemptions listed there should not be treated as current without later confirmation. |
| S-PMK-302 | PIB: 21st Instalment of PM-KISAN, Release ID 2191651 | https://www.pib.gov.in/PressReleasePage.aspx?lang=2&PRID=2191651&reg=3 | PIB / Ministry summary, Tier 1 | 2025-11-19 | 2026-08-18 | "About PM-KISAN", "Implementation and Monitoring", "Monitoring and Grievance Redressal", "Aadhar-Based Linkages", "PM KISAN Web Portal", "PM KISAN Mobile Application", "Facilitation Centres" | PIB summary, not a detailed operating manual. |
| S-PMK-303 | PM-KISAN official portal homepage, KYS, and grievance pages | https://www.pmkisan.gov.in/ ; https://pmkisan.gov.in/beneficiarystatus_new.aspx ; https://pmkisan.gov.in/grievance.aspx | Official portal, Tier 1 | Portal pages showed "Page Last Updated on: 17/02/2026" for KYS/grievance | 2026-08-18 | Homepage notice on mandatory eKYC and temporary withholding; KYS page title "Know Your Status PM Kisan"; grievance page "Query Form" with register/query status tabs | Public portal text only; no individual lookup performed. |
| S-PMK-304 | Lok Sabha answer AU259 on PM-KISAN 23rd installment | https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU259_ek6QhP.pdf | Parliament answer, Tier 1 | 2026-07-21 | 2026-08-18 | Answer parts (a), (d) and (e): 23rd installment; mandatory land seeding, eKYC, Aadhaar-bank linking; subsequent installment transfer after State verification | Question focused on Maharashtra but answer states scheme-level mandatory conditions. |
| S-PMK-305 | Lok Sabha answer AU448 on PM-KISAN beneficiaries | https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU448_DBxjVV.pdf | Parliament answer, Tier 1 | 2026-07-21 | 2026-08-18 | Answer part (b): land seeding, eKYC, Aadhaar-bank linking mandatory; part (c): total disbursement through 23 installments | Broad scheme answer; not a step-by-step recovery guide. |
| S-PMK-306 | PFMS FAQ | https://pfms.nic.in/Static/FAQs.aspx | Official PFMS FAQ, Tier 2 | Not stated on page | 2026-08-18 | Beneficiary Management Q13, Q19; E-Payment Q3-Q5, Q21-Q22 | PFMS FAQ is written for agencies, not directly for PM-KISAN beneficiaries. |
| S-PMK-307 | PFMS Validation / Payment / Rejection Remedies | https://pfms.nic.in/sitePages/doc/PFMS_Validation_Payment_Rejection_Remedies.pdf | Official PFMS remedy table, Tier 2 | Not stated in extracted text | 2026-08-18 | Sections "Validation of DBT Beneficiary (Aadhaar Based)", "Payment of DBT to Beneficiary (Account Based)", "Payment of DBT to Beneficiary (Aadhaar Based)" | Generic PFMS/DBT remedies; PM-KISAN-specific routing must still use PM-KISAN/state channels. |
| S-PMK-308 | DBT Bharat / NPCI APB System Standard Operating Procedure | https://dbtbharat.gov.in/data/dbt_payments/Standard-Operating-Procedure-of-Aadhaar-Payments-Bridge-(APB).pdf | DBT/NPCI APB SOP, Tier 2 | Version trail through 2021-02-17 | 2026-08-18 | Sections 1, 2, 3, 4, 6, 7, 9, 10, 11, 13, Annexure VII | Bank/NPCI operating document; not citizen UX copy. |
| S-PMK-309 | DBT Bharat: Step-by-step guide for getting Aadhaar Seeding | https://dbtbharat.gov.in/data/dbt_payments/Step-by-Step-guide-for-getting-Aadhaar-Seeding.pdf | DBT/NPCI public guide, Tier 2 | Not stated in extracted text | 2026-08-18 | Page 1 process flow; page 2 note distinguishing CBS linking and mapper update; mapper definition bullets | Generic DBT Aadhaar seeding guide, not PM-KISAN-specific. |
| S-PMK-310 | UIDAI Aadhaar Authentication and Offline Verification Regulations, 2021, clean copy | https://uidai.gov.in/images/The_Aadhaar_Authentication_and_Offline_Verifications_Regulations_2021-_Clean_copy-30122025.pdf | UIDAI regulation, Tier 2 | Updated 2025-12-15 | 2026-08-18 | Regulations 2, 3, 4, 5, 6, 7, 9-12, 14, 16, 16A, 16B, 17, 18 | Identity/authentication boundary; does not describe PM-KISAN payment rules. |
| S-PMK-311 | UIDAI Authentication Requesting Agency page | https://uidai.gov.in/en/ecosystem/authentication-ecosystem/authentication-requesting-agency.html | UIDAI public ecosystem page, Tier 2 | Not stated in search extract | 2026-08-18 | "Authentication User Agency", "Appointment of Requesting Entities" | Public explanatory page; regulations should control if inconsistent. |
| S-PMK-312 | PIB: Face Authentication for PM-KISAN | https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1947889 | PIB / Ministry answer, Tier 1 | 2023-08-11 | 2026-08-18 | Full release: app launched in Feb 2020, face-auth eKYC introduced in June 2023, digital consent, CSC access | Historical progress numbers are time-bound. |

## Claim Register

### C-PMK-301

- exact claim: PM-KISAN provides Rs. 6,000 per year to eligible landholding farmer families, released online directly into farmer bank accounts through DBT mode, subject to exclusions.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-301
- source URL/title: PM-KISAN Operational Guidelines, revised, https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf
- source type/tier: Official scheme guideline, Tier 1
- page/section/locator: Sections 1-2; exact phrase: "Rs.6000/- per year" and "online directly into the bank accounts ... under Direct Benefit Transfer mode"
- date published or updated: 2020-03-29
- access date: 2026-08-18
- limitations: Benefit and exclusions are scheme facts; payment recovery still depends on later validation and banking sources.
- contradiction status: No contradiction found.
- implementation consequence: Use DBT as the high-level payment model, but keep all payment state synthetic.

### C-PMK-302

- exact claim: Under PM-KISAN, a landholder farmer family is defined as husband, wife, and minor children owning cultivable land as per the concerned State/UT land records.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-301
- source URL/title: PM-KISAN Operational Guidelines, revised
- source type/tier: Official scheme guideline, Tier 1
- page/section/locator: Section 3, "Definition of farmer's family"
- date published or updated: 2020-03-29
- access date: 2026-08-18
- limitations: This memo does not research eligibility exclusions beyond their interaction with verification and payment recovery.
- contradiction status: No contradiction found.
- implementation consequence: Duplicate-family/physical-verification synthetic scenarios must model family as husband, wife, and minor children, not household in general.

### C-PMK-303

- exact claim: State/UT governments are responsible for identifying eligible landholder farmer families and preparing/maintaining beneficiary data that includes Aadhaar number, bank account details, and related fields.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-301
- source URL/title: PM-KISAN Operational Guidelines, revised
- source type/tier: Official scheme guideline, Tier 1
- page/section/locator: Sections 6.1 and 9.1-9.4
- date published or updated: 2020-03-29
- access date: 2026-08-18
- limitations: Later central digital infrastructure may add channels, but State/UT verification remains repeatedly cited.
- contradiction status: No contradiction found.
- implementation consequence: State/UT and local revenue/agriculture actor states should be explicit in the workflow model.

### C-PMK-304

- exact claim: The PM-KISAN portal is intended to provide a verified single source of truth for farmer details and a unified e-platform for transferring cash benefits into farmer bank accounts through PFMS integration.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-301
- source URL/title: PM-KISAN Operational Guidelines, revised
- source type/tier: Official scheme guideline, Tier 1
- page/section/locator: Section 9.2, portal objectives
- date published or updated: 2020-03-29
- access date: 2026-08-18
- limitations: "Single source of truth" is a system objective, not evidence that every field is citizen-visible.
- contradiction status: No contradiction found.
- implementation consequence: A mock status snapshot may combine eKYC, land, bank, and PFMS flags, but any claim about exact live fields needs a current official UI source.

### C-PMK-305

- exact claim: Land seeding, eKYC, and Aadhaar-bank account linking are mandatory PM-KISAN conditions for eligibility and receipt of benefits; benefits for eligible beneficiaries verified by States are transferred in subsequent installments.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-304, S-PMK-305
- source URL/title: Lok Sabha answers AU259 and AU448
- source type/tier: Parliament answer, Tier 1
- page/section/locator: AU259 answer parts (d) and (e); AU448 answer part (b)
- date published or updated: 2026-07-21
- access date: 2026-08-18
- limitations: AU259 is framed around Maharashtra, but the sentence states "Under the PM-KISAN Scheme"; details of exact status transitions are not described.
- contradiction status: Resolves older guideline ambiguity by giving current mandatory condition language.
- implementation consequence: Deterministic blocker rules can require all three prerequisites only when cited to this claim; do not invent sub-statuses.

### C-PMK-306

- exact claim: Current PM-KISAN official summary says benefits are provided to farmers whose land details are seeded in the PM-KISAN portal, whose bank accounts are seeded with Aadhaar, and whose eKYC is completed.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-302
- source URL/title: PIB: 21st Instalment of PM-KISAN
- source type/tier: PIB / Ministry summary, Tier 1
- page/section/locator: "About PM-KISAN", paragraph beginning "So far..."
- date published or updated: 2025-11-19
- access date: 2026-08-18
- limitations: Summary source, not full operational law.
- contradiction status: Consistent with 2026 Parliament answers.
- implementation consequence: Synthetic status cards should include the three prerequisite dimensions as separate flags: land, eKYC, Aadhaar-bank.

### C-PMK-307

- exact claim: Farmers can complete PM-KISAN eKYC through OTP-based eKYC, biometric-based eKYC, and face authentication-based eKYC.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-302, S-PMK-312, S-PMK-303
- source URL/title: PIB PM-KISAN release, PIB Face Authentication release, PM-KISAN portal homepage
- source type/tier: PIB/official portal, Tier 1
- page/section/locator: S-PMK-302 "Aadhar-Based Linkages"; S-PMK-312 full release; S-PMK-303 homepage eKYC notice
- date published or updated: 2025-11-19; 2023-08-11; portal updated 2026-02-17 for KYS/grievance pages
- access date: 2026-08-18
- limitations: Homepage notice prominently mentions OTP and CSC biometric; PIB adds mobile app face-auth details.
- contradiction status: No contradiction; source coverage evolved over time.
- implementation consequence: Recovery guidance can present three official eKYC routes, while explaining that prototype cannot perform eKYC.

### C-PMK-308

- exact claim: PM-KISAN face-authentication eKYC is performed through the PM-KISAN mobile app, requires digital consent before face scanning, and was introduced in June 2023.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-312
- source URL/title: PIB: Face Authentication for PM-KISAN, https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1947889
- source type/tier: PIB / Ministry answer, Tier 1
- page/section/locator: Release body; paragraphs beginning "The PM-KISAN mobile app was launched..." and "As part of the facial e-KYC process..."
- date published or updated: 2023-08-11
- access date: 2026-08-18
- limitations: Adoption numbers are historical and should not be reused as current.
- contradiction status: No contradiction found.
- implementation consequence: Demo copy may say "official face-auth route exists"; it must not simulate a real UIDAI face scan except as a mock.

### C-PMK-309

- exact claim: PM-KISAN official channels include the portal/mobile app/Kisan eMitra for checking eligibility status, and the portal exposes a "Know Your Status PM Kisan" page that requests registration number and sends OTP to the eKYC registered mobile number.
- class: OFFICIAL_FACT
- confidence: SUPPORTED
- source_id: S-PMK-303
- source URL/title: PM-KISAN official portal homepage and KYS page
- source type/tier: Official portal, Tier 1
- page/section/locator: Homepage notice requesting farmers to check KYS; KYS page title "Know Your Status PM Kisan" and text "OTP will be sent to your eKYC Registered Mobile Number"
- date published or updated: KYS page last updated 2026-02-17
- access date: 2026-08-18
- limitations: No live KYS result was queried, so exact post-login/status fields are not verified by this memo.
- contradiction status: No contradiction found.
- implementation consequence: Use KYS only as a documented citizen check channel; do not claim exact screen fields unless sourced elsewhere.

### C-PMK-310

- exact claim: PM-KISAN portal text says suspected exclusion cases such as land acquired after 01-02-2019 and multiple family members receiving benefits may have benefits temporarily withheld until physical verification is completed.
- class: OFFICIAL_FACT
- confidence: SUPPORTED
- source_id: S-PMK-303
- source URL/title: PM-KISAN official portal homepage
- source type/tier: Official portal, Tier 1
- page/section/locator: Homepage notice beginning "The Department has identified certain suspected cases..."
- date published or updated: Portal text observed 2026-08-18
- access date: 2026-08-18
- limitations: The portal gives examples, not an exhaustive list of suspected cases or verification workflow steps.
- contradiction status: No contradiction found.
- implementation consequence: Model "physical verification pending" as a separate blocker that cannot be resolved by eKYC or bank action alone.

### C-PMK-311

- exact claim: PM-KISAN guidelines require State and District grievance redressal monitoring committees for scheme implementation grievances, and grievances/complaints should preferably be disposed of within two weeks on merit.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-301
- source URL/title: PM-KISAN Operational Guidelines, revised
- source type/tier: Official scheme guideline, Tier 1
- page/section/locator: Section 7.2, "Review, Monitoring and Grievance Redressal Mechanism"
- date published or updated: 2020-03-29
- access date: 2026-08-18
- limitations: "Preferably within two weeks" is a target, not a guaranteed legal SLA.
- contradiction status: No contradiction found.
- implementation consequence: A grievance packet can cite two-week preference, but the app must not promise resolution.

### C-PMK-312

- exact claim: PM-KISAN also provides a portal query form where users can register a query or know query status, using registration number/mobile number fields.
- class: OFFICIAL_FACT
- confidence: SUPPORTED
- source_id: S-PMK-303
- source URL/title: PM-KISAN grievance page, https://pmkisan.gov.in/grievance.aspx
- source type/tier: Official portal, Tier 1
- page/section/locator: Page heading "Query Form"; tabs "Register Query" and "Know the Query Status"; fields "Registration Number" and "Mobile Number"
- date published or updated: Page last updated 2026-02-17
- access date: 2026-08-18
- limitations: No query was registered or tracked; field list is from public page only.
- contradiction status: No contradiction found.
- implementation consequence: Prototype can generate a grievance-ready packet, but filing/tracking remains outside the prototype.

### C-PMK-313

- exact claim: PM-KISAN DBT funds flow to beneficiary accounts through DAC&FW accredited bank, State/UT sponsoring banks, destination banks, and PFMS portal; destination banks can include scheduled banks, post offices, rural banks, cooperative banks, or other financial institutions.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-301
- source URL/title: PM-KISAN Operational Guidelines, revised
- source type/tier: Official scheme guideline, Tier 1
- page/section/locator: Section 10.4(a)
- date published or updated: 2020-03-29
- access date: 2026-08-18
- limitations: Current payment rails may have evolved, but PFMS/bank actors remain supported by later PIB and PFMS sources.
- contradiction status: No contradiction found.
- implementation consequence: Workflow actor model should separate PM-KISAN/state approval from PFMS/sponsoring bank/destination bank.

### C-PMK-314

- exact claim: PM-KISAN guidelines say failed/unsuccessful transactions are reported back by the banking system to DAC&FW, and details of failed transactions are made available to States/UTs for further verification and reprocessing.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-301
- source URL/title: PM-KISAN Operational Guidelines, revised
- source type/tier: Official scheme guideline, Tier 1
- page/section/locator: Section 10.4(b), Union Government steps IV-VI
- date published or updated: 2020-03-29
- access date: 2026-08-18
- limitations: This does not expose a direct citizen API or exact turnaround time.
- contradiction status: No contradiction found.
- implementation consequence: "PFMS/bank rejection" can route user to gather evidence and contact official PM-KISAN/state/bank channels, not to retry payment directly.

### C-PMK-315

- exact claim: PFMS states it does not carry out seeding of Aadhaar number with bank account at NPCI.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-306
- source URL/title: PFMS FAQ
- source type/tier: Official PFMS FAQ, Tier 2
- page/section/locator: Beneficiary Management Q13
- date published or updated: Not stated
- access date: 2026-08-18
- limitations: PFMS FAQ is general; not PM-KISAN-specific.
- contradiction status: No contradiction found.
- implementation consequence: Kisan Sahayak must never tell users that PFMS can fix NPCI seeding; route to bank branch/official bank channel.

### C-PMK-316

- exact claim: PFMS gives first priority to Aadhaar-based payment when Aadhaar and account details are available; if Aadhaar-based payment is rejected, the beneficiary becomes available for account-based payment in PFMS.
- class: OFFICIAL_FACT
- confidence: SUPPORTED
- source_id: S-PMK-306
- source URL/title: PFMS FAQ
- source type/tier: Official PFMS FAQ, Tier 2
- page/section/locator: Beneficiary Management Q19; E-Payment Q3-Q5 and Q21
- date published or updated: Not stated
- access date: 2026-08-18
- limitations: Generic PFMS behavior; PM-KISAN current mandatory Aadhaar-bank linking means this must not be turned into a farmer-facing assurance of account-payment fallback.
- contradiction status: Potential tension with PM-KISAN mandatory Aadhaar-bank linking; treat PFMS fallback as payment-system behavior, not PM-KISAN entitlement/recovery rule.
- implementation consequence: Use only in backend explanation notes and contradiction section, not as a recommended citizen action.

### C-PMK-317

- exact claim: APB uses Aadhaar as a financial address by mapping Aadhaar number to the Institution Identification Number (IIN) of the beneficiary bank; participating banks perform mapping and un-mapping in the NPCI mapper database.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-308
- source URL/title: DBT Bharat / NPCI APB System Standard Operating Procedure
- source type/tier: DBT/NPCI APB SOP, Tier 2
- page/section/locator: Section 1, "Background"
- date published or updated: Version trail through 2021-02-17
- access date: 2026-08-18
- limitations: Operating document, not consumer UI.
- contradiction status: No contradiction found.
- implementation consequence: Explain NPCI mapper as bank-to-Aadhaar routing metadata, not as a bank account number repository visible to the prototype.

### C-PMK-318

- exact claim: Aadhaar seeding for APB has two documented steps: verification/linking in the bank's core banking system (CBS), and seeding the Aadhaar number in the NPCI mapper.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-308, S-PMK-309
- source URL/title: APB SOP; DBT Bharat Aadhaar Seeding guide
- source type/tier: DBT/NPCI APB SOP and public guide, Tier 2
- page/section/locator: S-PMK-308 Section 1, "Seeding of Aadhaar numbers"; S-PMK-309 process note "By linking... the branch is not updating the mapper"
- date published or updated: S-PMK-308 version trail through 2021-02-17; S-PMK-309 date not stated
- access date: 2026-08-18
- limitations: Does not describe every bank's channel or timeline.
- contradiction status: No contradiction found.
- implementation consequence: Add a high-value recovery checklist item: "Ask bank for Aadhaar seeding with NPCI mapper, not only Aadhaar KYC update."

### C-PMK-319

- exact claim: Banks must obtain customer consent before updating Aadhaar in the NPCI mapper, and seeding must not be done merely because Aadhaar was submitted for KYC.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-308
- source URL/title: DBT Bharat / NPCI APB System Standard Operating Procedure
- source type/tier: DBT/NPCI APB SOP, Tier 2
- page/section/locator: Section 1 steps b-c and k; Section 2 "Written consent of the customer"
- date published or updated: Version trail through 2021-02-17
- access date: 2026-08-18
- limitations: Bank compliance at branch level may vary; public evidence here is normative.
- contradiction status: No contradiction found.
- implementation consequence: Bank task packets should include "signed consent/acknowledgement" as evidence, not just "Aadhaar submitted."

### C-PMK-320

- exact claim: If two banks seed the same Aadhaar, the NPCI mapper uses the latest mapping, and subsidies are routed to that latest mapped bank.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-308
- source URL/title: DBT Bharat / NPCI APB System Standard Operating Procedure
- source type/tier: DBT/NPCI APB SOP, Tier 2
- page/section/locator: Section 1 note (a) and Section 7 "Mapper Design"
- date published or updated: Version trail through 2021-02-17
- access date: 2026-08-18
- limitations: Exact citizen visibility of "latest mandate" depends on bank/NPCI channels.
- contradiction status: No contradiction found.
- implementation consequence: Citizen-visible symptom may be "payment went to another bank account"; recovery should ask user to check other owned accounts, not infer fraud.

### C-PMK-321

- exact claim: APB return/reject reasons include account closed, KYC documents pending, account inoperative/dormant, account blocked/frozen, Aadhaar number not mapped to account number, invalid account type, invalid Aadhaar format, Aadhaar de-seeded, and Aadhaar mapping not existing/not mapped to IIN.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-308
- source URL/title: DBT Bharat / NPCI APB System Standard Operating Procedure
- source type/tier: DBT/NPCI APB SOP, Tier 2
- page/section/locator: Section 13 "Return analysis and corrective action"; Annexure VII
- date published or updated: Version trail through 2021-02-17
- access date: 2026-08-18
- limitations: Return code surface may not be shown directly to farmers in PM-KISAN KYS.
- contradiction status: No contradiction found.
- implementation consequence: Use these as internal mock failure reasons only when labeled as synthetic/PFMS/APB-inspired, not as official PM-KISAN KYS messages.

### C-PMK-322

- exact claim: PFMS remedy guidance says beneficiaries with Aadhaar de-seeded, UID disabled for DBT, or Aadhaar not seeded in NPCI should contact their bank branch for Aadhaar seeding and ask the bank to update the same on NPCI mapper; invalid bank/account details should be provided to the scheme owner department.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-307
- source URL/title: PFMS Validation / Payment / Rejection Remedies
- source type/tier: Official PFMS remedy table, Tier 2
- page/section/locator: Sections "Validation of DBT Beneficiary (Aadhaar Based)" and "Payment of DBT to Beneficiary (Aadhaar Based)"
- date published or updated: Not stated
- access date: 2026-08-18
- limitations: Generic PFMS document; PM-KISAN implementation may require State/PM-KISAN channel to update scheme records.
- contradiction status: No contradiction found.
- implementation consequence: Recovery path should split "bank/NPCI mapper fix" from "scheme owner record update."

### C-PMK-323

- exact claim: UIDAI defines e-KYC authentication as biometric and/or OTP plus Aadhaar submitted with consent through a requesting entity, matched against CIDR, with a digitally signed e-KYC data response; a KUA is an AUA that uses UIDAI e-KYC authentication facility.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-310
- source URL/title: UIDAI Aadhaar Authentication and Offline Verification Regulations, 2021
- source type/tier: UIDAI regulation, Tier 2
- page/section/locator: Regulation 2(1)(j), 2(1)(l), 3, 4
- date published or updated: Updated 2025-12-15
- access date: 2026-08-18
- limitations: UIDAI framework; PM-KISAN app/officer/CSC implementation details are not fully described in this source.
- contradiction status: No contradiction found.
- implementation consequence: Prototype cannot perform eKYC unless future production integration is formally authorized; use mock eKYC results only.

### C-PMK-324

- exact claim: UIDAI requires requesting entities/OVSEs to inform Aadhaar holders about information shared, uses, alternatives, and to obtain consent before authentication or offline verification; consent should be maintained in prescribed logs/records.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-310
- source URL/title: UIDAI Aadhaar Authentication and Offline Verification Regulations, 2021
- source type/tier: UIDAI regulation, Tier 2
- page/section/locator: Regulations 5 and 6
- date published or updated: Updated 2025-12-15
- access date: 2026-08-18
- limitations: Does not eliminate PM-KISAN's scheme-specific Aadhaar requirements.
- contradiction status: No contradiction found.
- implementation consequence: UX copy must refuse real Aadhaar/OTP and explain why production eKYC is future/authorized only.

### C-PMK-325

- exact claim: UIDAI regulations require authentication requests to be sent by requesting entities electronically under UIDAI specifications, via CIDR/ASA flow; appointment of requesting entities requires application, eligibility, verification, and agreements with UIDAI.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-310, S-PMK-311
- source URL/title: UIDAI regulations; UIDAI Authentication Requesting Agency page
- source type/tier: UIDAI regulation/page, Tier 2
- page/section/locator: S-PMK-310 Regulations 9 and 12; S-PMK-311 sections "Authentication User Agency" and "Appointment of Requesting Entities"
- date published or updated: S-PMK-310 updated 2025-12-15; S-PMK-311 date not stated
- access date: 2026-08-18
- limitations: High-level integration boundary; actual onboarding steps may require current UIDAI materials.
- contradiction status: No contradiction found.
- implementation consequence: Mark Aadhaar/eKYC integration as `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`; no direct UIDAI calls in hackathon build.

### C-PMK-326

- exact claim: UIDAI says authentication failures should be communicated in clear and precise language with reasons such as Aadhaar cancelled, deactivated, locked, omitted, suspended, or biometrics locked.
- class: OFFICIAL_FACT
- confidence: VERIFIED
- source_id: S-PMK-310
- source URL/title: UIDAI Aadhaar Authentication and Offline Verification Regulations, 2021
- source type/tier: UIDAI regulation, Tier 2
- page/section/locator: Regulation 10(3)-(4)
- date published or updated: Updated 2025-12-15
- access date: 2026-08-18
- limitations: This is a UIDAI authentication UX rule; PM-KISAN KYS may not expose all these reasons.
- contradiction status: No contradiction found.
- implementation consequence: In synthetic eKYC failure scenarios, separate Aadhaar/biometric lock reasons from PM-KISAN bank or land blockers.

### C-PMK-327

- exact claim: A PM-KISAN recovery assistant can recommend official next-action categories only at the level supported by sources: complete eKYC through official routes, check KYS, contact bank for Aadhaar/NPCI mapper seeding, contact scheme/state channels for record correction/reprocessing, or prepare a grievance/query packet.
- class: INFERENCE
- confidence: SUPPORTED
- source_id: S-PMK-301 through S-PMK-312
- source URL/title: Combined official sources listed in Source Catalog
- source type/tier: Tier 1 and Tier 2
- page/section/locator: Derived from PM-KISAN prerequisites, KYS/grievance pages, PFMS remedies, APB SOP, UIDAI boundary rules
- date published or updated: Multiple
- access date: 2026-08-18
- limitations: This is a product synthesis; exact action depends on the actual official status and local/state process.
- contradiction status: No contradiction, but must stay advisory.
- implementation consequence: Use as a design rule only with confidence labels and explicit "confirm on official channel" copy.

## Reusable Concept Model

### Dependency Chain

Use this as the canonical PM-KISAN payment dependency chain for later files:

```text
Beneficiary identity and family/land basis
  -> State/UT beneficiary data and land seeding
  -> Aadhaar/eKYC completion
  -> Aadhaar-bank account linking and NPCI mapper
  -> State/UT verification and FTO/payment preparation
  -> PFMS plus sponsoring/destination bank processing
  -> beneficiary account credit or rejection
  -> state/PM-KISAN grievance/reprocessing if unresolved
```

Do not encode hidden internal transitions between these nodes unless a later source directly documents them.

### Responsible Actors

| actor | documented responsibility | source IDs | implementation use |
|---|---|---|---|
| Farmer/beneficiary | Provide required information, complete official eKYC route, provide bank/Aadhaar/account details, submit bank consent for DBT mapping, check KYS/query channels | S-PMK-301, S-PMK-302, S-PMK-303, S-PMK-308, S-PMK-309 | "You can do" tasks and evidence checklist |
| State/UT government and local officials | Identify eligible beneficiaries, maintain beneficiary records, verify/certify lists, ensure correctness, reconcile wrong/incomplete bank details, update land-related records, operate grievance committees | S-PMK-301, S-PMK-304, S-PMK-305 | "State/revenue/agriculture office" tasks |
| CSC/VLE and authorized users | Facilitate registration/eKYC and mandatory requirements; biometric-based eKYC and official facilitation | S-PMK-302, S-PMK-303, S-PMK-312 | Assisted eKYC route; fee/trust guard in later files |
| PM-KISAN portal/mobile app/Kisan eMitra | KYS/status access, self-registration, benefit tracking, eKYC route, query/grievance access, farmer information | S-PMK-302, S-PMK-303, S-PMK-312 | Official channel references; no automation |
| DAC&FW / PM-KISAN program division | Central scheme implementation, sanction on basis of State FTOs, receipt of banking success/failure reports | S-PMK-301 | Central actor in synthetic state machine |
| PFMS | Payment platform and beneficiary/payment validation rails; does not perform NPCI Aadhaar seeding | S-PMK-306, S-PMK-307 | Payment boundary; no direct citizen fix for mapper |
| Sponsoring bank | State/department payment bank integrated with portal/PFMS; transmits funds/handles APB files | S-PMK-301, S-PMK-308 | Payment processing actor |
| Destination bank / beneficiary bank | Holds beneficiary account; links Aadhaar in CBS; updates NPCI mapper; handles KYC/account status, seeding/deseeding/reseeding, customer communication | S-PMK-308, S-PMK-309 | Bank branch task route |
| NPCI/APB | Maintains mapper/APB rails and routes Aadhaar-based DBT according to bank mapping | S-PMK-308, S-PMK-309 | Conceptual routing actor; not a direct citizen-editable system |
| UIDAI / Aadhaar ecosystem | Aadhaar authentication/eKYC framework, requesting entity/KUA/AUA authorization, consent and failure-reason rules | S-PMK-310, S-PMK-311 | Safety boundary and eKYC mock constraint |

## Citizen-Visible Symptoms and Documented Recovery Paths

Use this table for files 05, 06, 12, 13, 18, and 30. Treat "recovery path" as advisory next action, not a guaranteed fix.

| symptom label | what the user may say or see | supported diagnosis category | documented recovery path | source IDs | confidence | limitations |
|---|---|---|---|---|---|---|
| `PMK-F_EKYC_NOT_DONE` | "eKYC not done", "eKYC pending", payment stopped after mandatory eKYC | eKYC prerequisite incomplete | Complete eKYC through official OTP, biometric/CSC, or face-auth app route; use only official PM-KISAN/CSC/mobile app paths | S-PMK-302, S-PMK-303, S-PMK-312 | VERIFIED | Exact error reason for failed eKYC may be Aadhaar/auth/device-specific and not visible in KYS. |
| `PMK-F_AADHAAR_AUTH_FAILURE` | OTP/biometric/face eKYC fails; Aadhaar locked/deactivated/biometrics locked message in synthetic flow | UIDAI authentication prerequisite issue | In prototype, explain possible source categories and direct user to official UIDAI/PM-KISAN route; do not troubleshoot real Aadhaar | S-PMK-310 | VERIFIED for categories; TENTATIVE for PM-KISAN UI visibility | UIDAI source lists auth failure reasons; PM-KISAN may not expose all. |
| `PMK-F_AADHAAR_BANK_NOT_LINKED` | "Aadhaar-bank linking not done", "Aadhaar seeding pending", DBT account not enabled | Aadhaar-bank/NPCI mapper dependency | Visit beneficiary bank branch or official bank channel; submit Aadhaar seeding consent; ask bank to link Aadhaar in CBS and update NPCI mapper; retain acknowledgement | S-PMK-307, S-PMK-308, S-PMK-309 | VERIFIED | Bank-specific online/ATM channels vary; do not claim universal channel. |
| `PMK-F_MAPPER_CBS_MISMATCH` | Bank says Aadhaar is linked, but DBT still fails or mapper says not updated | CBS linked but NPCI mapper not updated/reconciled | Ask bank specifically to verify NPCI mapper status and reseed/update if needed; request rejection reason/acknowledgement | S-PMK-308, S-PMK-309 | VERIFIED | Citizen may not see mapper status directly unless bank exposes it. |
| `PMK-F_PAYMENT_TO_OTHER_BANK` | Benefit not visible in expected account after changing/opening another account | Latest bank mapping may route DBT to another account | Check other owned bank accounts; ask current bank about latest NPCI mapping/mandate; request mapper change only with informed consent | S-PMK-308, S-PMK-309 | VERIFIED concept; SUPPORTED symptom | Do not imply money is lost or fraud occurred without evidence. |
| `PMK-F_ACCOUNT_REJECTED` | "Payment failed", "invalid account", closed/frozen/inoperative/dormant account, KYC pending | Destination bank/account rejection | Contact bank branch for account/KYC/account status; provide valid bank account details to scheme owner/PM-KISAN/state channel where required | S-PMK-307, S-PMK-308 | VERIFIED | Exact PM-KISAN process for updating bank details may be state/channel-specific. |
| `PMK-F_LAND_SEEDING_PENDING` | "land seeding no", land record not linked, new mutation/inheritance issue | State/land-record dependency | Use official PM-KISAN KYS/status; follow State/revenue/agriculture office correction path; prepare land evidence and scheme query if eligible but excluded | S-PMK-301, S-PMK-302, S-PMK-304, S-PMK-305 | VERIFIED for dependency; TENTATIVE for exact local recovery | State land correction procedures vary and are outside this memo. |
| `PMK-F_PHYSICAL_VERIFICATION_PENDING` | Benefit temporarily withheld for suspected exclusion or duplicate-family/after-cutoff land case | State/department physical verification | Check KYS/PM-KISAN/mobile app/Kisan eMitra; prepare eligibility/land/family evidence; wait for or follow official State verification process; use grievance/query if unresolved | S-PMK-303, S-PMK-301 | SUPPORTED | Portal examples are not exhaustive; do not decide eligibility. |
| `PMK-F_STATE_VERIFICATION_PENDING` | Registered but not approved, self-registration pending, State verification pending | State/UT verification not complete | Direct to PM-KISAN KYS/query and local State/UT agriculture/revenue office; prepare documents; no prototype submission | S-PMK-301, S-PMK-302 | SUPPORTED | Exact status labels may vary. |
| `PMK-F_PAYMENT_REPORTED_FAILED` | Installment not credited after status/payment attempt | Banking/PFMS failure or returned transaction | Prepare evidence packet; official process reports failed transactions to DAC&FW and States for verification/reprocessing; user may contact PM-KISAN/state/bank based on reason | S-PMK-301, S-PMK-307, S-PMK-308 | VERIFIED for back-office reporting; SUPPORTED for citizen route | No direct citizen PFMS remediation path is documented for PM-KISAN in sources read. |
| `PMK-F_QUERY_GRIEVANCE_READY` | User has tried required official actions but still no payment | Grievance/query escalation | Use PM-KISAN query form or relevant grievance channels; cite two-week preferred disposal from guidelines but do not promise resolution | S-PMK-301, S-PMK-302, S-PMK-303 | VERIFIED | Query fields observed publicly; no live query filed. |

## PFMS, NPCI, and Bank Boundary Notes

PFMS is a payment and validation platform in this context, not the actor that links a farmer's Aadhaar to a bank account in NPCI. PFMS FAQ explicitly says it does not carry out seeding of Aadhaar number with bank account at NPCI (C-PMK-315).

NPCI/APB mapper is best explained as "the banking route for Aadhaar-based DBT". It maps an Aadhaar number to the IIN of a bank; the public DBT/NPCI sources say banks update or remove mapper entries and NPCI does not update mapper records on its own for a customer request (C-PMK-317, C-PMK-318).

The most product-relevant phrase for bank visits is:

```text
Ask the bank to seed Aadhaar with your bank account and update the same on NPCI mapper.
```

This phrasing is directly supported by PFMS rejection-remedy language (C-PMK-322). Keep it in checklists, task titles, and grievance drafts.

Do not tell the farmer to contact NPCI directly as the normal fix path. Public DBT guidance says the mapper update/removal activity can be performed only by banks, and if a customer approaches NPCI for grievance redressal, NPCI has to reach out to the concerned bank teams.

## eKYC and Aadhaar Boundary Notes

Production Aadhaar authentication/eKYC is a regulated ecosystem. UIDAI regulations define requesting entities, AUAs, KUAs, ASAs, consent, technical specifications, devices, logs, and restrictions. For Kisan Sahayak:

- Do not collect real Aadhaar numbers.
- Do not ask for OTPs.
- Do not run real face/biometric authentication.
- Do not call UIDAI, PM-KISAN, or any government endpoint.
- Show eKYC status only from synthetic fixtures.
- If using document/status OCR in the demo, redact or reject Aadhaar-like strings.

Suggested refusal copy:

```text
I cannot take your Aadhaar number, OTP, or bank details here. This demo uses synthetic data only. To complete real PM-KISAN eKYC, use the official PM-KISAN portal, PM-KISAN mobile app, or authorized CSC/official channel.
```

## Contradictions and Reconciliation

### General DBT Aadhaar vs PM-KISAN Aadhaar

- S-PMK-306/PFMS DBT FAQ language says Aadhaar is not mandatory for DBT generally, though desirable.
- S-PMK-302, S-PMK-304, and S-PMK-305 say PM-KISAN benefits depend on land details/land seeding, eKYC, and Aadhaar-bank linking.
- reconciliation: Do not generalize general DBT rules to PM-KISAN. For PM-KISAN product rules, use PM-KISAN/Parliament sources as controlling.

### PFMS Account-Based Fallback vs PM-KISAN Mandatory Conditions

- S-PMK-306 says PFMS prioritizes Aadhaar-based payment and can make a beneficiary available for account-based payment after Aadhaar-based rejection.
- PM-KISAN current official sources make Aadhaar-bank linking mandatory for receiving PM-KISAN benefits.
- reconciliation: Treat PFMS fallback as generic payment infrastructure behavior. Do not tell a farmer that PM-KISAN will necessarily pay account-based if Aadhaar mapping fails.

### Operational Guidelines Age

- S-PMK-301 contains 2020-era language including time-limited Aadhaar exemptions for certain states.
- Later sources through 2025-2026 state current mandatory prerequisites.
- reconciliation: Use S-PMK-301 for structural workflow, actors, grievance committees, PFMS flow, failed-transaction reporting, and historical methodology. Use S-PMK-302/S-PMK-304/S-PMK-305 for current mandatory prerequisite language.

### eKYC Modes

- PM-KISAN homepage snippets prominently state OTP eKYC and CSC biometric eKYC.
- PIB later/current summaries include face-authentication based eKYC through the PM-KISAN mobile app.
- reconciliation: Include all three modes with source IDs; do not imply every farmer can successfully use every mode.

## Later File Reuse Map

### For File 03

Reusable section title: "eKYC, Aadhaar, Bank, and DBT Preconditions"

Key claims to reuse:

- C-PMK-305: land seeding, eKYC, Aadhaar-bank linking mandatory.
- C-PMK-306: benefits provided when land details seeded, bank account Aadhaar-seeded, and eKYC complete.
- C-PMK-307/C-PMK-308: three official eKYC routes, including face-auth app.
- C-PMK-315/C-PMK-318: PFMS does not seed; CBS linking and NPCI mapper update are distinct.

Suggested text:

```text
PM-KISAN recovery should treat eKYC, land seeding, and Aadhaar-bank/NPCI mapper status as separate prerequisites. A farmer may need a CSC/mobile eKYC route, a State/revenue land-record route, and a bank-branch NPCI mapper route; completing one does not prove the others are complete.
```

### For File 05

Reusable section title: "Failure Taxonomy"

Use the symptom table above as the seed taxonomy:

- `PMK-F_EKYC_NOT_DONE`
- `PMK-F_AADHAAR_AUTH_FAILURE`
- `PMK-F_AADHAAR_BANK_NOT_LINKED`
- `PMK-F_MAPPER_CBS_MISMATCH`
- `PMK-F_PAYMENT_TO_OTHER_BANK`
- `PMK-F_ACCOUNT_REJECTED`
- `PMK-F_LAND_SEEDING_PENDING`
- `PMK-F_PHYSICAL_VERIFICATION_PENDING`
- `PMK-F_STATE_VERIFICATION_PENDING`
- `PMK-F_PAYMENT_REPORTED_FAILED`
- `PMK-F_QUERY_GRIEVANCE_READY`

Do not include exact APB return codes in citizen copy unless the synthetic status explicitly labels them as mocked.

### For File 06

Reusable section title: "Actor-State Responsibility Matrix"

Use the Responsible Actors table. Critical distinction:

- PM-KISAN/state actor owns eligibility/records/grievance/reprocessing.
- Bank owns Aadhaar-bank CBS and NPCI mapper actions.
- PFMS facilitates validation/payment and reports status but does not seed Aadhaar at NPCI.
- UIDAI/AUA/KUA ecosystem owns authentication/eKYC rails; prototype cannot integrate.

### For File 12

Reusable section title: "Citizen UX Copy and Guardrails"

Recommended plain-language phrases:

- "Your PM-KISAN payment can stop because one of three official prerequisites is incomplete: eKYC, land record seeding, or Aadhaar-bank linking."
- "Bank Aadhaar KYC and NPCI mapper update are not always the same. Ask the bank specifically for DBT/NPCI mapper seeding."
- "This app cannot complete real eKYC. Use the official PM-KISAN portal, PM-KISAN mobile app, or authorized CSC route."
- "If your case is marked for physical verification, eKYC or bank update alone may not release it. Check KYS and follow the State/official verification route."

Required unsafe-copy blocks:

- Do not say "We will fix your PM-KISAN payment."
- Do not say "Enter Aadhaar to verify."
- Do not say "PFMS will update NPCI mapper."
- Do not say "You are eligible/ineligible."

### For File 13

Reusable section title: "Synthetic Personas and Mock Statuses"

Safe synthetic personas:

1. `SYNTH-PMK-031`: eKYC incomplete, land seeded yes, Aadhaar-bank linked yes.
2. `SYNTH-PMK-032`: eKYC complete, land seeded yes, Aadhaar-bank/NPCI mapper not updated.
3. `SYNTH-PMK-033`: eKYC complete, Aadhaar-bank linked yes, land seeding pending.
4. `SYNTH-PMK-034`: suspected duplicate-family case, payment temporarily withheld pending physical verification.
5. `SYNTH-PMK-035`: payment attempted but mock APB return reason "account closed" or "KYC documents pending."
6. `SYNTH-PMK-036`: latest NPCI mapper points to a different owned bank, payment not visible in expected account.

All persona fields must use obviously fake identifiers and visible "SYNTHETIC DEMO DATA" labels.

### For File 18

Reusable section title: "Grievance and Evidence Packet"

Grievance packet fields supported by research:

- PM-KISAN registration reference, masked/synthetic only in demo.
- KYS/status snapshot date.
- eKYC route attempted, if any.
- Land seeding/status note.
- Bank/NPCI mapper task evidence, including bank acknowledgement if available.
- Payment installment period and whether credit is missing/returned in synthetic status.
- Requested action: verify prerequisite status, correct scheme record, reprocess failed payment, or advise next official step.

Do not auto-file. Generate a draft for user review and official submission only.

### For File 28

Reusable section title: "Security, Privacy, and Aadhaar Safety"

Safety rules:

- Reject real Aadhaar, OTP, bank account, IFSC plus account combinations, and payment identifiers in free text.
- Redact Aadhaar-like 12-digit patterns in uploaded synthetic screenshots.
- Store only synthetic or masked fields.
- Ground all eligibility/payment advice in claim IDs.
- Make every eKYC/bank/PFMS integration label explicit: `MOCKED` or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- Do not preserve raw document uploads in demo unless synthetic.

### For File 30

Reusable section title: "Build-Ready Deterministic Rules"

Rules eligible for deterministic use after reviewer approval:

```text
IF eKYCStatus = NOT_DONE
THEN create task: Complete PM-KISAN eKYC through official OTP, biometric/CSC, or face-auth app route.
Trace: C-PMK-305, C-PMK-307, C-PMK-308.

IF aadhaarBankStatus = NOT_LINKED_OR_MAPPER_PENDING
THEN create task: Contact bank for Aadhaar seeding with bank account and NPCI mapper update.
Trace: C-PMK-315, C-PMK-318, C-PMK-322.

IF landSeedingStatus = PENDING
THEN create task: Follow PM-KISAN/State land-record verification route; prepare land evidence.
Trace: C-PMK-303, C-PMK-305, C-PMK-306.

IF physicalVerificationStatus = PENDING
THEN create task: Check KYS and prepare eligibility/family/land evidence; do not route to bank/eKYC as sole fix.
Trace: C-PMK-310.

IF paymentFailureReason in [ACCOUNT_CLOSED, KYC_PENDING, ACCOUNT_FROZEN, ACCOUNT_INOPERATIVE]
THEN create bank task and scheme-owner update task, both advisory.
Trace: C-PMK-321, C-PMK-322.
```

Rules that must remain non-deterministic/advisory:

- Whether a real farmer is officially eligible.
- Whether a real installment will be restored.
- Whether PM-KISAN will use account-based fallback after Aadhaar payment rejection.
- Whether the user's actual NPCI mapper currently points to a particular bank.
- Whether physical verification will clear a suspected exclusion case.

## Limitations

This memo did not inspect any authenticated PM-KISAN, PFMS, NPCI, bank, CSC, UIDAI, or government dashboard. It does not know the exact live KYS fields after OTP, the current state-wise land correction procedures, bank-specific Aadhaar seeding channels, or internal PM-KISAN/PFMS APIs.

The research supports a recovery assistant and synthetic state machine. It does not support a production status checker, eKYC gateway, PM-KISAN API adapter, NPCI mapper lookup, PFMS tracker, beneficiary lookup, or automated grievance submitter.

## Hard Product Boundaries

- No forms submitted.
- No beneficiary lookup.
- No login.
- No government APIs.
- No scraping.
- No live status checks.
- No real Aadhaar, OTP, bank, beneficiary, payment, or registration data.
- No official-looking endorsement.
- No deterministic eligibility decisions.

