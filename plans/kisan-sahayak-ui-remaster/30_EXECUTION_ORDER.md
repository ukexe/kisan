# 30 Execution Order

Status: future coding-agent runbook; do not execute during this documentation-only task  
Sequence authority: [28 Implementation Order](./28_IMPLEMENTATION_ORDER.md)  
Release authority: [29 Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md)

## 1. Operating contract

Follow every numbered item in order. P0-P3 are defect-severity labels only, not implementation phases or enhancement labels. P0 structural, language, overflow, contrast, accessibility, and presentation-truth defects must be green before component or route remodeling. Lower-severity defects retain their evidence-based severity wherever repaired. Illustration and motion are the unranked `A1` enhancement stage after route work; never call them P2 or P3 merely because they occur later.

Work only in:

- `apps/web/index.html`
- `apps/web/public/theme-init.js`
- `apps/web/src/**`
- `apps/web/public/**` only for approved remaster assets/metadata art
- `tests/e2e/**`
- `docs/DESIGN_SYSTEM.md` only after implementation is stable

Everything else is frozen unless the user opens a separate scope.

Within documentation, only `docs/DESIGN_SYSTEM.md` is authorized. Do not edit `README.md`, any `DEMO*`, `SUBMISSION*`, or `FINAL_VALIDATION*` document; those updates are deferred until separate explicit approval.

This runbook does not authorize a commit, amend, push, PR, deployment, dependency install, or visual-baseline update. A future agent may perform those only after explicit user authorization.

When sibling text conflicts, use [02](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md) for logical token/layer responsibilities, [03](./03_COLOR_CONTRAST_PLAN.md) for color values/ratios, [05](./05_LAYOUT_RESPONSIVE_PLAN.md) and [20](./20_MOBILE_REMEDIATION.md) for `48/64/80rem` viewport plus `30/42/60rem` container thresholds, [07](./07_ILLUSTRATION_ASSET_PLAN.md) for final assets, and [22](./22_CODE_FILE_CHANGE_LEDGER.md) for the final physical modular CSS split. Use [25](./25_PERFORMANCE_PLAN.md) for asset/runtime budgets, but defer its route-catalog and no-off-route-polling refactors because [00](./00_UI_REMASTER_MASTER_PLAN.md), [22](./22_CODE_FILE_CHANGE_LEDGER.md), and the behavior-preservation rule freeze those contexts/polling semantics. [28](./28_IMPLEMENTATION_ORDER.md) remains the sequence authority.

## 2. Never-change list

### Back end, data, and platform are frozen

Do not edit:

- `apps/api/**`
- `packages/api-contract/**`
- `packages/domain/**`
- `packages/rules-engine/**`
- `packages/synthetic-fixtures/**`
- `packages/db-schema/**`
- `packages/adapter-ports/**`
- `packages/mock-adapters/**`
- `packages/ai-orchestration/**`
- `packages/safety/**`
- `packages/sms/**`
- `packages/packet-builder/**`
- `packages/observability/**`
- database schema, migrations, seeds, repository logic, auth logic, or reviewer credentials
- `wrangler*.toml`, `wrangler*.jsonc`, Worker configuration, deployment scripts, Cloudflare settings, or environment bindings
- `package.json`, workspace manifests, lockfiles, `vite.config.ts`, `tsconfig.json`, `playwright.config.ts`, `vitest.config.ts`, or lint configuration

Do not change request URLs, payloads, response normalization, idempotency, polling truthfulness, failure IDs, lifecycle strings, transition names, fixture IDs, receipt semantics, or synthetic/no-filing boundaries in:

- `apps/web/src/lib/api.ts`
- `apps/web/src/context/CitizenContext.tsx`
- `apps/web/src/context/DemoContext.tsx`
- `apps/web/src/context/LiveSmsContext.tsx`
- `apps/web/src/hooks/useLiveSmsFeed.ts`
- `apps/web/src/lib/recoveryPresentation.ts`

Presentation code may consume these contracts; it may not rewrite them.

The sole permitted `apps/web/src/lib/citizenApi.ts` edit is an additive Help UI projection that retains knowledge sections and all source references already present in the current API response. Freeze URLs, requests, payloads, response/status/error behavior, backend/data contracts, and every existing normalized field. Never fabricate or infer a section, source, date, status, or relationship absent from the response.

### Routes are frozen

Keep all paths and redirects exactly as mounted in `apps/web/src/App.tsx`:

- public: `/`, `/about-safety`, `/login`
- account: `/app`, `/payments`, `/services`, `/profile`, `/profile/:kind`, `/grievances`, `/registration`, `/registration/status`, `/beneficiaries`, `/ekyc`, `/help`, `/help/contacts`, `/resources`, `/resources/pm-kmy`, `/manage`, `/manage/revocation-status`, `/manage/:action`, `/sms`, `/conversation`
- recovery/reviewer: `/internal/reviewer`, `/recovery`, `/case/:caseAlias`, `/case/:caseAlias/sms`, `/case/:caseAlias/packet`
- redirects: `/demo`, `/reviewer`
- not found: `*`

Do not turn `PublicSite.tsx` or `DashboardPages.tsx` into active routes as part of cleanup.

### Prohibited implementation choices

- No new package or framework.
- No CSS framework, component library, form library, state library, chart library, map library, or animation library.
- No geographic India map for the current fixture.
- No 3D, WebGL, canvas scene, parallax, video background, stock illustration, clipart, official emblem/logo/seal, Aadhaar replica, or baked illustration text.
- No `!important` specificity patch, global overflow mask, fixed-height text card, arbitrary negative margin, `transition: all`, artificial loading delay, or ambient animation.
- No weakening, skipping, deleting, or snapshot-updating of a failed test to make a stage green.

## 3. Command convention

All commands below run in PowerShell from `D:\buildwhatmovesindia`.

Every file path in an implementation task is repository-root-relative and must be resolved from `D:\buildwhatmovesindia`; do not infer a similarly named file. Dynamic recovery routes use the exact parameter spelling `:caseAlias`, and the extracted conversation component is exactly `SmsConversation`.

After each coherent batch:

```powershell
git status --short
git diff -- apps/web tests/e2e docs/DESIGN_SYSTEM.md
pnpm typecheck
```

Do not use `git reset --hard`, `git clean`, blanket checkout/restore, implicit stash, or `git add .`. If the repository contains pre-existing changes, preserve them and use path-scoped diffs. Roll back only the current batch through an explicit patch.

## 4. Exact numbered execution

### Preflight and evidence

1. Set the repository root.

   ```powershell
   Set-Location "D:\buildwhatmovesindia"
   ```

2. Record the working tree before touching anything.

   ```powershell
   git status --short
   git diff -- apps/web tests/e2e docs/DESIGN_SYSTEM.md
   ```

   Stop if ownership of existing edits is unclear. Do not reset, clean, stash, or overwrite them.

3. Confirm the existing toolchain; do not install or upgrade it.

   ```powershell
   node --version
   pnpm --version
   ```

4. Re-read `apps/web/src/App.tsx` and lock the route list in section 2. The JSX route graph remains authoritative throughout; a later UI manifest is presentation-only.

5. Run non-E2E baseline checks and record exact pre-existing failures.

   ```powershell
   pnpm release:gate
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm --filter @ks/web build
   ```

6. Run the current functional baseline without changing snapshots.

   ```powershell
   pnpm exec playwright test tests/e2e/public-site.spec.ts tests/e2e/citizen-portal.spec.ts tests/e2e/citizen-services.spec.ts tests/e2e/canonical-demo.spec.ts tests/e2e/packet-fallback.spec.ts tests/e2e/route-matrix.spec.ts tests/e2e/responsive.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium
   ```

