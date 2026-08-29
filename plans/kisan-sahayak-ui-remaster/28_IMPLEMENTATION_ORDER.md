# 28 Implementation Order

Status: implementation handoff; no application change is authorized by this document-creation task  
Scope: the active React web UI and its E2E/UI regression tests  
Companion runbook: [30 Execution Order](./30_EXECUTION_ORDER.md)

## 1. Outcome and governing rule

Implement the UI remaster as a sequence of reversible, test-gated batches. P0-P3 are defect-severity labels only, never work-stage or enhancement labels. Every P0 defect must be fixed and verified before route remodeling; lower-severity defects retain their assigned severity wherever they are repaired. Illustration and motion work is the unranked `A1` enhancement stage and follows the route stages.

This is not a greenfield rebuild. Preserve the active route graph, authenticated behavior, natural-language routing, synthetic service flows, recovery state transitions, SMS semantics, source and safety boundaries, and all existing deep links.

The implementation order resolves cross-document conflicts as follows:

1. Frozen behavior and safety boundaries in this document and [29 Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md) win over visual preferences.
2. [02 Global Design System](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md), [03 Color and Contrast](./03_COLOR_CONTRAST_PLAN.md), [04 Typography](./04_TYPOGRAPHY_PLAN.md), [05 Layout and Responsive](./05_LAYOUT_RESPONSIVE_PLAN.md), [06 Component Redesign](./06_COMPONENT_REDESIGN_PLAN.md), [07 Illustration Assets](./07_ILLUSTRATION_ASSET_PLAN.md), [08 Interaction and Motion](./08_INTERACTION_MOTION_PLAN.md), and [09 Accessibility](./09_ACCESSIBILITY_PLAN.md) own system-level decisions.
3. Route plans [10](./10_HOME_REDESIGN_PLAN.md) through [19](./19_PUBLIC_WEBSITE_REDESIGN.md) own route composition, but may not reintroduce old breakpoints, colors, selectors, component variants, or motion.
4. [22 Code/File Change Ledger](./22_CODE_FILE_CHANGE_LEDGER.md), [23 Screen Remediation Matrix](./23_SCREEN_REMEDIATION_MATRIX.md), and [24 Interaction Matrix](./24_INTERACTION_MATRIX.md) identify coverage; this document owns sequence.
5. If any sibling document implies an API, domain, fixture, database, authentication, deployment, dependency, framework, map-library, or animation-library change, that part is out of scope.

Specific reconciliation rules for concurrently authored siblings:

- [02](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md) owns logical token/layer responsibilities and [03](./03_COLOR_CONTRAST_PLAN.md) owns exact color values/ratios. [22](./22_CODE_FILE_CHANGE_LEDGER.md) and this document own the final physical modular CSS split: the three current sheets are temporarily imported into a lowest `legacy` layer, then retired; the new `styles/index.css` is an ownership entry point, not a fourth corrective override.
- [05](./05_LAYOUT_RESPONSIVE_PLAN.md) and [20](./20_MOBILE_REMEDIATION.md) own the canonical `48/64/80rem` viewport and `30/42/60rem` container thresholds; those replace any legacy pixel breakpoint table repeated elsewhere.
- [07](./07_ILLUSTRATION_ASSET_PLAN.md) owns final asset replacement. A route document that says “reuse `ServiceIllustration`” means use it as a transitional adapter, not cancel the approved new asset family.
- [25](./25_PERFORMANCE_PLAN.md) owns asset/runtime budgets, but its route-owned catalog-loading and no-off-route-polling recommendations conflict with the explicit context/polling freeze in [00](./00_UI_REMASTER_MASTER_PLAN.md), [22](./22_CODE_FILE_CHANGE_LEDGER.md), and this request’s behavior-preservation rule. Record those two optimizations as deferred follow-up scope; do not edit `CitizenContext`, `LiveSmsContext`, or `useLiveSmsFeed` in this remaster.

## 2. Frozen scope

### 2.1 Never change during this UI remaster

- `apps/api/**`, including API handlers, service behavior, repository behavior, and reviewer authentication.
- `packages/api-contract/**`, `packages/domain/**`, `packages/rules-engine/**`, `packages/synthetic-fixtures/**`, `packages/db-schema/**`, `packages/adapter-ports/**`, `packages/mock-adapters/**`, `packages/ai-orchestration/**`, `packages/safety/**`, `packages/sms/**`, `packages/packet-builder/**`, and `packages/observability/**`.
- Database schema, migrations, seed behavior, connection handling, and Drizzle configuration.
- Reviewer credentials, token/session semantics, route protection, login return-state semantics, and logout behavior.
- Cloudflare Worker behavior, Wrangler files, deployment settings, environment variables, Vite configuration, TypeScript configuration, Playwright configuration, Vitest configuration, and release scripts.
- Root and workspace `package.json` dependency lists, lockfiles, package manager, React, React Router, Vite, Lucide, test frameworks, and build tooling.
- API paths, request bodies, headers, idempotency keys, response types, error envelopes, polling truthfulness, and state-machine event names in `apps/web/src/lib/api.ts` and `apps/web/src/lib/citizenApi.ts`. The sole exception is an additive UI projection in `apps/web/src/lib/citizenApi.ts` that retains knowledge sections and all source references already present in the current API response for Help; it may not change URLs, requests, payloads, backend/data/status behavior, or fabricate content.
- Failure IDs, adapter mappings, lifecycle strings, receipt semantics, fixture IDs, synthetic labels, and “not filed” boundaries.
- Existing route paths and redirects. Do not rename, remove, or repurpose `/`, `/about-safety`, `/login`, `/app`, `/payments`, `/services`, `/profile`, `/profile/:kind`, `/grievances`, `/registration`, `/registration/status`, `/beneficiaries`, `/ekyc`, `/help`, `/help/contacts`, `/resources`, `/resources/pm-kmy`, `/manage`, `/manage/revocation-status`, `/manage/:action`, `/sms`, `/conversation`, `/internal/reviewer`, `/demo`, `/reviewer`, `/recovery`, `/case/:caseAlias`, `/case/:caseAlias/sms`, `/case/:caseAlias/packet`, or `*`.
- Documentation changes in this UI implementation are limited to `docs/DESIGN_SYSTEM.md`. Changes to `README.md`, any `DEMO*`, `SUBMISSION*`, or `FINAL_VALIDATION*` document require separate explicit approval and are deferred.

### 2.2 Prohibited additions

- No new runtime dependency.
- No CSS/component framework.
- No map, chart, carousel, icon, state-management, form, or animation library.
- No geographic India map for the current fictional, geometry-free hierarchy.
- No 3D, WebGL, canvas spectacle, video background, stock art, copied government asset, emblem, seal, Aadhaar replica, official logo, or baked text in illustrations.
- No new API, backend field, domain enum, request transition, fixture, database table, auth step, or deployment feature to support a visual design.
- No `!important`-based specificity repair, blanket `overflow-x: hidden/clip`, fixed text-card height, arbitrary negative margin, or route-local hard-coded color patch.

### 2.3 Behavior invariants

- Rules decide; AI may interpret, explain, or draft but never decides status or mutates workflow authority.
- User self-report and synthetic recheck remain separate events and separate visible states.
- Account snapshots and recovery outcomes remain visibly separate.
- Packets remain gated, draft-only, downloadable/copyable, and never filed.
- SMS keeps the start → message → DONE → YES → CHECK causal path and preserves message text after a failed send.
- Live SMS remains truthful: checking, simulator-default, live, stale, unavailable, and cached states must not be conflated.
- All service requests remain isolated to the reviewer run and explicitly synthetic.
- Public service selection still reaches reviewer access with the requested destination and safe route state.
- Every valid and invalid dynamic route remains reachable and recoverable.

## 3. Evidence baseline

The active app imports `styles.css`, then `portal.css`, then `design-system.css` from `apps/web/src/main.tsx`. The approximately 12.4k-line cascade contains legacy structure, later remaster overrides, duplicated breakpoints, and broad descendant selectors. Passing “no document scroll” assertions is not sufficient because `design-system.css:231-236` clips overflow on `html`, `body`, and `#root`.

