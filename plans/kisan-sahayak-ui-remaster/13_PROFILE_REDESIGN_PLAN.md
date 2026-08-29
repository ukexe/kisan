# Profile and Corrections Redesign Plan

## Purpose and scope

Redesign `/profile` and its three correction routes around a simple promise: show what the synthetic account contains in friendly language, group related details, explain each action before it starts, compare current and requested values, and make every demo request traceable afterward.

The redesign must preserve mobile/name/missing-information correction behavior, eKYC and payment links, all service-request transitions, safe synthetic-only inputs, receipt/timeline data, invalid-route handling, and backend contracts.

### Evidence baseline

Primary files inspected:

- `apps/web/src/pages/ProfilePages.tsx`
- `apps/web/src/components/SyntheticServiceFlow.tsx`
- `apps/web/src/components/PortalShared.tsx`
- `apps/web/src/components/ServiceIllustration.tsx`
- `apps/web/src/context/CitizenContext.tsx`
- `apps/web/src/context/LanguageContext.tsx`
- `apps/web/src/lib/citizenApi.ts`
- `apps/web/src/lib/format.ts`
- `packages/domain/src/citizen.ts`
- `packages/synthetic-fixtures/src/citizen.ts`
- `apps/web/src/styles.css`, `portal.css`, and `design-system.css`
- current citizen, service-flow, route, responsive, accessibility, API, and fixture tests.

Severity labels apply only to confirmed defects, not implementation phases, test groups, or delivery order:

- **P0:** displayed current/requested identity differs in a way that can mislead the correction; any clipping, overlap, incorrect document language, or false core status is also P0.
- **P1:** major raw-data, traceability, accessibility, or state-comprehension failure.
- **P2:** substantial hierarchy, responsive, or empty/error friction.
- **P3:** polish after information truth and correction flow are secure.

## Route and state inventory

### Route contract

- `/profile` renders `ProfilePage`.
- `/profile/:kind` renders `CorrectionPage`.
- Supported `kind` values are `mobile`, `name`, and `missing`.
- Any other kind renders a safe “Choose the detail you want to fix” state.

Definitions:

- route registration at `apps/web/src/App.tsx:106-113`;
- kind/config handling at `apps/web/src/pages/ProfilePages.tsx:260-418`;
- invalid route at `ProfilePages.tsx:400-417`.

Outbound routes that must remain:

- `/app`
- `/profile/mobile`
- `/profile/name`
- `/profile/missing`
- `/payments`
- `/ekyc`

The AppShell primary Profile link and mobile bottom navigation remain unchanged (`apps/web/src/components/AppShell.tsx:32-38`, `225-238`).

### Profile source state

`ProfilePage` consumes:

- `account?: SyntheticCitizenAccount`;
- all `serviceRequests`;
- `error`;
- `refreshCitizen`;
- current interface language.

Source: `ProfilePages.tsx:30-48`.

Profile fields available in the normalized account:

- display name;
- identity token;
- farmer/registration IDs;
- mobile alias;
- State, district, village;
- language code;
- bank alias.

Contract: `apps/web/src/lib/citizenApi.ts:19-30`.

The source domain account intentionally stores conspicuous tokens such as `SYNTH-FARMER-RUN-*`, `DEMO-MOBILE-RUN-*`, `SYNTH-STATE-RIVERLAND`, and `SYNTH-BANK-GREEN` (`packages/synthetic-fixtures/src/citizen.ts:868-895`). Those values are safe storage tokens, not appropriate primary display copy.

### Profile request state

The profile filters request history to:

- `MOBILE_CORRECTION`;
- `NAME_CORRECTION`;
- `MISSING_INFORMATION`.

Source: `ProfilePages.tsx:46-48`.

Frontend request status union:

- `DRAFT`
- `READY_FOR_REVIEW`
- `MOCK_VERIFIED`
- `SUBMITTED_TO_DEMO`
- `UNDER_SYNTHETIC_REVIEW`
- `ACTION_NEEDED`
- `COMPLETED_SYNTHETIC`
- `CANCELLED`