7. Run the tracked visual suite in compare-only mode. Do not use `--update-snapshots`.

   ```powershell
   $env:VISUAL_REGRESSION = "1"
   pnpm exec playwright test tests/e2e/visual.spec.ts --project=desktop-chromium
   Remove-Item Env:VISUAL_REGRESSION
   ```

   Treat failures as evidence; tracked images are not assumed fresh.

8. Extend `tests/e2e/helpers.ts` with presentation-neutral helpers:

   - `navigateInsideApp(page, route)`
   - `setUiLanguage(page, "en" | "hi" | "hi-Latn")`
   - `setUiTheme(page, "light" | "system" | "dark")`
   - `expectNoUnexpectedOverflow(page, allowedSelectors?)`
   - `expectNoClippedText(page, allowedSelectors?)`
   - `expectNotCoveredByFixedUi(locator)`
   - `expectVisibleFocus(locator)`

   Do not place route/business assertions in these helpers.

9. Create `tests/e2e/ui-geometry.spec.ts`. Check all active route families at `320×568`, 375, 390, 412, 768, 1024, 1280, and 1440 CSS px, plus 767/768, 1023/1024, and 1279/1280 boundaries. Keep `360×800` as the performance-reference viewport and test it in addition to, never instead of, supported `320×568`. Inspect descendant bounding rectangles and clipped content; do not rely only on `documentElement.scrollWidth`.

10. Create `tests/e2e/theme-language.spec.ts`. Lock:

    - `en → <html lang="en">`
    - `hi → <html lang="hi">`
    - `hi-Latn → <html lang="hi-Latn">`
    - persistence across reload and route change
    - Light, Dark, and System preference/resolution
    - first-paint theme/language before React mounts

10.1. Immediately after `tests/e2e/theme-language.spec.ts`, create `tests/e2e/contrast-registry.spec.ts`. Register every critical foreground/background token-role pair and assert WCAG 2.2 AA for Light, Dark, and forced-colors-relevant states: 4.5:1 normal text; 3:1 large text and meaningful graphics/controls; visible focus; disabled/status/service-family roles; and live-SMS citizen/service bubble descendants. A critical pair absent from the registry is a failure.

11. Create `tests/e2e/ui-states.spec.ts`. Cover route Suspense, page loading, empty/no-results, partial/stale, page error/retry, mutation error/retry, invalid dynamic route, case-load failure, not-found, menu/drawer/disclosure, success/receipt, and live-SMS checking/live/stale/unavailable states.

12. Capture fresh, untracked implementation evidence for representative route/state/theme/width combinations. Do not replace the eight tracked visual expectations or their PNGs. Gate: baseline outcomes and P0 diagnostics must now be reproducible.

### P0 structural selector fixes

The next four tasks remove the four confirmed `span` collisions at their source; later single-class overrides are not accepted as fixes.

13. In `apps/web/src/portal.css`, remove `.portal-service-card > span` at the current `335-343` block. In `PublicServiceHub.tsx`, keep `.portal-service-card__action` as the explicit action wrapper and style that class with intrinsic width/height. If an icon box is still needed, add a dedicated `portal-service-card__icon` class; never restore a direct-child tag selector.

14. Add a geometry assertion that `.portal-service-card__action` has `width:auto`, no forced `46px` block size, and visible full action copy at `320×568`, 1280px, and the `360×800` performance reference.

15. In `apps/web/src/portal.css`, remove `.home-service-catalog > div > a > span` at the current `1363-1370` block. In `apps/web/src/pages/CitizenHomePage.tsx`, preserve the three explicit wrappers:

    - `.home-service-card__visual`
    - `.home-service-card__copy`
    - `.home-service-card__action`

    Give each an independent intrinsic rule. Do not use `:not()` to escape the old selector.

16. Add a regression for the confirmed mobile Home failure: “Check my payment” (and longer Hindi/Hinglish equivalents) must not stack one word per line, the description must be visible, and “Open service” must not overlap or clip.

17. In `apps/web/src/pages/AppHome.tsx`, update `TraceStep` so its first direct span is `.experience-trace__icon` and its second is `.experience-trace__copy`. In `apps/web/src/styles.css`, replace `.experience-trace li > span` with `.experience-trace__icon`; only that marker may remain `26px × 26px`.

18. In `apps/web/src/pages/HelpResourcePages.tsx`, name the icon wrapper in `.resource-grid__scheme-card` as `.resource-grid__scheme-card-icon`. In `apps/web/src/portal.css`, replace `.resource-grid__scheme-card > span` with that class. Ensure the direct-child `LabelChip` retains badge geometry and wraps normally.

19. Remove the shared `.language-toggle` name:

    - `LanguageToggle`/future `LanguageSelector` root uses only `.language-selector`.
    - `SmsSimulator` message-language fieldset becomes `.sms-language-toggle`.
    - move `apps/web/src/portal.css:1-21`, `apps/web/src/styles.css:2268-2325`, `apps/web/src/design-system.css:4609-4628`, and responsive selectors to their explicit owner.
    - preserve listbox arrows, Home/End, Enter/Space, Escape, click-outside, selected option, focus return, native SMS fieldset/legend, and `aria-pressed`.

20. Run the structural gate.

    ```powershell
    pnpm lint
    pnpm typecheck
    pnpm exec playwright test tests/e2e/ui-geometry.spec.ts tests/e2e/responsive.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium
    ```

    Stop if any repair still depends on a later `design-system.css` override or `!important`.

### P0 document language, overflow, and contrast

21. Keep `<html lang="en">` as the no-JavaScript fallback in `apps/web/index.html`.

22. In `apps/web/public/theme-init.js`, read `ks-language-preference` and set both `document.documentElement.dataset.language` and `document.documentElement.lang` to the valid stored value (`en`, `hi`, or `hi-Latn`) before first paint. Default both to `en`. Do not change the storage key.

23. In `LanguageProvider` (`LanguageContext.tsx:229-260`), set `document.documentElement.lang = language`, not `"en"`, and keep `data-language` synchronized. Do not change copy keys or persistence semantics.

24. Run the language gate.

    ```powershell
    pnpm exec playwright test tests/e2e/theme-language.spec.ts tests/e2e/contrast-registry.spec.ts tests/e2e/citizen-services.spec.ts --project=desktop-chromium
    ```

25. In `apps/web/src/styles.css`, remove the `min-width:320px` floor from `html` and `body`. In `apps/web/src/design-system.css`, remove `overflow-x:clip` from `html`, `body`, and `#root`. In `apps/web/src/styles.css`, remove `.public-site { overflow:clip; }`. Do not replace any of them with `hidden`.

26. Run `ui-geometry.spec.ts` with clipping disabled and list every newly exposed offender. Repair each at its owning component with:

    - `min-inline-size:0` on flex/grid children
    - intrinsic block size
    - wrapping labels and references
    - `minmax(0, 1fr)`
    - normal-flow controls
    - logical insets
    - an explicitly labelled local scroll region only for message logs or wide semantic tables

    Do not restore root clipping to make the test pass.

