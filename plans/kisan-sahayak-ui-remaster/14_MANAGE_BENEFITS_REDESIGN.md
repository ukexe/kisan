# Manage Benefits redesign specification

## Decision and scope

Redesign the existing authenticated Manage Benefits family as a risk-aware citizen service. Keep the current routes, request vocabulary, `CitizenContext`, service-request endpoints, synthetic transitions, receipts, and reviewer-run ownership. This is a frontend composition and content change only.

Do not:

- change the stack, API contract, database, repository, or transition rules;
- imply that money moved, benefits stopped, a surrender was restored, or an official record changed;
- merge refund, surrender, revocation, status, and land-location correction into one ambiguous form;
- add real identifiers, uploads, payment gateways, government authentication, or official submission.

## Canonical constraints

- Defect severity uses only **P0, P1, P2, and P3**: P0 blocks a safe or truthful journey; P1 materially impairs task completion or trust; P2 is a significant usability/consistency defect; P3 is minor polish with no task or safety impact.
- The global responsive bases are **48rem, 64rem, and 80rem**. The canonical content containers are **30rem** for narrow forms, **42rem** for reading/workflows, and **60rem** for wide compositions. **320 px is the mandatory stress viewport.** Any older pixel breakpoint or container value cited below is current-state evidence only, not a target token.
- Keep the existing domain/UI stages exactly: `INPUT → REVIEW → VERIFY → CONFIRMATION`. “Explain” and explicit “Confirm” are route-local substates inside `INPUT`; “Synthetic action” is the existing verify/submit work inside `VERIFY`; “Receipt” is the existing `CONFIRMATION`. No new domain, API, request, transition, or persisted stage is introduced.
- Presentation titles, descriptions, CTA labels, and localization may change. Catalog IDs, category enums, paths, priorities, source/status values, and existing match phrases are frozen. Localized and search aliases may be added without replacing canonical values or changing domain/API behavior.
- Motion is static at rest. Only causal feedback triggered by focus, selection, disclosure, submit, success, or failure may use the shared **130ms / 210ms / 360ms** durations.
- Final route-owned assets come from `07_ILLUSTRATION_ASSET_PLAN.md`; legacy illustration names are current-state evidence only.

## Active routes and state inventory

The active router mounts:

- `/manage` — service hub;
- `/manage/refund` — refund request;
- `/manage/surrender` — voluntary surrender;
- `/manage/revocation` — surrender revocation;
- `/manage/revocation-status` — latest revocation timeline;
- `/manage/state-transfer` — narrow cultivable-land location correction;
- `/manage/:action` — also receives an unsupported action and must render a safe invalid state.

Evidence: `apps/web/src/App.tsx:L60-L73` lazy-loads this route family and `apps/web/src/App.tsx:L122-L125` mounts it inside the authenticated app shell. `tests/e2e/route-matrix.spec.ts:L48-L54` covers every valid route at 390 px, and `tests/e2e/route-matrix.spec.ts:L68-L75` covers an invalid dynamic action.

The UI must account for these states:

- hub loading, loaded with no history, and loaded with request history;
- flow entry, validation error, confirmation incomplete, review, synthetic action running, action failure/retry, and receipt;
- revocation status with no request, submitted, under synthetic review, action needed, completed, cancelled, and stale/failed loading;
- unsupported `/manage/:action`;
- narrow state-transfer precondition not met;
- duplicate or already-completed consequential action where the existing request should be shown rather than silently duplicated.

The existing frontend request vocabulary includes refund, surrender, surrender revocation, and state transfer, while request status can be submitted, under review, action needed, completed, or cancelled. Evidence: `apps/web/src/lib/citizenApi.ts:L94-L114`.

## Current problems, causes, evidence, and severity

### P0 — consequential and read-only tasks have equal visual weight

The hub renders five visually equivalent cards in one array. Refund, surrender, revocation, status checking, and location correction differ greatly in consequence, but their only structural distinction is icon, title, and short text.

