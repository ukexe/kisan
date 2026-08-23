# PM-KISAN Redesign Research Scope

**Research and access date:** 2026-08-23 IST  
**Deliverable:** research specification for a complete, independent, synthetic redesign  
**Boundary:** public, read-only research only; no live government integration

## Purpose

This research turns the current public PM-KISAN information and service surface into a build-ready redesign brief. It is not an audit authorization, an official implementation, or a copy of the government portal. The proposed product must use original presentation, synthetic records, and mocked actions while preserving the public service concepts a farmer needs to understand.

The controlling build decisions are in [02_FEATURE_TO_BUILD_MATRIX.md](02_FEATURE_TO_BUILD_MATRIX.md), [20_FINAL_PRODUCT_ARCHITECTURE.md](20_FINAL_PRODUCT_ARCHITECTURE.md), and [22_SCOPE_AND_PRIORITY.md](22_SCOPE_AND_PRIORITY.md).

## Research questions

1. What material capabilities are currently discoverable on the public portal?
2. What does each initial, unauthenticated page ask for and promise to return?
3. Where do farmers encounter fragmented routes, unclear labels, inaccessible controls, stale links, or content contradictions?
4. Which capabilities should the synthetic redesign rebuild, redesign, consolidate, contextualize, defer, or intentionally exclude?
5. How can status, registration, correction, eKYC, grievance, and beneficiary-list concepts become coherent journeys without using real identifiers or performing official actions?
6. Where can source-grounded AI or lightweight 2D motion add value without displacing deterministic workflows?

## Evidence labels

Every factual statement in this set should be read with one of these labels:

- **DIRECT OBSERVATION** — visible text, controls, links, page titles, or DOM structure read on the public site on 2026-08-23 IST. No form was submitted.
- **OFFICIAL DOCUMENT** — a public Government of India, Parliament, PIB, PM-KISAN, GIGW, UX4G, or W3C document/page.
- **SECONDARY/INDEXED** — indexed search content, partner material, prior research, or another source that is useful but not controlling for official behavior.
- **INFERENCE** — a design or product conclusion derived from evidence; not an assertion about official processing.
- **GAP** — behavior could not be safely observed or is not publicly documented.

Source IDs and URLs are consolidated in [24_RESEARCH_SOURCES.md](24_RESEARCH_SOURCES.md).

## Method

- Read the live homepage and unauthenticated public DOM.
- Opened public GET routes directly and inspected their accessible structure and static controls.
- Read public official documents and indexed official extracts where PDFs or pages could not be rendered as text.
- Reused prior evidence from `research/kisan-sahayak` only as supporting context, then reconciled it against the 2026-08-23 public surface.
- Did **not** click workflow controls, change selections, upload documents, request a report, enter identifiers, or advance any POST/OTP state.

No screenshots were created. The research evidence is text- and DOM-based.

## Safety protocol

The research did not and the redesign must not:

- submit a registration, correction, refund, surrender, revocation, grievance, or status form;
- solve or bypass CAPTCHA;
- request or enter OTP;
- authenticate with Aadhaar, PM-KISAN, CSC, state, bank, or other credentials;
- retrieve beneficiary rows or identify a beneficiary;
- inspect undocumented APIs, network calls, hidden service endpoints, or server internals;
- collect or use real Aadhaar, mobile, bank, UTR, registration, grievance, land, or document data;
- imply that mock state changes affect PM-KISAN.

All government-adjacent data and actions in the redesign are **SYNTHETIC** or **MOCKED**. Any link-out to an official channel is contextual information, not an integration.

## Current public-surface anchors

- **DIRECT OBSERVATION:** the homepage states that the 23rd installment was released on 20 June 2026 from Tarakeswar, Hooghly, West Bengal.
- **DIRECT OBSERVATION:** the homepage Farmers Corner exposes registration, status, corrections, mobile update, refund, surrender/revocation, beneficiary list, POC search, state transfer, helpdesk, app, FAQ, and related resources.
- **DIRECT OBSERVATION:** `Sitemap.aspx` is incomplete relative to the homepage and still links `NameCorrection.aspx`, which resolves to the generic 404 error page.
- **DIRECT OBSERVATION:** current registration is `RegistrationFormupdated.aspx`; Know Your Status is `BeneficiaryStatus_New.aspx`.
- **DIRECT OBSERVATION:** the current public pages contain repeated navigation, unlabeled controls, inconsistent language menus, spelling errors, hidden result shells, and stale or contradictory content.
- **GAP:** no direct POST, OTP, authenticated, CAPTCHA-completed, report-result, beneficiary-row, or submission outcome was observed.

## Included capability domains

- Scheme and installment information
- New farmer registration guidance
- Know Your Status and self/CSC application status
- Mobile-number update guidance
- Correction and missing-information services
- eKYC information and route selection
- Grievance raising, status, document/appeal concepts
- Beneficiary-list location hierarchy
- Refund, surrender, revocation, and status concepts
- Point-of-contact discovery
- FAQ, guidelines, circulars, mobile app, KCC, PM-KMY, press, creative, social, newsletter, and video resources
- Accessibility, language, mobile, content governance, visual hierarchy, AI, map, and motion opportunities

## Out of scope

- A production government portal replacement
- Live eligibility determination or payment assurance
- Real map tiles, political-boundary datasets, or location tracking
- Real beneficiary lists or beneficiary-level search
- Actual eKYC, Aadhaar authentication, biometric/face capture, or OTP handling
- Live grievance filing/tracking, refund, surrender, revocation, registration, or correction
- Official branding, emblems, copied visual identity, or endorsement claims
- 3D scenes or heavy cinematic effects

## Deliverable navigation

- Current surface: [01_OFFICIAL_FEATURE_INVENTORY.md](01_OFFICIAL_FEATURE_INVENTORY.md) and [03_OFFICIAL_INFORMATION_ARCHITECTURE.md](03_OFFICIAL_INFORMATION_ARCHITECTURE.md)
- Journey audits: [04_JOURNEY_MAPS.md](04_JOURNEY_MAPS.md) through [11_HELP_FAQ_GUIDELINES_AUDIT.md](11_HELP_FAQ_GUIDELINES_AUDIT.md)
- Design opportunities: [12_MAP_OPPORTUNITY.md](12_MAP_OPPORTUNITY.md) through [16_REDIESIGN_PRINCIPLES.md](16_REDIESIGN_PRINCIPLES.md)
- Comparators and parity: [17_COMPETITOR_PUBLIC_SERVICE_RESEARCH.md](17_COMPETITOR_PUBLIC_SERVICE_RESEARCH.md) and [18_FEATURE_PARITY_MATRIX.md](18_FEATURE_PARITY_MATRIX.md)
- Build contract: [19_MOCK_BACKEND_REQUIREMENTS.md](19_MOCK_BACKEND_REQUIREMENTS.md) through [23_WOW_FACTOR_PLAN.md](23_WOW_FACTOR_PLAN.md)
- Evidence and uncertainty: [24_RESEARCH_SOURCES.md](24_RESEARCH_SOURCES.md) and [25_RESEARCH_GAPS.md](25_RESEARCH_GAPS.md)

## Controlling conclusion

**INFERENCE:** the strongest redesign is a plain-language service hub organized by user intent, with a synthetic status-and-next-action workspace as the primary experience. It should preserve discoverability of the full public capability set while refusing live government actions, using deterministic mocked workflows, and clearly separating official facts from synthetic outcomes.
