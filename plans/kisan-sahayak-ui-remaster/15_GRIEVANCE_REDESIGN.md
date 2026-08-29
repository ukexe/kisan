# Grievance Centre redesign specification

## Decision and scope

Redesign `/grievances` around one question: **is a grievance the right next step for this unresolved synthetic issue?** The page must prevent premature or duplicate submissions, help the citizen assemble a factual case, and preserve a clear path back to recovery.

This is a frontend redesign using the existing account projection, service-request list, `GRIEVANCE` request type, bundled evidence aliases, request transitions, and demo receipt. Do not change the API, database, repository, request schema, routing stack, or official-filing boundary.

The product remains a preparation and demo workflow. It does not file with PM-KISAN, CPGRAMS, a State, a district, a bank, or any other authority.

## Canonical constraints

- Defect severity uses only **P0, P1, P2, and P3**: P0 blocks a safe or truthful journey; P1 materially impairs completion or trust; P2 is a significant usability/consistency defect; P3 is minor polish with no task or safety impact.
- The global responsive bases are **48rem, 64rem, and 80rem**. Canonical containers are **30rem** for forms, **42rem** for reading/workflows, and **60rem** for wide compositions. **320 px is the mandatory stress viewport.** Older pixel values below are implementation evidence only.
- The appropriateness decision precedes any issue topic, category choice, or grievance form. No topic/category may be preselected or inferred into visible form state before the citizen answers the gate.
- Presentation titles, descriptions, CTA labels, and localization may change. Catalog IDs, category enums, paths, priorities, source/status values, and existing match phrases are frozen; localized/search aliases may be additive. Existing category-to-storage mapping and server duplicate authority remain unchanged.
- Motion is static at rest. Only causal focus, choice, disclosure, validation, submit, success, or failure feedback may use **130ms / 210ms / 360ms**.
- Final route-owned assets come from `07_ILLUSTRATION_ASSET_PLAN.md`.

## Active route and state inventory

The active route is `/grievances`, mounted inside the authenticated app shell at `apps/web/src/App.tsx:L113-L114`. It is linked as a P0 service in `apps/web/src/lib/portalCatalog.ts:L209-L225`.

The redesign must explicitly support:

- account loading;
- account load failure with retry;
- no appropriateness answer;
- appropriate, not appropriate, and unsure answers;
- payment, profile, registration, land, and other categories;
- category-specific recovery handoff;
- manual description and generated draft;
- no evidence selected, bundled evidence selected, and evidence unavailable;
- no potential duplicate;
- possible duplicate requiring comparison;
- confirmed existing duplicate that blocks a new request;
- input validation failure;
- review;
- synthetic duplicate check running/failing;
- synthetic submit running/failing;
- receipt;
- grievance history empty, populated, filtered, and selected;
- submitted, under-review, action-needed, completed, and cancelled history statuses.

The account-loading/error branch already exists at `apps/web/src/pages/GrievancePage.tsx:L91-L103`. The request statuses available to the frontend are defined at `apps/web/src/lib/citizenApi.ts:L106-L114`.

## Current problems, causes, evidence, and severity

### P0 — category choice appears before the appropriateness gate

The first major interactive panel asks “What went wrong?” and preselects Payment. The gate asking whether recovery was completed appears afterward. This encourages a complaint-first mental model.

Root cause and evidence:

- Payment is selected by default at `apps/web/src/pages/GrievancePage.tsx:L78-L82`.
- Category cards render before the gate at `apps/web/src/pages/GrievancePage.tsx:L152-L178`.
- The appropriateness question does not render until `apps/web/src/pages/GrievancePage.tsx:L180-L249`.

The target order is appropriateness first, then category and case-building only when appropriate.

### P0 — “not ready” always sends the citizen to Payment Centre

The “No” branch says to open Payment Centre or a relevant correction service, but its only CTA is `/payments`, regardless of the selected profile, registration, land, or other category.

Evidence: `apps/web/src/pages/GrievancePage.tsx:L218-L231`.

This is a dead-end risk for non-payment issues. The target must route to the correct recovery destination for the chosen issue and preserve a way back to the draft.

### P1 — duplicate handling is both too broad in the UI and narrower on the server

On entry, any open grievance blocks the creation UI because `existingOnEntry` is frozen from the first open request. The server’s actual duplicate rule is more specific: same active grievance category and normalized subject.

Root cause and evidence:

- UI finds the first request in several open statuses at `apps/web/src/pages/GrievancePage.tsx:L83-L89`.
- `existingOnEntry` is initialized once and never reflects category changes or a request created later.
- All new-case UI is hidden when that boolean is true at `apps/web/src/pages/GrievancePage.tsx:L251-L355`.
- The server checks active category plus normalized subject at `apps/api/src/citizen-portal-service.ts:L310-L325`.

