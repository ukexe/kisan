# New Farmer Registration Audit

**Research/access date:** 2026-08-23 IST  
**Route:** `https://pmkisan.gov.in/RegistrationFormupdated.aspx`  
**Boundary:** initial public state only; no CAPTCHA, OTP, Aadhaar authentication, or submission.

## Direct observations

- The current route is `RegistrationFormupdated.aspx`.
- Heading: “NEW FARMER REGISTRATION FORM.”
- Initial fields/concepts:
  - Aadhaar number
  - Mobile number
  - State
  - CAPTCHA
  - Get OTP
- The page says Aadhaar will be authenticated with UIDAI and registration can proceed only after authentication.
- A long consent section discusses Aadhaar number, photograph, demographic information, authentication, scheme eligibility, Aadhaar-seeded database creation, sharing, and revocation of consent.
- The page references a FarmerID creation process if FarmerID has not been generated.
- The visible label elements for Aadhaar, mobile, and State have no `for` values.
- The Aadhaar field is represented as a password input but has no accessible name in the observed tree.
- Image controls, including CAPTCHA refresh/show controls, are unnamed.

## Unobserved states

The following remain **GAP** because reaching them would require prohibited interaction:

- OTP form, destination wording, expiry, resend, rate limit, and error states
- rural/urban selection, if still present later
- name, family, land, bank, category, FarmerID, declaration, document, or review fields
- save/resume, duplicate registration, existing-record, State-specific, or rejection behavior
- final receipt, temporary ID, registration number, correction path, and approval SLA
- UIDAI authentication response and fallback

No redesign requirement may present those details as direct observation.

## Service-model findings

### Registration is not a single form

**INFERENCE based on official documents and public routes:** registration spans preparation, identity verification, citizen data entry, State/UT validation, correction, and eventual scheme/payment prerequisites. The current initial page foregrounds authentication before explaining that lifecycle.

### Registration and benefit readiness differ

Registration completion does not by itself prove:

- State approval;
- land seeding;
- eKYC completion;
- Aadhaar-bank readiness;
- payment sanction or credit.

The redesign must not collapse these into a single “registered = payment ready” state.

### Assisted access is legitimate

Official material identifies self-registration, CSC support, mobile app, and State/UT roles. Assisted use is not an edge case. The design must support a farmer and trusted helper reviewing a synthetic application together without collecting real data.

## Current experience risks

- Identity entry precedes a clear prerequisite checklist.
- Long legal copy is not layered into summary, purpose, data use, and full text.
- No visible progress step or expected time/ownership on the initial state.
- FarmerID appears as a late modal-like question rather than an explained dependency.
- Labels and image controls are not programmatically robust.
- Inner-page language options differ from the homepage.
- The page does not visibly distinguish data the farmer provides from data verified by State/UT systems.

## Redesign goal

Build a **synthetic registration learning and tracking flow**, not an official registration client.

### Proposed steps

1. **Before you begin**
   - What the scheme is and is not
   - Current official eligibility framing and exclusions, without a personal decision
   - What kinds of official records may be involved
   - Assisted-channel options
2. **Choose a synthetic scenario**
   - Self-service
   - Assisted/CSC-style
   - FarmerID dependency
   - Correction requested by mock review
3. **Identity step preview**
   - Explain Aadhaar/OTP as an official step
   - Use no real identifier and perform no authentication
4. **Synthetic application**
   - Only fictional, clearly labeled data
   - Grouped sections with “why we ask” help
5. **Review**
   - One-page summary
   - Errors and missing items
   - Mock consent summary
6. **Mock submission**
   - Local adapter only
   - Generates `SYNTH-APPLICATION-A`, not a realistic official ID
7. **Track mock review**
   - Submitted
   - State review pending
   - Needs correction
   - Approved in demo
8. **Next prerequisites**
   - Land link, eKYC, and bank/Aadhaar route shown independently

## Synthetic field policy

Allowed demo fields:

- fictional applicant role, not a real full name;
- broad fictional State label such as `SYNTH-STATE-A`;
- rural/urban scenario flag if needed;
- synthetic landholding scenario category;
- synthetic channel and language preference;
- checkboxes representing prepared/not prepared;
- obvious aliases for application and task records.

Prohibited:

- real or realistic Aadhaar, mobile, bank, IFSC, FarmerID, land number, registration number, date of birth, family names, address, document image, OTP, or biometric/face data.

## Form design requirements

- Use explicit labels, descriptions, examples, required markers, and error messages.
- Never rely on placeholders as labels.
- One logical question per control group.
- Offer “I’m not sure” where uncertainty is valid.
- Preserve progress locally only for synthetic fixtures.
- Review screen must show all mock values and how to edit.
- Legal/consent content uses a plain-language summary plus full source text/link.
- Submit button says “Submit mock application,” not “Register.”
- Confirmation says “Saved in this synthetic demo; nothing was sent to PM-KISAN.”

## Mobile and low-bandwidth requirements

- One-column, step-by-step flow.
- Text and form controls render before any illustration.
- No large hero image, video, or PDF required to proceed.
- Progress is text (`Step 2 of 6`) as well as visual.
- Autosave is local/mock and announced.
- Back navigation preserves synthetic values.

## Accessibility requirements

- WCAG 2.2 AA target and GIGW/UX4G-aligned form patterns.
- Native controls, fieldsets, legends, and error summary.
- Consent checkbox has a complete accessible name.
- CAPTCHA is not simulated as an accessibility barrier; show a read-only “official security step” card.
- Accessible authentication alternatives are explained as an official-service concern, not implemented.
- Focus and announcements are predictable; no modal is required for FarmerID help.

## Acceptance criteria

- Current route and observed initial fields are represented accurately in research copy.
- Unobserved downstream fields are not asserted as current official UI.
- Registration, application review, and payment readiness are separate states.
- At least one mock “needs correction” branch returns to the relevant section.
- No real-data input is possible.
- No network request can reach an official government host.
- The user can complete the entire synthetic flow using keyboard and a 360px viewport.

Related artifacts: [09_CORRECTION_SERVICES_AUDIT.md](09_CORRECTION_SERVICES_AUDIT.md), [10_EKYC_AUDIT.md](10_EKYC_AUDIT.md), and [19_MOCK_BACKEND_REQUIREMENTS.md](19_MOCK_BACKEND_REQUIREMENTS.md).
