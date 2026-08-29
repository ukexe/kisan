# 26 UI Regression Plan

## Decision

The UI remaster receives permanent regression coverage in four independent layers:

1. **geometry** — layout, clipping, overlap, breakpoint, zoom, and touch-target invariants;
2. **visual** — reviewed deterministic screenshots for composition, style, theme, language, assets, and states;
3. **functional** — the cause → action → result contracts in [24 Interaction Matrix](./24_INTERACTION_MATRIX.md);
4. **accessibility** — semantics, keyboard/focus, announcements, contrast, forced colors, zoom, and reduced-motion equivalence.

Coverage includes every supported width class, both themes, all three interface languages, and every canonical route state. Exhaustive assertions are used where machines are reliable; visual baselines use a generated pairwise matrix plus full Cartesian coverage for High-value components/states, avoiding thousands of redundant full-page screenshots that would be slow and brittle without reducing risk.

## Defect Severity

`P0`–`P3` are used exclusively for defects. They never indicate interaction/asset value, implementation stage, route importance, or polish:

- **P0 — stop-ship:** safety/privacy/security breach, wrong irreversible mutation, cross-run data exposure, inaccessible canonical path, unusable application, or any clipping, overlap, obscured focus indicator, obscured control/content, or blocked core task at a supported width/state.
- **P1 — release-blocking:** broken High-value behavior with the core path still reachable, data/status misrepresentation with a safe correction path, missing error recovery outside the core path, or Core Web Vital/budget failure on a required profile.
- **P2 — scheduled defect:** degraded Medium-value behavior with a safe usable fallback; fix is assigned and cannot be relabelled “polish.”
- **P3 — minor defect:** localized non-blocking inconsistency with no loss of meaning, access, or task completion.

Interactions and assets use **Value High/Medium/Low** plus **Stage 1/2/3** as defined in [24 Interaction Matrix](./24_INTERACTION_MATRIX.md) and [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md).

Illustration expectations come from [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md), transition expectations from [08 Interaction Motion Plan](./08_INTERACTION_MOTION_PLAN.md), and timing/transfer/request gates from [25 Performance Plan](./25_PERFORMANCE_PLAN.md). The canonical global/container thresholds come from [05 Layout and Responsive](./05_LAYOUT_RESPONSIVE_PLAN.md), semantics from [06 Component Redesign](./06_COMPONENT_REDESIGN_PLAN.md), WCAG ownership from [09 Accessibility](./09_ACCESSIBILITY_PLAN.md), mobile/theme coverage from [20 Mobile Remediation](./20_MOBILE_REMEDIATION.md) and [21 Dark Mode Remediation](./21_DARK_MODE_REMEDIATION.md), and release sequencing from [28 Implementation Order](./28_IMPLEMENTATION_ORDER.md) plus [30 Execution Order](./30_EXECUTION_ORDER.md). Route-specific expected states are refined by [10 Home](./10_HOME_REDESIGN_PLAN.md), [11 Payments](./11_PAYMENT_REDESIGN_PLAN.md), [12 Recovery](./12_RECOVERY_REDESIGN_PLAN.md), [13 Profile](./13_PROFILE_REDESIGN_PLAN.md), [14 Manage Benefits](./14_MANAGE_BENEFITS_REDESIGN.md), [15 Grievance](./15_GRIEVANCE_REDESIGN.md), [16 Beneficiary Discovery](./16_BENEFICIARY_MAP_REDESIGN.md), [17 Help](./17_HELP_REDESIGN.md), [18 SMS](./18_SMS_REDESIGN.md), and [19 Public Website](./19_PUBLIC_WEBSITE_REDESIGN.md). Color/typography baselines are owned by [03 Color and Contrast](./03_COLOR_CONTRAST_PLAN.md) and [04 Typography](./04_TYPOGRAPHY_PLAN.md). This plan extends the earlier [Testing Plan](../kisan-sahayak-transformation/22_TESTING_PLAN.md).

## Current Coverage and Gaps

### Useful coverage to retain