The frontend should show a comparison gate, not globally block every grievance because one unrelated request exists. The server remains the final duplicate authority.

### P1 — the evidence choice is not persisted in the existing grievance payload

The page requires an “Evidence bundle” selection, but the frontend request builder sends only category, subject, and description for a grievance. It also drops the “reviewed” checkbox.

Root cause and evidence:

- Evidence and review controls are defined at `apps/web/src/pages/GrievancePage.tsx:L327-L350`.
- `buildCreateRequest` maps only category, subject, and description at `apps/web/src/lib/citizenApi.ts:L665-L683`.
- The API contract likewise accepts only those three grievance fields at `packages/api-contract/src/citizen.ts:L330-L336`.

No backend rewrite is allowed. The redesigned UI must describe evidence as **reviewed for this demo submission**, not “attached,” “uploaded,” or “filed.” The pre-submit review can show the chosen bundled evidence, while the receipt must disclose that the evidence selection is not part of the persisted grievance record.

### P1 — category vocabulary changes silently

The visual category set has Payment, Profile, Registration, Land, and Other. The form adds eKYC. The request builder collapses all categories into `PAYMENT_DELAY`, `PROFILE_CORRECTION`, or `SERVICE_ACCESS`.

Root cause and evidence:

- visual categories: `apps/web/src/pages/GrievancePage.tsx:L30-L73`;
- form options, including eKYC: `apps/web/src/pages/GrievancePage.tsx:L290-L314`;
- category collapse: `apps/web/src/lib/citizenApi.ts:L665-L683`;
- accepted persisted enum: `packages/api-contract/src/citizen.ts:L330-L335`.

The remaster must keep citizen labels and clearly show the corresponding stored demo bucket on review/receipt. Do not add a backend enum.

### P1 — draft assistance is detached from evidence and unresolved-state checks

“Build safe draft” uses only the selected category and static copy. It does not show which case facts or evidence items were included, and it can be generated immediately after answering “Yes.”

Evidence:

- draft button and preview: `apps/web/src/pages/GrievancePage.tsx:L253-L278`;
- category-only draft templates: `apps/web/src/pages/GrievancePage.tsx:L411-L424`.

The draft must be presented as a deterministic starting point, with an explicit “facts used” list and editable description. It must never imply AI discovered facts.

### P2 — history is visible but not actionable

History rows show reference, category payload, date, and status. They do not show issue summary, current next action, filing boundary, timeline, or recovery link.

Evidence: `apps/web/src/pages/GrievancePage.tsx:L357-L377`.

### P2 — linked case context appears after the submission experience

The data that should help determine appropriateness—registration and payment period—is placed at the bottom of the page.

Evidence: `apps/web/src/pages/GrievancePage.tsx:L379-L393`.

### P2 — only the page title and description are localized

The language catalog has grievance title/description keys, but the categories, gate, draft, evidence, duplicate warning, history, and receipt text are hardcoded English.

Evidence: `apps/web/src/context/LanguageContext.tsx:L54-L55`, `L106-L108`, `L156-L157`, and `L206-L208`, compared with the hardcoded body in `apps/web/src/pages/GrievancePage.tsx:L120-L393`.

### P2 — test coverage proves one happy path, not the decision system

The current end-to-end test checks Yes → draft → review → demo submit, but not No, Unsure, category-specific handoff, duplicate comparison, evidence disclosure, history actions, or failed operations.

Evidence: `tests/e2e/citizen-portal.spec.ts:L48-L75`.

## Target page hierarchy

Use this order:

1. Header and filing boundary.
2. Appropriateness gate.
3. Recovery handoff when not appropriate or unsure.
4. Existing linked case summary after an appropriate answer.
5. Topic/category choice when appropriate.
6. Facts and evidence review.
7. Draft preparation.
8. Duplicate comparison.
9. Final review and synthetic submission.
10. Receipt.
11. Grievance history and recovery continuation.

Do not reveal a topic, category, linked form state, or later form section until the citizen completes the appropriateness decision. The gate has no default.

## Target composition

### 1. Header

- Eyebrow: “Grievance Centre”
- Title: “Resolve the issue—or prepare a grievance”
- Description: “First check whether another service can still fix the problem. If not, build one factual demo grievance.”
- Persistent status: `NOT FILED WITH GOVERNMENT`
- Back: `/app`.

### 2. Appropriateness gate

Use a fieldset with one question:

“Have you completed the relevant action, allowed a reasonable processing period, and checked again?”

