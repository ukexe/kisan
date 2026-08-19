# PM-KISAN Citizen Journey

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

This file converts the official PM-KISAN domain model into citizen-facing journey states for a Kisan Sahayak prototype. It is based only on passive official-source reading. It does not authorize live PM-KISAN portal use, beneficiary lookup, login, form submission, eKYC, government API access, scraping, real grievance filing, or collection of real PII.

Primary source map: see `03_PMKISAN_DOMAIN_MODEL.md` for full source records `S-PMK-001` through `S-PMK-014` and claim records `C-PMK-001` through `C-PMK-027`.

Implementation note: this file includes some early journey shorthand for failure categories. For build implementation, `05_PMKISAN_STATE_MACHINE.md` and `06_FAILURE_MODE_DATABASE.md` are controlling for canonical failure IDs, state enums, and alias mapping. Do not import failure IDs from this file without checking those two files.

## Journey Principles

- Kisan Sahayak is a recovery assistant, not an eligibility authority. It can explain official concepts such as land seeding, eKYC, Aadhaar-based payment, State verification, PFMS/FTO, and PM-KISAN query/grievance channels using citations [C-PMK-017, C-PMK-022, C-PMK-023 | VERIFIED].
- Every workflow must be based on synthetic records and visibly labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- The official action remains outside the prototype: registration, eKYC, Aadhaar authentication, bank/Aadhaar linking, land-record correction, beneficiary verification, payment processing, and grievance filing are not performed by Kisan Sahayak.
- The user-facing promise is "understand the likely blocker and prepare the next action", not "get payment released".

## Citizen Roles

- `FARMER_OR_FAMILY_HELPER`: a farmer or helper trying to understand a PM-KISAN registration/payment issue. No real identifiers are collected.
- `CSC_OR_ASSISTED_HELPER`: a Common Service Centre or assisted-access helper in the real world. In the prototype this appears only as an offline task actor because CSCs are official facilitation channels for registration/eKYC [C-PMK-018, C-PMK-019 | S-PMK-003 | VERIFIED].
- `STATE_OR_LOCAL_OFFICE`: State/UT agriculture, revenue, block/tehsil/taluka, district, or nodal actors who verify beneficiaries, land records, and correction workflows [C-PMK-006, C-PMK-007 | S-PMK-001 | VERIFIED].
- `BANK_OR_PAYMENT_ACTOR`: bank/PFMS/sponsoring/destination bank actors involved in payment transfer and failed transaction verification/reprocessing [C-PMK-016 | S-PMK-001 | VERIFIED].
- `OFFICIAL_GRIEVANCE_CHANNEL`: PM-KISAN query page, State/District grievance monitoring, and CPGRAMS concepts [C-PMK-022, C-PMK-023 | S-PMK-001, S-PMK-003, S-PMK-010 | VERIFIED].

## Canonical Citizen Journey

### 1. Awareness and Eligibility Framing

Citizen question: "Am I the kind of farmer family PM-KISAN is for?"

Official model:

- PM-KISAN provides income support to landholding farmer families with cultivable land, subject to exclusions [C-PMK-001, C-PMK-003, C-PMK-009, C-PMK-010 | VERIFIED].
- The annual benefit is Rs. 6,000 in three equal installments of Rs. 2,000 [C-PMK-004 | VERIFIED].
- The scheme is not crop insurance, loan waiver, compensation, or a private benefit service [C-PMK-002 | VERIFIED].

Kisan Sahayak prototype behavior:

- Show a plain-language explanation with citations.
- Ask only non-sensitive synthetic scenario questions, such as "Is this a demo case about land seeding, eKYC, bank/Aadhaar payment, or registration?"
- Refuse to collect Aadhaar number, bank account number, OTP, login credentials, real registration number, or beneficiary identity.

Outcome states:

- `KS_CASE_ELIGIBILITY_EXPLAINED`
- `KS_CASE_NEEDS_OFFICIAL_CONFIRMATION`

Confidence: VERIFIED for the official scheme framing; TENTATIVE for any user-specific conclusion because no real verification is performed.