27. Apply the exact palette/role pairs from [02 Global Design System](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md), [03 Color Contrast](./03_COLOR_CONTRAST_PLAN.md), and [21 Dark Mode Remediation](./21_DARK_MODE_REMEDIATION.md). Anchor values:

    - Light: canvas `#FFF8ED`, surface `#FFFFFF`, text `#1D302A`, muted `#4D625A`, forest accent `#176C5C`, action fill `#0E6554`, indigo `#365FA8`, warm ink `#A45110`, decorative warm `#E9863B`.
    - Dark: canvas `#0E1714`, surface `#19251F`, text `#F3F6F2`, muted `#BAC7C0`, primary accent `#82D8BD`, action fill `#1F6A58`.

    Define separate `foreground`, `soft`, `fill`, and `on-fill` roles for success, warning, danger, info, focus, disabled, overlay, and every service family. Never use a light accent intended for text as a dark button fill.

28. Fix the confirmed live-SMS contrast inheritance. In the owning SMS rules, explicitly set foregrounds for `.live-conversation article.is-citizen` and its `p`, `small`, `span`, and `time` descendants against the actual bubble fill. Check the same descendants for `.is-service`, stale/live callouts, and the public dark SMS section.

29. Verify every critical foreground/background pair at WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text and meaningful graphics/controls, focus visible in Light/Dark/forced-colors, and status conveyed by icon/shape/text as well as color.

30. Run the P0 selector/language/overflow/contrast gate.

    ```powershell
    pnpm lint
    pnpm typecheck
    pnpm --filter @ks/web build
    pnpm exec playwright test tests/e2e/theme-language.spec.ts tests/e2e/contrast-registry.spec.ts tests/e2e/ui-geometry.spec.ts tests/e2e/route-matrix.spec.ts tests/e2e/responsive.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium
    ```

    Do not proceed to route work while root clipping, a four-span collision, wrong `lang`, unreadable pair, invisible focus, hidden primary action, or core-flow failure remains.

30.1. In `CitizenHomePage.tsx`, extract and test `deriveHomePresentation`. Unrelated correction/manage/grievance request status must not turn the payment card into “Action needed”; payment, eKYC, recovery, and other-request attention remain distinct.

30.2. In `PaymentsPage.tsx`, extract and test `derivePaymentPresentation` for absent, returned, processing, action-needed, contradictory, clear, and credited states. An `activeCase` may influence the account only when it matches the account’s linked case; never show stale or unrelated credited success.

30.3. In `CasePage.tsx`, track the requested alias while loading, render no previous case under a new alias, verify the returned alias, and distinguish no-case, not-found, network-failure, and mismatch states. Keep all route paths and API calls.

30.4. In `GrievancePage.tsx`, begin with appropriateness unset. Do not reveal category/submission until “Yes”; route “No” and “Unsure” to category-appropriate recovery/help without creating a request.

30.5. In `ManageBenefitsPages.tsx`, require applicability/consequence and explicit intent confirmation before a consequential request reaches review. Preserve exact request types, payloads, and transitions.

30.6. In `BeneficiaryPage.tsx`, remove the active pseudo-map option and unsupported paid/eKYC/trend presentation now, while keeping list traversal, source-provided counts, and suppression. Build the full Coverage Explorer later at R4.

30.7. Lock SMS causal semantics, invalid-order help, failed-send input retention, and truthful live-feed states before visual extraction. Run the P0 truth gate:

    ```powershell
    pnpm typecheck
    pnpm exec playwright test tests/e2e/citizen-portal.spec.ts tests/e2e/citizen-services.spec.ts tests/e2e/canonical-demo.spec.ts tests/e2e/route-matrix.spec.ts tests/e2e/ui-states.spec.ts --project=desktop-chromium
    ```

30.8. Fix the two runtime-confirmed bottom-navigation collisions. In `apps/web/src/components/AppShell.tsx` and the owning CSS module, reserve bottom-nav block size + `env(safe-area-inset-bottom)` + a visible gap in `.app-main`, and give focus/anchor targets matching scroll clearance. At 390×844, `.sms-guided-journey-link` and `.phone-empty .button` must be fully visible/clickable above `.mobile-bottom-nav`; repeat at `320×568`, 375, 412, `360×800`, short landscape, 200%, and 400% reflow.

30.9. Replace `RouteFocus`’s up-to-90-frame `main h1` query in `App.tsx` with a route-boundary focus manager that observes the lazy-route boundary once, focuses `[data-route-focus]` or the route `h1` fallback, and applies sticky topbar/disclosure scroll clearance. Preserve `ScrollToHash`; route navigation must not hide `.app-content > .disclosure` or the focused heading behind `.app-topbar`. The later UI manifest may declare the same selector without changing this behavior.

30.10. Create `apps/web/src/components/AppErrorBoundary.tsx` and wrap the provider/app render in `main.tsx`. A controlled render throw or lazy-chunk rejection must show a branded accessible fallback with a route-level heading, explanation, Reload action, and ordinary Home anchor. Do not replace context/API/operation error handling with the boundary.

30.11. Prove `.error-toast` clears the bottom nav/safe area/current action and all retry/dismiss controls remain reachable. Remove fixed-height `overflow:hidden` from meaningful mobile `.service-page-header__visual` and `.empty-state__visual` hosts; allow cropping only for explicitly decorative art with tested safe content bounds. Run the final P0 gate:

    ```powershell
    pnpm lint
    pnpm typecheck
    pnpm --filter @ks/web build
    pnpm exec playwright test tests/e2e/citizen-portal.spec.ts tests/e2e/citizen-services.spec.ts tests/e2e/canonical-demo.spec.ts tests/e2e/route-matrix.spec.ts tests/e2e/ui-geometry.spec.ts tests/e2e/ui-states.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium
    ```

    Stop if any P0 guard changes an API client, context contract, domain rule, fixture, database, authentication, deployment setting, route, request, or transition, or if a primary action/focus target remains covered.

### CSS architecture, tokens, and responsive foundation

31. Create the staged CSS ownership files:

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

    Keep all modules flat directly under `apps/web/src/styles/`; create no nested token, component, route, or utility CSS directories. `apps/web/src/styles/index.css` declares `legacy, reset, tokens, base, primitives, components, patterns, routes, states, utilities, a11y`. It temporarily imports `apps/web/src/styles.css`, `apps/web/src/portal.css`, and `apps/web/src/design-system.css` into lowest-priority `legacy`, then imports the new owner modules. This is an ownership entry point, not a fourth corrective override.

32. Change `apps/web/src/main.tsx` to import only `./styles/index.css`. Keep provider order, `StrictMode`, `BrowserRouter`, and app rendering unchanged. Confirm computed-style parity before moving the first family.

33. Move canonical light/dark/system token definitions into `apps/web/src/styles/tokens.css`, their sole owner. Remove competing root/theme values as each old family migrates. Keep temporary compatibility aliases (`--color-brand`, `--color-danger`, etc.) only in that flat file and only while referenced; record each alias for Phase 10 removal.

34. In `ThemeContext.tsx`, preserve `system|light|dark`, media-query updates, storage behavior, `data-theme`, `colorScheme`, and theme-color metadata. Change only values/role use required by the validated palette.

35. Move reset/type/native inheritance/selection to flat `apps/web/src/styles/base.css`; containers/gutters/stack/cluster/grid/safe areas to `apps/web/src/styles/layout.css`; shared action/card/field/disclosure/feedback/progress/selector rules to `apps/web/src/styles/primitives.css`; shell, public, service, recovery, form, and support composition to their flat named files; and visually-hidden/reduced-motion/forced-colors/more-contrast/print rules to `apps/web/src/styles/utilities.css`. Preserve the Devanagari-aware font fallback and use [04 Typography](./04_TYPOGRAPHY_PLAN.md); do not add a webfont dependency.