Tracked visual baselines cover only selected public, login, services, payments, grievance, beneficiary-map, and recovery states; they are not proof that every current route is fresh. Before changing a selector, the implementation agent must generate current deterministic evidence and label any pre-existing failure. Do not overwrite tracked screenshots until the final visual gate.

Current route behavior is covered across:

- `tests/e2e/public-site.spec.ts`
- `tests/e2e/citizen-portal.spec.ts`
- `tests/e2e/citizen-services.spec.ts`
- `tests/e2e/canonical-demo.spec.ts`
- `tests/e2e/packet-fallback.spec.ts`
- `tests/e2e/route-matrix.spec.ts`
- `tests/e2e/responsive.spec.ts`
- `tests/e2e/accessibility.spec.ts`
- `tests/e2e/performance.spec.ts`
- `tests/e2e/visual.spec.ts`
- `tests/e2e/contrast-registry.spec.ts` after it is created in Phase 2
- `tests/e2e/helpers.ts`

## 4. Priority ledger

### P0 — release blocking; complete before P1

1. Four confirmed structural `span` collisions:
   - `portal.css:335-343` — `.portal-service-card > span` forces every direct span to `46px × 46px`; it captures `.portal-service-card__action` in `PublicServiceHub.tsx:348-353`.
   - `portal.css:1363-1370` — `.home-service-catalog > div > a > span` forces the visual, copy, and action regions of each `home-service-card` to `40px × 40px`; the collision is visible in the current mobile evidence.
   - `styles.css:2449-2456` — `.experience-trace li > span` forces both the icon and text wrapper emitted by `TraceStep` in `AppHome.tsx:352-357` to `26px × 26px`.
   - `portal.css:2491-2500` — `.resource-grid__scheme-card > span` forces both the intended `42px` icon and the direct-child `LabelChip` span in `HelpResourcePages.tsx:396-405` into the icon box.
2. The `.language-toggle` name collision:
   - `portal.css:1-21` assumes a select-based interface control.
   - `styles.css:2268-2325` assumes the SMS language button group.
   - `LanguageToggle` emits `language-toggle language-selector`, while `SmsSimulator` emits a `fieldset.language-toggle`.
3. Incorrect document language:
   - `index.html` starts with `lang="en"`.
   - `public/theme-init.js:24` always resets it to `en`.
   - `LanguageContext.tsx:239-242` always resets it to `en`, even after हिन्दी or Hinglish is selected.
4. Masked or real clipping/overflow:
   - remove root-level clipping as a diagnostic and production “fix”;
   - find and fix the owning component;
   - keep local scrolling only for explicitly tested regions such as message history and wide semantic data tables.
5. Contrast failures identified in [03 Color and Contrast](./03_COLOR_CONTRAST_PLAN.md), including live-SMS text inherited from inverse surfaces onto pale message fills and invalid dark-theme foreground/fill pairs.
6. Confirmed/pending global runtime failures from [00 Master Plan](./00_UI_REMASTER_MASTER_PLAN.md) and [29 Final Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md):
   - at `390×844`, `/sms` `.sms-guided-journey-link` intersects the fixed `.mobile-bottom-nav`;
   - at `390×844`, `/conversation` “Start synthetic messages” intersects the same bottom navigation;
   - route focus can scroll `.app-content > .disclosure` behind the sticky `.app-topbar`;
   - no React render/lazy error boundary protects the root;
   - the fixed error toast must be proven clear of bottom navigation/current actions;
   - mobile fixed-height illustration hosts must be proven decorative or made non-clipping.
7. Presentation-truth defects already exposed by code evidence:
   - Home must not label a payment from an unrelated service-request status.
   - Payment must distinguish absent, returned, processing, action, contradictory, unrelated-case, clear, and credited states; an active case is relevant only when linked to the account.
   - A newly requested case alias must never render the previous `activeCase` while loading or after a mismatch.
   - Grievance cannot default the citizen into Payment or expose submission before the appropriateness decision.
   - Consequential Manage actions require explicit consequence and intent confirmation.
   - Beneficiary discovery cannot present an India-like map or frontend-derived paid/eKYC/trend values as sourced facts.
8. Any clipped text, overlapping control, hidden primary action, invisible focus indicator, inaccessible drawer/menu, or broken canonical recovery/form journey exposed by the fresh baseline.

### P1 — major defect

- A confirmed defect that blocks or materially impairs a core task, meaning, accessibility, safety comprehension, or supported layout but is not release-blocking under the P0 definition.
- Payment recovery remains the flagship. Any actual Payment/recovery defect keeps its evidence-based P0-P3 severity regardless of the route stage where it is repaired.

### P2 — moderate defect

- A confirmed defect with a viable workaround that degrades a non-core interaction, visual comprehension, accessibility detail, or supported responsive state.
- Enhancement work is never labelled P2. A visual defect found while implementing `A1` retains its independently assigned severity.

### P3 — minor defect

- A confirmed low-impact defect that does not impair task completion, meaning, safety, or accessibility conformance.
- Enhancement, illustration, motion, and optional refinement are not P3 merely because they are deferrable.

## 5. Dependency graph

```mermaid
flowchart TD
  B0["B0 Baseline, route/state inventory, fresh evidence"]
  P0A["P0-A Four span collisions + language class collision"]
  P0B["P0-B html lang + root overflow + contrast"]
  P0C["P0-C Presentation truth and safety guards"]
  F1["F1 CSS layers, canonical tokens, themes, type, responsive contract"]
  F2["F2 Typed primitives, error states, route/illustration metadata"]
  S1["S1 App shell, sidebar, header, public navigation"]
  R1["R1 Public hub, Home, Services"]
  R2["R2 Payments and Recovery flagship"]
  R3["R3 Forms, Profile, Registration, eKYC, Manage, Grievance"]
  R4["R4 Help, Resources, Contacts, Coverage Explorer, SMS"]
  A1["A1 Illustration integration and causal motion"]
  X1["X1 Legacy/dead-code retirement"]
  V1["V1 Full regression and acceptance"]

  B0 --> P0A
  B0 --> P0B
  P0A --> P0C
  P0B --> P0C
  P0C --> F1
  F1 --> F2
  F2 --> S1
  S1 --> R1
  S1 --> R2
  R1 --> R2
  F2 --> R3
  S1 --> R3
  F2 --> R4
  S1 --> R4
  R2 --> A1
  R3 --> A1
  R4 --> A1
  A1 --> X1
  X1 --> V1
```

No arrow may be bypassed. Route-family work may occur on separate branches only after its shared predecessors are merged and green. On one branch, use the order shown to avoid simultaneous cascade and markup ambiguity.

## 6. Work-package matrix

| ID | Severity / type | Package | Depends on | Completion evidence |
|---|---|---|---|---|
| B0 | evidence stage | Baseline, route/state inventory, current screenshots, test failure ledger | none | Current behavior and pre-existing failures recorded without updating baselines |
| P0-A | P0 | Structural selector and class-name fixes | B0 | All four collisions have class-owned selectors; language controls have separate names |
| P0-B | P0 | Document language, root overflow, contrast, focus visibility | B0 | English/Hindi/Hinglish root language, geometry probe, contrast matrix, keyboard checks pass |
| P0-C | P0 | Presentation truth, fixed-nav/focus geometry, render fallback, toast/art safety | P0-A, P0-B | Exhaustive state/runtime tests pass without API/domain changes |
| F1 | remediation stage | CSS ownership, tokens, themes, type, breakpoints, named containers | P0-C | No unverified pair; no fourth corrective override; 48/64/80rem and 30/42/60rem contracts active |
| F2 | remediation stage | Typed primitives, async/error states, route/service presentation manifest | F1 | Shared component state tests and route metadata tests pass |
| S1 | remediation stage | Public and authenticated shells | F2 | Drawer/sidebar/header/nav tests pass at all threshold boundaries |
| R1 | route stage | Public hub, account Home, service catalog | S1 | Search, destination state, cards, themes, languages, and geometry pass |
| R2 | flagship route stage | Payments, conversation-to-recovery, standalone/embedded recovery, packets | S1, R1 | Canonical recovery and packet fallback suites pass unchanged in meaning |
| R3 | route stage | Guided forms, profile/corrections, registration/eKYC, manage, grievance | F2, S1 | Validation, error/retry, receipt, duplicate, invalid route, and no-filing gates pass |
| R4 | route stage | Help/resources/contacts, Coverage Explorer, SMS/live mirror | F2, S1 | Catalog states, hierarchy traversal, SMS causality, stale/unavailable states pass |
| A1 | enhancement stage | Assets and motion | R1-R4 | Text-only, blocked-art, reduced-motion, performance, and visual gates pass |
| X1 | cleanup stage | Retire dead CSS/components/assets after zero-use proof | A1 | No active reference; full suite green after each deletion batch |
| V1 | release | Final route/theme/language/viewport/AT/performance regression | X1 | [29 Final Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md) fully satisfied |

