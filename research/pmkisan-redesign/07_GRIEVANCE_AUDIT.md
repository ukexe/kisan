# Grievance and Query Experience Audit

**Research/access date:** 2026-08-23 IST  
**Route:** `https://pmkisan.gov.in/Grievance.aspx`  
**Boundary:** no CAPTCHA, OTP, registration lookup, upload, grievance, status check, or appeal submission.

## Direct observations

### Initial state

- Browser title: “Query Form.”
- Page heading: “Grievance Query Form.”
- Homepage label: “Helpdesk - Query Form.”
- Modes:
  - Raise Grievance
  - Check Status
- Initial inputs:
  - Temporary / Registration Number
  - CAPTCHA
  - Get OTP
- Note: Temporary ID should be used where a new registration is pending approval.
- “Know Your Registration Number” is linked.

### Later shells present in the public DOM

- Grievance ID
- Registration Number
- Grievance Date
- Category
- Description
- Status
- Description with maximum 500 words
- Upload Document
- Preview Document
- Hidden appeal description textarea
- Hidden file upload
- Hidden “Submit Appeal” control

The DOM proves those concepts exist in the page implementation; it does not prove when they appear, which categories/formats are accepted, or how they behave.

## Gaps

- OTP destination, expiry, resend, and error behavior
- category values and routing logic
- allowed file types, size, malware controls, and retention
- grievance receipt and status vocabulary
- whether/when appeal is enabled
- appeal eligibility, deadlines, review stages, and result
- resolution SLA on this route
- duplicate/grievance-linking behavior
- accessible errors after POST

Older official guidelines describe State/District grievance mechanisms and a preferred resolution period, but that is not a guaranteed SLA for this page or an individual case.

## Terminology problem

“Helpdesk,” “query,” “grievance,” and “appeal” describe different levels of need:

- **Help:** answer a question or understand a requirement.
- **Query:** ask for clarification about a record/process.
- **Grievance:** report unresolved service failure and request action.
- **Appeal:** challenge an unsatisfactory grievance outcome.

The current labels shift among these without a visible decision model. **INFERENCE:** this can cause premature grievance filing, weak descriptions, wrong categories, and duplicate submissions.

## Current experience risks

- The user must provide an identifier before the site helps shape the issue.
- Registration-number recovery adds another authentication dependency.
- Status retrieval, new grievance, and appeal coexist on one route but are not introduced as a lifecycle.
- A 500-word box can encourage unstructured narratives containing unnecessary personal data.
- Upload can expose identity, bank, land, or payment information without an early minimization checklist.
- The accessibility tree contains hidden result/appeal content and leaked validator text.
- No initial guidance explains what the service can fix versus what belongs to a bank, CSC, local land office, State authority, or another channel.

## Redesign goal

Create a **source-grounded grievance preparation and mock tracking experience**, not a grievance portal.

### Step 1 — Understand the problem

Choose a synthetic issue:

- registration/application review;
- eKYC;
- land/State verification;
- bank/Aadhaar payment route;
- payment processing/return;
- correction not reflected;
- surrender/revocation;
- other/unknown.

The deterministic router first shows any relevant self-help, responsible actor, and wait/recheck guidance.

### Step 2 — Decide whether escalation is appropriate

Show:

- what is known from the synthetic case;
- actions already marked done;
- what remains uncertain;
- why the selected official channel may be relevant;
- what the prototype cannot verify.

### Step 3 — Build a synthetic packet

Packet sections:

- mock case alias;
- issue category;
- concise facts and timeline;
- affected mock installment/application period;
- completed mock tasks;
- outstanding blocker;
- evidence checklist using descriptions only;
- requested clarification/action;
- official source citations;
- draft-only disclosure.

### Step 4 — Review

Checks:

- no real identifiers;
- no unsupported accusations;
- no promised outcome;
- no unnecessary personal data;
- every factual scheme statement has an allowed source;
- user review is required.

### Step 5 — Mock lifecycle

`DRAFT → READY_FOR_USER_REVIEW → SUBMITTED_IN_DEMO → ACKNOWLEDGED_IN_DEMO → UNDER_REVIEW_IN_DEMO → RESOLVED_OR_APPEAL_AVAILABLE_IN_DEMO`

Every state visibly says “synthetic.” The mock backend cannot file, poll, or track a real grievance.

## Appeal design

Appeal should be a clearly separate branch:

- explain that the official route exposes an appeal concept;
- show the mock prior resolution being challenged;
- request a short reason and the missing remedy, not a repeated full narrative;
- preserve prior mock evidence/timeline;
- label official appeal rules/timing as **GAP** unless a controlling source is shown;
- no live submission.

## Upload/evidence policy

The redesign should not accept arbitrary files in the core build. Use a synthetic evidence checklist:

- “status snapshot available”;
- “official task marked complete”;
- “bank/office acknowledgement available”;
- “land-related proof may be required by official route”;
- “prior grievance response available.”

If a later demo supports files, only bundled synthetic fixtures may be selectable. No device upload control should accept real documents.

## Accessibility and mobile

- Begin with issue choices, not an empty narrative.
- Use fieldsets/legends for raise/status/appeal mode.
- Status history is an ordered list with date, state, owner, and next action.
- Keep description guidance adjacent to the field.
- Character count is accessible and does not interrupt typing.
- Error summary links to fields.
- Draft can be reviewed as plain text.
- Mobile places current status and next action before history.

## AI boundary

Allowed:

- simplify a deterministic explanation;
- summarize safe, synthetic structured facts;
- draft a concise grievance from approved fields;
- translate/transliterate reviewed content;
- flag missing facts or excessive/unsafe detail.

Not allowed:

- choose an official category without deterministic constraints;
- invent a status, grievance ID, official response, or allegation;
- file, track, or appeal;
- consume real complaint text or documents;
- promise resolution.

## Acceptance criteria

- All observed grievance/status/result/appeal concepts are represented.
- The experience clearly separates help, query, grievance, status, and appeal.
- Packet generation is impossible with real-looking identifier input.
- No arbitrary file upload is enabled in P0.
- A deterministic fallback works without AI.
- Every mock event is audit logged and reversible by fixture reset.
- Final CTA says “Review official options,” never “Submit grievance.”

See [13_AI_OPPORTUNITY.md](13_AI_OPPORTUNITY.md) and [19_MOCK_BACKEND_REQUIREMENTS.md](19_MOCK_BACKEND_REQUIREMENTS.md).