- Playwright already runs Desktop Chrome, Pixel 5, and a 360 × 800 mobile project.
- `responsive.spec.ts` checks the primary Home action and root overflow at 320, 360, 375, 390, and 412 px.
- `route-matrix.spec.ts` checks authenticated route reflow at 390 px, invalid dynamic routes, one shared SMS feed, form-error focus, reduced motion, and forced colors.
- `visual.spec.ts` has Windows Chromium baselines for public, login, services, payments, grievance, beneficiary map, and recovery cards with animations disabled.
- `accessibility.spec.ts` uses Axe on Public/Login, diagnosed recovery, and the consumer route family.
- Functional suites cover natural-language payment recovery, correction receipts, grievance submission, registration grouping, beneficiary map/list, Help, refund receipt, Hindi dark mode, canonical SMS self-report/recheck, and packet fallback.
- `performance.spec.ts` captures LCP, CLS, INP, TTFB, CSS bytes, and JavaScript bytes.

### Gaps this plan closes

- Geometry is not tested at the target `48rem`, `64rem`, and `80rem` viewport boundaries or the `30rem`, `42rem`, and `60rem` named-container boundaries. The current 380/540/760/900/1100-era discontinuities also need removal guards so they cannot survive as accidental breakpoints.
- Most route reflow and Axe coverage run at only one desktop or one 390 px viewport.
- Visual coverage omits most dark, Hindi, Hinglish, loading, empty, error, validation, pending, success, stale, and reduced-motion states.
- Current screenshots mask timestamps/sidebar details. The remaster requires deterministic fixtures/time rather than masks that can hide geometry defects.
- Existing beneficiary tests and baseline require a pseudo-map; they must instead require list-first hierarchy and comparison bars, and assert that map code/India-like geometry is absent.
- No permanent test fails when `overflow-x: hidden` or `clip` conceals a broken page.
- Network tests do not consistently record the known global 1.5-second live-feed request count and bytes on every route.
- Asset load failure, Slow 4G, 200%/400% zoom, touch-target size, and fixed-nav occlusion are not comprehensive gates.

## Permanent Test File Inventory

The literal `P0-B` and `F1` names below are inherited implementation-checkpoint labels used only to place this test in the existing execution order; they do not assign defect severity or interaction value.

| Test file | Status | Permanent contract | Checkpoint and command coverage |
|---|---|---|---|
| `tests/e2e/contrast-registry.spec.ts` | NEW — create during implementation | Registry-driven checks for every approved foreground/background pair and default, hover, active, selected, busy, focus, disabled, and status state in light, dark, system, and forced colors. Fail unknown/unmeasured pairs and raw-color bypasses; emit stable pair/state/theme evidence IDs. Scan only the flat CSS paths `apps/web/src/styles.css`, `apps/web/src/portal.css`, and `apps/web/src/design-system.css`. | `P0-B`: `pnpm exec playwright test tests/e2e/contrast-registry.spec.ts --project=desktop-chromium`; `F1`: `pnpm exec playwright test tests/e2e/contrast-registry.spec.ts`; final: `pnpm check:full` discovers it through the existing `tests/e2e` configuration. |

Creating this test does not require a new dependency, Playwright project, stylesheet path, or config change.

## Supported Dimension Matrix

### Widths and breakpoint boundaries

All values are CSS pixels. “Boundary” means a geometry run immediately below, exactly at, and immediately above the CSS threshold.

| Group | Widths | Purpose |
|---|---|---|
| Minimum/common phones | 320, 360, 375, 390, 412 | Minimum support, common Android widths, Hindi wrapping, fixed bottom navigation |
| `48rem` medium boundary | 767, 768, 769 at 16 px root | Tablet enhancements without activating the desktop shell |
| `64rem` wide boundary | 1023, 1024, 1025 at 16 px root | Drawer/bottom-nav to desktop-sidebar transition and eligible sticky behavior |
| `80rem` expansive boundary | 1279, 1280, 1281 at 16 px root | Public inline navigation and expansive card/layout treatment |
| Verification-only wide | 1440 | Stable max width, line length, whitespace, and art balance; no new breakpoint |
| Legacy discontinuity probes | 379/380/381, 539/540/541, 759/760/761, 899/900/901, 1099/1100/1101 | Prove old one-off breakpoints no longer change layout; these are probes, not target thresholds |

Named-container harnesses also run immediately below/at/above `30rem`, `42rem`, and `60rem` inline sizes (479/480/481, 671/672/673, and 959/960/961 px at a 16 px root). Those are container widths, not permission to add viewport media queries. Repeat threshold behavior with enlarged root text so the `rem` contract, rather than hard-coded pixels, controls reflow.