36. Establish the only global layout breakpoints:

    - base below `48rem`
    - `min-width:48rem`
    - `min-width:64rem`
    - `min-width:80rem`

    A 1440+ check is verification, not a breakpoint. Do not recreate 380/390/540/640/700/760/900/1000/1100px active layout queries.

37. Establish named containers with only `30rem`, `42rem`, and `60rem` thresholds:

    - `public-nav`
    - `page-region`
    - `card-grid`
    - `flow-region`
    - `sms-region`
    - `coverage-region`

    Components query their nearest named owner, not the viewport or an accidental wrapper.

38. Move selector families one at a time out of `legacy` to the correct owner and delete every superseded old definition in the same batch. No new rule remains unlayered. Use logical properties, mobile-first defaults, intrinsic heights, safe-area variables, `100svh` page minima, and `100dvh` only for the open drawer.

39. Run foundation tests at breakpoint edges and short heights.

    ```powershell
    pnpm lint
    pnpm typecheck
    pnpm --filter @ks/web build
    pnpm exec playwright test tests/e2e/ui-geometry.spec.ts tests/e2e/theme-language.spec.ts tests/e2e/contrast-registry.spec.ts tests/e2e/responsive.spec.ts tests/e2e/route-matrix.spec.ts --project=desktop-chromium
    ```

### Presentation manifest

40. Create `apps/web/src/lib/uiManifest.ts`. Add:

    - `ROUTE_UI` entries with route ID/pattern, access class, document title, topbar label, service family, header illustration key, indexability, focus target, and visual-regression label.
    - `SERVICE_UI` entries for every `PortalServiceId` with family, lightweight icon key, card illustration key, header illustration key, and accent token. Store keys rather than imported React/SVG components so the manifest cannot pull every asset into the entry chunk.
    - `matchRouteUi(pathname)` for static and dynamic patterns.
    - `serviceUi(serviceId)`.

    This module is presentation-only. Do not import page components into it and do not generate `<Route>` elements from it.

41. Refactor `RouteMetadata` in `App.tsx` to read title/indexability/canonical presentation from `matchRouteUi`; preserve existing public `index,follow`, protected `noindex,nofollow`, canonical, and OG URL behavior.

42. Refactor `topbarLabel()` in `AppShell.tsx` to use `matchRouteUi`; preserve fallback text and every current path match.

43. Change `ServicePageHeader`/future `PageHeader` to accept an explicit route ID or illustration key. Delete `headerIllustration(eyebrow,title)` only after every call site passes metadata.

44. Replace `serviceFamily()` and `serviceVisual()` duplicates in `PublicServiceHub.tsx` and `ServicesPage.tsx`, plus `homeServiceVisual()` in `CitizenHomePage.tsx`, with `serviceUi()`.

45. Replace CSS `nth-child` service identities with `data-service-family` or manifest-provided classes. Service color supplies context; it never replaces semantic status.

46. Add tests that enumerate every active route and service ID and fail on missing metadata. Confirm that route JSX, lazy chunk boundaries, redirect behavior, and service paths are unchanged.

### Shared primitives and feedback

47. Create `apps/web/src/components/ui/Actions.tsx` with typed `Button`, `ButtonLink`, `IconButton`, and `ExternalLink`. Preserve button/link semantics, `type`, route state, disabled/loading behavior, accessible names, and 44px targets. Keep temporary `ActionButton`/`PrimaryLink` compatibility exports.

48. Create `apps/web/src/components/ui/Badges.tsx` with `Badge` and `StatusBadge`. Status always includes visible text plus icon/shape; badges wrap and never force card width.

49. Create `apps/web/src/components/ui/Cards.tsx` with intrinsic `Card` slots and one `ServiceCard` used by Public, Home, and Services variants. A service card has one anchor, explicit family/illustration/action, no nested control, no fixed text height, and visible content without art.

50. Create `apps/web/src/components/ui/Layout.tsx` with `PageHeader`, `PageLayout`, `SectionHeading`, and lightweight layout helpers. Preserve semantic heading levels and copy-first DOM order.

51. Create `apps/web/src/components/ui/Fields.tsx` with `Field`, `TextField`, `TextAreaField`, `SelectField`, `CheckboxField`, `RadioGroup`, and `FilterGroup`. Preserve native controls, labels, hints/errors, `aria-describedby`, `aria-invalid`, safe patterns, values, and error-summary links.

52. Create `apps/web/src/components/ui/Disclosure.tsx` with `Disclosure`, `Dialog`, and `Drawer`. Preserve native `<details>` where suitable; custom disclosures require stable IDs, `aria-expanded`, and `aria-controls`. Drawer/dialog requires labelled modal semantics, focus enter/loop/return, Escape, inert background, safe-area layout, and scroll restoration.

53. Create `apps/web/src/components/ui/Feedback.tsx` with `Alert`, `Notice`, `AsyncState`, `EmptyState`, `ToastRegion`, and `BusyOverlay`.

    Required states:

    - loading
    - empty/no results
    - partial or stale
    - blocking error
    - operation error with retry
    - success/receipt

    Preserve `ErrorToast`’s citizen-versus-demo retry choice and `LoadingOverlay`’s `inert`/`aria-busy` behavior. Static guidance must not use `role="alert"`.

54. Create `apps/web/src/components/ui/Progress.tsx` with `ProgressSteps`, `TaskList`, `TaskRow`, and `DetailsList`. Keep ordered semantics, visible step status, `aria-current`, link/button/static distinctions, and wrapping references.

55. Create `apps/web/src/components/ui/Selectors.tsx` with `LanguageSelector` and `ThemeSelector`, then export the public primitive surface from `apps/web/src/components/ui/index.ts`.

55.1. Create `apps/web/src/content/uiCopy.ts` as an additive typed localization/content module for `en`, `hi`, and `hi-Latn`. Preserve every existing copy key and `ks-language-preference` behavior in `apps/web/src/context/LanguageContext.tsx`. Presentation titles, descriptions, CTAs, and localization may change; additive localized/search aliases are allowed. Freeze every existing match phrase: additions may not replace, delete, or reinterpret one. Do not change API/domain/fixture strings or state-machine values.

55.2. Before the primitive gate, obtain human review from at least one fluent Hindi reviewer and one bilingual English/Hinglish reviewer. Review status, actor, next-action, safety, consent, errors, numerals, amounts, dates, and technical terms. Record reviewer, language, findings, and dispositions in handoff evidence; do not create a new repository document.

56. Refactor `Shared.tsx` and `PortalShared.tsx` into compatibility facades while active pages migrate. Shared primitives must not import `CitizenContext` or `DemoContext`; connected composites own application data.

57. Migrate `SyntheticServiceFlow` field rendering, progress, actions, notices, and operation errors to primitives without changing `FlowStage`, `operationRef`, values, groups, validation, create/transition calls, request reuse, focus targets, or receipt semantics.

58. Run primitive/state gates.

    ```powershell
    pnpm lint
    pnpm typecheck
    pnpm test
    pnpm exec playwright test tests/e2e/ui-states.spec.ts tests/e2e/accessibility.spec.ts tests/e2e/route-matrix.spec.ts --project=desktop-chromium
    ```

### Shell, sidebar, header, and navigation