## 7. Phase 0 — baseline and evidence (`B0`)

### Files inspected or extended

- Authoritative implementation: `apps/web/src/App.tsx`, `main.tsx`, all active files under `components/`, `pages/`, `context/`, `lib/`, `styles.css`, `portal.css`, `design-system.css`, `index.html`, and `public/theme-init.js`.
- Existing tests: every file listed in section 3.
- New test support to create during implementation:
  - `tests/e2e/ui-geometry.spec.ts`
  - `tests/e2e/theme-language.spec.ts`
  - `tests/e2e/contrast-registry.spec.ts`, created immediately after `theme-language.spec.ts`
  - `tests/e2e/ui-states.spec.ts`
  - additions to `tests/e2e/helpers.ts`

### Ordered tasks

1. Record `git status --short` and preserve every pre-existing file. If the tree is not clean, do not reset, clean, checkout, or stash it; establish ownership before implementation.
2. Copy the exact route list in section 2.1 into a test data structure. `App.tsx` remains the route authority.
3. Run lint, typecheck, unit tests, web build, and current E2E suites. Record failures as pre-existing or blocking; never “fix” a failed contract by weakening an assertion.
4. Capture fresh light/dark/system screenshots at `320×568`, 375, 390, 412, 768, 1024, 1280, and 1440 CSS px for representative route/state families. Also retain `360×800` as the performance-reference viewport, not as a substitute for the supported `320×568` gate. Do not replace tracked PNGs yet.
5. Add a geometry helper that checks document scroll width, descendant bounding boxes, clipped text (`scrollWidth/clientWidth` and `scrollHeight/clientHeight`), content behind fixed chrome, and focus-ring visibility. Maintain a narrow allowlist for intentionally scrollable content.
6. Add root-language persistence assertions for `en`, `hi`, and `hi-Latn`, including reload before and after React mounts.
7. Add behavior locks for public route state, login return destination, sidebar/drawer close and focus return, service routing, canonical recovery, form error retention, receipts, invalid dynamic routes, Coverage Explorer input behavior before replacement, and SMS/live-feed states.

### Risks

- Existing global clipping can produce false “no overflow” results.
- Old visual snapshots can make an intentional old defect look authoritative.
- E2E login creates isolated server state; tests must not depend on order.

### Rollback boundary

Only test helpers and new diagnostic specs belong in this batch. Do not change production code or visual snapshots. If diagnostics are unstable, revert only the new diagnostic spec and retain the written failure evidence.

### Gate B0

Go only when:

- the active route/state inventory is complete;
- baseline commands have an outcome;
- diagnostics expose rather than mask clipping;
- visual baselines remain untouched.

Stop when:

- a baseline failure cannot be classified;
- authentication/session setup is unavailable;
- the working tree cannot be safely isolated;
- tests would require backend or fixture edits.

## 8. Phase 1 — structural selector fixes (`P0-A`, P0)

### Exact files

- `apps/web/src/portal.css`
- `apps/web/src/styles.css`
- `apps/web/src/design-system.css`
- `apps/web/src/pages/PublicServiceHub.tsx`
- `apps/web/src/pages/CitizenHomePage.tsx`
- `apps/web/src/pages/AppHome.tsx`
- `apps/web/src/pages/HelpResourcePages.tsx`
- `apps/web/src/context/LanguageContext.tsx`
- `apps/web/src/components/SmsSimulator.tsx`
- targeted geometry, responsive, visual, and accessibility tests

### Exact changes

1. Delete the structural authority of `.portal-service-card > span`; style `.portal-service-card__action` explicitly. If an icon box is retained, give it a dedicated class. Do not use `:not()` as a long-term patch.
2. Delete `.home-service-catalog > div > a > span`; give `.home-service-card__visual`, `__copy`, and `__action` independent intrinsic layout rules.
3. Change `TraceStep` to emit `.experience-trace__icon` and `.experience-trace__copy`; apply the `26px` marker geometry only to `__icon`.
4. Add `.resource-grid__scheme-card-icon` to the first resource scheme-card span; replace `.resource-grid__scheme-card > span` with that class. `LabelChip` keeps badge geometry.
5. Remove `language-toggle` from the interface `LanguageToggle` root. Use `language-selector` for the application preference and rename the SMS fieldset to `sms-language-toggle`. Move every selector to one owner.
6. Add regression assertions for computed width/height/display of each affected region in mobile and desktop layouts.

### Risks

- Later `design-system.css` rules currently hide some legacy defects; removing broad selectors can expose missing explicit styles.
- Selector specificity changes can alter both active and unrouted legacy pages. Active routes are the gate; unrouted code is a retirement candidate, not a reason to preserve a collision.

### Rollback boundary

Treat each collision as one batch: markup class, owning CSS rule, and focused test. Do not combine the four fixes into an unreviewable CSS rewrite.

### Gate P0-A

Go only when all four computed-geometry assertions pass, Home cards show full title/description/action, TraceStep copy is intrinsic, the resource badge is not square-clipped, and both language controls retain keyboard behavior.

Stop if any fix relies on a descendant override in `design-system.css`; the legacy broad selector itself must lose authority.

## 9. Phase 2 — language, overflow, contrast, tokens, and themes (`P0-B` + `F1`)

### Exact files

- `apps/web/index.html`
- `apps/web/public/theme-init.js`
- `apps/web/src/context/LanguageContext.tsx`
- `apps/web/src/context/ThemeContext.tsx`
- `apps/web/src/design-system.css`, `styles.css`, `portal.css`
- `apps/web/src/main.tsx`
- new CSS entry/modules listed below
- `tests/e2e/theme-language.spec.ts`, new `tests/e2e/contrast-registry.spec.ts`, `tests/e2e/ui-geometry.spec.ts`, `tests/e2e/accessibility.spec.ts`, `tests/e2e/responsive.spec.ts`

### Language tasks

1. Keep the static fallback `lang="en"` in `index.html`.
2. In `theme-init.js`, read `ks-language-preference` before first paint and set both `data-language` and `lang` to `en`, `hi`, or `hi-Latn`.
3. In `LanguageProvider`, set `document.documentElement.lang = language`; never hard-code `en` after selection.
4. Preserve option-level `lang`, listbox keyboard behavior, focus return, storage key, and current copy lookup.
5. Immediately after creating `tests/e2e/theme-language.spec.ts`, create `tests/e2e/contrast-registry.spec.ts`. Register every critical foreground/background token-role pair and assert WCAG 2.2 AA in Light, Dark, and forced-colors-relevant states; cover text, meaningful graphics/controls, focus, disabled, status, service-family, and live-SMS bubble descendants.

### Overflow tasks

1. Remove the `min-width: 320px` page floor from `html`/`body`.
2. Remove `overflow-x: clip` from `html`, `body`, and `#root`.
3. Remove `.public-site { overflow: clip; }` as a page-wide mask.
4. Fix each resulting offender at its owner with intrinsic sizing, `min-inline-size: 0`, wrapping, logical properties, or an explicitly labelled local scroll region.
5. Keep intentional clipping only inside decorative art frames where no text, control, focus ring, or status can be cut.

### Canonical token tasks

Use [02](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md) and [03](./03_COLOR_CONTRAST_PLAN.md) as the value source. At minimum the migration is anchored on:

