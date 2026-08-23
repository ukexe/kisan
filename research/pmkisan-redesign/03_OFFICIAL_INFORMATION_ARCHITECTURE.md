# Official Public Information Architecture

**Research/access date:** 2026-08-23 IST  
**Evidence:** public homepage, `Sitemap.aspx`, and initial unauthenticated route DOM.

## Observed top-level model

The current portal mixes four different architectures:

1. A global content navigation for scheme policy and outreach.
2. A homepage Farmers Corner grid for citizen tasks.
3. A separate sitemap that only partially reflects the homepage.
4. Independent ASP.NET form routes with their own labels, language options, and recovery links.

### Global content navigation

- Home
- About Us
  - About the Scheme
  - Scheme Exclusion
  - Hindi Version
  - English Version
  - FAQ
    - Revised FAQ
    - Basic FAQ
    - Additional FAQ
- Guidelines
  - Revised Operational Guidelines
  - Financing Facility under Agriculture Infrastructure Fund
  - Other Guidelines
    - Transfer of Benefits through NPCI
    - Fund Transfer Guidelines
    - PM-KISAN Refund Mechanism
    - Aadhaar Seeding of Beneficiary Database
    - Reimbursement of Expenses
    - State/UT Grievance Mechanism
  - Archive
    - Pre-revised guidelines
    - Amendments and clarifications
- PM-KMY
  - Operational Guidelines
  - Salient Features
  - FAQ
  - External correction/ineligibility route
- Letter / Circulars
- Know About eKYC Process
- Communication & Outreach
  - Press Release
  - Leaflets
  - Creatives
  - Social Media
  - Articles & Newsletter
  - Videos

### Homepage task grid

**DIRECT OBSERVATION:** the current Farmers Corner is materially broader than `Sitemap.aspx`.

- New Farmer Registration → `RegistrationFormupdated.aspx`
- Edit / Update Self Registration → `SearchSelfRegisterfarmerDetailsnewUpdated.aspx`
- Status of Self Registered Farmer / CSC Farmers → `FarmerStatus.aspx`
- Update Missing Information → `SearchBeneficiaryInformationUpdate.aspx`
- Know Your Status → `BeneficiaryStatus_New.aspx`
- Update Mobile Number → `MobileUpdation_Pub.aspx`
- Online Refund → `Recovery_Public.aspx`
- Voluntary Surrender of PM Kisan Benefits → `pmkisanbenefitsurrender.aspx`
- Beneficiary List → `Rpt_BeneficiaryStatus_pub.aspx`
- Search your Point of Contact → `SearchSNODetails.aspx`
- Voluntary Surrender Revocation → `Pmkisanbenefitsurrender_revocation.aspx`
- Surrender Revocation Status → `revocation_status.aspx`
- State Transfer Request → `UpdationOfAddressForIneligible.aspx`
- Helpdesk - Query Form → `Grievance.aspx`
- PM-KISAN Mobile App
- FAQ
- KCC form and campaign material
- Agriculture Infrastructure Fund material
- Historical webcast links

### Sitemap task list

`Sitemap.aspx` exposes only a subset:

- Home
- New Farmer Registration
- Know Your Status
- Self/CSC status
- Update Mobile Number
- Name Correction as per Aadhaar
- Helpdesk - Query Form
- Mobile app
- KCC form
- Voluntary surrender
- Beneficiary list
- eKYC process
- Screen Reader Access
- Contact, sitemap, circulars, policies

It omits current homepage capabilities including edit/update self registration, missing-information update, POC search, State Transfer Request, surrender revocation/status, and the refund entry. It retains `NameCorrection.aspx`, which is broken.

## Key architecture mismatches

### Service names do not form one vocabulary

- “Know Your Status” means benefit/payment status.
- “Status of Self Registered Farmer/ CSC Farmers” means application status.
- “Helpdesk - Query Form,” “Query Form,” and “Grievance Query Form” refer to the same route.
- “State Transfer Request” lands on a narrow address/location correction page for a specific State/District ineligibility reason.
- “Online Refund,” “Recovery Form Ineligible Farmer,” and “Payment Refund from Individual Farmer” describe overlapping but distinct concepts.
- “Update Missing Information” has a browser title matching the self-registration update page.

### Task families are fragmented

- Registration: start, recover registration number, track self/CSC status, edit self-registration, update missing information.
- Status: benefit status, registration status, revocation status, grievance status.
- Correction: self-registration update, missing information, mobile update, State/District land-location correction, broken name correction.
- Exit/recovery: recovery/refund, single-window refund, surrender, surrender revocation, revocation status.
- Help: FAQ, eKYC documents, POC, grievance, circulars, outreach.

### Navigation is duplicated

**DIRECT OBSERVATION:** homepage accessibility output repeats the global navigation multiple times and includes unlabeled social links. Several inner pages also repeat a large global navigation before the task heading. This increases reading order and mobile scanning cost.

### Content and transaction layers are mixed

Policy PDFs, service forms, external app links, related schemes, webcasts, and destructive actions share the same visual hierarchy. A farmer cannot reliably infer:

- whether a card is information, lookup, update, payment, grievance, or irreversible action;
- whether it stays on PM-KISAN or opens another service;
- which identifier/authentication is required;
- what outcome will be returned;
- whether a task is relevant to the current problem.

## Current page archetypes

### Archetype A — Identifier + CAPTCHA + action

Used by status, application tracking, correction, grievance, mobile update, refund, surrender, and revocation. Labels and authentication differ but the layout is nearly identical.

### Archetype B — Cascading administrative hierarchy

Used by Beneficiary List and POC search. Beneficiary List uses State→District→Sub-District→Block→Village; POC uses State/district mode and jurisdiction selection.

### Archetype C — Document index

Used by eKYC language notes, FAQs, guidelines, circulars, and some outreach sections.

### Archetype D — Media collection

Used by creatives, social, newsletter, and videos. Accessibility and metadata quality vary; Leaflets is empty.

## IA risks

- **DIRECT OBSERVATION:** stale sitemap creates false route authority.
- **DIRECT OBSERVATION:** broken `NameCorrection.aspx` and `aadharekyc.aspx` end in a generic 404.
- **DIRECT OBSERVATION:** Press Release contains installment-number copy inconsistent with the dates and current 23rd-installment homepage notice.
- **INFERENCE:** duplicated route-specific forms encourage repeated identity entry and wrong-route attempts.
- **INFERENCE:** users must know the responsible subsystem before choosing a card.
- **GAP:** POST/OTP states may add guidance that is not visible on initial GET, so the audit cannot claim the entire official journey is absent.

## Redesign IA consequence

The redesign should use an intent-first hierarchy:

- **Home**
  - Check payment or status
  - Start or track registration
  - Fix my details
  - Complete/understand eKYC
  - Raise or track a grievance
  - Find public beneficiary information
- **Services**
  - Status & payments
  - Registration
  - Corrections
  - eKYC guide
  - Help & grievance
  - Refund, surrender & revocation
- **Help**
  - Plain-language topics
  - Source library
  - Responsible actor finder
  - Related official resources
- **About this demo**
  - Synthetic data and mocked actions
  - Research evidence
  - Accessibility and privacy

This target architecture is specified in [20_FINAL_PRODUCT_ARCHITECTURE.md](20_FINAL_PRODUCT_ARCHITECTURE.md). It keeps official concepts recognizable without copying the official site structure or performing its transactions.