59. Refactor `AppShell.tsx` to use the shared `Drawer`.

    - Below `64rem`: drawer + five-item bottom nav.
    - At `64rem+`: persistent sidebar and no drawer/backdrop/bottom nav.
    - Sidebar width: `clamp(13.5rem,16vw,14.75rem)`.
    - Keep Home, Payments, Services, Help, Profile primary.
    - Keep Recovery, Manage, SMS, Safety, sign-out, and project website secondary.
    - Preserve route-close, Escape, backdrop close, focus loop/return, `inert`, `hidden`, body lock, and active-link semantics.

60. Make fixed/sticky shell surfaces safe-area aware. Reserve bottom-nav space in `.app-main`; place toast above it; use one scroll container in short drawers/sidebars. No fixed element may cover focus or a primary action.

61. Refactor the PublicServiceHub header/menu:

    - menu is default through 1024px;
    - inline links appear only at viewport `80rem+` and `public-nav` container `60rem+`;
    - preserve links, hash behavior, Escape, focus return, login CTA, language, and theme.

62. Migrate service `ServicePageHeader`, `page-intro`, login, About Safety, route loading, and not-found headers/states to shared layout/feedback primitives. Keep exactly one route `h1`; do not make reviewer controls visually primary on citizen pages.

63. Run shell tests.

    ```powershell
    pnpm exec playwright test tests/e2e/public-site.spec.ts tests/e2e/route-matrix.spec.ts tests/e2e/responsive.spec.ts tests/e2e/accessibility.spec.ts tests/e2e/ui-geometry.spec.ts --project=desktop-chromium
    ```

    Manually verify 767/768, 1023/1024, 1279/1280, short landscape, 200% zoom, keyboard-only, हिन्दी, and dark mode before continuing.

### Public, Home, and Services

64. Remodel `PublicServiceHub.tsx` in the exact hierarchy from [19 Public Website](./19_PUBLIC_WEBSITE_REDESIGN.md):

    - prototype boundary/header
    - immediate natural-language need router
    - concise PM-KISAN primer
    - flagship payment/recovery proof
    - illustrated service families
    - SMS/channel continuity
    - AI-understands/rules-decide boundary
    - help, trust, source context
    - final reviewer-demo CTA and footer

    Preserve service matching, login route state, hashes, navigation, and safety copy. Remove the artificial 320ms interpretation timer; animate a real result without delaying it.

65. Remodel `CitizenHomePage.tsx` per [10 Home](./10_HOME_REDESIGN_PLAN.md): compact welcome/search, current payment status, prioritized actions, notifications, service discovery, and prototype boundary. Preserve `routeQuery`, route state, account/service request calculations, retries, links, and existing `CitizenContext` bootstrap behavior. Remove the artificial 280ms navigation delay.

66. Remodel `apps/web/src/pages/ServicesPage.tsx` with the shared `ServiceCard`, service metadata, filter group, result count, source-gap state, and recoverable no-results state. Freeze service IDs, category enum values, route paths, priorities, source metadata/URLs, observed status, and every existing match phrase. Presentation title, description, CTA, and localization may change through `apps/web/src/content/uiCopy.ts`; additive localized/search aliases may be added without replacing or reinterpreting existing match phrases.

67. Convert Public/Home/Services card grids to mobile-first `auto-fit`, intrinsic rows, bounded aspect-ratio art slots, and container thresholds. Never use equal fixed heights or hide long copy to align rows.

68. Run route-family tests.

    ```powershell
    pnpm exec playwright test tests/e2e/public-site.spec.ts tests/e2e/citizen-portal.spec.ts tests/e2e/responsive.spec.ts tests/e2e/ui-geometry.spec.ts tests/e2e/theme-language.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium
    ```

### Payments and Recovery flagship

69. Remodel `PaymentsPage.tsx` per [11 Payment](./11_PAYMENT_REDESIGN_PLAN.md):

    - installment/status hero
    - plain-language reason
    - first useful action
    - current active recovery in context
    - current payment journey
    - financial-year history
    - eKYC/technical help through disclosure

    Keep source labels and keep account snapshot separate from recovery outcome.

70. Create `apps/web/src/components/RecoveryPlan.tsx`, `apps/web/src/components/RecoveryTaskCard.tsx`, and `apps/web/src/components/RecoveryPacket.tsx`. Move presentation from `apps/web/src/components/CaseWorkspace.tsx` and duplicate compact cards from `apps/web/src/pages/AppHome.tsx`; keep `CaseWorkspace` as a connected compatibility wrapper until all consumers migrate.

71. Preserve every recovery condition and callback:

    - `readyToAdvance`
    - credited state
    - `allActionsComplete`
    - default expanded task
    - packet readiness
    - `markTaskDone`
    - `applyMockTask`
    - `advancePayment`
    - `generatePacket`
    - packet copy/download
    - embedded heading level

    Do not move rule decisions into UI components.

72. Recompose each recovery task as status/why → responsible actor → where → what to ask → what to bring → safety → expected next result → self-report → separate recheck. Open, self-reported/waiting, complete, pending, and operation-error states must be visibly distinct without color alone.

73. Preserve `apps/web/src/pages/CasePage.tsx` loading and failure behavior for `/case/:caseAlias`, `/case/:caseAlias/sms`, and `/case/:caseAlias/packet`, including plan/SMS/packet modes, packet focus, and deep links. Preserve `apps/web/src/pages/AppHome.tsx` interpretation, trace, plan, and SMS reply causality.

74. Add durable copy/download failure feedback and local retry. A copy success must be announced and remain perceivable; a failed clipboard action must not claim success.

75. Run the flagship gate.

    ```powershell
    pnpm exec playwright test tests/e2e/citizen-portal.spec.ts tests/e2e/canonical-demo.spec.ts tests/e2e/packet-fallback.spec.ts tests/e2e/ui-states.spec.ts tests/e2e/ui-geometry.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium
    ```

    Stop on any self-report/recheck merge, snapshot/outcome merge, missing packet gate, changed task order, or implication of a real payment/filing.

### Forms, Profile, Registration, eKYC, Manage, and Grievance

76. Complete `GuidedServiceFlow` migration in `SyntheticServiceFlow.tsx`. Preserve `INPUT → REVIEW → VERIFY → CONFIRMATION`, group progression, validation, error focus, values, request reuse, operation guard, transition calls, timeline, and no-filing copy.

77. Remodel `ProfilePages.tsx` per [13 Profile](./13_PROFILE_REDESIGN_PLAN.md): citizen-friendly identity summary, grouped details, correction destinations, before/after review, progressive technical data, and actionable request history. Preserve valid `mobile|name|missing` and invalid-kind states.

78. Remodel `RegistrationPages.tsx`: preparation, five-stage orientation, grouped details, review, synthetic check, receipt, existing-account notice, and independent registration-status journey. Preserve generated request behavior and all existing account fields.

79. Remodel `EkycPage.tsx`: account snapshot versus request status, documented OTP/CSC/face routes, route-gap truth, synthetic flow, and separate request completion. Never imply UIDAI, OTP, biometric, camera, or face authentication.

80. Remodel `ManageBenefitsPages.tsx` per [14 Manage Benefits](./14_MANAGE_BENEFITS_REDESIGN.md):

    - risk-group the `/manage` hub;
    - implement Explain → Confirm → Review → Synthetic action → Receipt;
    - keep refund, surrender, revocation, status, state-transfer, and invalid routes distinct;
    - show all status variants and durable errors;
    - do not change API payloads even when UI review copy describes a broader scenario.