- light canvas `#FFF8ED`, surface `#FFFFFF`, text `#1D302A`, muted text `#4D625A`;
- light primary accent `#176C5C`, primary action fill `#0E6554`, secondary indigo `#365FA8`, warm accent ink `#A45110`, warm decorative accent `#E9863B`;
- dark canvas `#0E1714`, surface `#19251F`, text `#F3F6F2`, muted text `#BAC7C0`, primary accent `#82D8BD`, primary action fill `#1F6A58`;
- independently tuned success, warning, danger, info, focus, border, disabled, overlay, and service-family foreground/surface/on-fill pairs.

No color is accepted until its actual foreground/background pair is recorded and passes WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text and meaningful non-text UI, visible focus in light/dark/forced-colors, and no color-only status.

Fix the live-SMS collision explicitly: `.live-conversation article.is-citizen` and its `p`, `small`, `span`, and `time` descendants must receive foregrounds designed for their actual pale or dark fill; do not inherit `--color-text-inverse` from the old dark bubble.

### Gate P0-B

Go only when all three root-language persistence cases pass before and after React mount, root/page overflow masks are gone, descendant geometry finds no concealed semantic content, every critical light/dark/forced-color pair is registered and valid, and focus remains visible. Stop rather than restoring clipping or using an unmeasured color.

Run `pnpm exec playwright test tests/e2e/theme-language.spec.ts tests/e2e/contrast-registry.spec.ts tests/e2e/ui-geometry.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium` as the P0-B gate.

### P0-C presentation-truth and safety subphase

Complete these behavior-preserving UI guards before CSS foundation work or any route visual composition:

1. In `CitizenHomePage.tsx`, extract/test `deriveHomePresentation`: payment status comes from the installment/eKYC/relevant recovery state, while unrelated correction/manage/grievance requests are shown separately and cannot turn the payment card into “Action needed.”
2. In `PaymentsPage.tsx`, extract/test `derivePaymentPresentation` with explicit precedence for absent, returned, processing, action-needed, contradictory, clear, and credited states. Use recovery state only when the active case belongs to the account’s linked case; otherwise ignore it and show no stale success.
3. In `CasePage.tsx`, hold a requested-alias loading/error state and render no prior case while a different alias is loading. Verify the returned alias before rendering; distinguish no active case, not found, network failure, and mismatch.
4. In `GrievancePage.tsx`, start with appropriateness unset, keep later category/form content hidden until “Yes,” and route “No”/“Unsure” to category-appropriate help rather than always Payment Centre. Do not create a request in either branch.
5. In `ManageBenefitsPages.tsx`, place consequence/applicability and explicit intent confirmations before any refund/surrender/revocation/state-transfer request can reach review; keep all current API calls and payloads.
6. In `BeneficiaryPage.tsx`, immediately remove the active pseudo-map option and citizen presentation of unsupported derived metrics while retaining the existing list traversal, source-provided count, and suppression; the full Coverage Explorer follows in R4.
7. Lock the current SMS causal semantics, invalid-order help, failed-send input retention, and live-feed truth states before its later visual extraction.
8. In `apps/web/src/styles.css`, `apps/web/src/design-system.css`, and `apps/web/src/components/AppShell.tsx`, reserve bottom-nav height plus safe-area and an explicit gap in `.app-main`; verify `.sms-guided-journey-link`, `.phone-empty .button`, every focused element, and final actions can scroll fully clear at `320×568`, 375, 390, 412, the `360×800` performance reference, short landscape, and zoom.
9. Replace `RouteFocus`’s up-to-90-frame `main h1` polling/scroll behavior in `App.tsx` with a route-boundary focus manager that observes the lazy-route boundary once, focuses `[data-route-focus]` or the route `h1` fallback, and accounts for sticky topbar/disclosure offsets. Preserve hash-target behavior; the later UI manifest may declare the same selector without changing this behavior.
10. Create `apps/web/src/components/AppErrorBoundary.tsx` and wrap the provider/app render so render and lazy-chunk failures produce a branded accessible fallback with Reload and Home actions; do not swallow API/operation errors already handled in context.
11. Prove `.error-toast` clears the bottom nav/safe area and current action. Remove fixed-height/`overflow:hidden` from meaningful mobile illustration hosts; retain a crop only when the SVG is explicitly decorative and the crop passes every target size.

Files: the six page files above, `App.tsx`, `main.tsx`, `AppShell.tsx`, `Shared.tsx`, new `AppErrorBoundary.tsx`, the current three CSS files, `tests/e2e/citizen-portal.spec.ts`, `citizen-services.spec.ts`, `canonical-demo.spec.ts`, `route-matrix.spec.ts`, `ui-geometry.spec.ts`, and `ui-states.spec.ts`. API clients, contexts, domain rules, fixtures, database, and auth remain untouched in this subphase.

Rollback one pure presentation helper/guard and its tests at a time. Go only when every state table passes and no request, route, state machine, or fixture changed.

### CSS ownership and migration

Do not add a fourth corrective override. Create the physical ownership split specified by [22 Code/File Change Ledger](./22_CODE_FILE_CHANGE_LEDGER.md):

- `apps/web/src/styles/index.css`
- `apps/web/src/styles/tokens.css`
- `apps/web/src/styles/base.css`
- `apps/web/src/styles/layout.css`
- `apps/web/src/styles/primitives.css`
- `apps/web/src/styles/shell.css`
- `apps/web/src/styles/public.css`
- `apps/web/src/styles/services.css`
- `apps/web/src/styles/recovery.css`
- `apps/web/src/styles/forms.css`
- `apps/web/src/styles/support.css`
- `apps/web/src/styles/utilities.css`

`index.css` declares `legacy, reset, tokens, base, primitives, components, patterns, routes, states, utilities, a11y` in that order. During migration it imports `styles.css`, `portal.css`, and `design-system.css` into the lowest `legacy` layer, followed by the new owner modules. `main.tsx` imports only `./styles/index.css`.

Keep these CSS modules flat directly under `apps/web/src/styles/`; do not create nested token, component, route, or utility CSS directories.

Move one complete selector family at a time and delete its old definition in the same batch. Tokens live only in `tokens.css`; base semantics in `base.css`; layout algorithms in `layout.css`; shared component/state rules in `primitives.css`; shell/public/service/recovery/form/support composition in their named modules; accessibility/print utilities in `utilities.css`. No rule may remain unlayered and there is no emergency override layer. Remove `legacy` and the old sheets only at Phase 10.

### Responsive foundation

- Global, mobile-first enhancements only at `48rem`, `64rem`, and `80rem`.
- Verification at 1440+ does not justify a 1440-only breakpoint.
- Named containers and thresholds only at `30rem`, `42rem`, and `60rem`: `public-nav`, `page-region`, `card-grid`, `flow-region`, `sms-region`, `coverage-region`.
- Use logical properties, `minmax(0, 1fr)`, intrinsic block size, `100svh` page minima, `100dvh` only for an open drawer, safe-area ownership, and a short-height capability query.

### Risks

- Swapping three unlayered JavaScript imports for one layered ownership entry can change cascade precedence unless computed-style parity is checked before the first family move.
- Dark tokens that are valid as text accents may fail when reused as fills.
- Root unclipping can expose many real defects; that is diagnostic success, not a reason to restore clipping.

### Rollback boundary

First land language and overflow diagnostics. Then create `index.css` with old sheets isolated in `legacy`, move token values, and migrate one ownership family at a time. The import swap can roll back independently while the old sheets remain. Keep temporary token aliases until every active selector is migrated.

### Gate F1

Go only when:

- the root `lang` persists correctly for all three languages;
- no active route requires root clipping;
- all P0 contrast pairs are documented and pass;
- light/dark/system persist without first-paint mismatch;
- only canonical viewport/container thresholds are used by newly migrated rules;
- no production behavior or route changed.

Run `pnpm exec playwright test tests/e2e/theme-language.spec.ts tests/e2e/contrast-registry.spec.ts tests/e2e/ui-geometry.spec.ts tests/e2e/responsive.spec.ts tests/e2e/route-matrix.spec.ts --project=desktop-chromium` as the F1 gate.