Each request also carries current step, safe payload, receipt reference, filing status, timeline, and created/updated dates (`apps/web/src/lib/citizenApi.ts:94-140`).

The current backend normalization returns the existing domain statuses without changing the backend contract (`citizenApi.ts:445-468`, `769-777`).

### Correction-flow state

`SyntheticServiceFlow` has four UI stages:

1. `INPUT`
2. `REVIEW`
3. `VERIFY`
4. `CONFIRMATION`

and two asynchronous operations:

- `VERIFY`
- `SUBMIT`

It also tracks values, field errors, operation failure, generated request, optional group index, focus requests, and busy state (`apps/web/src/components/SyntheticServiceFlow.tsx:35-93`, `294-325`).

The target must preserve:

- required/safe-pattern validation;
- focused error summary;
- review/change answers;
- mock verification;
- retry without losing values/request;
- demo-only save;
- receipt;
- request timeline.

### Required target state axes

- account: loading / ready / unavailable / error;
- field value: available / intentionally absent / malformed safe token;
- correction type: mobile / name / missing / invalid;
- correction stage: all four current stages;
- operation: idle / verifying / verify failed / saving / save failed;
- request status: all eight frontend states;
- history: none / one / multiple / expanded / action needed / completed / cancelled;
- before/after: unchanged / edited / invalid / reviewed / saved;
- language/theme/viewport/accessibility preferences.

## Current composition

### `/profile`

Current order:

1. illustrated correction-centre header (`ProfilePages.tsx:50-60`);
2. two-column service layout with prototype boundary aside (`61`);
3. “Profile summary”:
   - second large profile illustration/identity hero;
   - five flat detail cards for name, mobile, location, bank, language;
   - technical boundary disclosure
   (`62-152`);
4. four correction choice cards (`154-197`);
5. compact request history or empty state (`199-246`).

### `/profile/:kind`

Current order:

1. correction header;
2. optional name-route gap card and prototype boundary aside;
3. static “Compare the change” panel;
4. `SyntheticServiceFlow`.

Source: `ProfilePages.tsx:428-490`.

### Shared flow

The flow renders progress, form, safety notice, review, mock verification, save, receipt, and timeline (`SyntheticServiceFlow.tsx:327-670`).

## Confirmed defects and actual root causes

### PRO-01 — P0 — displayed “current name” and submitted current alias are different values

**User impact:** the citizen sees “Demo farmer” as the recorded value, while the name-correction request is built from a hidden run-scoped alias. The before/after explanation therefore does not accurately identify the value being corrected.

**Actual root cause:**

- Normalization retains the source farmer alias as `account.profile.displayName` (`apps/web/src/lib/citizenApi.ts:356-371`).
- Profile hard-codes “Demo farmer” in the hero and name card instead of using a friendly presentation derived from that source (`ProfilePages.tsx:71-85`).
- Correction comparison also hard-codes “Demo farmer” (`ProfilePages.tsx:456-469`).
- Request creation uses `account.profile.displayName` as `currentNameAlias` (`citizenApi.ts:636-645`).

The target may display “Demo farmer,” but it must derive it from and remain traceably paired with the exact synthetic source token.

### PRO-02 — P1 — raw synthetic identifiers are primary profile content

**User impact:** long machine tokens look broken, are hard to scan, and obscure the meaning of otherwise safe demo data.

**Actual root cause:**

- Mobile alias is rendered directly (`ProfilePages.tsx:91-102`).
- Location renders raw village and district aliases (`104-117`).
- Bank alias renders directly (`119-130`).
- Language renders raw `en`, `hi`, or `hi-Latn` (`132-141`).
- Request type uses `replaceAll("_", " ")`, and raw receipt reference is the only identifier shown (`199-236`).
- Correction comparison exposes the raw identity token (`456-469`).
- Account normalization humanizes geography only in the separate geography catalog; profile values are passed through unchanged (`citizenApi.ts:361-371` versus `561-568`).
- `lib/format.ts` contains only date and number formatters (`apps/web/src/lib/format.ts:1-18`).