Root cause and evidence:

- `apps/web/src/pages/ManageBenefitsPages.tsx:L33-L64` stores all five destinations in one flat list.
- `apps/web/src/pages/ManageBenefitsPages.tsx:L75-L92` renders that list as one undifferentiated `manage-service-grid`.
- `apps/web/src/design-system.css:L3847-L3872` gives every manage card the same dimensions, accent, hover treatment, and elevation.

This can lead a citizen to enter a surrender or refund flow while intending only to check status.

### P0 — the flow order does not establish consequence before data entry

The shared flow currently presents `Details → Review → Mock verification → Receipt`. A warning may appear above the form, but the citizen is still asked to configure the action before a dedicated consequence decision.

Root cause and evidence:

- `apps/web/src/components/SyntheticServiceFlow.tsx:L35-L36` defines only `INPUT`, `REVIEW`, `VERIFY`, and `CONFIRMATION`.
- `apps/web/src/components/SyntheticServiceFlow.tsx:L113-L144` exposes those generic stage labels.
- `apps/web/src/pages/ManageBenefitsPages.tsx:L392-L409` adds warning copy and passes `destructive`, but it does not create a distinct explain/confirm step.

The remaster must present the exact citizen sequence without changing the existing stage machine:

**Explain → Confirm → Review → Synthetic action → Receipt**

The mapping is `INPUT/Explain → INPUT/Confirm → REVIEW → VERIFY/verify-and-submit → CONFIRMATION/Receipt`.

### P1 — “mock verification” sounds like an external check

The generic step says the demo fields “passed synthetic checks,” even though no government, identity, bank, land, or payment record was checked. The qualification appears after the positive result rather than being part of the action label.

Root cause and evidence:

- `apps/web/src/components/SyntheticServiceFlow.tsx:L559-L581` uses “Mock verification complete” and “passed synthetic checks.”
- The same block later clarifies that no external record was checked at `apps/web/src/components/SyntheticServiceFlow.tsx:L572-L580`.

For this route family, label the step “Create synthetic request” or “Record demo action,” never “verify eligibility,” “process refund,” or “restore benefit.”

### P1 — refund selection and persisted request detail do not describe the same thing

The UI offers a two-installment ₹4,000 case, but the frontend request builder persists one installment ID. A receipt that repeats “₹4,000 refunded” would therefore overclaim.

Root cause and evidence:

- `apps/web/src/pages/ManageBenefitsPages.tsx:L142-L183` offers one- and two-installment bundles.
- `apps/web/src/lib/citizenApi.ts:L697-L709` chooses one indexed installment ID for either selection.

No backend rewrite is in scope. The redesigned review must say “selected demo scenario: two installments, displayed total ₹4,000” and the receipt must say “one synthetic refund request recorded,” not “₹4,000 refunded.”

### P1 — surrender and revocation language can imply guaranteed reversibility

The surrender confirmation says the request “can be explored through the demo revocation flow,” while revocation correctly says restoration is not guaranteed or performed. These qualifications are separated across routes.

Root cause and evidence:

- surrender copy: `apps/web/src/pages/ManageBenefitsPages.tsx:L224-L242`;
- revocation copy: `apps/web/src/pages/ManageBenefitsPages.tsx:L276-L286`.

The surrender explain step must state, before confirmation, that revocation is a separate request, not an undo button, and that neither action reaches PM-KISAN.

### P1 — status tracking assumes the newest request and compresses real status variants

`requestsFor("SURRENDER_REVOCATION")[0]` is treated as the request to show. The timeline calculation recognizes only submitted, under-review, and completed states; action-needed and cancelled are not composed explicitly.

Root cause and evidence:

- newest-only selection: `apps/web/src/pages/ManageBenefitsPages.tsx:L416-L428`;
- hand-built four-stage timeline: `apps/web/src/pages/ManageBenefitsPages.tsx:L462-L505`;
- request history already provides references that could be selectable: `apps/web/src/pages/ManageBenefitsPages.tsx:L93-L116`.