No page remodeling begins before this gate.

## 10. Phase 3 — primitives, metadata, and error states (`F2`)

### Exact files

Refactor in place first:

- `apps/web/src/components/Shared.tsx`
- `apps/web/src/components/PortalShared.tsx`
- `apps/web/src/components/ThemeToggle.tsx`
- `apps/web/src/context/LanguageContext.tsx`
- `apps/web/src/components/SyntheticServiceFlow.tsx`
- `apps/web/src/App.tsx`

Create small typed modules:

- `apps/web/src/components/ui/Actions.tsx`
- `apps/web/src/components/ui/Badges.tsx`
- `apps/web/src/components/ui/Cards.tsx`
- `apps/web/src/components/ui/Layout.tsx`
- `apps/web/src/components/ui/Fields.tsx`
- `apps/web/src/components/ui/Disclosure.tsx`
- `apps/web/src/components/ui/Feedback.tsx`
- `apps/web/src/components/ui/Progress.tsx`
- `apps/web/src/components/ui/Selectors.tsx`
- `apps/web/src/components/ui/index.ts`
- `apps/web/src/lib/uiManifest.ts`
- new `apps/web/src/content/uiCopy.ts`

### Required symbols

- Actions: `Button`, `ButtonLink`, `IconButton`, `ExternalLink`.
- Metadata/status: `Badge`, `StatusBadge`.
- Structure: `Card`, `ServiceCard`, `PageHeader`, `PageLayout`, `SectionHeading`.
- Forms: `Field`, `TextField`, `TextAreaField`, `SelectField`, `CheckboxField`, `RadioGroup`, `FilterGroup`.
- Disclosure: `Disclosure`, `Dialog`, `Drawer`.
- Feedback: `Alert`, `Notice`, `AsyncState`, `EmptyState`, `ToastRegion`, `BusyOverlay`.
- Process: `ProgressSteps`, `TaskList`, `TaskRow`, `DetailsList`.
- Preferences: `LanguageSelector`, `ThemeSelector`.
- Localization/content: additive typed display-copy keys in `apps/web/src/content/uiCopy.ts`, keyed for `en`, `hi`, and `hi-Latn`.

Keep compatibility exports from `Shared.tsx` and `PortalShared.tsx` until all active consumers migrate. Shared primitives must not import `CitizenContext` or `DemoContext`; connected wrappers own data.

### Localization and content contract

Create `apps/web/src/content/uiCopy.ts` as the additive UI-copy owner. Preserve every existing key and persistence behavior currently consumed through `apps/web/src/context/LanguageContext.tsx`; keys may be added for remastered presentation titles, descriptions, CTAs, shell, Coverage Explorer, status, error, consent, safety, and recovery copy, but no existing key may be renamed, deleted, or repurposed. Additive localized/search aliases are allowed while every existing match phrase remains unchanged. Do not change API values, domain values, fixture text, or state-machine strings.

Before Gate F2, require human review by at least one fluent Hindi reviewer and one bilingual English/Hinglish reviewer. Review visible status, actor, next-action, safety, consent, error, numeral/amount/date, and technical-term copy in all three modes. Record reviewer, language, findings, and dispositions in the implementation handoff evidence; do not create another repository document for this evidence.

### UI manifest

`uiManifest.ts` is presentation-only and must export:

- `ROUTE_UI`: route ID/pattern, public/protected classification, document title, topbar label, service family, header illustration key, indexability, focus target, and regression label;
- `SERVICE_UI`: every `PortalServiceId` mapped to service family, card illustration key, header illustration key, lightweight icon key, and accent token; store keys, not imported React/SVG components, so the manifest cannot pull all art into the entry chunk;
- `matchRouteUi(pathname)` and `serviceUi(serviceId)`.

Use it to replace:

- `RouteMetadata`’s hand-built title table in `App.tsx`;
- `topbarLabel()` in `AppShell.tsx`;
- `headerIllustration()` title-string inference in `PortalShared.tsx`;
- `serviceFamily()`/`serviceVisual()` duplication in `PublicServiceHub.tsx` and `ServicesPage.tsx`;
- `homeServiceVisual()` in `CitizenHomePage.tsx`;
- `nth-child` service-color assignment in CSS.

Do not generate React Router routes from this manifest and do not move lazy imports; `App.tsx` remains authoritative.

### Error-state contract

Every routed data surface receives loading, empty, partial/stale where applicable, error, retry, and success composition. Preserve:

- page-level retry via `refreshCitizen`;
- the existing authenticated account/catalog bootstrap, arrays, `resourceStatus`, error, and retry behavior;
- global demo/citizen retry selection in `ErrorToast`;
- `SyntheticServiceFlow` error-summary focus, entered values, same-request verification retry, and submission retry;
- `CasePage` load failure;
- Live SMS stale/unavailable distinctions;
- invalid correction/manage routes;
- route Suspense and not-found states.

Do not turn static guidance into `role="alert"`. Use an assertive alert only for newly injected blocking errors; use a polite, atomic status for completion.

### Rollback boundary and gate F2

Migrate one primitive family and all of its focused tests at a time. A compatibility export is removed only after a zero-use search.

Go when component semantics, focus, states, responsive contracts, and forced-colors behavior pass. Stop if a component migration changes a request call, route state, domain condition, or visible safety boundary.

## 11. Phase 4 — shell, sidebar, and headers (`S1`)

### Exact files

- `apps/web/src/components/AppShell.tsx`
- `apps/web/src/pages/PublicServiceHub.tsx`
- `apps/web/src/pages/AboutSafety.tsx`
- `apps/web/src/pages/ReviewerLogin.tsx`
- `apps/web/src/components/Shared.tsx`
- `apps/web/src/components/ThemeToggle.tsx`
- `apps/web/src/context/LanguageContext.tsx`
- `apps/web/src/App.tsx`
- `apps/web/src/styles/shell.css`, `layout.css`, and `primitives.css`
- shell, route, accessibility, responsive, and visual specs

### Tasks

1. Below `64rem`, render a modal navigation drawer plus five-destination bottom navigation. Preserve Escape, backdrop close, focus loop, return focus, `inert`, body lock, route-close, sign-out, and project link.
2. At `64rem+`, render a persistent sidebar using `--app-sidebar-width: clamp(13.5rem, 16vw, 14.75rem)` and no modal/bottom-nav behavior.
3. Keep Home, Payments, Services, Help, and Profile in primary navigation. Keep Recovery, Manage, SMS, Safety, sign-out, and project website in the drawer/secondary area.
4. Use safe-area insets and short-height scrolling. No control may sit behind the bottom nav or mobile keyboard.
5. Keep the public menu pattern through 1024px. Reveal inline public links only at viewport `80rem+` and `public-nav` container `60rem+`.
6. Make header preferences compact and subordinate; keep full accessible names and the current language/theme options.
7. Migrate `ServicePageHeader`/`page-intro` to `PageHeader`; exactly one route-level `h1`, copy-first DOM order, optional in-flow illustration, no clipped status.
8. Preserve route and hash focus behavior in `App.tsx`.

### Risk and rollback

Drawer accessibility is high risk. Land the shared dialog/drawer first, then AppShell, then public navigation. Roll back each shell independently; do not alter route protection to make a shell test pass.

### Gate S1

At 767/768, 1023/1024, and 1279/1280 CSS px, verify navigation mode, no duplicate accessible links, focus containment/return, Escape, route close, safe-area clearance, short viewport, 200% zoom, हिन्दी/Hinglish, light/dark/forced-colors, and no content behind fixed chrome.

## 12. Phase 5 — Public, Home, and Services (`R1`)

### Exact files

- `apps/web/src/pages/PublicServiceHub.tsx`
- `apps/web/src/pages/CitizenHomePage.tsx`
- `apps/web/src/pages/ServicesPage.tsx`
- `apps/web/src/lib/portalCatalog.ts` only for presentation lookup removal and additive aliases. Freeze service IDs, category enum values, route paths, priorities, source metadata/URLs, observed status, and every existing match phrase. Presentation titles, descriptions, CTAs, and localization may change through `apps/web/src/content/uiCopy.ts`; additive localized/search aliases are allowed but may not replace, delete, or reinterpret an existing match phrase.
- `apps/web/src/lib/uiManifest.ts`
- `apps/web/src/components/PortalShared.tsx`, `Shared.tsx`, and new UI modules
- `apps/web/src/styles/public.css`, `services.css`, and shared layout/primitives
- `public-site.spec.ts`, `citizen-portal.spec.ts`, `responsive.spec.ts`, `accessibility.spec.ts`, `visual.spec.ts`

