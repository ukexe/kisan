# Correction Services Audit

**Research/access date:** 2026-08-23 IST  
**Boundary:** initial public pages only; no identity entry, search, OTP, upload, or update.

## Current correction surface

### Edit / Update Self Registration

- Route: `SearchSelfRegisterfarmerDetailsnewUpdated.aspx`
- Initial input: Aadhaar + CAPTCHA
- Aadhaar consent and FarmerID process reference
- **GAP:** which fields can be edited, evidence, review, and outcome

### Update Missing Information

- Route: `SearchBeneficiaryInformationUpdate.aspx`
- Search by Aadhaar or registration number + CAPTCHA
- Aadhaar consent and FarmerID process reference
- Page title still says “Updation of Self Registered Farmers”
- **GAP:** what “missing” means and which fields appear

### Update Mobile Number

- Route: `MobileUpdation_Pub.aspx`
- Search by registration number or Aadhaar + CAPTCHA
- Placeholder misspells “Registration”
- **GAP:** old/new mobile verification and no-old-number recovery

### State Transfer Request

- Route: `UpdationOfAddressForIneligible.aspx`
- Search by registration number or Aadhaar + CAPTCHA + OTP + consent
- **DIRECT OBSERVATION:** applies to beneficiaries marked ineligible because they do not belong to the recorded State/District.
- “Address” means the location of cultivable land.
- Cultivable-land proof in the beneficiary’s name is required.
- Current-trimester payment processing may delay the correction.
- This is not a general address, residence, mobile, bank, or land-mutation service.

### Name Correction as per Aadhaar

- Route retained in sitemap: `NameCorrection.aspx`
- **DIRECT OBSERVATION:** redirects to generic 404 error.
- Authoritative replacement flow is **GAP**.

## Main finding

The public surface is organized by backend window rather than by the farmer’s mismatch. A user must decide among similarly worded services before learning:

- which record is wrong;
- who owns it;
- whether the field is editable online;
- whether identity authentication is required;
- what proof is required;
- whether State/UT review follows;
- whether a payment in process delays the change.

## Correction taxonomy for the redesign

The synthetic product should ask “What looks wrong?” and route to one of these categories.

### C01 — Registration/application details

- Official surface: self-registration update
- Likely owner: applicant plus State/UT review
- Redesign: synthetic editable sections and mock resubmission
- Limitation: exact official editable fields are **GAP**

### C02 — Missing beneficiary information

- Official surface: missing-information update
- Likely owner: applicant/official review depending on field
- Redesign: synthetic missing-field checklist
- Limitation: current missing-field catalog is **GAP**

### C03 — Mobile/contact

- Official surface: mobile update
- Likely owner: official identity/contact verification
- Redesign: explain old-number available/unavailable branches
- Limitation: downstream verification is **GAP**

### C04 — Name/identity mismatch

- Official surface: stale broken NameCorrection link
- Likely owner: official scheme/Aadhaar correction channel
- Redesign: contextual help and unresolved-source warning
- Limitation: no current replacement route verified

### C05 — State/District cultivable-land location

- Official surface: narrow address correction page
- Likely owner: beneficiary plus State/land review
- Redesign: only show for the exact ineligibility reason
- Known document concept: cultivable-land proof in beneficiary’s name

### C06 — Land record/land seeding

- Official surface: national portal depends on State/UT land records, but no complete national correction route was observed
- Likely owner: State/UT/local land/agriculture/revenue system
- Redesign: generic actor and preparation guidance
- Limitation: office names and evidence vary by State

### C07 — Bank/payment details

- Official surface: status/payment ecosystem; no general public correction route was established in this audit
- Likely owner: bank plus official scheme/State channel depending on issue
- Redesign: explain distinctions; do not infer a hidden failure
- Limitation: exact route and status-code mapping are **GAP**

### C08 — Unknown

- Redesign behavior: ask one non-sensitive clarification, then route to source/help/POC or grievance preparation without guessing.

## Proposed correction router

1. Select synthetic mismatch category.
2. See “what this may affect.”
3. See responsible actor and why.
4. See known official route and source confidence.
5. See preparation checklist with no uploaded real evidence.
6. Run a mock correction if a fixture supports it.
7. Track mock review separately from mock payment.
8. Escalate to a draft packet if unresolved.

## Guardrails

- Never generalize `UpdationOfAddressForIneligible.aspx`.
- Never present `NameCorrection.aspx` as functional.
- Never state that changing Aadhaar itself can be done through PM-KISAN.
- Never claim a bank change fixes NPCI/PFMS/PM-KISAN state unless the synthetic fixture explicitly models that mock event.
- Never promise processing time or payment release.
- Never ask for real identity, land, bank, or correction documents.
- Do not expose a generic upload box.

## Mock correction states

- `CORRECTION_NOT_STARTED`
- `CORRECTION_PREPARATION_READY`
- `MOCK_CORRECTION_SUBMITTED`
- `MOCK_REVIEW_PENDING`
- `MOCK_MORE_INFORMATION_NEEDED`
- `MOCK_CORRECTION_ACCEPTED`
- `MOCK_CORRECTION_NOT_REFLECTED`
- `OFFICIAL_ROUTE_UNKNOWN`

These states are product-owned and cannot be labeled as official.

## Content design

Each category card must answer:

- What could be wrong?
- Which record/system is involved?
- Who can confirm or change it?
- What should the user prepare?
- What can the redesign not do?
- What source supports this?
- What remains unknown?

Avoid the umbrella phrase “correct your details” without specifying the record and owner.

## Accessibility and mobile

- Use radio-card groups with semantic inputs, not clickable divs.
- Keep one question per screen on narrow widths.
- Do not hide important limitations in tooltips.
- Make route/source links descriptive.
- Long consent is not reproduced; summarize and link to official source.
- Mock review timeline has a list equivalent and text status.

## Acceptance criteria

- All five observed correction routes/concepts are represented.
- The narrow State/District condition is visible wherever State Transfer is mentioned.
- Broken Name Correction has a visible unresolved badge.
- The router never asks for an identifier before explaining the category.
- Every mock update shows its separate review state.
- No real document upload or official call is possible.

See [02_FEATURE_TO_BUILD_MATRIX.md](02_FEATURE_TO_BUILD_MATRIX.md) and [25_RESEARCH_GAPS.md](25_RESEARCH_GAPS.md).