Heights pair with widths to expose fixed/sticky defects: 568, 667, 800, 844, 900, and 1024 px. At minimum, 320 uses height 568, 360 uses 800, 390 uses 844, 768 uses 900, and desktop uses 900/1024. Add landscape `844 × 390` and `915 × 412` short-height probes from [05 Layout and Responsive](./05_LAYOUT_RESPONSIVE_PLAN.md).

### Themes and media preferences

| Dimension | Values |
|---|---|
| Theme | Light, dark |
| System-theme initialization | Light preference, dark preference, no stored preference |
| Motion | Normal, `prefers-reduced-motion: reduce` |
| Contrast | Normal, `forced-colors: active` |
| Image delivery | Normal, delayed, blocked/404 |
| Connection | Normal CI, Slow 4G performance profile |

### Languages

| Language | HTML language | Required stress |
|---|---|---|
| English | `en` | Baseline copy, long technical labels, references |
| Hindi | `hi` | Devanagari shaping, line height, wrapping, mixed official English terms |
| Hinglish | `hi-Latn` | Long Roman-Hindi phrases, correct language metadata, mixed abbreviations |

No screenshot or geometry test may shorten copy only for the test. A long-content fixture adds 30–50% expansion to representative headings, buttons, chips, actor labels, references, and error messages.

## Canonical Route-State Inventory

Each state has deterministic fixture data, stable IDs, frozen time, and explicit network behavior. State fixtures are reusable across geometry, visual, functional, and accessibility suites.

| Area | Routes | Required states |
|---|---|---|
| Public | `/`, `/about-safety`, unknown route | idle hero; mobile menu open; query matching; canonical payment preview with two actor-owned actions; other service match; no match; bare/guided comparison; light/dark; safety; not found |
| Login | `/login` | pristine; invalid credentials; pending; authenticated redirect; intended destination retained |
| Home | `/app` | account loading; load error/retry; action needed; no notifications; active requests; matched route; no-match/local fallback |
| Payments | `/payments` | loading/error; account snapshot; two blockers; filtered history; details open; prerequisites clear; one-stage advance pending/success/error; credited synthetic |
| Recovery | `/recovery`, `/case/:caseAlias`, `/case/:caseAlias/sms`, `/case/:caseAlias/packet` | no case; invalid alias; two blockers; every task state (`OPEN`, `IN_PROGRESS`, `MARKED_DONE_BY_USER`, `WAITING_OFFICIAL_PROCESSING`, `BLOCKED`, `SUPERSEDED`, `CLOSED`); guide open/closed; inline self-report confirmation open/cancelled/confirmed; self-reported only; one blocker after recheck; clear; credited synthetic; contradiction; packet not ready; packet ready; draft generated; mutation error |
| Services | `/services` | all services; category filtered; phrase filtered; no result/reset; route-gap badge; asset blocked |
| Profile | `/profile`, `/profile/mobile`, `/profile/name`, `/profile/missing`, invalid kind | loading/error; empty/history; correction input; validation errors; review; verification pending/error/success; submit error; receipt; source-route gap; invalid route |
| Registration | `/registration`, `/registration/status` | prerequisites; group 1/2/3; validation; review; verification; receipt; under review; needs correction; complete; operation error |
| Grievance | `/grievances` | no existing request; existing duplicate; each topic; Yes/No/Unsure appropriateness; draft; validation; duplicate check; submit error; receipt/history |
| Beneficiary | `/beneficiaries` | loading/error; root States; each hierarchy level; URL restore/back/forward; invalid/stale URL; current-level search; no match; selected summary; two/three same-level comparisons using only direct catalog counts; compare limit/incompatible IDs; printed-value/text-equivalent bars; village aggregate; `<20` suppressed; missing source count; no children; no map asset/code |
| eKYC | `/ekyc` | snapshot pending/complete; request pending/complete; three channels; public route gap; workflow stages; separate recheck; error |
| Help | `/help`, `/help/contacts`, `/resources`, `/resources/pm-kmy` | loading/error; all/filter/no result; FAQ closed/open; term explanation; contact filter/no match; current/historical/broken resource; external-link state |
| Manage benefits | `/manage`, `/manage/:action`, `/manage/revocation-status` | empty/history; each action; Explain/Confirm substates within `INPUT`; unchanged `INPUT → REVIEW → VERIFY → CONFIRMATION` stages; destructive warning; validation/review/verify/receipt; invalid action; no revocation; district/state/completed review |
| SMS | `/sms`, `/conversation`, `/case/:caseAlias/sms` | simulator checking/off; session not started/ready; sending; sensitive-input blocked; diagnosed; DONE confirmation; YES self-report; CHECK recheck; operation error/retry; live configured; stale/unavailable; routed-service banner; global provider poll response without passive reveal |
| Authentication/shell/reviewer | `/login`, `/internal/reviewer`, `/demo`, `/reviewer`, authenticated shell, unknown route | login pristine/pending/error/success/intended redirect; logout; drawer open/closed; sidebar current route; each language/theme; runtime error; 404; canonical redirects; canonical/fallback launch pending/error/success; reset pending/error/success |