Options:

- **Yes — the issue still remains**
- **No — I still have an action or recheck to complete**
- **I’m not sure — help me decide**

Each option includes a one-line consequence. No option is selected by default.

The “Yes” branch states that the product will prepare a demo grievance, not file it. The “No” and “Unsure” branches do not render the grievance form.

### 3. Recovery handoff or continuation

- “No” and “Unsure” reveal recovery guidance first and may then ask for an issue topic only to select an existing destination.
- “Yes” reveals linked context and topic/category choice.
- None of these branches preselects a category, creates a grievance, or changes an existing request.

### 4. Linked issue summary

Render only after “Yes.” Show:

- selected or inferred issue context without preselecting the form category;
- linked synthetic payment period or registration context;
- latest recovery step;
- latest recheck state;
- any open grievance reference;
- “Change issue” control.

Do not show raw account tokens. If linked context is unavailable, say so and allow a manual category after the gate.

## Category model

After “Yes,” present one-selection cards:

- **Payment not received or returned**
  - stored demo bucket: `PAYMENT_DELAY`
  - likely handoff before grievance: `/payments` or `/recovery`
- **Profile or eKYC detail**
  - stored demo bucket: `PROFILE_CORRECTION`
  - handoff: `/profile` or `/ekyc`
- **Registration delayed or needs correction**
  - stored demo bucket: `SERVICE_ACCESS`
  - handoff: `/registration/status`
- **Land or recorded-location issue**
  - stored demo bucket: `SERVICE_ACCESS`
  - handoff: `/manage/state-transfer` only when its narrow gate applies; otherwise `/help`
- **Another PM-KISAN service issue**
  - stored demo bucket: `SERVICE_ACCESS`
  - handoff: `/help`

Do not add eKYC as a sixth inconsistent option in the later form. Category selection has one source of truth.

## Recovery handoff

### Not appropriate

Show:

- why a grievance may be premature;
- the outstanding action in plain language;
- one primary CTA to the category-specific route;
- secondary “Keep a private draft in this page” only if the draft is explicitly local and unsent;
- “Return after recheck” guidance.

Pass non-sensitive route state so the destination can show “You came from Grievance Centre.” Do not submit or create a request.

### Unsure

Show a short decision checklist:

- Is there an incomplete task?
- Is an official or synthetic processing stage still waiting?
- Has the issue been rechecked?
- Is there already an open grievance?

CTAs:

- “Open guided help” → `/help`;
- “Review payment recovery” → `/payments` when payment context exists;
- “Find a help role” → `/help/contacts`.

### Post-receipt recovery

Every receipt and history detail includes “Continue resolving the underlying issue.” The grievance does not replace recovery.

## Facts and evidence

Create a “What supports this grievance?” section before drafting.

Use only existing, safe context:

- synthetic case timeline;
- synthetic status summary;
- completed/rechecked recovery actions;
- existing demo request reference;
- citizen-entered factual description.

The current bundled aliases remain the only evidence choices. No real upload is introduced.

For each selected item, show:

- what it contains;
- whether it is derived from the current synthetic run;
- whether it will be persisted.

Required disclosure:

“This selection helps you review the demo case. The current grievance record stores the category, subject, and description only; no evidence file is attached or officially filed.”

If no bundled evidence is available, allow a description-only grievance and label the gap; do not invent an attachment.

## Draft experience

### Draft source

The draft helper must show:

- “Deterministic drafting aid” unless a separately validated AI result actually exists;
- the selected category;
- facts used;
- facts not available;
- a warning against personal identifiers.

### Draft interaction

- “Build a factual draft” creates editable text.
- The generated text is placed into the same description field used for submission.
- “Start over” restores a blank description after confirmation.
- A 500-character counter is visible and announced at a sensible threshold.
- Draft changes invalidate the prior duplicate comparison and require it to run again.

### Draft rules

- First person, concise, chronological.
- State action attempted, date/status if known, recheck result, and requested next action.
- Never invent a deadline, officer, transaction, evidence attachment, legal entitlement, or official case number.
- Never describe the draft as filed.

## Duplicate review

Run a frontend preflight against `requestsFor("GRIEVANCE")` after category and subject/description are ready.

### No likely duplicate

Show “No matching active demo grievance found” and continue to final review. State that the server performs the final check.

### Possible duplicate

Show side-by-side or stacked summaries:

- existing reference;
- existing category;
- existing subject/summary;
- status;
- created date;
- current next action;
- proposed category and summary.

Actions:

- primary: “Open existing grievance”;
- secondary: “Return and make this issue distinct.”

Do not offer “Submit anyway” for a confirmed matching active grievance.