81. Remodel `GrievancePage.tsx` per [15 Grievance](./15_GRIEVANCE_REDESIGN.md):

    - linked unresolved issue
    - appropriateness gate before category/form
    - category-specific recovery handoff
    - facts and bundled-evidence review
    - editable factual draft
    - duplicate check
    - demo-only request/receipt
    - history and return to recovery

    Evidence not persisted by the existing contract must be described as “reviewed,” never “attached” or “filed.”

82. For every mutation, implement local pending, success, error, retry, and double-activation prevention. Preserve entered values and any created request reference. Back/Change then Continue/Save must have the same DOM and visual order; remove `column-reverse`.

83. Run flow gates.

    ```powershell
    pnpm exec playwright test tests/e2e/citizen-portal.spec.ts tests/e2e/citizen-services.spec.ts tests/e2e/route-matrix.spec.ts tests/e2e/ui-states.spec.ts tests/e2e/theme-language.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium
    ```

### Help, Coverage Explorer, and SMS

84. Remodel `apps/web/src/pages/HelpResourcePages.tsx` per [17 Help](./17_HELP_REDESIGN.md): category orientation, semantic search/filter, structured FAQ disclosures, source/date/status, related actions, contact filters/results, resources, PM-KMY separation, and loading/empty/error/retry states. Preserve the existing context arrays, catalog bootstrap, `resourceStatus`, errors, retries, and endpoints. In the same narrow batch, add only the UI projection in `apps/web/src/lib/citizenApi.ts` needed to retain knowledge sections and all source references already present in the current API response. Freeze URLs, requests, payloads, backend/data/status/error behavior, and existing normalized fields. Do not fabricate or infer absent content.

85. Remove resource negative-margin composition (`article::before` plus `header margin-top:-4.7rem`) and replace it with explicit visual/header/body/action rows. Focus rings and badges must remain visible.

86. Create `apps/web/src/components/CoverageExplorer.tsx` using the exact API/state contract in [06 Component Redesign](./06_COMPONENT_REDESIGN_PLAN.md) and [16 Beneficiary Map Redesign](./16_BENEFICIARY_MAP_REDESIGN.md).

87. Refactor `BeneficiaryPage.tsx` while preserving the existing geography array/loading contract:

    - remove lazy map import and MAP/LIST toggle;
    - keep `GeographyNode[]`, `selectedId`, hierarchy path, children, query, selection, up navigation, source-provided counts, and `<20` suppression;
    - keep `citizenApi` normalization untouched but remove citizen presentation of frontend-derived paid, pending-verification, eKYC-complete, and ID-length trend values;
    - expose only synthetic beneficiary count and the underlying synthetic service-request count as primary metrics, with truthful provenance;
    - render list-first breadcrumbs/search/current summary/children;
    - add semantic comparison bars with printed values and list/table equivalence;
    - support root, intermediate, village, filtered, no-result, suppressed, loading, and error states;
    - persist non-sensitive `place`, `metric`, `sort`, `direction`, `q`, and up to three same-level `compare` IDs through existing React Router;
    - canonicalize invalid or incompatible URL values and preserve back/forward, reload, copied links, and open-in-new-tab.

    Catalog display labels and explanatory copy may change through `apps/web/src/content/uiCopy.ts`. Keep service/geography IDs, route paths, routing phrases, hierarchy, normalized fields, counts, suppression, source URLs, observed status, and all other structural fields frozen. Do not draw India, political boundaries, pseudo-regions, pins, pan/zoom, or use a map/chart package.

88. Update `citizen-services.spec.ts` to test hierarchy drill-down, up/back, search, counts, suppression, keyboard equivalence, and absence of `.map-country-silhouette`; remove only the obsolete assertion that the pseudo-map SVG exists.

89. Create `apps/web/src/components/SmsConversation.tsx`, `apps/web/src/components/SmsContextCard.tsx`, `apps/web/src/components/SmsSafetyStrip.tsx`, `apps/web/src/components/SmsDeliveryLabel.tsx`, and `apps/web/src/components/ReviewerSmsDiagnostics.tsx`. Extract visual conversation/composer/support controls from `apps/web/src/components/SmsSimulator.tsx`. Keep `SmsSimulator` connected to the same `DemoContext` methods and preserve start, send, retry text, auto-scroll, suggestions-fill-only, language switch, restart, and synthetic labels. Suggested replies become state-aware but still fill only; they never send or skip the SMS state machine.

90. Remodel `SmsAccessPage.tsx` and `AppHome.tsx` around a conversation-first layout. Phone chrome is a visual variant, not a fixed `590px` box. Message history is the only intentional nested scroll region and uses `clamp(12rem,40dvh,22rem)` within short-view constraints.

91. Refactor `LiveSmsMirror.tsx` presentation and compose `ReviewerSmsDiagnostics` on `/internal/reviewer`. Replace the public full diagnostic mirror with a static/current redacted, citizen-safe preview that does not consume feed diagnostics. Citizen/public primary UI must not expose provider internals, webhook stages, stage timestamps, polling freshness, raw delivery enums, model source/confidence, or event IDs. Preserve:

    - checking
    - simulator default
    - live transport
    - unavailable with/without cached data
    - stale label
    - manual refresh
    - number copy
    - messages/stages/actions
    - service-route link

    Preserve `LiveSmsRouteBridge` route-state shape, current provider placement, one shared feed, global polling behavior, 1.5-second interval, endpoint, one-in-flight guard, visibility pause, allowlist, stale behavior, and carrier claims. Do not create a `LiveSmsSurface`, relocate any provider, or change provider ownership/placement; those proposals are deferred outside this remaster. Record no-off-route polling as a deferred performance follow-up rather than changing it in this behavior-preserving remaster.

92. Run supporting-route gates.

    ```powershell
    pnpm exec playwright test tests/e2e/citizen-services.spec.ts tests/e2e/canonical-demo.spec.ts tests/e2e/route-matrix.spec.ts tests/e2e/ui-states.spec.ts tests/e2e/ui-geometry.spec.ts tests/e2e/accessibility.spec.ts tests/e2e/performance.spec.ts --project=desktop-chromium
    ```

    Preserve the existing shared-feed request-count assertion. Record route-owned catalog loading and no-off-route polling as explicit deferred gaps; do not falsify or weaken the performance report.

### Illustration assets and explicit metadata

93. Under `apps/web/src/components/illustrations/`, create a shared `IllustrationFrame.tsx` that handles decorative versus informative semantics, sizing, and class naming. It must not import all scenes into the initial route chunk.

94. Create and approve the style key first:

    - `ServiceGuideIllustration.tsx`
    - `PaymentStatusIllustration.tsx`
    - `RecoveryRouteIllustration.tsx`
    - one representative actor spot
    - `BrandMark.tsx`

    Test the key at `320×568`, 390, 1280, and the `360×800` performance reference, in Light/Dark, 200% zoom, forced colors, reduced motion, and blocked-art fallback before drawing the remaining family.

95. Create the remaining exact scene modules from [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md):

    - `ServiceTaskBoardIllustration.tsx`
    - `ProfileCorrectionIllustration.tsx`
    - `RegistrationJourneyIllustration.tsx`
    - `GrievanceCaseIllustration.tsx`
    - `CoverageHierarchyIllustration.tsx`
    - `HelpSourceGuideIllustration.tsx`
    - `SmsBridgeIllustration.tsx`
    - `EkycChannelsIllustration.tsx`
    - `ManageBenefitsIllustration.tsx`
    - `DocumentCheckSpot.tsx`
    - `SuccessReceiptSpot.tsx`
    - `EmptySearchSpot.tsx`
    - `SafetyBoundaryIllustration.tsx`
    - `SourceRouteGapSpot.tsx`
    - actor spots for citizen/family, CSC-style helper, bank desk, State/local office, grievance desk, and reviewer

    Keep text, amounts, status, order, and data in HTML. No SVG `<text>`, official mark, Aadhaar-like shape, filter-heavy scene, script, external reference, or perpetual animation.