## Coverage Strategy

### Exhaustive geometry matrix

Geometry tests run every route-state fixture at:

- every width listed above;
- light and dark;
- English, Hindi, and Hinglish;
- normal and reduced motion.

This full Cartesian matrix is sharded in CI and mandatory on release candidates/nightly. The pull-request fast lane runs all target viewport and named-container boundary triples with a rotating pairwise theme/language/state assignment plus every High-value state at 320, 360, 390, 1024, and 1280 px. Legacy probes assert *no* discontinuity. A release cannot be cut from only the fast lane.

### Visual matrix

- Full-page baselines cover every route and canonical resting state at 320, 360, 768, 1024, and 1280 px. The 320 px set is a supported final matrix, not a spot check.
- Boundary-region baselines cover the component that changes at 767/768/769, 1023/1024/1025, and 1279/1280/1281, plus named-container widths 479/480/481, 671/672/673, and 959/960/961.
- Legacy probe screenshots/geometry reports confirm that 380, 540, 760, 900, and 1100 no longer produce a layout mode switch.
- Every route-state has at least one light, one dark, one English, one Hindi, and one Hinglish baseline through a generated pairwise assignment.
- High-value components receive the full Cartesian visual set at 320, 360, 390, 1024, and 1280 px × light/dark × English/Hindi/Hinglish × their High-value states:
  - public query preview;
  - Home routing/status card;
  - Payments status and progress;
  - Recovery action/self-report/recheck/outcome;
  - shared workflow validation/review/verification/receipt;
  - SMS composer/transcript/recovery handoff;
  - beneficiary hierarchy/suppression;
  - mobile/public navigation.
- Forced-colors and reduced-motion receive focused component screenshots plus semantic assertions; do not compare normal-motion intermediate frames.

This covers every width/theme/language/state dimension without maintaining a redundant full-page snapshot for every possible tuple.

## Permanent Geometry Assertions

Run these after initial render, after font readiness, after each interaction result, after illustration load/failure, and after route back/forward:

1. `document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1`.
2. `body`, app shell, main, route root, dialogs, drawers, banners, cards, forms, and fixed navigation stay within viewport bounds.
3. No visible text node, focus ring, status chip, reference, amount, breadcrumb, button label, field help, error, or illustration subject is clipped.
4. Primary controls and all touch targets are at least `44 × 44` CSS px unless the target is an inline text link with adequate line height and spacing.
5. Fixed top/bottom navigation does not cover focused elements, final form actions, toasts, results, or in-page targets; account for safe-area insets.
6. Drawer closed state is hidden/inert; open state is fully within viewport, independently scrollable if needed, and leaves no body scroll.
7. Two-column layouts collapse at the declared threshold with DOM reading order preserved.
8. Progress connectors, comparison bars, and before/after arrows point to the correct items and do not detach at language wrap.
9. Deferred/failed art retains reserved geometry and causes no layout shift.
10. At 200% browser zoom and 400% text zoom, core tasks reflow rather than clip or require two-dimensional scrolling.
11. Landscape phone and short-height runs keep the close/back/submit controls reachable.
12. Long unbroken synthetic references wrap or safely scroll only inside their explicitly labelled local region.

### No overflow masking