The redesign needs a request picker when more than one revocation exists and a distinct visual/copy state for every frontend status.

### P2 — state transfer is named more broadly than its actual eligibility

The active page correctly explains that the official label is misleading, but the hub still makes the task look like a general relocation service.

Root cause and evidence:

- hub copy says “Correct cultivable-land location” but only one short qualifier appears at `apps/web/src/pages/ManageBenefitsPages.tsx:L58-L63`;
- the flow has one allowed ineligibility reason at `apps/web/src/pages/ManageBenefitsPages.tsx:L288-L307`;
- the catalog confirms a CSC-only narrow correction at `packages/synthetic-fixtures/src/citizen.ts:L216-L225`.

The hub and flow must lead with the precondition: “Use only when your recorded reason says wrong State/District.”

### P2 — invalid route state is safe but stranded

The invalid action page has a back link in the header, but no inline list of valid alternatives and no request-history context.

Evidence: `apps/web/src/pages/ManageBenefitsPages.tsx:L351-L367`.

### P2 — localization is partial

Only shell navigation is translated for Manage Benefits; most hub, warnings, form labels, and receipts are hardcoded English.

Evidence: `apps/web/src/context/LanguageContext.tsx:L16-L61` contains no manage-flow content keys, while `apps/web/src/pages/ManageBenefitsPages.tsx:L33-L64` and `L135-L348` embed English content.

## Target information hierarchy

Every route uses this hierarchy:

1. Back link and service family.
2. Plain-language page title.
3. one-sentence consequence or purpose.
4. persistent synthetic/not-official status.
5. current request or precondition summary.
6. one primary task.
7. supporting source context and history after the task.

Technical source notes, raw request types, and audit details remain available but do not compete with the citizen decision.

## `/manage` target composition

### 1. Header

- Title: “Manage or correct a benefit”
- Description: “Choose carefully: some tasks only check status, while others create a consequential demo request.”
- Status: `SYNTHETIC SERVICES · NO OFFICIAL CHANGES`
- Primary back destination: `/services`.

### 2. “Start with the safest match” status row

Show the account’s relevant synthetic signals without making an eligibility decision:

- open manage requests;
- latest request status;
- whether a surrender request exists in this run;
- whether a revocation can be tracked.

If account/request data is unavailable, show a retry state; do not render consequential cards as if preconditions were known.

### 3. Risk-grouped service sections

Order groups from lowest to highest consequence.

#### Check and track — low risk

- **Check revocation status**
- Copy: “Read an existing demo request. This does not create or change anything.”
- CTA: “Track a request”

#### Correct a recorded problem — medium risk

- **Correct cultivable-land location**
- Gate text: “Only for a recorded wrong State/District reason.”
- CTA: “Check whether this applies”

#### Reverse an earlier request — high risk

- **Request surrender revocation**
- Copy: “Ask for review of an earlier synthetic surrender. Restoration is not guaranteed.”
- CTA: “Understand revocation”

#### Money or benefit consequences — highest risk

- **Record an ineligible-benefit refund**
- **Voluntarily surrender benefits**
- Put a warning heading above the cards: “These actions could be consequential on an official service.”
- CTAs use “Understand…” rather than “Start” or “Submit.”

Use both heading and text labels for risk. Color may reinforce risk but may not be the only signal.

### 4. Request history

Group by request, not request type. Each row shows:

- citizen-friendly title;
- demo reference;
- created/updated date;
- current status in plain language;
- “View receipt” or “Track request” action;
- explicit `NOT FILED OFFICIALLY`.

Empty copy: “No manage-benefit requests in this synthetic run.”

## Shared target flow and frozen stage mapping

Use route-local presentation state around the existing request functions. The citizen labels are fixed, while the implementation remains the current four-stage machine.

### `INPUT` substate 1 — Explain