### Tasks

- Public: boundary/navigation, instant need router, PM-KISAN primer, payment/recovery proof, visual services, SMS/channel proof, AI-versus-rules boundary, help/trust/resources, trial CTA, footer. Remove artificial 320ms delay; classification and navigation start immediately.
- Home: compact welcome/search, current payment status, prioritized actions, notifications, intrinsic service cards, and boundary. Remove the artificial 280ms route delay while preserving destination, route state, and existing context/bootstrap behavior.
- Services: one `ServiceCard` composition for public, Home, and catalog variants; searchable/filterable catalog, source-gap state, count announcement, no-results recovery.
- Cards use intrinsic rows and bounded aspect ratios. No fixed text height, broad direct-child selector, `nth-child` service identity, or icon-only concept.
- Preserve public-to-login route state and authenticated search-to-service assistance state.

### Gate R1

Run public, citizen search, responsive, Axe, theme/language, geometry, and focused visual checks. Search/filter results must be keyboard accessible, primary copy/actions visible with assets blocked, and no route/API behavior changed.

## 13. Phase 6 — Payments and Recovery flagship (`R2`)

### Exact files

- `apps/web/src/pages/PaymentsPage.tsx`
- `apps/web/src/components/CaseWorkspace.tsx`
- `apps/web/src/pages/CasePage.tsx`
- `apps/web/src/pages/AppHome.tsx`
- `apps/web/src/components/SmsSimulator.tsx` only where it composes the conversation-to-recovery journey
- `apps/web/src/lib/recoveryPresentation.ts` is read-only unless presentation labels alone require correction; adapter mapping is frozen
- new `apps/web/src/components/RecoveryPlan.tsx`, `RecoveryTaskCard.tsx`, `RecoveryPacket.tsx`
- `apps/web/src/styles/recovery.css` and relevant shared `services.css`
- canonical, packet, citizen portal, geometry, accessibility, visual tests

### Tasks

1. Compose Payment as status/amount → plain-language reason → first action → current active recovery → payment journey → history → details/help.
2. Keep original account snapshot and recovery outcome visibly labelled and separate.
3. Make current recovery visible without burying the first action below history.
4. Merge duplicate recovery-card presentation from `AppHome` and `CaseWorkspace` into typed connected composites without moving rule decisions into UI.
5. Preserve open → self-reported → waiting recheck → complete states, actor, where, ask, carry, safety, expected next, and separate mock recheck.
6. Preserve embedded versus standalone heading level, case alias loading, focused SMS route, packet focus, readiness gate, copy, download, and no-filing copy.
7. Give copy/download and mutation failures durable feedback and retry without discarding the case.
8. Replace fixed progress/card/phone geometry with `flow-region` and intrinsic layout.

### Gate R2

`canonical-demo.spec.ts`, `packet-fallback.spec.ts`, the natural-language Payment test, case route variants, operation errors, reload/deep-link, keyboard, mobile, dark mode, and snapshot-versus-outcome assertions must pass. Stop on any ambiguity between self-report and recheck or any implication that money/government state changed.

## 14. Phase 7 — forms, Profile, Registration, eKYC, Manage, and Grievance (`R3`)

### Exact files

- `apps/web/src/components/SyntheticServiceFlow.tsx`
- `apps/web/src/pages/ProfilePages.tsx`
- `apps/web/src/pages/RegistrationPages.tsx`
- `apps/web/src/pages/EkycPage.tsx`
- `apps/web/src/pages/ManageBenefitsPages.tsx`
- `apps/web/src/pages/GrievancePage.tsx`
- shared UI field/progress/feedback/disclosure modules
- `apps/web/src/styles/forms.css`, `services.css`, and shared primitives
- `citizen-portal.spec.ts`, `citizen-services.spec.ts`, `route-matrix.spec.ts`, `ui-states.spec.ts`, `accessibility.spec.ts`, `visual.spec.ts`

### Tasks

- Preserve `SyntheticServiceFlow` values, groups, validation, safe patterns, create-once/retry, stage focus, review, verification, submission, and receipt.
- Profile: human-readable identity summary, grouped correction choices, before/after, progressive technical details, and actionable request history; do not expose real or raw identifiers as focal content.
- Registration: preparation, five-part roadmap, grouped form, existing-account notice, review, receipt, and independent status journey.
- eKYC: account snapshot versus request state, three documented channels, route-gap truth, separate completion/recheck, no authentication claim.
- Manage: risk-group hub and exact Explain → Confirm → Review → Synthetic action → Receipt sequence; preserve all valid/invalid routes and request calls.
- Grievance: linked issue → appropriateness gate → category/facts/evidence review → editable factual draft → duplicate check → demo-only save → receipt/history/recovery handoff.
- Every mutation has local pending, success, error, retry, and duplicate-activation prevention. Preserve entered values and any already-created request reference.
- Keep DOM and visual action order identical; remove the mobile `column-reverse` pattern.

### Gate R3

Run each flow’s happy path, validation error, verification failure/retry, save failure/retry, duplicate/no-request/invalid route, receipt, हिन्दी/Hinglish, mobile/zoom, and Axe cases. No backend/client contract edit is permitted to satisfy a new composition.

## 15. Phase 8 — Help, Beneficiary Coverage Explorer, and SMS (`R4`)

### Exact files

- `apps/web/src/pages/HelpResourcePages.tsx`
- `apps/web/src/lib/citizenApi.ts` only for the additive Help UI projection that retains response-provided knowledge sections and source references
- `apps/web/src/pages/BeneficiaryPage.tsx`
- new `apps/web/src/components/CoverageExplorer.tsx`
- `apps/web/src/components/SyntheticGeographyMap.tsx` remains until retirement
- `apps/web/src/pages/SmsAccessPage.tsx`
- `apps/web/src/components/SmsSimulator.tsx`
- new `apps/web/src/components/SmsConversation.tsx`
- new `apps/web/src/components/SmsContextCard.tsx`, `SmsSafetyStrip.tsx`, `SmsDeliveryLabel.tsx`, and `ReviewerSmsDiagnostics.tsx`
- `apps/web/src/components/LiveSmsMirror.tsx`
- `apps/web/src/components/LiveSmsRouteBridge.tsx`
- `apps/web/src/pages/PublicServiceHub.tsx` and `ReviewerPage.tsx` for citizen-safe preview versus reviewer diagnostics
- `apps/web/src/context/LiveSmsContext.tsx` and `hooks/useLiveSmsFeed.ts` are inspected but frozen: provider placement, endpoint, payload, polling, 1.5-second cadence, visibility behavior, cache truthfulness, and feed states do not change
- `apps/web/src/styles/support.css`, `forms.css`, and shared primitives
- citizen services, SMS, route, state, accessibility, responsive, performance, and visual tests

### Help/resources/contacts

- Add category orientation, search/filter semantics, structured answer disclosures, source/date/status, related actions, contact results, resource cards, PM-KMY separation, and complete loading/empty/error states.
- Preserve existing catalog loading, endpoints, arrays, `resourceStatus`, and retry behavior while changing presentation only.
- Help may add only the UI projection needed in `apps/web/src/lib/citizenApi.ts` to retain knowledge sections and all source references already present in the current API response. Freeze URLs, requests, payloads, backend/data/status behavior, error/retry behavior, and existing normalized fields. Do not fabricate a section, source, date, status, or relationship absent from the response.
- Remove negative-margin resource headers and direct-child span assumptions.

### Coverage Explorer