Safe storage tokens still require a dedicated friendly display layer.

### PRO-03 — P1 — “before and after” never shows the actual requested value

**User impact:** the comparison promises review but shows only a generic target such as “A new demo mobile alias”; it does not update when the user selects/types the proposed value.

**Actual root cause:**

- `correctionConfig.targetSummary` is a static string (`ProfilePages.tsx:262-272`, values at `274-397`).
- The comparison renders that string outside the flow (`ProfilePages.tsx:456-478`).
- `SyntheticServiceFlow` owns `values` privately (`SyntheticServiceFlow.tsx:70-88`) and exposes no value-change/render-preview contract (`45-69`).
- Exact values appear only later in the generic review list (`SyntheticServiceFlow.tsx:492-509`).

### PRO-04 — P1 — request history omits the request’s meaning and timeline

**User impact:** after leaving confirmation, citizens can see a machine-like type, receipt token, and status but not what changed, when it changed, the current step, or request events.

**Actual root cause:**

- Profile history renders only `type`, `receiptReference`, and status chip (`ProfilePages.tsx:199-237`).
- The normalized request already contains `currentStep`, payload, timeline, created, and updated fields (`citizenApi.ts:124-140`, `445-468`).
- The timeline is rendered only inside the transient confirmation stage (`SyntheticServiceFlow.tsx:614-667`), which is lost when the route remounts.

### PRO-05 — P1 — request status formatting is incomplete

**User impact:** supported statuses can fall back to lower-case machine text and inconsistent tone.

**Actual root cause:**

- `requestStatusLabel` handles only completed, action needed, under review, and submitted (`ProfilePages.tsx:252-257`).
- The frontend type contains eight statuses (`citizenApi.ts:106-114`).
- Tone logic in history has only completed, action needed, and “everything else” (`ProfilePages.tsx:225-235`).
- Confirmation independently formats status with `replaceAll("_", " ")` (`SyntheticServiceFlow.tsx:624-641`).

### PRO-06 — P2 — profile details and correction choices duplicate navigation

**User impact:** the same name/mobile/missing actions appear once as terse links inside detail cards and again as large correction cards, making the page longer without adding decision support.

**Actual root cause:**

- Detail-card actions use generic labels “Correct,” “Change,” “Review,” and “Check payment” (`ProfilePages.tsx:77-141`).
- A second four-card action grid repeats the destinations (`154-197`).
- CSS allocates two-column detail cards and 8.5rem correction tiles (`design-system.css:3759-3832`, `3847-3878`).

### PRO-07 — P2 — duplicate profile illustrations delay actual account data

**User impact:** mobile users see the header illustration and then another profile illustration before reaching fields.

**Actual root cause:**

- `ServicePageHeader` automatically chooses a profile illustration from “Correction Centre”/title (`PortalShared.tsx:34-65`).
- `ProfilePage` renders another `ServiceIllustration kind="profile"` (`ProfilePages.tsx:62-76`).
- At ≤760 px the header art is moved before copy and remains up to 9.5rem wide, while the identity hero art remains up to 11rem high (`design-system.css:5162-5177`, `5257-5268`).

### PRO-08 — P2 — account-unavailable state can lack retry

**User impact:** if account loading ends without an error string, the page says it is preparing forever or unavailable without a retry control.

**Actual root cause:** retry is shown only when `error` is truthy (`ProfilePages.tsx:33-43`).

### PRO-09 — P0 — language semantics and copy are only partially localized

**User impact:** Hindi/Hinglish selection changes the header but most profile/action/request content stays English, and the document language remains English.

**Actual root cause:**

- Only title/description use translated keys (`ProfilePages.tsx:52-55`).
- Most content is hard-coded English throughout `ProfilePages.tsx`.
- `LanguageProvider` sets `document.documentElement.lang = "en"` for every selection (`apps/web/src/context/LanguageContext.tsx:239-242`).

### PRO-10 — P2 — test coverage proves flow mechanics, not profile comprehension

**User impact:** raw-token, comparison, request-history, and duplicated-layout regressions can ship while the tested correction still completes.