- Define when the service applies.
- State what the action can and cannot do.
- Show the consequence, responsible official channel, and known uncertainty.
- Offer “This does not match my situation” back to `/manage`.
- Do not show form controls yet for refund or surrender.

### `INPUT` substate 2 — Confirm

- Ask one applicability question first.
- Present required confirmations as full-sentence checkboxes.
- Consequential services require separate understanding and intent checks.
- Confirmation starts unchecked and cannot be inferred from navigation.
- Primary CTA: “Continue to review.”

### `REVIEW` — Review

- Show all selected synthetic values in human terms.
- Separate “What you selected,” “What the demo will record,” and “What will not happen.”
- Provide “Change answers.”
- Never display raw request enums as primary copy.

### `VERIFY` — Synthetic action

- Use the existing create, mock-verify, and submit calls in their current order. “Synthetic action” is presentation copy for this existing verify/submit behavior, not a new transition or status.
- Button labels:
  - refund: “Record synthetic refund request”;
  - surrender: “Record synthetic surrender request”;
  - revocation: “Record synthetic revocation request”;
  - state transfer: “Record synthetic location-correction request.”
- Busy copy must identify the same action and disable duplicate activation.
- Failure preserves answers and offers one retry.
- Persistent line: “No government, bank, identity, land, or payment system is contacted.”

### `CONFIRMATION` — Receipt

- Heading says “Recorded in this demo,” never “completed” unless the synthetic status itself is complete.
- Show reference, request type in plain language, status, timestamp, and `Not filed officially`.
- Show what the receipt proves: a request exists in this isolated run.
- Show what it does not prove: payment, surrender, restoration, eligibility, or official review.
- Next actions: “Return to Manage Benefits,” “Track this request” when applicable, and “View request timeline.”

## Service-specific composition

### Refund

- Explain both public refund concepts are consolidated only for navigation.
- Show selected one- or two-installment demo scenario and displayed arithmetic.
- Confirmation 1: “I understand no money will move.”
- Confirmation 2: “I want to record this synthetic refund request.”
- Review labels the amount as “scenario total,” not a processed amount.
- Receipt never says paid, refunded, settled, or recovered.

### Surrender

- Lead with “This could stop future benefits on an official service.”
- Explain that this demo does not stop benefits.
- Explain that revocation is a separate review request, not guaranteed undo.
- Require consequence and intent confirmations separately.
- Receipt CTA includes “Understand revocation,” not “Undo surrender.”

### Revocation

- First show or select an existing synthetic surrender reference.
- If no surrender exists, show an honest demo-reference option and explain its provenance rather than implying account discovery.
- Explain district/State review as a synthetic timeline only.
- Receipt routes to `/manage/revocation-status`.

### Revocation status

- Read-only page; no “Start synthetic review” citizen control in the primary composition.
- If reviewer progression remains necessary for the judged demo, move it into a clearly labelled “Reviewer demo control” disclosure after the citizen timeline.
- Status copy:
  - submitted: “Request recorded; demo review has not started”;
  - under review: “Synthetic review in progress”;
  - action needed: “The demo needs another step”;
  - completed: “Synthetic review completed; no official restoration occurred”;
  - cancelled: “Request cancelled in this demo.”
- Offer a reference selector when multiple requests exist.

### Cultivable-land location correction

- First gate: “Does the recorded reason say the beneficiary belongs to the wrong State/District?”
- “No” returns to relevant help/services without showing the correction form.
- “Yes” reveals current fictional location, target fictional location, bundled proof alias, and consent.
- Explain that this is not a postal-address change or general relocation service.
- Preserve the current timing caveat without promising a trimester outcome.

### Invalid action

- Heading: “That Manage Benefits task is not available.”
- State “No request was created.”
- Render links to the five valid tasks, grouped by risk.
- Preserve the requested path only in diagnostics, not citizen-facing copy.

## Responsive behavior

