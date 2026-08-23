# Journey Maps

**Research/access date:** 2026-08-23 IST  
**Boundary:** redesign journeys use synthetic fixtures and mocked outcomes only.

These maps distinguish the observed public entry points from the proposed experience. No map assumes that a real farmer’s status, eligibility, payment, correction, or grievance can be determined by the redesign.

## Journey 1 — “Where is my installment?”

### Current public path

Homepage → Know Your Status → registration number → CAPTCHA → OTP → result shells for payment/bank/UTR/mode/account/date/eKYC/message.

### Friction

- Registration-number recovery is a separate dependency.
- Status output is payment-system oriented.
- Land seeding, eKYC, Aadhaar-bank readiness, State verification, and payment processing are not presented as one coherent dependency model on the initial page.
- **GAP:** actual result language and errors were not observed.

### Redesign path

Choose **Check payment or status** → select a visibly synthetic scenario → see installment timeline → see each prerequisite separately → receive deterministic “what this means / who owns it / what to do / when to wait” guidance → optionally create a synthetic grievance-preparation packet.

### Mock outcomes

- Prerequisite pending
- State review pending
- Payment processing
- Payment credited
- Payment returned with fixture-supplied reason
- Unknown/unresolved, requiring source-grounded clarification

### Success measure

The user can name the blocker, responsible actor, and next safe step without mistaking the prototype for a live status checker.

## Journey 2 — “I want to register”

### Current public path

Homepage → New Farmer Registration → Aadhaar + mobile + State + CAPTCHA → Get OTP → Aadhaar authentication/consent → later form stages (**GAP**).

### Friction

- Requirements and downstream stages are not previewed before sensitive identity entry.
- Long consent dominates the task.
- State approval and likely wait/rework are not visible as a journey.

### Redesign path

Choose **Start registration** → read eligibility boundary and exclusions without receiving an eligibility decision → view preparation checklist → run a synthetic, step-by-step form → review synthetic data → submit to mock backend → track mock State review → receive mock “submitted / needs correction / approved” state.

### Required boundary

The mock form uses obvious placeholders such as `SYNTH-REG-A` and never requests Aadhaar, OTP, bank, real mobile, land proof, or real names.

### Success measure

The user understands stages and requirements while every action remains demonstrably synthetic.

## Journey 3 — “I registered; what is happening?”

### Current public path

Homepage → Status of Self Registered Farmer/CSC Farmers → Aadhaar + CAPTCHA → Search.

### Friction

- Easily confused with installment Know Your Status.
- No visible stage model on the initial state.
- Self and CSC channels are merged in the title but not explained.

### Redesign path

Choose **Track registration** → select synthetic self/assisted channel → view timeline:

`started → identity step → submitted → State review → correction needed or approved`

Each state explains who acts next and whether the user should act or wait.

### Success measure

Application status and payment status are never conflated.

## Journey 4 — “My details are wrong”

### Current public path

User must choose among:

- Edit / Update Self Registration
- Update Missing Information
- Update Mobile Number
- State Transfer Request
- stale/broken Name Correction
- possible grievance or POC route

### Friction

- The user must already know which backend record is wrong.
- “State Transfer” is actually a narrow cultivable-land location correction for one ineligibility reason.
- Editable fields and evidence are mostly hidden behind identity search.

### Redesign path

Choose **Fix my details** → answer a non-sensitive intent question:

1. Registration details
2. Missing scheme information
3. Mobile/contact
4. Name/identity mismatch
5. Land or State/District location
6. Bank/payment information
7. Unsure

The deterministic router returns the responsible actor, known official route, evidence limits, and source confidence. A synthetic correction flow demonstrates only the product interaction.

### Success measure

The user is not sent to the narrow State/District route for unrelated corrections, and broken name correction is not represented as functional.

## Journey 5 — “How do I complete eKYC?”

### Current public path

Homepage mandatory-eKYC notice → Know About eKYC Process → choose language PDF; other references may lead to the broken `aadharekyc.aspx`.

### Official method model

**OFFICIAL DOCUMENT:** OTP-based portal mode, biometric mode through CSC, and face-authentication mode through the app ecosystem.

### Friction