- Replace MAP/LIST state with one list-first `CoverageExplorer`.
- Preserve `GeographyNode[]`, selected node, parent traversal, search, breadcrumbs, source-provided counts, and `<20` suppression. Keep client/API normalization untouched, but do not present frontend-derived paid, pending-verification, eKYC-complete, or ID-length trend values as sourced facts.
- Primary metrics are synthetic beneficiary count and the underlying synthetic service-request count currently exposed through the normalized pending-count field, labelled truthfully.
- Display labels and explanatory copy may change for Coverage Explorer through `apps/web/src/content/uiCopy.ts`; `GeographyNode[]`, IDs, hierarchy, normalized fields, counts, suppression rules, and all client/API structural data remain frozen.
- Use semantic comparison bars with printed values and list/table equivalence; no polygon, India silhouette, pan, zoom, map library, or SVG text dataset.
- Support root, intermediate, leaf/village, no-result, suppressed, loading, and error states.
- Make non-sensitive `place`, `metric`, `sort`, `direction`, `q`, and up to three same-level `compare` IDs URL-restorable through existing React Router. Canonicalize invalid/incompatible values, preserve back/forward/reload/open-in-new-tab, and recover without an error loop.

### SMS

- Extract `SmsConversation` while `SmsSimulator` keeps the same `DemoContext` calls.
- Preserve no-session, creating, ready, sending, reply, stopped, expired, error, suggestion-fill, language switch, restart, and text-retention behavior.
- Keep message history as the only intentional nested scroll region; composer and actions stay reachable on short viewports.
- Use state-aware suggested replies and citizen-safe delivery labels; raw provider, stage timestamps, polling freshness, model source, confidence, and event diagnostics move to `ReviewerSmsDiagnostics` on `/internal/reviewer`.
- Replace the public full diagnostic mirror with a static/current redacted preview that does not own a poll.
- Preserve the existing provider placement and one shared poll, stale cache, unavailable state, manual refresh, copy number, stages, action plan, and route bridge. Do not change the polling contract, endpoint/cadence/delivery semantics, or add local fake carrier behavior. Record plan 25’s off-route optimization as deferred.
- Do not create a `LiveSmsSurface`, move any provider, or change provider placement/ownership. Any such extraction or placement proposal is deferred outside this behavior-preserving remaster; only `SmsConversation` presentation extraction is authorized.

### Gate R4

Update the beneficiary test from pseudo-map existence to hierarchy selection/list equivalence/comparison/suppression and assert that no geographic silhouette remains. Run SMS causal, polling-count, stale/unavailable, Help/resource/contact, keyboard, mobile, theme, Axe, and performance checks.

## 16. Phase 9 — assets and motion (`A1` enhancement stage)

### Exact assets/components

Follow [07 Illustration Assets](./07_ILLUSTRATION_ASSET_PLAN.md). Create route-split, inline-SVG React assets under `apps/web/src/components/illustrations/` with a shared semantic frame and these keys:

- `service-guide`
- `payment-status`
- `recovery-route`
- `service-task-board`
- `profile-correction`
- `registration-journey`
- `grievance-case`
- `coverage-hierarchy`
- `help-source-guide`
- `sms-bridge`
- `ekyc-channels`
- `manage-benefits`
- `document-check`
- `success-receipt`
- `empty-search`
- `safety-boundary`
- `source-route-gap`
- six coordinated `actor-spots`
- `brand-mark`

Also update `apps/web/public/favicon.svg` from the approved brand mark, update only visual color/icon metadata in `public/site.webmanifest` while preserving `start_url` and display behavior, create `public/social-card.jpg` within the metadata budget, and update `index.html` OG/Twitter paths after validation. Retire `social-preview.svg` only after the replacement is live in metadata. Do not load social art in app runtime.

Refactor `ServiceIllustration.tsx` into a compatibility adapter during migration; pages move to explicit keys from `uiManifest.ts`. Remove title-string inference and catch-all scenes only after every active consumer is migrated.

### Motion tasks

- Use only exact 130ms feedback, 210ms local state/disclosure, and 360ms major route/stage transitions, or an immediate update when motion is disabled.
- Remove ambient sun/coin/pin/pencil/message loops, attention pulses on mount, artificial search delays, scroll reveals, and decorative stagger.
- Animate only after a real user action or state result; use transform/opacity/color/border, never layout dimensions.
- Reduced motion shows the same final state immediately, keeps focus/announcements, and replaces rotating busy art with explicit text.
- Do not animate background polling or asset arrival.

### Gate A1

Run with normal assets, all illustration requests blocked, JavaScript-disabled public fallback where applicable, reduced motion, forced colors, Slow 4G/low-end emulation, and dark/light modes. Text and actions must remain complete; no route exceeds [25 Performance Plan](./25_PERFORMANCE_PLAN.md) budgets.

## 17. Phase 10 — retirement (`X1` cleanup stage)

### Legacy CSS retirement

1. Use selector/reference searches to prove each migrated rule is owned once.
2. Remove migrated sections from `styles.css`, `portal.css`, and `design-system.css` in small route-family batches.
3. Remove token aliases only after zero active references.
4. Verify no active rule remains only in `legacy` and no selector is duplicated across new owners.
5. Remove the three legacy imports and `legacy` layer, then retire `styles.css`, `portal.css`, and `design-system.css`; `main.tsx` keeps only the `styles/index.css` import.

### Code/assets retirement candidates

Delete only after zero-use proof and one-at-a-time full build:

- `apps/web/src/components/SyntheticGeographyMap.tsx` after Coverage Explorer is accepted.
- Unrouted `apps/web/src/pages/PublicSite.tsx`.
- Unrouted `apps/web/src/pages/DashboardPages.tsx`.
- Unrouted `apps/web/src/components/PublicInteraction.tsx`, if used only by `PublicSite`.
- Unrouted `apps/web/src/components/DependencyGraph.tsx`.
- Unused compatibility exports such as `Reveal`, `CheckItem`, `StatusDot`, or `StatusSummary` only if searches confirm no active consumer.
- Superseded generic illustration branches and motion keyframes.

Do not retire `/internal/reviewer`, `/demo`, `/reviewer`, route aliases, test helpers, safety copy, or tracked visual baselines merely because they are not on the primary citizen path.

### Documentation

Update only `docs/DESIGN_SYSTEM.md` to describe the final, not transitional, tokens/components/layout/assets/motion/accessibility rules. `README.md`, every `DEMO*`, `SUBMISSION*`, and `FINAL_VALIDATION*` document are deferred pending separate explicit approval. Do not edit this remaster plan set during implementation unless the user separately requests plan maintenance.

### Gate X1

After every deletion batch: typecheck, build, zero-use search, targeted route tests, then full route matrix. Roll back only the deletion batch if any import, selector, visual state, or route changes.

## 18. Phase 11 — final verification (`V1`)

### Required matrix

- Supported viewport matrix: `320×568`, 375, 390, 412, 768, 1024, 1280, 1440+, plus 767/768, 1023/1024, and 1279/1280 boundaries. Keep `360×800` as the performance-reference viewport and run it in addition to, never instead of, `320×568`.
- Heights: standard portrait plus `844×390`, `915×412`, and short `max-height:38rem`.
- Zoom/reflow: 200% browser zoom and 400% text/reflow equivalent.
- Language: English, हिन्दी, Hinglish, including persistence and correct `<html lang>`.
- Theme: Light, Dark, System, first paint, persistence, forced colors.
- Motion: normal and reduced.
- Input: keyboard-only, touch targets, pointer, browser back/forward.
- States: normal, loading, empty, no results, partial/stale, validation error, operation error/retry, success/receipt, invalid dynamic route, not found, drawer/menu/dialog/disclosure, live-SMS states, recovery states.
- Assets: loaded, blocked, slow, decorative hidden, informative labelled.
- Manual assistive-technology/cross-engine matrix, without editing `playwright.config.ts`: NVDA with Chrome on Windows and NVDA with Firefox on Windows are mandatory V1 gates. TalkBack with Chrome on Android and VoiceOver with Safari are conditional on environment availability; mark each unavailable pairing exactly `NOT RUN`. A conditional `NOT RUN` does not block hackathon V1, but it blocks any cross-platform or production-readiness claim. Exercise navigation, language/theme controls, flagship Payment/current-recovery flow, form errors/consent, Coverage Explorer, `SmsConversation`, and `/case/:caseAlias` deep links.
- Low-literacy validation: five representative assisted or low-digital-literacy participants. At least 4/5 must identify the current state, responsible actor, next action, and safety boundary and complete the flagship Payment/current-recovery journey without technical coaching. Review numeral/amount/date comprehension, icon interpretation, consent, and error recovery; record findings and required remediation in handoff evidence without creating another repository document.
- Performance: the final CLS gate is `<=0.02` at every supported matrix viewport and at the `360×800` performance reference.