### 2. New Farmer Registration Journey

Citizen question: "How does a farmer get included?"

Official model:

- Farmers can self-register through PM-KISAN portal/mobile app and CSCs; applications are approved by concerned States/UTs after verification [C-PMK-019 | S-PMK-003, S-PMK-014 | VERIFIED].
- The official new farmer registration form exposes Rural/Urban Farmer Registration, Aadhaar number, mobile number, State selection, CAPTCHA, and an Aadhaar-authentication notice [C-PMK-020 | S-PMK-013 | VERIFIED].
- State/UT Governments identify beneficiaries, verify/upload correct data, and use land records for beneficiary identification [C-PMK-006, C-PMK-007 | VERIFIED].

Synthetic state flow:

```text
PMK_LIFECYCLE_NOT_REGISTERED
  -> PMK_LIFECYCLE_REGISTRATION_STARTED
  -> PMK_LIFECYCLE_PENDING_STATE_VERIFICATION
  -> PMK_LIFECYCLE_BENEFICIARY_UPLOADED
```

User-facing tasks:

- Prepare a non-sensitive checklist of expected official concepts: landholding/cultivable land proof, State/UT land-record consistency, self-declaration awareness, bank/Aadhaar/eKYC prerequisites.
- Tell the user that actual registration must happen on official channels or through authorized assistance.
- Explain that State/UT verification is required before benefit processing.

Do not:

- Link directly into live form automation.
- Autofill or submit the official registration form.
- Ask for Aadhaar, OTP, bank details, real land documents, or registration numbers.

Confidence: VERIFIED for journey concepts; TENTATIVE for exact current on-screen steps because the official form may change.

### 3. Know Your Status / Status Understanding Journey

Citizen question: "My installment stopped. What does my status mean?"

Official model:

- Official PM-KISAN material exposes "Know Your Status" as a citizen-facing status concept [C-PMK-020 | S-PMK-002 | VERIFIED].
- The official ecosystem includes status tracking through portal/mobile app and Kisan-eMitra [C-PMK-020, C-PMK-024 | S-PMK-003, S-PMK-004 | SUPPORTED].
- Mandatory benefit gates include land seeding, Aadhaar-based payment/linking, and eKYC [C-PMK-017 | VERIFIED].

Synthetic state flow:

```text
PMK_LIFECYCLE_BENEFICIARY_UPLOADED
  -> PMK_LIFECYCLE_LAND_SEEDING_PENDING
  -> PMK_LIFECYCLE_EKYC_PENDING
  -> PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING
  -> PMK_LIFECYCLE_PAYMENT_PROCESSING
  -> PMK_LIFECYCLE_PAYMENT_CREDITED
```

Kisan Sahayak prototype behavior:

- Accept only synthetic status snippets or prebuilt demo records.
- Classify blockers into official-source-backed categories: land seeding, eKYC, Aadhaar-based payment/bank linking, State verification, physical verification, payment processing/failure, grievance/query needed.
- Explain why the status is not a final eligibility decision unless an official source says so.

Failure IDs:

- `PMK-F001`: eKYC pending or incomplete [C-PMK-017, C-PMK-018 | VERIFIED].
- `PMK-F002`: land seeding pending or land details not seeded in PM-KISAN [C-PMK-017 | VERIFIED].
- `PMK-F003`: Aadhaar-based payment/bank linking pending [C-PMK-017 | VERIFIED].
- `PMK-F004`: State/UT verification or beneficiary approval pending [C-PMK-006, C-PMK-019 | VERIFIED].
- `PMK-F005`: suspected exclusion or duplicate/post-01.02.2019 land-acquisition physical verification pending [C-PMK-008 | SUPPORTED].
- `PMK-F006`: payment failed/unsuccessful transaction requiring verification/reprocessing [C-PMK-016 | VERIFIED].
- `PMK-F007`: grievance/query packet needed after unresolved status [C-PMK-022, C-PMK-023 | VERIFIED].