**Actual root cause:**

- Citizen E2E tests only the mobile correction happy path from link to receipt (`tests/e2e/citizen-portal.spec.ts:26-46`).
- Route tests cover reflow, invalid kind, and field-error focus (`tests/e2e/route-matrix.spec.ts:23-75`, `93-106`).
- Accessibility route matrix includes only `/profile` and `/profile/mobile`, not every correction state (`tests/e2e/accessibility.spec.ts:38-75`).
- There is no Profile visual baseline (`tests/e2e/visual.spec.ts:40-112`).

## Friendly formatter contract

Add a shared, client-only presentation module. It must never alter stored/submitted values.

### Return shape

Prefer:

```ts
interface FriendlyValue {
  display: string;
  technical: string;
  synthetic: true;
  kind: "name" | "mobile" | "location" | "bank" | "language" | "reference" | "status";
}
```

This prevents a lossy formatter from accidentally feeding friendly text back into API payloads. Friendly display is a render-time projection only: it must not change account normalization, request payload normalization, validation input, mutation input, persisted values, or equality checks.

### Required formatters

- `formatSyntheticName`
  - `SYNTH-FARMER-RUN-*` → “Demo farmer”
  - exact token remains in technical detail.
- `formatSyntheticMobile`
  - primary/family/harvest tokens → “Demo mobile · Primary/Family helper/Harvest.”
- `formatSyntheticLocation`
  - remove structural `SYNTH-STATE|DISTRICT|VILLAGE-` prefixes;
  - title-case words;
  - append “(fictional)” once.
- `formatSyntheticBank`
  - `SYNTH-BANK-GREEN` → “Demo bank · Green.”
- `formatLanguage`
  - `en` → “English”
  - `hi` → “हिन्दी”
  - `hi-Latn` → “Hinglish (Roman Hindi)”
- `formatRequestType`
  - explicit labels for all profile request types.
- `formatRequestStatus`
  - exhaustive labels, tones, icons, and next-action descriptions for all eight frontend statuses.
- `formatDemoReference`
  - primary display: “Demo request reference” plus a short, non-ambiguous suffix;
  - full token available via copy/details.

Rules:

- Never make a synthetic value look like a real phone, Aadhaar, bank account, or PM-KISAN registration number.
- Never remove the visible “demo/synthetic/fictional” boundary.
- Never use formatted values in mutation payloads.
- Unit-test every known token pattern and safe unknown fallback.

## Target information hierarchy

### `/profile`

1. **Profile identity:** friendly name, “Synthetic beneficiary,” account state.
2. **Needs attention:** correction/eKYC request requiring action, if any.
3. **Grouped recorded details:**
   - Identity and registration
   - Contact and language
   - Farm/location
   - Payment setup
4. **Descriptive actions:** one action beside the field it changes; no duplicate generic action grid.
5. **Request history:** latest request status/current step first, then prior requests.
6. **Demo technical details:** exact safe aliases/tokens collapsed.
7. **Prototype boundary.**

### Descriptive field actions

- Name: “Request a demo name correction.”
- Mobile: “Change the demo mobile alias.”
- Missing/farm detail: “Review or add missing demo information.”
- Bank/payment: “Open Payment Centre” (not “edit bank,” because no such route exists).
- Language: “Change language in the page header,” with focus/link behavior if practical.
- eKYC: “Open eKYC guidance.”

### `/profile/:kind`

1. action identity and safety boundary;
2. actual current → requested comparison;
3. input;
4. review;
5. mock verification;
6. save-to-demo confirmation;
7. receipt and durable request timeline;
8. return to profile/history.

## Before/after design

### Input stage

- Show the one relevant current field, friendly value, and “synthetic source” badge.
- Proposed side updates live as the user changes the field.
- If unchanged or invalid, say so explicitly.
- For missing-information correction, compare:
  - selected missing field;
  - current state “Not recorded in this synthetic projection”;
  - proposed replacement.

### Review stage

- Freeze a clear comparison:
  - Current recorded value
  - Requested demo value
  - What will happen: demo request only
  - What will not happen: no PM-KISAN/UIDAI/phone/bank/land change