### Server duplicate response

If the server returns the existing reference, preserve the draft, announce the result, and route focus to the existing grievance card. Do not show a generic network error.

## Final review and submission

Use three groups:

1. **Issue** — citizen category and stored demo bucket.
2. **Case** — description and reviewed facts/evidence selection.
3. **Boundaries** — not official, evidence not attached, no external system contacted.

Required confirmation:

“I reviewed this factual demo grievance and understand it will be saved only in Kisan Sahayak.”

Button:

“Save grievance to demo inbox”

Busy:

“Checking for duplicates and saving to the demo…”

Failure:

- preserves every field;
- distinguishes duplicate, validation, and temporary service failure;
- provides one targeted retry.

## Receipt

Heading: “Grievance saved in this demo”

Show:

- demo reference;
- citizen category;
- stored demo bucket;
- description summary;
- created date/time;
- current status;
- `NOT FILED WITH PM-KISAN OR CPGRAMS`;
- evidence disclosure: “reviewed in the UI; not persisted as an attachment.”

Actions:

- “View this grievance in history”;
- “Continue recovery” using category context;
- “Return home.”

## History redesign

Place a compact history summary near the top when open requests exist and the full history after the task.

Each item shows:

- reference;
- issue title, not a raw enum;
- status;
- date;
- official filing boundary;
- next action.

Expanding an item shows:

- timeline;
- description summary;
- stored category;
- recovery link;
- cancel or correction option only if supported by the current existing transition vocabulary.

Status language:

- `SUBMITTED_TO_DEMO` — “Saved to demo inbox”
- `UNDER_SYNTHETIC_REVIEW` — “Under demo review”
- `ACTION_NEEDED` — “Needs another demo step”
- `COMPLETED_SYNTHETIC` — “Completed in demo; not an official resolution”
- `CANCELLED` — “Cancelled in demo”

## Responsive behavior

- Above **80rem**, use at most the **60rem** wide composition; the gate and form itself remain within **42rem**.
- Below **64rem**, move the guidance aside below the decision flow. The existing 1100 px collapse at `apps/web/src/design-system.css:L4813-L4821` is evidence only.
- Below **48rem**, use the **30rem** form container and one category card per row. Existing 760/540 px category rules at `apps/web/src/design-system.css:L5280-L5282` and `L5476-L5482` are evidence only.
- On small screens, show one decision section at a time; keep the recovery CTA before long explanatory copy.
- Duplicate comparison stacks existing first, proposed second.
- Primary and secondary form actions are full width below 48rem.
- Long references and draft text wrap without horizontal overflow.
- Sticky bottom actions are optional only if they do not cover the app’s existing mobile bottom navigation.
- At the **320 px stress viewport**, gate labels, evidence provenance, duplicate references, and all recovery actions remain visible without horizontal scrolling.

## Theme, accessibility, and language

- Preserve the grievance semantic roles evidenced at `apps/web/src/design-system.css:L65-L66` and `L204-L205`, with final values owned by `apps/web/src/styles/tokens.css`; pair every state with text and icon.
- The gate and category groups are native fieldsets with visible legends.
- No default radio selection.
- Category cards use `aria-pressed` or native radios consistently, not both patterns mixed.
- New sections receive focus when revealed; error summaries link to fields.
- Draft and duplicate results use a bounded `aria-live="polite"` region.
- Server errors use `role="alert"` and focus once.
- The history accordion uses native buttons or `<details>` with visible expanded/collapsed state.
- Maintain the 44 px control minimum through `tokens.css`/`primitives.css`; `apps/web/src/design-system.css:L142` is current-state evidence.
- Cards, route art, and revealed sections are static at rest. Causal feedback uses only 130/210/360ms and becomes immediate under reduced motion; migrate the support evidenced at `apps/web/src/design-system.css:L5604-L5650` into owning primitive states.
- Translate all decision, category, evidence, drafting, duplicate, receipt, and history content into English, Hindi, and Hinglish.
- Fix language metadata as part of frontend implementation: the current provider always assigns `document.documentElement.lang = "en"` even when Hindi is selected (`apps/web/src/context/LanguageContext.tsx:L239-L242`).

## Components, CSS, content, interactions, and assets

### Components

- Recompose `GrievancePage`.
- Add frontend-only primitives such as `AppropriatenessGate`, `RecoveryHandoff`, `GrievanceCategoryPicker`, `EvidenceReview`, `DraftWorkbench`, `DuplicateReview`, and `GrievanceHistoryItem`.
- Reuse `ServicePageHeader`, `ServicePageLayout`, `ServicePanel`, `DetailList`, `LabelChip`, `NoticeCard`, and the existing request functions.
- Wrap the shared service flow where useful, but do not let its generic order override the grievance decision hierarchy.