96. Map every route/service/state to an explicit illustration key in `uiManifest.ts`. Import only the scenes used by that route/composite. Ensure pages remain complete if the illustration fails.

97. Keep `ServiceIllustration.tsx` as a compatibility adapter until all active call sites migrate. Then remove title-string inference, generic catch-all use, shared sun/cloud/field repetition, and unused variants one at a time.

98. Apply the approved brand/metadata assets without changing deployment behavior:

    - update `apps/web/public/favicon.svg` from `BrandMark` and verify 16/32/64px legibility;
    - update only `background_color`, `theme_color`, description/icon metadata in `public/site.webmanifest`; preserve `start_url` and display behavior;
    - create optimized `public/social-card.jpg` at 1200×630 within [07](./07_ILLUSTRATION_ASSET_PLAN.md)’s budget;
    - update `index.html` OG/Twitter paths after validation;
    - retire `social-preview.svg` only after no metadata reference remains.

    Do not import social art into React or CSS and do not add a service worker or deployment change.

### Motion and interaction

99. Remove artificial visual latency:

    - `PublicServiceHub`’s 320ms result timer
    - `CitizenHomePage`’s 280ms navigation timer

    Classification, request, and navigation begin immediately. A rendered result may transition after it exists.

100. Remove ambient illustration loops and mount-time attention pulse:

    - `illustration-float`
    - `illustration-coin`
    - `illustration-pop` when it fires merely on mount
    - `illustration-pin`
    - `illustration-pencil`
    - repeated message animation
    - `attention-pulse`
    - scroll-triggered `Reveal`

101. Implement only the motion grammar in [08 Interaction Motion](./08_INTERACTION_MOTION_PLAN.md):

    - exactly 130ms press/hover/focus/selection
    - exactly 210ms disclosure/local result
    - exactly 360ms route or major workflow stage

    Use transform/opacity/color/border. Never animate width, height, top, left, margin, layout tracks, or large filters.

102. Tie every transition to a real cause → truthful pending action → stable result. Do not animate polling, asset arrival, static warnings, or lists on load.

103. Under `prefers-reduced-motion:reduce`, make route, disclosure, progress, drawer, bar, and result changes immediate; preserve focus, text, `aria-busy`, announcements, and every action. A pending operation uses explicit text even when spinner rotation is disabled.

104. Run performance and motion gates.

    ```powershell
    pnpm exec playwright test tests/e2e/performance.spec.ts tests/e2e/route-matrix.spec.ts tests/e2e/accessibility.spec.ts tests/e2e/ui-geometry.spec.ts --project=desktop-chromium
    ```

    Reject any asset or motion change that breaches LCP `<2500ms`, final CLS `<=0.02`, INP `<200ms`, TTFB `<800ms`, decoded CSS `<180000`, or JS `<600000` unless [25 Performance Plan](./25_PERFORMANCE_PLAN.md) sets a stricter gate.

### Retirement

105. Search every candidate before deletion. A reference from active `App.tsx`, an active page, test, manifest, or CSS owner blocks deletion.

106. After Coverage Explorer passes, delete `SyntheticGeographyMap.tsx` and its pseudo-map CSS in one batch. Run typecheck, build, citizen services, geometry, and accessibility immediately.

107. Evaluate unrouted candidates independently:

    - `pages/PublicSite.tsx`
    - `pages/DashboardPages.tsx`
    - `components/PublicInteraction.tsx`
    - `components/DependencyGraph.tsx`

    Delete only after zero-use proof and user-approved cleanup scope. Do not activate or redesign them.

108. Remove unused compatibility exports one at a time after zero-use proof: potential candidates include `Reveal`, `CheckItem`, `StatusDot`, `StatusSummary`, old selector wrappers, and old illustration variants.

109. Finish CSS migration by selector family. Delete each migrated rule from `styles.css`, `portal.css`, or `design-system.css`; run targeted tests after each. Remove token aliases after zero references.

110. When searches prove no active rule remains in `legacy`, remove the three legacy imports and the `legacy` layer, retire `styles.css`, `portal.css`, and `design-system.css`, and keep one `styles/index.css` import in `main.tsx`. Do not retain obsolete sheets “just in case.”

111. Update only `docs/DESIGN_SYSTEM.md` to the final token, typography, component, responsive, illustration, motion, accessibility, and regression contract. Do not edit `README.md`, any `DEMO*`, `SUBMISSION*`, or `FINAL_VALIDATION*` document; those are deferred pending separate explicit approval. Do not edit the attached plan or remaster sibling documents during implementation unless separately requested.

112. Run retirement gates after every deletion batch.

    ```powershell
    pnpm lint
    pnpm typecheck
    pnpm --filter @ks/web build
    pnpm exec playwright test tests/e2e/route-matrix.spec.ts tests/e2e/ui-geometry.spec.ts tests/e2e/accessibility.spec.ts --project=desktop-chromium
    ```

### Final regression and handoff

113. Run the full nonvisual release suite.

    ```powershell
    pnpm release:gate
    pnpm lint
    pnpm typecheck
    pnpm test
    pnpm --filter @ks/web build
    pnpm exec playwright test tests/e2e/contrast-registry.spec.ts --project=desktop-chromium
    pnpm test:e2e
    ```

114. Run the full manual/automated UI matrix:

    - supported `320×568`, 375, 390, 412, 768, 1024, 1280, 1440+
    - `360×800` as the additional performance-reference viewport, never as a substitute for `320×568`
    - 767/768, 1023/1024, 1279/1280
    - portrait and `844×390`/`915×412` short landscape
    - English, हिन्दी, Hinglish
    - Light, Dark, System
    - 200% browser zoom and 400% text/reflow equivalent
    - keyboard-only, touch, visible focus, screen-reader smoke paths
    - reduced motion and forced colors
    - assets normal, blocked, and slow
    - loading, empty, no-result, stale, error/retry, success/receipt, invalid, not-found, drawer/menu/disclosure states

114.1. Run and report the manual assistive-technology/cross-engine matrix without editing `playwright.config.ts`:

    - mandatory for hackathon V1: NVDA with Chrome on Windows
    - mandatory for hackathon V1: NVDA with Firefox on Windows
    - conditional: TalkBack with Chrome on Android when the environment is available
    - conditional: VoiceOver with Safari when the environment is available

    Exercise navigation, language/theme controls, flagship Payment/current-recovery flow, form errors and consent, Coverage Explorer, `SmsConversation`, and `/case/:caseAlias` deep links. Record pairing, environment/version, route/state, result, and evidence in the implementation handoff. A mandatory pairing that is unavailable or fails blocks V1. Mark an unavailable conditional pairing exactly `NOT RUN`; that marker is nonblocking for hackathon V1 but blocks any cross-platform or production-readiness claim. Never mark `NOT RUN` as passed or change Playwright configuration to simulate it.

114.2. Conduct the low-literacy validation gate with five representative assisted or low-digital-literacy participants. At least 4/5 must identify the current state, responsible actor, next action, and safety boundary and complete the flagship Payment/current-recovery journey without technical coaching. Review numeral/amount/date comprehension, icon interpretation, consent, and error recovery. Record observations and remediation in handoff evidence without creating another repository document; stop if the threshold is missed.