- Do not add `overflow-x: hidden` or `overflow-x: clip` to `html`, `body`, the app shell, main, route roots, sections, cards, or generic layout containers to make tests pass.
- A local data table/code/download preview may use `overflow-x: auto` only when it has a visible/accessible label, keyboard reachability, and no practical reflow alternative.
- Decorative illustration hosts may clip their own background art, but faces, hands, status marks, and semantic content cannot be clipped.
- Geometry tests scan computed styles for forbidden overflow masking and report the exact element path and overflowing descendant.
- Screenshot masks are prohibited for layout/content regions. Freeze clocks, seeded references, feed data, and status text instead of masking them.
- A one-pixel rendering tolerance is allowed in the root overflow assertion; it is not permission for a visible horizontal scrollbar.

## Visual Regression Contract

### Baseline environment

- Use production build and deterministic synthetic fixtures.
- Keep the existing Windows Chromium baseline job because font rasterization is OS-specific; a Linux job uses a separate reviewed baseline if introduced.
- Freeze time/time zone, stable run/reference IDs, live-feed messages, and locale-sensitive dates.
- Wait for route heading, data state, fonts, and eager image decode. Do not wait for unrelated polling.
- Disable normal animations for resting-state screenshots. Capture reduced-motion as its own state.
- Use exact viewport and DPR; do not resize based on content.

### Baseline rules

- Full-page screenshots validate composition; focused region screenshots validate High-value state transitions and breakpoint components.
- Default pixel threshold: per-channel threshold `0.2`, `maxDiffPixelRatio ≤0.0015`. High-risk geometry regions use `≤0.0005`.
- A diff is reviewed against the intended plan; baselines are never bulk-updated solely to make CI green.
- Baseline review checks asset style, no official emblems/Aadhaar replica/3D/baked text, light/dark treatment, Hindi/Hinglish wrap, status hierarchy, focus ring, and synthetic boundaries.
- No visual test may conceal timestamps, sidebar status, dynamic references, or route content with a mask. Make the fixture deterministic.
- Illustration failure screenshots must prove the text-first layout remains intentional, not leave an unexplained blank panel.
- Beneficiary baselines must show list-first hierarchy/comparison bars and fail if a country silhouette, map toggle, pseudo-region, or map disclaimer returns.

## Functional Regression Matrix

| Value / stage | Permanent flows | Required projects |
|---|---|---|
| High / Stage 1 public and access | PUB-01, PUB-02, PUB-04, PUB-07; AUTH-01–03; skip link; login error/success/intended redirect; logout | Desktop, 320/360 mobile, keyboard-only |
| High / Stage 1 shell and reviewer | SHELL-01–04; REV-01/02; drawer/sidebar; language/theme; canonical/fallback launch; reset | Desktop, 320/360/1024, keyboard-only |
| High / Stage 1 routing/payment | HOME-01/02/03; PAY-01/02; query context reaches Payments | Desktop, 320/360/390 mobile, Hindi and Hinglish variants |
| High / Stage 1 recovery causality | REC-01/02/03/04/05; two blockers; inline two-step self-report confirmation; self-report changes no official state; recheck clears one; outcome remains synthetic | Desktop and 320/360 mobile; normal/reduced motion |
| High / Stage 1 workflow safety | PROF-03/04; REG-03; EKYC-01/02; MNG-02/03; GRV-01/02/05; Explain/Confirm remain `INPUT` substates; required consent; safe-pattern rejection; operation retry; no optimistic receipt | Desktop, 320/360 mobile, keyboard-only |
| High / Stage 1 beneficiary privacy | BEN-01/05; no geographic map; count suppression; no person rows | Desktop, 320/390 mobile |
| High / Stage 1 SMS | SMS-01/02/03; sensitive input blocked; DONE → YES → CHECK separation | Desktop and 320/360 mobile; English/Hindi/Hinglish |
| Medium / Stage 2 discovery/content | SVC-01–04; BEN-02–04; HELP-01–05; beneficiary comparison uses direct source fields only | Desktop, 320/390 mobile, dark mode |
| Medium / Stage 2 secondary status | PAY-03–05; REG-04; EKYC-03; MNG-01/04; grievance draft/history | Desktop and 320/390 mobile |
| Medium / Stage 2 live SMS | SMS-04/05; frozen provider/cadence; stale/manual retry; background response causes no remount, reveal, or focus theft | Desktop and 320/390 mobile |
| Medium / Stage 2 packet | REC-06; not-ready gate; generate; copy; download; failure fallback | Desktop and 320/360 mobile |
| Medium / Stage 2 resilience | SHELL-05–07; runtime error; 404; `/demo` and `/reviewer` replace redirects; invalid dynamic routes | Desktop, 320/360/1024 |
| Medium / Stage 2 supporting content | Contacts, resources, and PM-KMY supporting paths after their safety/source checks | Desktop and 320 mobile |