Explicit gap: public official sources reviewed do not publish a full status-code-to-next-action dictionary [G-PMK-001 | VERIFIED gap]. Synthetic mappings beyond the categories above must be labeled INFERENCE.

### 4. eKYC Recovery Journey

Citizen question: "My eKYC is not done or not accepted."

Official model:

- eKYC is mandatory for PM-KISAN registered farmers [C-PMK-017 | VERIFIED].
- OTP-based eKYC is available on the PM-KISAN portal, biometric eKYC can be done through CSCs, and PIB material also describes face-authentication eKYC via the mobile app [C-PMK-018 | VERIFIED].
- Department of Posts/India Post Payments Bank support for linking/updating mobile number with Aadhaar is mentioned by PIB as assistance for completing eKYC [C-PMK-018 | S-PMK-003 | VERIFIED].

Synthetic state flow:

```text
PMK_LIFECYCLE_EKYC_PENDING
  -> KS_CASE_TASKS_CREATED
  -> KS_CASE_OFFICIAL_ACTION_NEEDED
  -> PMK_LIFECYCLE_PAYMENT_PROCESSING
```

User-facing tasks:

- Explain available official eKYC channels and where assistance may be needed.
- Prepare a "before you go" checklist using only non-sensitive information, such as "carry documents required by the official channel" without listing or collecting IDs.
- Track a user-marked synthetic task: "eKYC completed on official channel" without storing proof containing real identifiers.

Do not:

- Perform Aadhaar authentication.
- Ask for Aadhaar number, OTP, biometric data, face scan, or screenshots containing real identifiers.
- Claim the eKYC was accepted by PM-KISAN.

Confidence: VERIFIED for channels; UNSUPPORTED for any live eKYC status without official access.

### 5. Land Seeding / Land Record Journey

Citizen question: "My land is not seeded or my land record is the problem."

Official model:

- Beneficiary identification is based on State/UT land records [C-PMK-007 | VERIFIED].
- State/UT Governments must keep land records clear/updated, digitize them, and link them with Aadhaar and bank details [C-PMK-007 | VERIFIED].
- Land seeding is a mandatory condition for receiving benefits [C-PMK-017 | VERIFIED].
- Special mechanisms exist for certain community-land or land-record contexts such as North Eastern States and Jharkhand [C-PMK-007 | S-PMK-001 sections 5.5-5.6 | VERIFIED].

Synthetic state flow:

```text
PMK_LIFECYCLE_LAND_SEEDING_PENDING
  -> KS_CASE_LAND_RECORD_CHECKLIST_READY
  -> KS_CASE_STATE_OFFICE_ACTION_NEEDED
  -> PMK_LIFECYCLE_PENDING_STATE_VERIFICATION
```

User-facing tasks:

- Explain that the likely responsible actor is State/UT/local agriculture or revenue administration, not Kisan Sahayak.
- Prepare a generic evidence checklist for official review, using placeholders only: cultivable land proof, land-location consistency, mutation/succession issue, State/UT record mismatch.
- If the synthetic scenario is succession, explain that the guidelines handle succession due to death differently from post-cutoff sale/gift/partition transfers [C-PMK-008 | SUPPORTED].

Do not:

- Give state-specific mutation/legal advice unless separately sourced.
- Decide whether land is legally cultivable.
- Upload or process real land records.

Confidence: VERIFIED for the existence of land-record dependency; TENTATIVE for state-specific process details.

### 6. Aadhaar-Based Payment / Bank Journey

Citizen question: "My PM-KISAN payment is not coming to the bank."

Official model:

- Current official sources say benefits are provided when bank accounts are linked/seeded with Aadhaar, land records are seeded, and eKYC is complete [C-PMK-017 | VERIFIED].
- Payment transfer uses DBT/PFMS/FTO/sponsoring bank/destination bank workflows, and failed transactions are reported back for verification and reprocessing [C-PMK-016 | VERIFIED].
- State/UT Governments must ensure speedy reconciliation for wrong/incomplete bank details [C-PMK-006 | VERIFIED].

Synthetic state flow:

```text
PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING
  -> KS_CASE_BANK_TASK_CREATED
  -> PMK_LIFECYCLE_PAYMENT_PROCESSING
  -> PMK_LIFECYCLE_PAYMENT_FAILED
  -> KS_CASE_REPROCESSING_EXPLAINED
```

User-facing tasks:

- Explain that bank/Aadhaar payment linkage is a mandatory gate in official sources.
- Provide a neutral "ask your bank/official channel about Aadhaar-based DBT mapping" task without collecting bank details.
- Prepare a payment-history timeline from synthetic installment dates.

Do not:

- Query bank, NPCI, PFMS, or PM-KISAN systems.
- Ask for account number, IFSC, Aadhaar, transaction reference, passbook, or payment screenshot containing real information.
- Guarantee arrears or next installment release.

Confidence: VERIFIED for official payment architecture; TENTATIVE for the specific cause of any real bank non-credit case.

### 7. Suspected Exclusion / Physical Verification Journey

Citizen question: "My benefit is withheld because I am suspected ineligible."

Official model:

- Official PM-KISAN homepage says the Department identified suspected cases that may fall under exclusion criteria, including farmers who acquired land ownership after 01-02-2019 and cases where more than one family member receives benefits; benefits for such cases are temporarily withheld until physical verification is completed [C-PMK-008 | S-PMK-002 | SUPPORTED].
- Official exclusions include institutional landholders and specified higher-economic-status categories [C-PMK-009, C-PMK-010, C-PMK-011 | VERIFIED].
- State/UT Governments can certify exclusion eligibility based on self-declaration and related verification [C-PMK-012 | VERIFIED].

Synthetic state flow:

```text
PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING
  -> KS_CASE_EXCLUSION_RISK_EXPLAINED
  -> KS_CASE_OFFICIAL_VERIFICATION_NEEDED
  -> KS_CASE_GRIEVANCE_QUERY_READY
```

User-facing tasks:

- Explain the official suspected-case category and the need for physical/official verification.
- Prepare a neutral checklist: family-unit clarification, land acquisition/succession timeline, self-declaration review, official proof placeholders.
- Keep the language non-authoritative: "This status may mean..." and "Confirm with official PM-KISAN/State channel."

Do not:

- Declare a real farmer eligible or ineligible.
- Advise false declarations.
- Create realistic fake proofs or identifiers.

Confidence: SUPPORTED for suspected-case handling due to portal text; VERIFIED for exclusion categories.

### 8. Correction / Update Journey

Citizen question: "My PM-KISAN details are wrong."

Official model:

- The operational guidelines describe correction/edit windows for authorized State/UT users during portal onboarding and data finalization [C-PMK-006 | VERIFIED].
- Official public pages include missing beneficiary information update and a narrow address correction form for "Beneficiary does not belong to our State/District" [C-PMK-020, C-PMK-021 | VERIFIED].
- The address correction form says the address means location of cultivable land, current-trimester payment under process can delay processing, and cultivable-land proof in the beneficiary's name is required [C-PMK-021 | VERIFIED].

Synthetic state flow:

```text
KS_CASE_DETAILS_MISMATCH_DETECTED
  -> KS_CASE_CORRECTION_ROUTE_EXPLAINED
  -> KS_CASE_OFFICIAL_ACTION_NEEDED
  -> KS_CASE_WAITING_OFFICIAL_PROCESSING
```

User-facing tasks:

- Classify the synthetic mismatch: missing beneficiary information, State/District/location issue, Aadhaar-name issue, land-record issue, bank/payment issue, unknown.
- Point to the official concept and likely responsible actor.
- Build an evidence packet with placeholders only.

Do not:

- Submit update forms or interact with live pages.
- Generalize the address correction page to unrelated correction categories.
- Store real land proofs or identity documents.

Confidence: VERIFIED for the documented correction pages; TENTATIVE for correction routes not documented in reviewed public sources.

### 9. Query / Grievance Journey

Citizen question: "I completed the steps but the status/payment is still stuck."

Official model:

- State and District grievance redressal monitoring committees should look into implementation grievances and dispose them on merit preferably within two weeks [C-PMK-022 | VERIFIED].
- PIB says farmers can register grievances through the PM-KISAN portal and CPGRAMS [C-PMK-023 | VERIFIED].
- The official PM-KISAN query form exposes "Register Query" and "Know the Query Status" [C-PMK-023 | S-PMK-010 | VERIFIED].

Synthetic state flow:

```text
KS_CASE_WAITING_OFFICIAL_PROCESSING
  -> PMK_LIFECYCLE_GRIEVANCE_QUERY_READY
  -> KS_CASE_QUERY_PACKET_DRAFTED
  -> KS_CASE_USER_REVIEW_REQUIRED
  -> KS_CASE_CLOSED_OUTSIDE_PROTOTYPE
```

User-facing tasks:

- Generate a grievance/query packet using synthetic facts: status timeline, installment period, completed official tasks, unresolved blocker, requested remedy, source citations.
- Include a disclaimer: "Review and submit only through official channels. This prototype does not file the query."
- Track whether the user says they filed it outside the prototype; do not collect real query number.

Do not:

- File a PM-KISAN query or CPGRAMS grievance.
- Ask for real registration/mobile details.
- Guarantee two-week resolution.

Confidence: VERIFIED for official grievance concepts; TENTATIVE for actual resolution timing/outcome.

## End-to-End Demo Journey

Suggested synthetic demo:

```text
SYNTH-PMK-001
  Status: Installment not credited for April-July trimester
  Official-style blockers: eKYC pending, Aadhaar-based payment pending, land seeded yes
  Kisan Sahayak diagnosis:
    PMK-F001 eKYC pending
    PMK-F003 Aadhaar-based payment pending
  Tasks:
    1. Complete eKYC through official portal/app/CSC channel.
    2. Ask bank/official channel about Aadhaar-based DBT mapping.
    3. Recheck official status after processing window.
  Recovery:
    Synthetic eKYC task marked complete.
    Synthetic bank task marked complete.
    Mock status moves to payment processing.
    If unresolved, query packet is drafted but not filed.
```

Claims used: C-PMK-004, C-PMK-005, C-PMK-016, C-PMK-017, C-PMK-018, C-PMK-023. Confidence: VERIFIED for official concepts; INFERENCE for synthetic sequencing.

## Citizen-Facing Copy Guardrails

Use:

- "Based on the synthetic status shown..."
- "Official PM-KISAN sources say this requirement is mandatory..."
- "This looks like an eKYC / land seeding / Aadhaar-based payment / State verification issue in the demo."
- "Confirm on the official PM-KISAN website, mobile app, CSC, bank, or State/UT office as applicable."
- "Independent hackathon prototype - not an official government service."

Avoid:

- "You are eligible."
- "Your payment will come."
- "We completed your eKYC."
- "Enter Aadhaar/OTP/bank account/registration number."
- "This is connected to PM-KISAN."
- "Submit grievance now" unless it is explicitly a future authorized production integration.

## Open Research Gaps

- G-PMK-001: No full official public dictionary was found mapping every PM-KISAN "Know Your Status" value to a citizen next action.
- G-PMK-002: No reviewed source documents authorized public third-party API access for PM-KISAN status, eKYC, land seeding, Aadhaar-bank mapping, PFMS state, or grievance filing.
- G-PMK-003: National official sources do not fully describe every State-specific land-record correction route.
- G-PMK-004: The exact current UI and fields of official registration/correction/query pages can change, and the prototype should not depend on screen automation.
- G-PMK-005: Official sources confirm mandatory gates and resumption concepts, but do not support a universal guarantee that every stopped installment will be paid immediately after completing a gate.

## Build-Ready Constraints

- Build against these synthetic states only: `PMK_LIFECYCLE_*`, `KS_CASE_*`, and `PMK-F*`.
- Keep all official integrations mocked.
- Keep all records synthetic.
- Ground deterministic workflow rules only in VERIFIED claims from `03_PMKISAN_DOMAIN_MODEL.md`.
- Label inferred demo sequencing as INFERENCE and keep user copy non-authoritative.