115. Confirm the permanent geometry rules:

    - no accidental horizontal document scroll
    - no clipped/hidden text
    - no overlap
    - no content behind fixed chrome
    - no root overflow masking
    - no fixed-height text truncation
    - no one-word-per-line card collapse
    - no broken focus ring
    - no illustration-caused layout shift
    - final CLS `<=0.02` at every supported viewport and at `360×800`

116. Confirm the functional invariants:

    - public phrase → intended login return route
    - authenticated phrase → Payment Centre/relevant service
    - DONE → YES → CHECK remains causal and separate
    - recovery actor/order/actions unchanged
    - synthetic payment stages remain truthful
    - packet remains gated and never filed
    - corrections/registration/eKYC/manage/grievance create the same synthetic requests and receipts
    - invalid routes remain safe
    - live SMS states remain truthful
    - APIs/domain/rules/fixtures/database/auth/deployment remain untouched
    - `apps/web/src/lib/api.ts`, `apps/web/src/context/CitizenContext.tsx`, `apps/web/src/context/LiveSmsContext.tsx`, and `apps/web/src/hooks/useLiveSmsFeed.ts` remain untouched
    - `apps/web/src/lib/citizenApi.ts` differs only by the authorized additive Help UI projection retaining response-provided knowledge sections/source references, with URLs/requests/payloads/backend/data/status/error behavior unchanged

117. With explicit human approval only, update tracked visual baselines once.

    ```powershell
    $env:VISUAL_REGRESSION = "1"
    pnpm exec playwright test tests/e2e/visual.spec.ts --project=desktop-chromium --update-snapshots
    Remove-Item Env:VISUAL_REGRESSION
    ```

    Review every changed image. Then rerun without `--update-snapshots`.

118. Run the final compare-only visual gate.

    ```powershell
    $env:VISUAL_REGRESSION = "1"
    pnpm exec playwright test tests/e2e/visual.spec.ts --project=desktop-chromium
    Remove-Item Env:VISUAL_REGRESSION
    ```

119. Inspect the final working tree and verify frozen areas did not change.

    ```powershell
    git status --short
    git diff -- apps/web tests/e2e docs/DESIGN_SYSTEM.md
    git diff -- apps/api packages drizzle.config.ts package.json pnpm-lock.yaml playwright.config.ts tsconfig.json vitest.config.ts
    ```

    The frozen-path output must show no new change relative to the preflight record. If those paths were already dirty, compare their original status/path list and preserve them byte-for-byte; do not “clean” them. Do not commit, push, or deploy without a new explicit instruction.

## 5. Stage stop/go rules

| Stage | Go when | Stop when |
|---|---|---|
| Baseline | Failures and current visuals are classified | Existing work ownership or test environment is unsafe |
| P0 selectors | Four direct-child collisions and language class collision are removed at source | A later override or `!important` is still required |
| P0 language/overflow/contrast | Correct root `lang`, no root mask, all critical pairs/focus pass | Any clipped core content or unverified pair remains |
| P0 presentation/runtime | Truth matrices, nav clearance, route focus, render fallback, toast, and illustration geometry pass | False/stale state, covered action/focus, blank root, unsupported metric/map, or contract edit |
| CSS foundation | One ownership entry, modular layers, canonical tokens/breakpoints/containers | A fourth corrective override, unlayered new rule, or old ad hoc breakpoint is introduced |
| Primitives | Semantics, state, focus, and compatibility pass | Context/API/domain logic enters a primitive |
| Shell | Drawer/sidebar/header modes and focus pass | Duplicate/offscreen nav or covered content exists |
| Public/Home/Services | Search destinations and complete card content pass | Route state or service capability is lost |
| Payments/Recovery | Canonical and packet suites preserve meaning | Snapshot/outcome or self-report/recheck is merged |
| Forms | Values/request survive retry; receipts remain synthetic | Backend change is proposed to solve presentation |
| Help/Coverage/SMS | List equivalence, frozen context/polling behavior, and truthful transport pass | Pseudo-map, fake carrier state, or any context/polling/endpoint/cadence/delivery change |
| Assets/Motion | Blocked-art, reduced-motion, and budgets pass | Meaning lives only in art or motion is ambient |
| Retirement | Zero-use proof and full route gate pass | Any active import, selector, state, or baseline regresses |
| Final | Every [29](./29_FINAL_UI_DEFINITION_OF_DONE.md) item, contrast registry, mandatory NVDA+Chrome and NVDA+Firefox, bilingual review, low-literacy `>=4/5`, final CLS `<=0.02`, and the supported matrix pass; conditional TalkBack/VoiceOver may be `NOT RUN` for hackathon V1 only | Mandatory AT fails/is not run, conditional `NOT RUN` is used for a cross-platform/production claim, a release-blocking defect is waived, usability is below threshold, CLS exceeds `0.02`, or failure is hidden by snapshot/root clipping |

## 6. Small-batch map

Use these rollback boundaries; never combine adjacent rows merely to reduce the number of diffs.

| Batch | Files allowed together | Required gate |
|---|---|---|
| A | one collision’s markup + owning selector + focused test | geometry + typecheck |
| B | theme-init + LanguageContext + language tests | theme-language |
| C | root overflow + one offender + geometry test | route geometry |
| D | token role family + contrast evidence | contrast + Axe |
| E | CSS ownership entry/import swap, then one family move | build + route smoke |
| F | one primitive module + compatibility exports + consumers | state/Axe |
| G | Drawer + AppShell only | shell focus/responsive |
| H | one route family + its CSS + focused tests | family gate |
| I | one illustration + one consumer + budget test | blocked-art/perf |
| J | one dead file/selector family | zero-use + build + route |

## 7. Regression suite ownership

### Existing suites that must retain meaning

- `public-site.spec.ts`: public story, skip link, route state, login security attributes, theme persistence.
- `citizen-portal.spec.ts`: natural-language payment routing, correction receipt, grievance receipt.
- `citizen-services.spec.ts`: registration, coverage, help, refund, Hindi/dark/reflow.
- `canonical-demo.spec.ts`: exact DONE/YES/CHECK and two-blocker-to-credited path.
- `packet-fallback.spec.ts`: unresolved case and gated unfiled packet.
- `route-matrix.spec.ts`: public/invalid routes, every protected route, drawer, forced colors/reduced motion, polling count, form errors.
- `responsive.spec.ts`: primary action and no hidden layout across compact widths; expand to all required widths/route families.
- `accessibility.spec.ts`: Axe plus keyboard/focus/semantic manual assertions.
- `performance.spec.ts`: LCP/CLS/INP/TTFB/CSS/JS budgets.
- `visual.spec.ts`: reviewed representative visual states only; never the sole acceptance signal.

### New suites

- `ui-geometry.spec.ts`: descendant overflow, clipping, overlap, fixed-chrome coverage, focus bounds, breakpoint/container boundaries.
- `theme-language.spec.ts`: correct root language, first-paint/persistence, all theme modes, critical contrast probes.
- `contrast-registry.spec.ts`: complete critical foreground/background role registry and WCAG 2.2 AA assertions across Light, Dark, forced-colors-relevant states, focus, statuses, service families, and SMS bubbles.
- `ui-states.spec.ts`: loading/empty/stale/error/retry/success/invalid/not-found/dialog/disclosure and blocked-art states.

## 8. Complete sibling-document index

### Authority, evidence, and system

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
- [28 Implementation Order](./28_IMPLEMENTATION_ORDER.md)
- [29 Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md)