Every functional test asserts visible/semantic outcomes, not implementation class names alone. Network interception verifies endpoint, request count, labels, failure behavior, and lack of unrelated calls.

## Accessibility Regression Matrix

| Layer | Automated checks | Manual checks | Width/theme/language/state coverage |
|---|---|---|---|
| Semantics | Axe serious/critical = 0; landmarks/headings; unique IDs; form labels/descriptions; name/role/value | Screen-reader heading/landmark scan on High-value paths | All route resting/error/success states; pairwise full dimension matrix |
| Keyboard | Tab order; Enter/Space activation; Escape; drawer focus trap/restore; no focus in inert content | Complete Public → login → payment → recovery → receipt without pointer | 320, 390, 1024, 1280; both themes; all languages |
| Focus | Route `h1`; hash target; flow group/stage; error summary; no poll/background focus theft | Focus visibility against complex art and forced colors | Every state transition in High-value rows |
| Announcements | `aria-live`, `role=status/alert/log`, no duplicate whole-page announcement | Mandatory NVDA with Chrome and Firefox: canonical message, self-report confirmation, self-report, recheck, error, receipt | English, Hindi, Hinglish; normal and reduced motion |
| Reflow/zoom | Root geometry at 200% zoom and 400% text; no two-axis page scroll | Browser zoom and text spacing override review | Every route at 320 px plus Public, Home, Payments, Recovery, all shared forms, Beneficiary, and SMS at wider required widths |
| Contrast/forced colors | Token contrast checks where tooling supports; forced-color visibility assertions | Light/dark status, focus, link, disabled, illustration-adjacent text | Both themes for all status tones; forced colors on High-value components |
| Motion | Effective duration/iteration assertions; exactly 130/210/360 ms; no passive load/scroll/ambient reveal | Verify same cause/action/result and no vestibular travel | Every High-value interaction in normal and reduced motion |
| Touch | Bounding-box target checks; no overlap | Real Android tap/keyboard test | 320, 360, 390, 412 |
| Images | Decorative SVG hidden/empty alt; meaningful image name; blocked-image usability | High contrast and zoom review of asset crops | Every asset, light/dark/mobile, loaded/delayed/failed |

Automated Axe is necessary but not sufficient. Manual cross-browser and assistive-technology checks use the existing runnable build and documented browser/device steps; they do not require Playwright, TypeScript, package, browser-project, or other configuration changes.

### Manual assistive-technology gate

| Assistive technology / browser | Required evidence | Hackathon V1 gate | Claim gate |
|---|---|---|---|
| NVDA + current Chrome on Windows | Canonical Public → login → payment → recovery → inline self-report confirmation → recheck → receipt/error; headings, controls, focus, and announcements recorded | Mandatory PASS; blocks V1 when failed or not run | Required for every release claim |
| NVDA + current Firefox on Windows | Same canonical journey and evidence as Chrome, including drawer, language/theme, runtime error, and 404 recovery | Mandatory PASS; blocks V1 when failed or not run | Required for every release claim |
| TalkBack + Chrome on Android | Service routing, software keyboard, recovery, receipt/error, and 320/360 reflow when a suitable device is available | Conditional. PASS or explicit `NOT RUN — <reason>` is accepted for hackathon V1; a failure still blocks V1 | `NOT RUN` blocks any cross-platform or production-readiness claim |
| VoiceOver + Safari on iOS/macOS | Public/login, navigation, recovery, form error, and receipt when a suitable Apple device is available | Conditional. PASS or explicit `NOT RUN — <reason>` is accepted for hackathon V1; a failure still blocks V1 | `NOT RUN` blocks any cross-platform or production-readiness claim |

Every conditional `NOT RUN` marker is stored with reason, unavailable platform/device, date, owner, and follow-up issue. It is evidence of untested scope, never a pass.

## Breakpoint Test Cases