- Above **80rem**, the page may use the **60rem** wide container with a main workflow and bounded aside.
- Below **64rem**, the guidance aside moves below the main task. The current 1100 px collapse at `apps/web/src/design-system.css:L4813-L4821` is evidence of existing behavior only.
- Below **48rem**, use one column, the **30rem** form container, compact route art, stacked review rows, one risk card per row, and full-width primary/secondary actions. Current 760/540 px rules at `apps/web/src/design-system.css:L5162-L5189` are evidence only.
- Reading and review content never exceeds the **42rem** workflow container.
- Keep `--control-target-min: 44px`; its current legacy minimum-control definition at `apps/web/src/design-system.css:L129-L143` is migration evidence, while final token/control ownership is `tokens.css`/`primitives.css`.
- Treat **320 px** as the stress viewport; no horizontal scrolling, clipped confirmation copy, or hidden consequence labels is permitted.
- Receipt references may wrap anywhere; they must not force viewport overflow.

## Theme, accessibility, and language

- Use semantic values owned by `apps/web/src/styles/tokens.css`; the dark values currently at `apps/web/src/design-system.css:L158-L223` are migration evidence.
- Consequence, risk, and status require text plus icon; do not rely on amber/red/green alone.
- Preserve the observed focus treatment from `apps/web/src/design-system.css:L302-L306` when migrating its final shared state to `apps/web/src/styles/primitives.css`.
- On every step change, move focus to the new `<h2>`; on validation failure, focus the linked error summary. The shared flow already demonstrates this pattern at `apps/web/src/components/SyntheticServiceFlow.tsx:L95-L111` and `L348-L372`.
- Progress uses an ordered list and `aria-current="step"`.
- Busy states use `aria-busy`; success and failure are announced once, without repeatedly announcing the whole receipt.
- Destructive confirmations remain native checkboxes with visible labels and help text.
- At rest, cards, art, warnings, and progress are static. Causal focus/selection/disclosure/submission feedback uses only 130/210/360ms and reduced motion makes it immediate; migrate the current behavior evidenced at `apps/web/src/design-system.css:L5604-L5625` into owning primitives.
- Forced-colors borders and selected-state text remain in shared primitive states; `apps/web/src/design-system.css:L5628-L5650` is migration evidence only.
- Translate all citizen-facing manage copy for English, Hindi, and Hinglish. Do not leave only the title localized.

## Components, CSS, content, interactions, and assets

### Components

- Refactor `ManageBenefitsPage` into risk-group sections and state-aware history.
- Add frontend-only composition primitives such as `RiskGroup`, `ManageTaskCard`, `ConsequenceSummary`, and `ManageReceiptBoundary`.
- Adapt or wrap `SyntheticServiceFlow` with route-local `INPUT` substates for Explain and Confirm. Keep its `FlowStage` union and `INPUT → REVIEW → VERIFY → CONFIRMATION` progression unchanged.
- Keep `ServicePageHeader`, `ServicePageLayout`, `ServicePanel`, `DetailList`, `ProgressSteps`, `NoticeCard`, and `PrototypeBoundaryCard`.
- Keep request creation and transition methods in `CitizenContext` unchanged.

### CSS

- Treat the current semantic service context at `apps/web/src/design-system.css:L1979-L1984` as migration evidence; final token ownership is `apps/web/src/styles/tokens.css`.
- Replace equal card styling with `data-risk="low|medium|high|highest"` variants.
- Add selected, disabled, busy, failure, and receipt states.
- Put Manage hub, risk grouping, history, and route composition in `apps/web/src/styles/services.css`.
- Put Explain/Confirm input substates, review, verify/submit, validation, action order, and receipt composition in `apps/web/src/styles/forms.css`.
- Put reusable card/action/status/focus state contracts in `apps/web/src/styles/primitives.css`; add or bridge semantic values only in `apps/web/src/styles/tokens.css`.
- Do not add final rules to legacy `design-system.css`; its cited selectors are current-state evidence to migrate and remove under the stylesheet ledger.

### Content

Use:

- “record,” “request,” “demo,” “synthetic,” “not filed,” and “no official change.”

Avoid:

- “refund complete,” “benefits stopped,” “surrender reversed,” “approved,” “eligible,” “verified by government,” and “payment successful.”

### Interactions

- Back/forward navigation preserves the current local step and selections through route state or URL-safe non-sensitive state.
- Reload may restart an unfinished form, but an already-created request must be recovered from request history instead of duplicated.
- Disable double submission while a request is in flight.
- Retry uses the same visible answers and explains whether a request reference already exists.

### Assets

- Use the final route-owned `manage-benefits` scene for `/manage*` and `success-receipt` only in `CONFIRMATION`, as assigned by `07_ILLUSTRATION_ASSET_PLAN.md`.
- Import only the `actor-spots` actually visible in a current result; dynamic text, risk, status, amount, and receipt data remain semantic HTML.
- Do not introduce photographs, government marks, political boundaries, copied official assets, or legacy catch-all illustration variants.
- Art is static at rest, decorative by default, and cannot displace the primary task at 320 px.

## Translation and low-literacy ownership

- The product-content owner approves consequence, uncertainty, synthetic-action, and receipt wording.
- The Hindi/Hinglish localization owner maintains complete parity with English and records unresolved official terms.
- A low-literacy reviewer validates that each card answers “what is this,” “will it change anything,” and “what do I do next” without relying on enums, risk color, or prior portal knowledge.
- These owners sign off before visual QA; translation and low-literacy review are acceptance work, not post-launch polish.

## Implementation order

1. Lock content vocabulary, risk groups, and the five-label citizen sequence mapped onto the unchanged four-stage state model.
2. Add frontend selectors for relevant requests and all status variants.
3. Build the `/manage` hierarchy and history states.
4. Add Explain and Confirm as route-local `INPUT` substates; retain `REVIEW`, existing verify/submit behavior in `VERIFY`, and receipt in `CONFIRMATION`.
5. Apply service-specific content and confirmations in the order refund, surrender, revocation, state transfer.
6. Recompose revocation status and isolate any reviewer-only progression control.
7. Add invalid, loading, empty, failure, retry, and duplicate states.
8. Add English/Hindi/Hinglish copy.
9. Add responsive, dark, reduced-motion, and forced-colors treatments.
10. Update route, interaction, accessibility, and visual tests without changing backend behavior.

## Acceptance criteria

- `/manage` visibly separates read-only, corrective, reversing, and highest-consequence tasks.
- Refund and surrender cannot reach review until consequence and intent confirmations are explicitly checked.
- Every action presents **Explain → Confirm → Review → Synthetic action → Receipt**, mapped exactly to `INPUT/Explain → INPUT/Confirm → REVIEW → VERIFY → CONFIRMATION`.
- The `FlowStage` union, API calls, transitions, request statuses, and persistence model are unchanged.
- All valid routes and `/manage/not-a-service` have a complete, recoverable state.
- Refund receipts do not claim that the displayed scenario total moved.
- Surrender never promises a successful revocation; revocation never promises restored benefits.
- State transfer is unavailable until the wrong State/District applicability gate is answered yes.
- Revocation status represents submitted, under-review, action-needed, completed, and cancelled states and lets the user choose among multiple requests.
- No citizen-facing primary control advances reviewer status without a reviewer-only label.
- Create/transition calls, API endpoints, request types, and persistence remain unchanged.
- Every receipt says it is synthetic and not officially filed.
- Validation, operation failure, duplicate, loading, empty-history, no-request, and retry states are keyboard and screen-reader operable.
- English, Hindi, and Hinglish modes translate the full task, not only its heading, and product-content/localization/low-literacy owners have recorded approval.
- Light, dark, forced-colors, and reduced-motion modes preserve meaning and focus.
- The complete route family uses 30/42/60rem containers, switches composition at 48/64/80rem, has no horizontal overflow at the 320 px stress viewport, and has no automated accessibility violations.