- Continue to use exact source values internally.

### Confirmation stage

- Show the same comparison with status, receipt, created time, current step, and “Not filed.”
- Link back to `/profile` with the new history row discoverable/focused.

## Request history design

Each row shows:

- friendly request type;
- requested change summary derived safely from `payload`;
- status label/icon/tone;
- current step;
- created/updated date;
- friendly receipt reference.

Expanded detail shows:

- full safe demo reference with copy action;
- before/requested values;
- every timeline item with formatted time;
- filing status;
- retry/continue action only when the existing route/API supports it;
- exact synthetic payload under “Demo technical details,” not by default.

Sort newest updated request first while preserving stable order. Empty history remains a positive onboarding state, not evidence that the account is complete.

## Responsive composition

Follow [05 Layout and Responsive Plan](./05_LAYOUT_RESPONSIVE_PLAN.md): global mobile-first base plus only `48rem`, `64rem`, and `80rem` `min-width` enhancements. Component fit uses named `page-region` and `flow-region` containers at only `30rem`, `42rem`, and `60rem`; do not retain or recreate `760`, `900`, or `1100` px route breakpoints.

### Global base, below `48rem`

- First viewport: friendly name/account scope and any action-needed request.
- Grouped details, descriptive field actions, and request history remain in source order.
- Each field value precedes its full-width action below a `30rem` owner.
- Correction comparison stacks Current → Requested with a textual relationship; request rows stack without token overflow.

### Global enhancements

- At `48rem`, increase spacing and allow short independent rows only when their named container reaches `30rem`.
- At `64rem`, enable the desktop shell; a profile side rail requires `page-region >= 60rem` and non-short height.
- At `80rem`, increase bounded whitespace without widening form or history reading measure.

### Named-container composition

- `flow-region >= 30rem`: short field facts or flow actions may share a row while DOM order remains unchanged.
- `flow-region >= 42rem`: Current/Requested comparison may split side by side and guided progress may become horizontal only after translated zoom-fit tests.
- `page-region >= 60rem`: use a 7/5 grouped-details / needs-attention-and-history composition.

### 320 CSS px stress state

- 1rem-equivalent core text, 44 px controls, and full-width actions.
- Full synthetic tokens appear only in disclosures and wrap anywhere; chips cannot displace values/actions.
- No clipping, overlap, document scroll, or form action hidden by bottom navigation/toast.

## Component and API changes

### Components

Add or extract:

- `ProfileIdentitySummary`
- `ProfileFieldGroup`
- `ProfileFieldRow`
- `ProfileAttentionSummary`
- `ProfileRequestHistory`
- `ProfileRequestRow`
- `CorrectionComparison`
- `FriendlyTechnicalValue`

`SyntheticServiceFlow` receives backwards-compatible optional presentation hooks:

- `comparison?: { current: FriendlyValue; describeRequested(values): FriendlyValue }`
- or `renderComparison(values, stage, request)`
- optional `onConfirmation`/return link metadata.

Existing callers without these props keep current behavior.

### Context and API

- No backend contract changes.
- Continue using `CitizenContext.createServiceRequest` and `transitionServiceRequest`.
- Preserve source values in `account` and request payloads.
- Freeze `CitizenContext`, account/request normalization, API payloads, domain/request unions, mutation semantics, and polling ownership/behavior.
- Build friendly view models at render time.
- Use existing request `timeline`, `currentStep`, `payload`, timestamps, receipt, and filing status.
- Do not infer an editable bank action or introduce unsupported profile mutations.
- Keep invalid-kind handling and current safe patterns.

## CSS change plan

1. Replace flat `.profile-detail-grid` cards (`design-system.css:3759-3832`) with group containers and compact field rows.
2. Remove the duplicate large identity illustration; keep one route-specific asset.
3. Replace duplicated `.correction-choice-grid` navigation (`design-system.css:3847-3878`) with contextual actions or a compact fallback action group.
4. Add:
   - `.profile-field-group`
   - `.profile-field-row`
   - `.friendly-technical-value`
   - `.profile-attention-summary`
   - `.profile-request-row`
   - `.correction-comparison`
