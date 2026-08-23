# Know Your Status Experience Audit

**Research/access date:** 2026-08-23 IST  
**Route:** `https://pmkisan.gov.in/BeneficiaryStatus_New.aspx`  
**Boundary:** initial GET/DOM only; no registration number, CAPTCHA, OTP, or result data used.

## Direct observations

- Page title: “Know Your Status.”
- The initial form asks for Registration No., CAPTCHA, and Get OTP.
- It states that OTP will be sent to the registered mobile number.
- A “Know Your Registration No.” helper link is present.
- Result shells exist in the public DOM for:
  - Payment Status
  - Bank Name
  - UTR No.
  - Payment Mode
  - Account Credited
  - Credited on
  - Financial Year wise e-KYC
  - Message
- The main identifier textbox has no accessible name in the observed accessibility tree.
- Several visible labels have no programmatic `for` association.
- The CAPTCHA refresh image has no useful accessible name.

No result was requested. Exact status values, errors, retry behavior, OTP expiry, lockout, masked mobile copy, and empty-result handling remain **GAP**.

## What works conceptually

- The page separates status retrieval from public beneficiary-list browsing.
- Registration-number recovery is acknowledged.
- Payment detail fields can support a useful installment history.
- Financial-year eKYC history can connect payment and prerequisite context.
- OTP adds a verification boundary before showing sensitive results.

## Core UX problem

The observed result model answers “what fields does the system have?” but does not prove that it answers the farmer’s next question:

- Is this an application problem, prerequisite problem, payment-processing state, bank return, official review, or just a wait state?
- Who owns the next action?
- Which facts are confirmed and which are inferred?
- What should the user prepare?
- When should the user escalate?

Prior official evidence confirms that land seeding, eKYC, and Aadhaar-bank linkage are important prerequisites, but no complete public status-code-to-action dictionary was found. Any redesign mapping beyond directly supported categories must remain synthetic or labeled inference.

## Information hierarchy audit

### Current implied hierarchy

1. Registration number
2. CAPTCHA
3. OTP
4. Account details
5. Financial-year eKYC
6. Message

### Recommended hierarchy

1. **Synthetic/Mocked banner**
2. **Current answer:** credited, processing, prerequisite pending, official review, returned, or unknown
3. **Installment card:** period, amount, mock event date, confidence
4. **Prerequisite gates:** registration/State review, land link, eKYC, bank/Aadhaar route
5. **Payment path:** State/FTO → processing → bank response → credited/returned
6. **Next action:** actor, reason, preparation, wait/act decision
7. **History:** installment events and mock status changes
8. **Why this recommendation:** deterministic rule, evidence label, sources, unresolved gaps
9. **Help/escalation:** synthetic grievance packet, not live filing

## Proposed normalized synthetic states

These are product-owned mock states, not official PM-KISAN values:

- `REGISTRATION_REVIEW_PENDING`
- `LAND_LINK_PENDING`
- `EKYC_PENDING`
- `BANK_AADHAAR_ROUTE_PENDING`
- `PREREQUISITES_READY`
- `PAYMENT_PROCESSING`
- `BANK_RESPONSE_PENDING`
- `PAYMENT_CREDITED`
- `PAYMENT_RETURNED`
- `PHYSICAL_VERIFICATION_PENDING`
- `CONFIRMED_EXCLUSION_SYNTHETIC`
- `STATUS_UNKNOWN`
- `GRIEVANCE_PREPARATION_READY`

The UI must be able to show more than one prerequisite blocker at once. “Unknown” is a valid, safer output than inventing a reason.

## Status-to-action rules

Rules are deterministic and fixture-driven:

- If mock eKYC is pending, explain the three official method families and route to the eKYC guide.
- If mock land link is pending, route to the generic State/UT/local land-record actor; do not invent a State-specific office.
- If mock Aadhaar-bank route is pending, explain that the bank/official route owns confirmation; do not claim PFMS or the prototype can fix it.
- If mock payment is processing or bank response is pending, show “wait/recheck” and no promised date.
- If mock payment returned includes a fixture-supplied reason, explain that exact synthetic reason; otherwise show unknown return.
- If physical verification is pending, present official review rather than rejection.
- If confirmed exclusion is explicitly supplied by a synthetic fixture, do not promise delayed payment.
- If unresolved, enable a draft packet with review required.

## Sensitive-data boundary

The redesign must not include a freeform “paste your status” box or fields for:

- real registration number;
- Aadhaar;
- mobile;
- bank/account/IFSC;
- UTR or payment reference;
- screenshot/OCR of an official status page;
- grievance number.

Use fixture selector labels such as `SYNTH-STATUS-A` and nonnumeric case aliases. Do not reproduce realistic masked identifiers.

## Mobile behavior

- First viewport: answer, current blocker, and next action.
- Stack prerequisite gates as short rows with text labels and icons.
- Collapse payment-system detail behind “How payment moves.”
- Timeline renders as a vertical ordered list.
- Keep source/confidence and limitations reachable without horizontal scroll.
- No sticky element may cover focus or errors.

## Accessibility requirements

- Every field and result has a semantic label and description.
- Status is conveyed by text, icon, and structure, never color alone.
- Timeline is an ordered list; any visual path has the same list content.
- Live-region announcements are short and only for mock state changes.
- Focus moves to the result heading after an intentional mock lookup.
- Error summary links to the affected control.
- Touch targets aim for 44×44 CSS px; minimum WCAG 2.2 requirements still apply.
- “Why this recommendation?” exposes a safe evidence trace, not model chain-of-thought.

## Error and edge states to design

- Fixture unavailable
- Conflicting synthetic fields
- Multiple blockers
- No installment record
- Processing without date promise
- Returned without reason
- Credited but mock user says not visible
- Physical verification pending
- Confirmed exclusion fixture
- Unsafe/real-looking identifier attempted
- Mock adapter unavailable
- AI explanation unavailable; deterministic copy remains

## Acceptance criteria

- Payment status and registration status are visibly different.
- All eight observed result concepts are represented where relevant, but bank/UTR/account fields are synthetic.
- At least six fixtures cover prerequisite, processing, return, verification, exclusion, and credited cases.
- Every recommendation includes actor, action, limitation, evidence label, and source.
- User-marked task completion does not silently change mock government state.
- No component implies that PM-KISAN, UIDAI, PFMS, NPCI, a bank, or a State system was contacted.

See [19_MOCK_BACKEND_REQUIREMENTS.md](19_MOCK_BACKEND_REQUIREMENTS.md) for fixtures and [13_AI_OPPORTUNITY.md](13_AI_OPPORTUNITY.md) for the bounded explanation layer.