### Required command families

Run from repository root in PowerShell:

```powershell
pnpm release:gate
pnpm lint
pnpm typecheck
pnpm test
pnpm --filter @ks/web build
pnpm exec playwright test tests/e2e/contrast-registry.spec.ts --project=desktop-chromium
pnpm test:e2e
```

Run tracked visuals only after all nonvisual gates:

```powershell
$env:VISUAL_REGRESSION = "1"
pnpm exec playwright test tests/e2e/visual.spec.ts --project=desktop-chromium
Remove-Item Env:VISUAL_REGRESSION
```

Updating screenshots is a separate reviewed action, never an automatic response to failure.

## 19. Acceptance stop/go gates

| Gate | Go | Stop |
|---|---|---|
| B0 | Fresh evidence and baseline outcomes exist | Unclassified failure, unsafe working tree, missing auth/test environment |
| P0-A | Four collisions and language class conflict removed at source | Any fix depends on later override or `!important` |
| P0-B | Correct root language, no root mask/concealed content, registered AA pairs and visible focus | Clipping restored, pair unmeasured, or semantic content remains outside bounds |
| P0-C | Truth guards, fixed-nav clearance, route focus, render fallback, toast, and illustration-host geometry pass | False/stale state, covered action, hidden focus, blank root, unsupported metric/map, or contract edit |
| F1 | Language, overflow, contrast, tokens, themes, breakpoints pass | Root clipping, unverified pair, duplicate breakpoint system |
| F2 | Typed primitives and all feedback states preserve semantics | Context/API/domain logic leaks into primitives |
| S1 | Shell mode/focus/safe-area checks pass | Offscreen focus, duplicate nav, covered content |
| R1 | Public/Home/Services retain destination behavior | Lost route state, hidden card copy/action, asset-dependent task |
| R2 | Canonical recovery and packet fallback are exact in meaning | Self-report/recheck merge, snapshot/outcome merge, filing/payment implication |
| R3 | Every form state and receipt is recoverable | Lost input/request, weakened duplicate/destructive guard |
| R4 | Coverage and SMS truthfulness/equivalence pass | Geographic implication, fake carrier state, or any polling/context/API change |
| A1 | Art/motion pass blocked/reduced/low-end cases | Ambient motion, dependency, budget breach, meaning only in art |
| X1 | Zero-use proof and full suite after each deletion | Any active import/selector/state regresses |
| V1 | Every item in [29](./29_FINAL_UI_DEFINITION_OF_DONE.md), mandatory NVDA+Chrome and NVDA+Firefox, bilingual review, low-literacy `>=4/5`, contrast registry, and final CLS `<=0.02` passes; conditional TalkBack/VoiceOver may be `NOT RUN` for hackathon V1 only | Mandatory AT failure/non-run, conditional non-run claimed as cross-platform/production evidence, any release-blocking defect open, usability below threshold, or CLS above `0.02`; never waive with snapshot update |

## 20. Branch-safe small-batch protocol

1. Begin each package with `git status --short` and a path-scoped diff.
2. Never use `git reset --hard`, `git clean`, blanket checkout/restore, or an implicit stash.
3. Never use `git add .`; if commits are later authorized, stage only the reviewed package paths.
4. One batch owns one coherent cause: test first, implementation, targeted gate, diff review.
5. Do not mix CSS token migration, component markup, route composition, asset replacement, and dead-code deletion in one batch.
6. Preserve compatibility exports/aliases until all consumers move; remove them in Phase 10.
7. On failure, revert only files changed by the current batch through an explicit patch; do not disturb pre-existing work.
8. Do not commit, amend, push, open a PR, deploy, or update visual baselines without explicit user authorization. This documentation run performs none of those actions.

## 21. Risk register

| Risk | Prevention | Rollback boundary |
|---|---|---|
| Cascade-wide visual break | Structural fixes first; old sheets isolated in lowest legacy layer; move/delete one family | Current selector-family/import change |
| False no-overflow pass | Remove root clipping; inspect descendants and fixed chrome | Owning component layout change |
| Theme pair passes in one role, fails in another | Separate foreground/accent/fill/on-fill tokens and measured matrix | Token role batch |
| Route metadata changes routing | Manifest remains presentation-only; routes stay in `App.tsx` | `uiManifest.ts` consumer batch |
| Primitive changes behavior | Compatibility exports and semantic tests | One primitive family |
| Drawer traps/loses focus | Shared dialog contract and threshold tests | Shell only |
| Recovery meaning changes | Canonical/packet tests before visual composition | Recovery composite batch |
| Form retry duplicates a request | Preserve `operationRef`, request reference, values, and current calls | Guided-flow batch |
| Illustration bloats route | Route-local imports, budgets, blocked-art tests | One scene integration |
| Coverage loses data | Reuse same nodes/traversal/counts/suppression; equivalence test | Coverage Explorer only |
| Cleanup deletes reachable code | Zero-use proof and one-at-a-time deletion | One deletion |

## 22. Complete sibling-document index

### Authority, evidence, and foundations

- [00 UI Remaster Master Plan](./00_UI_REMASTER_MASTER_PLAN.md)
- [01 Screen-by-Screen Audit](./01_SCREEN_BY_SCREEN_AUDIT.md)
- [02 Global Design System Plan](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md)
- [03 Color Contrast Plan](./03_COLOR_CONTRAST_PLAN.md)
- [04 Typography Plan](./04_TYPOGRAPHY_PLAN.md)
- [05 Layout Responsive Plan](./05_LAYOUT_RESPONSIVE_PLAN.md)
- [06 Component Redesign Plan](./06_COMPONENT_REDESIGN_PLAN.md)
- [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md)
- [08 Interaction Motion Plan](./08_INTERACTION_MOTION_PLAN.md)
- [09 Accessibility Plan](./09_ACCESSIBILITY_PLAN.md)

### Route-family plans

- [10 Home Redesign Plan](./10_HOME_REDESIGN_PLAN.md)
- [11 Payment Redesign Plan](./11_PAYMENT_REDESIGN_PLAN.md)
- [12 Recovery Redesign Plan](./12_RECOVERY_REDESIGN_PLAN.md)
- [13 Profile Redesign Plan](./13_PROFILE_REDESIGN_PLAN.md)
- [14 Manage Benefits Redesign](./14_MANAGE_BENEFITS_REDESIGN.md)
- [15 Grievance Redesign](./15_GRIEVANCE_REDESIGN.md)
- [16 Beneficiary Map Redesign](./16_BENEFICIARY_MAP_REDESIGN.md)
- [17 Help Redesign](./17_HELP_REDESIGN.md)
- [18 SMS Redesign](./18_SMS_REDESIGN.md)
- [19 Public Website Redesign](./19_PUBLIC_WEBSITE_REDESIGN.md)
- [20 Mobile Remediation](./20_MOBILE_REMEDIATION.md)
- [21 Dark Mode Remediation](./21_DARK_MODE_REMEDIATION.md)

### Delivery and acceptance

- [22 Code/File Change Ledger](./22_CODE_FILE_CHANGE_LEDGER.md)
- [23 Screen Remediation Matrix](./23_SCREEN_REMEDIATION_MATRIX.md)
- [24 Interaction Matrix](./24_INTERACTION_MATRIX.md)
- [25 Performance Plan](./25_PERFORMANCE_PLAN.md)
- [26 UI Regression Plan](./26_UI_REGRESSION_PLAN.md)
- [27 Hackathon Alignment](./27_HACKATHON_ALIGNMENT.md)
- [29 Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md)
- [30 Execution Order](./30_EXECUTION_ORDER.md)