5. Make technical tokens wrap inside their own details without forcing `overflow-x: clip`.
6. Keep the current flow controls, focused error states, progress, receipt, and timeline styles, adjusting only hierarchy/spacing.
7. Preserve service-profile tokens, light/dark palettes, focus ring, 44 px controls, reduced motion, forced colors, and print.
8. Author base layout first, then only global `48rem`/`64rem`/`80rem` and named-container `30rem`/`42rem`/`60rem` rules.

## Content transformations

- “Your synthetic profile” remains explicit, but primary values use friendly nouns.
- “Name” → “Profile name shown in this demo.”
- “Mobile” → “Demo contact alias.”
- “Farm location” → “Fictional farm location.”
- “Bank setup” → “Demo payment destination.”
- “Preferred language” displays the actual language name.
- Avoid raw underscore labels and all-lowercase fallback states.
- Use “request,” “review,” and “saved to demo” precisely; never “updated in PM-KISAN.”
- Request history explains “what you asked to change,” not only request type.
- Name route keeps the documented official-route gap, but it remains secondary to the safe demo action.

## Interactions and motion

- Group sections may be always open on desktop and native disclosures on mobile; state and focus must remain stable.
- Friendly technical values use a disclosure plus copy button with success/error announcement.
- Live before/after updates must not steal focus or announce every keystroke; announce only validation/review transitions.
- Existing flow-stage focus behavior remains (`SyntheticServiceFlow.tsx:95-111`).
- History expansion is independent per request.
- The page and all illustration assets are static at rest.
- Use exactly `130ms` for press/selection feedback, `210ms` for local disclosure/result replacement, and `360ms` for route or guided-flow stage arrival; immediate updates are valid and no other duration is introduced.
- Reduced motion removes illustration pencil movement and expansion animation.

## Illustration assets

- The final route-owned asset is `profile-correction` from [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md); confirmation may state-load `success-receipt`.
- `ServiceIllustration kind="profile"` is a transitional adapter only and must not remain the final route asset contract.
- Use Lucide user/mobile/location/bank/language/edit icons and one `profile-correction` scene per route; compact containers use its approved crop.
- Do not create realistic ID cards, Aadhaar imagery, official seals, phone numbers, bank logos, or document scans.
- Correction success may use the existing generic success illustration only when labelled “saved in demo,” never “officially updated.”

## Light, dark, and accessibility states

- Verify profile, info, payment, discovery, warning, error, and success tokens in both themes.
- Field groups use semantic headings; values/actions are associated programmatically.
- One `h1`; group and history headings are `h2`; request/detail headings are `h3`.
- Correct the HTML `lang` attribute and add local `lang` attributes for Hindi/Hinglish/English fragments.
- Descriptive link names include the field/action; avoid repeated “Correct,” “Change,” and “Review.”
- Current/requested comparison is readable in DOM order without visual arrows.
- Error summary, invalid fields, operation errors, and stage focus behavior remain intact.
- History status uses text and icon, never color only.
- At 200%/400% zoom, rows stack and token details wrap.
- Forced colors retain group, status, action, error, comparison, and timeline boundaries.

## Empty, loading, error, and success variants

### Loading

- Profile summary skeleton/status plus request-history skeleton.
- Correction route waits for account before showing comparison; no fake current value.

### Account unavailable/error

- Always offer retry, whether or not an error string exists.
- Preserve shell and safe links.

### Missing field value

- Show “Not recorded in this synthetic account,” never an empty line or `"undefined"`.
- Offer only a supported correction route.

### No requests

- Keep “No correction requests yet,” explain what will appear, and link to the relevant fields/actions.

### Request states

- Render all eight statuses exhaustively.
- Action-needed requests surface at top.
- Cancelled requests remain in history with no success styling.

### Verification/save failure

- Preserve entered values and generated request as current flow already does.
- Explain whether a request exists and that nothing was filed.

### Success