| Boundary | Must remain invariant below/at/above |
|---:|---|
| Viewport `48rem` (767/768/769 at default root) | Compact source order remains correct; only approved tablet spacing/groups enhance; desktop sidebar does not appear |
| Viewport `64rem` (1023/1024/1025) | App drawer/bottom nav switches exactly once to desktop sidebar; closed/offscreen content is not focusable; sticky eligibility respects short height |
| Viewport `80rem` (1279/1280/1281) | Public inline navigation appears only when its `public-nav` container is also at least `60rem`; expansive grids do not clip translated text |
| Container `30rem` (479/480/481 owner width) | Compact controls/cards may split only where approved; status and action order remain semantic |
| Container `42rem` (671/672/673 owner width) | Hero/header/form review/progress/SMS splits preserve source order, fit long labels, and do not crop art |
| Container `60rem` (959/960/961 owner width) | Main/aside and three-card arrangements activate only when the owning named container fits |
| Legacy probes at 380/540/760/900/1100 | No layout mode changes at these former one-off thresholds; any observed discontinuity is a migration defect |

At each boundary, tests run once before and after interaction (drawer, disclosure, filter, validation, and route change), because many overflow defects appear only in an active state.

## Asset Regression

For every asset in [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md):

- verify file/type, intrinsic dimensions/view box, transfer budget, no embedded raster/font/script/external URL, and no SVG `<text>`/baked text;
- verify only the owning route downloads it;
- verify light, dark, mobile crop, 200% zoom, forced colors, delayed load, and failed load;
- verify decorative/meaningful accessibility treatment;
- compare actor/subject representation against the approved style key;
- fail on official emblem/logo/seal, Aadhaar-like card/number/QR, real identifier, political map, 3D treatment, stock watermark, or animated SVG;
- assert all assets are static at rest and no ambient CSS animation class is applied.

## Performance and Network Regression

Run [25 Performance Plan](./25_PERFORMANCE_PLAN.md) alongside UI release tests:

The harness preserves the frozen architecture: `LiveSmsProvider` stays inside `BrowserRouter` and above `App`/`Routes`; API clients, `CitizenContext`, `LiveSmsContext`, `useLiveSmsFeed`, provider placement, catalog bootstrap, and the 1.5-second cadence do not move or change in this remaster.

- static transfer and route-chunk budgets;
- LCP, CLS, INP, TBT, long tasks, and primary-control readiness on low-end Android/Slow 4G proxy;
- CLS must remain at or below `0.02` on every tested route/result;
- record the frozen authenticated catalog bootstrap requests/bytes on Home and Payments;
- no map chunk on Beneficiary;
- record `/v1/sms/live-feed` request count/bytes on every measured route and preserve the existing 1.5-second visible-tab behavior;
- fail any cadence multiplication, duplicate poll owner, context/API/provider relocation, UI remount, passive reveal, or focus theft; zero off-route polling remains a deferred follow-up rather than this release gate;
- no repeated asset request after cache-warm back/forward navigation.

## Test Stages

### Stage 0 — static design and asset audit

- Inspect manifest, asset names, SVG safety, budgets, prohibited imagery/text, route ownership, and cross-links.
- Validate Markdown asset and screenshot/baseline matrix tables: every header, separator, and body row has the declared cell count.
- Fail before browser tests when an asset or dependency contract is invalid.

### Stage 1 — component/state harness

- Render shared headers, status cards, progress, task rows, flow stages, empty/error states, drawers, hierarchy bars, and assets with deterministic data.
- Cover all semantic states without requiring a full backend journey for each visual.

### Stage 2 — fast pull-request gate

- Lint/typecheck/unit/service tests.
- At the inherited `P0-B` checkpoint, create and run `pnpm exec playwright test tests/e2e/contrast-registry.spec.ts --project=desktop-chromium`.
- Stage 1 High-value functional flows.
- Geometry at minimum/common widths and all breakpoint triples using pairwise language/theme assignment.
- High-value Axe, keyboard/focus, reduced motion, and selected visual baselines.
- Static size and frozen polling-cost capture.

### Stage 3 — full browser matrix

- At the inherited `F1` checkpoint, run `pnpm exec playwright test tests/e2e/contrast-registry.spec.ts` across all existing Playwright projects.
- Sharded exhaustive geometry matrix.
- Every route/state functional suite.
- Full visual matrix and asset-failure variants.
- Full Axe route-state matrix, forced colors, zoom, and network/request assertions.

### Stage 4 — release-candidate performance

- Five cold Slow 4G/4× CPU runs on High-value routes.
- Build/route/asset reports.
- Hidden-tab and long-idle polling measurement against the frozen behavior.
- Failure traces retained.