- Methods are separated into documents rather than a task chooser.
- A broken direct route produces a generic error.
- Prerequisites, privacy implications, device/access needs, and fallback routes are not compared in one view.

### Redesign path

Choose **Understand eKYC** → compare three source-grounded method cards → choose a synthetic access situation (linked mobile available, needs CSC assistance, suitable phone/app available) → receive a preparation checklist → mark a mock external task complete → see that this is self-reported, not official confirmation.

### Success measure

The redesign never accepts Aadhaar, OTP, biometric, or face data and never claims eKYC completion.

## Journey 6 — “I need help or want to complain”

### Current public path

Homepage → Helpdesk/Query Form → Raise Grievance or Check Status → temporary/registration number → CAPTCHA → OTP → later category/description/upload/status/appeal states.

### Friction

- User must start with an identifier, not the issue.
- Helpdesk/query/grievance vocabulary shifts.
- Evidence and category preparation appear late.
- Appeal exists in the DOM but is not explained in the initial journey.

### Redesign path

Choose **Get help** → classify issue deterministically from safe synthetic choices → show self-help/source answer first → if unresolved, build a synthetic packet:

- issue summary;
- relevant installment/application period;
- actions already completed in the mock case;
- evidence checklist without files containing real data;
- requested official clarification/action;
- source citations;
- draft-only and not-filed label.

Then show a mock grievance timeline and mock appeal branch.

### Success measure

The user understands what a strong grievance contains, while filing and tracking remain official-only.

## Journey 7 — “Show the beneficiary list”

### Current public path

Beneficiary List → State → District → Sub-District → Block → Village → Get Report → beneficiary rows (**not requested**).

### Friction

- Dependent selects after State are unnamed in the accessibility tree.
- Geographic hierarchy has no breadcrumb or explanatory overview.
- The report’s personal-data fields and update policy are unknown in this audit.

### Redesign path

Choose **Public beneficiary information demo** → explore a completely fictional administrative hierarchy → view synthetic aggregate count/status cards → switch between lightweight 2D hierarchy and semantic list/table → never expose names or rows.

### Success measure

Hierarchy and transparency concepts are demonstrated without any real map, political boundary, village, or beneficiary data.

## Journey 8 — “Refund, surrender, or reverse surrender”

### Current public path

The user may encounter Recovery Form, Single Window Refund, Voluntary Surrender, Surrender Revocation, and Revocation Status as separate routes.

### Friction

- Refund and recovery purposes are not compared.
- Surrender warns that benefits and re-registration end, while revocation routes also exist; the exact relationship is a **GAP**.
- Destructive and routine services have similar visual weight.

### Redesign path

Choose **Refund or leave scheme** → read an explicit decision guide:

- received a recovery/ineligibility notice;
- voluntarily returning a payment;
- considering future-benefit surrender;
- already surrendered and seeking review;
- tracking a revocation request.

Use consequence preview, review checklist, and mock history. No money moves and no official state changes.

### Success measure

The user cannot accidentally treat refund and surrender as interchangeable, and the prototype never presents an irreversible live action.

## Journey 9 — “I just need reliable information”

### Current public path

Browse FAQ versions, guidelines, archive, circulars, eKYC PDFs, KCC, PM-KMY, press, creative, social, newsletter, and video pages.

### Friction

- Current versus historical authority is unclear.
- Empty collections and contradictory installment labels reduce trust.
- PDF/media-first delivery is difficult on mobile and assistive technology.

### Redesign path

Search by task/topic → see plain-language answer → inspect evidence label and source date → open official document if needed → view supersession warning and related service route.

### Success measure

The user can distinguish current official fact, historical document, design inference, indexed evidence, and unresolved gap.

## Shared emotional and service states

The redesign should support:

- **Uncertain:** “I do not know which service I need.”
- **Blocked:** “I know the requirement but cannot complete it.”
- **Waiting:** “I acted; another authority/system owns the next step.”
- **Correcting:** “A record is wrong or incomplete.”
- **Escalating:** “The issue remains unresolved.”
- **Resolved in demo:** “A synthetic state changed.”

“Resolved in demo” must never be worded as official resolution. The canonical mock mechanics are defined in [19_MOCK_BACKEND_REQUIREMENTS.md](19_MOCK_BACKEND_REQUIREMENTS.md).