- Show exact requested demo value, friendly display, reference, status, timeline, and “Not filed in prototype.”
- Returning to Profile reveals the matching history row.

## Preservation invariants

- `/profile`, all three supported correction routes, invalid-kind handling, `/ekyc`, and `/payments` remain.
- Mobile, name, and missing-information fields, validation patterns, consent checkboxes, review, mock verification, save, receipts, and timelines remain functional.
- Friendly formatting never changes API payload values.
- Friendly formatting also never changes account/request normalization, validation, persisted values, or mutation inputs.
- Exact safe tokens remain available in technical detail for auditability.
- All request statuses/transitions remain backend-owned.
- No real identity, phone, Aadhaar, bank, land, registration, or grievance value is accepted.
- No official update, authentication, filing, or endorsement is implied.
- Full PM-KISAN service capability remains reachable through AppShell, Home, and Services.
- Theme, language, keyboard, reduced-motion, forced-color, responsive, and print behavior are preserved.
- Contexts, API/domain contracts, normalization, mutations, and polling behavior remain frozen.

## Implementation sequence

1. Add formatter unit tests and profile-view tests that reproduce raw-token/current-name defects.
2. Implement lossless `FriendlyValue` formatters.
3. Build grouped profile view models and exhaustive request presentation.
4. Replace flat/duplicated profile composition with grouped rows and descriptive actions.
5. Extend `SyntheticServiceFlow` with optional live comparison rendering.
6. Implement input/review/confirmation before-and-after states for all three corrections.
7. Expand durable Profile request history using existing request/timeline data.
8. Add loading, missing-field, all-status, and retry variants.
9. Apply responsive CSS and remove duplicate illustration.
10. Validate language semantics, themes, keyboard, zoom, reduced motion, forced colors, print, and visual baselines.

## Acceptance tests

### Identity and payload-truth tests

- Displayed current name is a friendly presentation of the exact `account.profile.displayName` used in the request; test proves the technical source matches.
- Before/after shows the actual selected/typed requested value for mobile, name, and missing-information flows.
- Friendly formatting is never submitted in place of the exact source/request token.

### Formatting, history, and language tests

- No raw `SYNTH-*`, `DEMO-MOBILE-*`, `hi-Latn`, or underscore request status appears as primary profile copy.
- Exact safe tokens remain available under labelled technical details.
- All eight request statuses map exhaustively to expected label, tone, icon, and next-action copy.
- Request history shows type, requested change, status, current step, dates, reference, filing boundary, and timeline.
- A completed correction remains inspectable after leaving the confirmation stage.
- Hindi/Hinglish modes use correct document/local language semantics.

### Responsive and regression tests

- Profile has no duplicated action destinations with ambiguous labels.
- Only one profile illustration appears before recorded details.
- Account-unavailable always has retry; missing values and no-history states are distinct.
- The 320 stress state and 360, 375, 390, 412, 768, 1024, 1280, and 1440 px checks have no overflow, clipping, overlap, or bottom-nav obstruction.
- Keyboard-only flow completes all three correction types and expands/copies technical/history detail.
- Axe has no serious/critical violations for profile ready/empty/action-needed and every correction stage/error/success state.
- Light/dark/forced-color and reduced-motion tests cover profile, comparison, errors, and history.
- Visual baselines cover desktop Profile, mobile Profile, live comparison, and populated history.

## Dependencies and delivery order

- Shared alias, date, status, and language formatting should also serve Home, Payment, and Recovery plans.
- Home service-request attention must use the same request presentation: [10 Home Redesign Plan](./10_HOME_REDESIGN_PLAN.md).
- Payment bank/location/reference presentation should consume the same friendly-value layer: [11 Payment Redesign Plan](./11_PAYMENT_REDESIGN_PLAN.md).
- Recovery case/event references should share technical-value disclosure behavior: [12 Recovery Redesign Plan](./12_RECOVERY_REDESIGN_PLAN.md).
- Formatter/view-model tests precede component and CSS work.
- `SyntheticServiceFlow` API extension precedes correction comparison implementation.
- No database migration or breaking backend/API release is required.