### Stage 5 — deployed and real-device smoke

- Deployed Worker: Public → reviewer access → natural-language payment → two blockers → self-report → recheck → synthetic outcome.
- Packet fallback, one failed request/retry, dark Hindi, and blocked-image route.
- Mandatory NVDA canonical path in both Chrome and Firefox.
- Conditional Android TalkBack and Apple VoiceOver smokes; record PASS or the explicit `NOT RUN` marker and claim limitation defined above.
- Final 320 px geometry, visual, functional, and accessibility runs for every route in the canonical inventory.
- Run final `pnpm check:full`; it must include `tests/e2e/contrast-registry.spec.ts` through the existing test discovery.

## CI and Baseline Policy

- Fast gate runs on every change; full browser matrix runs nightly and on release-candidate labels/branches; release cannot bypass either.
- Shard by route family and state fixture, not by random test order.
- Retries remain zero for deterministic geometry/visual/function tests. Investigate flakiness; do not normalize it with retries.
- Preserve screenshot, trace, network log, console log, geometry offender report, and size report on failure.
- Baselines are OS/project-specific, reviewed in small batches, and updated in the same change as the intentional UI implementation.
- A baseline update must reference the relevant plan row/asset and state why geometry, copy, asset, or theme changed.
- Quarantine is time-boxed with an owner and release impact; no test covering a P0 or P1 defect regression may be quarantined for release.
- Manual NVDA Chrome/Firefox, conditional TalkBack/VoiceOver, and contrast-registry execution add no Playwright project or configuration requirement.

## Release Gates

Release is blocked if any of the following is true:

- any root horizontal overflow, clipping, overlap, obscured focus indicator, obscured control/content, blocked core task, unreachable action, or overflow masking exists at any supported breakpoint/state; every such defect is P0;
- a breakpoint has different semantics, action order, or inaccessible hidden content on one side;
- a High- or Medium-value interaction in [24 Interaction Matrix](./24_INTERACTION_MATRIX.md) lacks its required pending/success/error/fallback coverage;
- self-report and mocked recheck are visually or semantically conflated;
- beneficiary discovery shows a geographic India/pseudo-region map or treats suppression as zero;
- light/dark/Hindi/Hinglish/reduced-motion/forced-colors/image-failure coverage fails;
- Axe serious/critical violations, broken keyboard path, lost focus, duplicate announcements, or sub-44 px primary touch targets remain;
- a visual diff is unexplained or was accepted by masking/bulk baseline update;
- an asset violates style, safety, accessibility, route ownership, or byte budget;
- a performance/request budget fails, frozen polling cadence multiplies or causes remount/focus/reveal regressions, the known off-route cost is omitted from the report, or a new UI/motion/chart/image library is added;
- either mandatory NVDA Chrome or NVDA Firefox journey has not passed;
- the release is described as cross-platform or production-ready while TalkBack or VoiceOver is failed or marked `NOT RUN`.

A properly recorded TalkBack or VoiceOver `NOT RUN` marker does not block the hackathon V1 release by itself. It narrows the permitted claim; an observed failure remains release blocking.

## Definition of Done

- [ ] Geometry, visual, functional, accessibility, asset, network, and performance suites are permanent and green.
- [ ] All width triples, themes, languages, route states, reduced motion, forced colors, zoom, and asset failures are represented as defined.
- [ ] Every canonical route passes the final 320 px geometry, visual, functional, and accessibility matrix.
- [ ] No test relies on root overflow clipping or screenshot masks.
- [ ] Visual baselines are deterministic and reviewed.
- [ ] Canonical recovery and packet fallback pass on desktop and mobile.
- [ ] Beneficiary is list-first with semantic comparison bars and privacy suppression.
- [ ] Existing global 1.5-second polling and catalog bootstrap costs are recorded; frozen contracts are unchanged; zero off-route polling and route-owned catalog fetching remain separately tracked deferred follow-ups.
- [ ] `tests/e2e/contrast-registry.spec.ts` exists, passes its `P0-B` and `F1` checkpoint commands, and is included by final `pnpm check:full`.
- [ ] NVDA Chrome and Firefox pass records are attached to the release commit.
- [ ] TalkBack and VoiceOver each have PASS or explicit `NOT RUN` evidence; any `NOT RUN` prevents cross-platform/production-readiness claims.