### CSS

- Treat the service accent at `apps/web/src/design-system.css:L1960-L1963` and selected-card behavior at `L3941-L4017` as migration evidence, not final destinations.
- Add styles for progressive section reveal, evidence provenance, duplicate comparison, history detail, and recovery handoff.
- Put grievance route/history/recovery-handoff composition in `apps/web/src/styles/services.css`.
- Put appropriateness, category/evidence fields, draft/review, duplicate validation, submission, and receipt rules in `apps/web/src/styles/forms.css`.
- Put reusable disclosure, action, selection, feedback, focus, and status contracts in `apps/web/src/styles/primitives.css`; semantic service/status values belong only in `apps/web/src/styles/tokens.css`.
- Do not add final rules to legacy `design-system.css`; migrate complete selector families into these owning modules.

### Content

Preferred:

- “prepare,” “factual,” “unresolved after recheck,” “saved to demo,” “existing request,” and “continue recovery.”

Avoid:

- “raise officially,” “lodged,” “registered with government,” “evidence attached,” “resolved,” “escalated to officer,” and “guaranteed response.”

### Interactions

- Changing category, description, or facts invalidates the duplicate-check result.
- Browser back returns to the preceding decision without silently submitting.
- Reload may clear an unsubmitted local draft; if draft persistence is added, keep it in non-sensitive session state only and label it.
- A successful request immediately appears in history without relying on a page reload.

### Assets

- Use the final route-owned `grievance-case` scene; use `success-receipt` only for the demo receipt, `empty-search` only for a true empty/history result, and only the `actor-spots` visible in a recovery handoff.
- Keep all case facts, evidence provenance, duplicate state, and status in semantic HTML; route art is decorative and static at rest.
- No government seals, copied portal screenshots, official grievance forms, personal photos, or attachment thumbnails.
- Evidence is represented by neutral document/timeline icons and text provenance.

## Translation and low-literacy ownership

- The product-content owner approves appropriateness, filing-boundary, duplicate, evidence, and recovery wording.
- The Hindi/Hinglish localization owner maintains parity with the English decision branches and correct document language metadata.
- A low-literacy reviewer verifies that the gate can be answered before learning category vocabulary and that every branch gives one plain next action.
- Sign-off from all three owners is required before visual QA.

## Implementation order

1. Freeze the existing category-to-recovery and category-to-stored-bucket mappings.
2. Place the no-default appropriateness gate before any topic, category, linked form state, or form.
3. Build category-specific No/Unsure recovery handoffs after the gate.
4. Reveal linked context, the single-source category picker, and evidence review only for the appropriate branch.
5. Connect the deterministic draft to the editable description.
6. Add frontend duplicate preflight and server-duplicate recovery.
7. Recompose final review, submission failure, and receipt disclosures.
8. Rebuild history with status and recovery actions.
9. Add full English/Hindi/Hinglish copy and correct document language metadata.
10. Add responsive, dark, reduced-motion, forced-colors, keyboard, and screen-reader coverage.
11. Extend tests for every decision branch and failure state without changing backend behavior.

## Acceptance criteria

- The appropriateness gate appears before every topic, category, inferred form state, and form field, and has no default answer.
- “No” and “Unsure” never create a grievance request.
- Each non-payment category routes to its relevant recovery/help destination rather than always `/payments`.
- Category labels have one source of truth and disclose their existing stored demo bucket at review.
- Evidence is never described as attached or persisted when the current payload does not store it.
- The draft states what facts it used, remains editable, and does not invent facts.
- Changing draft facts reruns duplicate review.
- A possible duplicate shows the existing reference and blocks “submit anyway” for a confirmed match.
- A server duplicate response opens the existing grievance instead of becoming a generic error.
- Submission and receipt repeatedly state that nothing was filed with PM-KISAN or CPGRAMS.
- The receipt offers a category-aware recovery continuation.
- History covers all request statuses, shows the filing boundary, and exposes a next action.
- Loading, error, empty, evidence-unavailable, duplicate, operation-failure, and retry states are complete.
- All citizen-facing content is available in English, Hindi, and Hinglish with correct page language metadata and recorded content/localization/low-literacy approval.
- The route uses 30/42/60rem containers, switches composition at 48/64/80rem, and works without horizontal overflow at the 320 px stress viewport in light, dark, reduced-motion, and forced-colors modes.
- The route has a logical heading order, visible keyboard focus, correctly labelled controls, and no automated accessibility violations.
- No stack, backend, API, contract, database, or repository change is required.
