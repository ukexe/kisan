# Kisan Sahayak UI Remaster — Screen-by-Screen Audit

> **Scope:** every active route and material UI state declared by `apps/web/src/App.tsx`, plus shared loading, empty, success, error, runtime-error, and mobile-drawer states. This is an implementation specification, not a claim that the remaster is already implemented.
>
> **Baseline warning:** tracked screenshots are labeled **VISUAL-BASELINE** only. Their freshness is unknown and they must not be presented as current visual truth.

## Document navigation

- [00 — Master Plan](./00_UI_REMASTER_MASTER_PLAN.md)
- **This document — route and state audit**
- [27 — Hackathon Alignment](./27_HACKATHON_ALIGNMENT.md)
- [29 — Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md)

---

## 1. Evidence labels and audit rules

| Label | Use in this audit |
|---|---|
| **RUNTIME-CONFIRMED** | Observed in the 29 August 2026 audit-session browser only. No durable manifest/browser version accompanies that session, so B0 must reproduce the observation before it is used as implementation or release evidence. |
| **CODE-CONFIRMED** | Read directly from active route/component/context/CSS/test code. |
| **VISUAL-BASELINE** | Read from a tracked Playwright screenshot, with no freshness claim. |
| **VERIFY-IN-BROWSER** | Required browser check that remains open. |

Priority follows the controlling definitions in the [Master Plan](./00_UI_REMASTER_MASTER_PLAN.md#5-priority-definitions):

- **P0:** clipped, overlapping, obscured, inaccessible, blank/crashed, misleading at a safety boundary, or broken in a core journey.
- **P1:** task remains possible but hierarchy, comprehension, consistency, or recovery is materially poor.
- **P2:** contained visual/content defect with a workaround and no loss of meaning.
- **P3:** optional minor-defect severity; disclose/schedule it, but it does not block release or the operational zero-P0–P2 “no known UI bugs” gate.
- **A1:** illustration and causal-motion enhancement package after R1–R4; not a severity, not automatically P2/P3, and never a home for a known defect.

This audit does not equate:

- DOM presence with visibility;
- no horizontal overflow with usability;
- an axe pass with accessibility completion;
- a screenshot match with interaction correctness;
- a synthetic success state with a real government outcome.

---

## Screenshot forensic ledger

Artifact dimensions below are the tracked PNG pixel dimensions. Every tracked image is **VISUAL-BASELINE**, not current-runtime evidence: no adjacent manifest establishes generating commit, build, browser version, fixture/run, capture date, or current parity. `tests/e2e/visual.spec.ts` also conditionally skips unless `VISUAL_REGRESSION=1`, Windows, and `desktop-chromium` are active. Severity cannot be closed from these files alone.

| Matrix ID | Artifact / dimensions | Visible evidence or limitation | Likely code/component/selector root | Severity / evidence caveat | Required fresh after-proof |
|---|---|---|---|---|---|
| `B0-VIS-01` | `public-hub-light-desktop-chromium-win32.png` — `1280×4275` | Full-page light public hub; shows long hero-to-footer composition, service breadth, comparison, SMS/help/trust sections. It cannot prove menu interaction, focus, dynamic search states, or first-viewport quality at small widths. | `PublicServiceHub`; `.public-service-hub`, `.public-nav`, `.portal-hero`, `.portal-service-grid`, `.status-comparison` | **VISUAL-BASELINE**. Supports the P1 hierarchy risk only; freshness and interaction are unknown. | Final-commit 1280 and 1440+ full-page plus first-viewport captures; idle/understanding/ready/no-match, menu, both comparison states, feed variants; geometry/focus trace. |
| `B0-VIS-02` | `public-hub-mobile-dark-desktop-chromium-win32.png` — `390×844` | One dark first viewport with menu closed, natural-language input, examples, and partial payment card. It omits the rest of the page and does not prove 320, menu-open, keyboard, or CTA clearance. | `PublicServiceHub`; `.public-nav`, `.portal-hero`, `.universal-service-search`, `.example-queries` | **VISUAL-BASELINE**. A viewport image is not full-route or responsive proof. | 320/360/375/390/412 dark and light first viewport; menu open/Escape/focus return; virtual keyboard and no-overlap geometry. |
| `B0-VIS-03` | `login-light-desktop-chromium-win32.png` — `1280×900` | Empty desktop login form and synthetic-access disclosure. It does not show requested-return, invalid credentials, loading, expiry, mobile, or authenticated revisit. | `ReviewerLogin`; `.reviewer-access`, `.reviewer-access__main`, login form/error selectors | **VISUAL-BASELINE**. No credential/error/focus behavior is evidenced. | Empty/loading/error/requested-destination/expired/revisit at 320, 390, 768, 1280; keyboard submit, error focus, Back/logout proof. |
| `B0-VIS-04` | `services-light-desktop-chromium-win32.png` — `1280×2742` | Full catalog with twenty cards, filters, and dense three-column composition. `.app-sidebar__status` is masked; query/category/no-result and mobile states are absent. | `ServicesPage`; `.services-page`, `.service-finder`, `.complete-service-grid`, `.portal-service-card` | **VISUAL-BASELINE**. Mask prevents sidebar-status review; card interaction and source-status branches are unproved. | All/category/query/intersection/no-result/broken-source at 320, 390, 768, 1280; unmasked shell where deterministic; all twenty destinations verified. |
| `B0-VIS-05` | `payment-centre-light-desktop-chromium-win32.png` — `1280×2843` | Snapshot-only desktop Payments page with status, journey, history, eKYC. `time` and sidebar status are masked; no active case/recovery cards, clear, contradictory, or credited state. | `PaymentsPage`; `.payments-page`, `.status-case-card`, `.payment-hero-visual`, `.installment-history`, `#embedded-recovery` | **VISUAL-BASELINE**. Cannot close flagship hierarchy or state-truth defects; masked time/status needs separate proof. | Status→reason→action→current recovery→journey/history captures for snapshot, two/one/no blocker, contradictory/unrelated case, clear, credited, embedded recovery at 320/390/1280. |
| `B0-VIS-06` | `grievance-centre-light-desktop-chromium-win32.png` — `1280×1312` | Initial appropriateness screen and linked-case area. Sidebar status and `.grievance-page .portal-detail-list` are masked; categories, NO/UNSURE/YES, duplicate, draft, failures, receipt/history are absent. | `GrievancePage`; `.grievance-page`, `.appropriateness-check`, `.grievance-page .portal-detail-list`, `.existing-request-warning` | **VISUAL-BASELINE**. The mask hides material linked context, so it cannot prove truth or layout there. | Unmasked deterministic linked context plus unset/NO/UNSURE/YES, every category, duplicate, manual/generated draft, verify/save failure, receipt/history at 320/390/1280. |
| `B0-VIS-07` | `beneficiary-map-light-desktop-chromium-win32.png` — `1280×1275` | Current active pseudo-map, Map toggle, “India demo,” one fictional State, list alternative, and privacy card. It documents the pre-remaster false geographic affordance; it is not target approval. | `BeneficiaryPage`, `SyntheticGeographyMap`, `mapLayouts`; `.beneficiary-view-toggle`, `.synthetic-geography-map`, `.map-country-silhouette` | **VISUAL-BASELINE**. Visual evidence of a P0 truth defect must be separately reproduced at B0; no claim that a map remains in target. | List-only Coverage Explorer root/drilldown/search/suppression/URL/compare states at 320/390/1280; DOM/copy/package/network proof that geographic affordances are absent. |
| `B0-VIS-08` | `recovery-cards-light-desktop-chromium-win32.png` — `615×2510` | Element-only `#embedded-recovery` capture with two action cards and self-report/recheck explanation. It excludes page shell, viewport, fixed navigation, loading/error, one-blocker/clear/credited, and packet states. | `CaseWorkspace`; `#embedded-recovery`, `.recovery-card-list`, `.recovery-action-card`, `.what-next` | **VISUAL-BASELINE**. Element screenshot cannot prove route hierarchy, viewport clearance, or journey completion. | Full viewport and element captures for two/one/no blocker, OPEN/self-reported/rechecked/clear/credited and packet not-ready/ready/generated/error at 320/390/1280 with click/focus geometry. |

### Explicit missing current captures

| Matrix ID | Missing route/family | Current limitation | Likely root | Severity / evidence caveat | Required fresh after-proof |
|---|---|---|---|---|---|
| `B0-MISS-01` | Home `/app` | No tracked current PNG for attention/clear, loading/error, notification/request empties, or routing. | `CitizenHomePage`; `.citizen-home-page`, home status/service selectors | **VERIFY-IN-BROWSER**; absence is an evidence gap, not proof of a defect. | Attention/clear/loading/error/empty/routing at 320/390/1280, three languages and themes representative. |
| `B0-MISS-02` | SMS `/sms` and focused SMS | No tracked current PNG for simulator, live mirror, all 13 session or 9 delivery states; audit-session overlap observations require B0 reproduction. | `SmsAccessPage`, `SmsSimulator`, `LiveSmsMirror`; `.sms-guided-journey-link`, `.sms-simulator`, `.live-sms-mirror`, `.mobile-bottom-nav` | **RUNTIME-CONFIRMED** applies only to the prior audit observation; **VERIFY-IN-BROWSER** remains for final proof. | State-complete captures at 320/360/375/390/412/1280 plus overlap, composer, newest-message, keyboard, stale/live truth checks. |
| `B0-MISS-03` | Manage `/manage`, actions, status | No tracked current PNG for index/history, four actions, INPUT Explain/Confirm substates, errors/receipts, invalid action, or revocation status. | `ManageBenefitsPage`, `ManageBenefitFlowPage`, `RevocationStatusPage`; `.manage-benefits-page`, `.synthetic-service-flow` | **VERIFY-IN-BROWSER**; no visual conclusion may be inferred from another generic flow. | Index/history; every action branch and INPUT→REVIEW→VERIFY→CONFIRMATION; consent/errors/receipt/invalid/status at 320/390/1280. |
| `B0-MISS-04` | Help `/help`, contacts/resources/PM-KMY | No tracked current PNG for knowledge sections/source references, filters/search/no-result/article, contact/resource status, or PM-KMY source warning. | `HelpPage`, `ContactsPage`, `ResourcesPage`, `PmKmyPage`; help/resource grids and `ExplainThis` | **VERIFY-IN-BROWSER**; additive frontend projection may preserve returned data but cannot fabricate it. | Returned knowledge/source parity, all filters/no-results/article/Explain states and source gaps at 320/390/1280; payload fixture-to-UI trace. |

---

## 2. Active route graph

**CODE-CONFIRMED:** `App` declares three public routes, twenty-six reviewer-protected route patterns/redirects, and one wildcard. `RequireReviewer` wraps every application route.

| # | Active pattern | Element / behavior | Access | Primary state families |
|---:|---|---|---|---|
| 1 | `/` | `PublicServiceHub` | Public | Search idle/understanding/ready/no-match; menu; comparison; live-SMS feed states |
| 2 | `/about-safety` | `AboutSafety` | Public | Static safety content; theme/language |
| 3 | `/login` | `ReviewerLogin` | Public | Empty form; loading; credential error; requested destination |
| 4 | `/app` | `CitizenHomePage` | Reviewer | Account loading/error/ready; attention/clear; notifications; routing |
| 5 | `/payments` | `PaymentsPage` | Reviewer | Snapshot; assistance; blockers; clear; credited; history; embedded recovery |
| 6 | `/services` | `ServicesPage` | Reviewer | All/category/query/no-results |
| 7 | `/profile` | `ProfilePage` | Reviewer | Loading/error/ready; correction history empty/populated |
| 8 | `/profile/:kind` | `CorrectionPage` | Reviewer | `mobile`, `name`, `missing`, invalid; generic flow stages/errors/success |
| 9 | `/grievances` | `GrievancePage` | Reviewer | Category; appropriateness; draft; duplicate; flow; history |
| 10 | `/registration` | `RegistrationPage` | Reviewer | Existing-account notice; grouped generic flow |
| 11 | `/registration/status` | `RegistrationStatusPage` | Reviewer | Under review; needs correction; complete |
| 12 | `/beneficiaries` | `BeneficiaryPage` | Reviewer | Resource loading/error; hierarchy/list; current pseudo-map until remaster; target URL/search/compare/no-result/suppression states |
| 13 | `/ekyc` | `EkycPage` | Reviewer | Action; request complete/snapshot pending; account complete; recheck |
| 14 | `/help` | `HelpPage` | Reviewer | Resource loading/error; search/category; article open; no results |
| 15 | `/help/contacts` | `ContactsPage` | Reviewer | Resource loading/error; filters; results/no-results |
| 16 | `/resources` | `ResourcesPage` | Reviewer | Resource loading/error; category; broken/current/historical; no-results |
| 17 | `/resources/pm-kmy` | `PmKmyPage` | Reviewer | Information-only content and source links |
| 18 | `/manage` | `ManageBenefitsPage` | Reviewer | Action catalog; request history empty/populated |
| 19 | `/manage/revocation-status` | `RevocationStatusPage` | Reviewer | No request; district review; State review; complete |
| 20 | `/manage/:action` | `ManageBenefitFlowPage` | Reviewer | `refund`, `surrender`, `revocation`, `state-transfer`, invalid |
| 21 | `/sms` | `SmsAccessPage` | Reviewer | Feed loading/off/unavailable/stale/live; simulator states |
| 22 | `/conversation` | `AppHome` | Reviewer | No session; interpretation; blockers; self-report; clear |
| 23 | `/internal/reviewer` | `ReviewerPage` | Reviewer | Canonical start; fallback start; reset; loading/error |
| 24 | `/demo` | `Navigate` to `/internal/reviewer` | Reviewer | Replace redirect |
| 25 | `/reviewer` | `Navigate` to `/internal/reviewer` | Reviewer | Replace redirect |
| 26 | `/recovery` | `CasePage` plan mode | Reviewer | No active case or current active case |
| 27 | `/case/:caseAlias` | `CasePage` plan mode | Reviewer | Loading valid case; loaded case; load failure |
| 28 | `/case/:caseAlias/sms` | `CasePage` SMS mode | Reviewer | Focused simulator; loaded/error case semantics |
| 29 | `/case/:caseAlias/packet` | `CasePage` packet mode | Reviewer | Not-ready/ready/generated packet; panel focus |
| 30 | `*` | `NotFound` | Public | Unknown URL recovery |

### Guard and return behavior

**Exact references**

- `apps/web/src/App.tsx`
  - `RequireReviewer`
  - `<Navigate to="/login" replace state={{ from: location.pathname }} />`
- `apps/web/src/pages/ReviewerLogin.tsx`
  - `ReviewerLogin.submit`
  - safe `location.state.from` validation
  - optional `assistance` handoff when `query` exists

**Requirements**

- Preserve intended path, including dynamic suffixes.
- Reject `from` values not beginning with one `/` or beginning `/login`.
- Do not flash protected content before redirect.
- On invalid/expired reviewer access, explain session expiry and preserve the intended destination.
- On logout, clear active case/session/interpretation and prevent stale protected content from remaining visible.

---

## 3. Dead or unrouted UI — not active screens

These files are present but are not imported by the active route graph. They must not be described as current reachable capabilities.

| File / exports | Evidence | Status | Remaster treatment |
|---|---|---|---|
| `apps/web/src/pages/PublicSite.tsx` → `PublicSite` | **CODE-CONFIRMED:** no import from `App.tsx`; only imports `PublicInteraction`. | **DEAD / UNROUTED.** Replaced at `/` by `PublicServiceHub`. | Do not audit as `/`. Remove or archive only in a separately reviewed cleanup; do not accidentally restore it. |
| `apps/web/src/components/PublicInteraction.tsx` → `PublicInteraction` | **CODE-CONFIRMED:** imported only by dead `PublicSite`. | **DEAD THROUGH DEAD PARENT.** | Do not count as active public interaction. |
| `apps/web/src/pages/DashboardPages.tsx` → `DashboardOverview`, `CasesDashboard`, `WorkflowDashboard`, `IntegrationsDashboard`, `AuditDashboard`, `HealthDashboard`, `DemoControlsPage` | **CODE-CONFIRMED:** exports exist; none are imported by `App.tsx`; `/dashboard/*` routes do not exist. | **DEAD / UNROUTED.** Internal dashboard code is not a current product surface. | Do not add dashboard navigation in this remaster. Preserve backend behavior; optional dead-code cleanup is non-P0. |
| Links inside `DashboardPages.tsx` to `/dashboard/cases`, `/dashboard/cases/:alias`, etc. | **CODE-CONFIRMED:** no matching active routes. | **BROKEN IF DEAD PAGE IS MANUALLY MOUNTED.** | Not part of active-route acceptance; remove with dead parent if cleanup is approved. |
| `apps/web/src/components/DependencyGraph.tsx` → `DependencyGraph` | **CODE-CONFIRMED:** no active imports. | **DEAD / UNROUTED COMPONENT.** | Do not claim the current consumer UI shows a dependency graph. |

`SyntheticGeographyMap` is **currently active**, not dead: the active product has a pseudo-map until the remaster. The remaster decision is to remove its routed use because the fixture has no geometry; see [Screen 14](#14-beneficiary-discovery-and-coverage-explorer--beneficiaries).

---

## 4. Global application shell and shared behavior

### 4.1 Route suspense and metadata

**Exact references**

- `App.tsx`: `Suspense`, `.route-loading`, `RouteMetadata`.
- `styles.css`: `.route-loading`.

**Current states**

| State | Current behavior | Audit |
|---|---|---|
| Lazy chunk loading | Full-viewport “Loading Kisan Sahayak…” status. | **CODE-CONFIRMED.** |
| Known title | Static title map for several routes. | **CODE-CONFIRMED.** |
| Dynamic profile/manage/case title | Prefix-based fallback. | **CODE-CONFIRMED.** |
| Missing specific title | `/conversation`, `/recovery`, `/registration/status`, `/help/contacts`, `/resources/pm-kmy`, and some focused routes fall through. | **CODE-CONFIRMED**; `/conversation` generic title is **RUNTIME-CONFIRMED**. |
| Robots | `/` and `/about-safety` index; all others noindex. | **CODE-CONFIRMED.** |

**Remaster requirements**

- P1: define a title for every active route pattern and state-neutral dynamic family.
- Loading fallback must inherit current theme, use one H1-equivalent status announcement without changing page title to a misleading destination, and never flash a white page in dark mode.
- Chunk failure must flow to the runtime error boundary, not remain on loading indefinitely.

### 4.2 Route focus and hash focus

**Exact references**

- `App.tsx`: `ScrollToHash`, `RouteFocus`.
- Selectors: `main h1`, `.service-page-header`, `.app-topbar`, `.app-content > .disclosure`.

**P0 finding**

**RUNTIME-CONFIRMED:** at 390 × 844, route focus on `/payments` left the disclosure at y=-38.6–70.6 while the sticky topbar occupied y=0–69.6.

**Requirements**

- Focus the new H1 after route change.
- Scroll only enough to reveal the focused heading beneath the topbar.
- Keep the disclosure reachable and do not scroll it behind the topbar by default.
- Hash focus must honor topbar and bottom-nav insets.
- Preserve the outcome and hash semantics: direct hash navigation still targets the hash destination; non-hash route changes focus the new route H1 once; both clear fixed chrome. Replace the current up-to-90-animation-frame polling mechanism with a route/lazy-boundary-owned one-shot focus handoff. This targeted replacement is not permission to refactor context or live-feed polling.
- **VERIFY-IN-BROWSER:** keyboard focus ring is fully visible for all route H1s and hash targets.

### 4.3 Desktop sidebar

**Exact references**

- `AppShell.primaryLinks`: Home, Payments, Services, Help, Profile.
- `AppShell.secondaryLinks`: conditional Recovery, Manage benefits, SMS access, Safety.
- `.app-sidebar`, `.app-sidebar__status`, `.app-sidebar__back`.

**Requirements**

- Payment is the visually primary service without making other links appear disabled.
- Conditional Recovery appears only with `activeCase`, as current behavior.
- “Sign out” remains a button; “Project website” remains a link.
- Sidebar status copy remains independent/synthetic and cannot become an empty masked rectangle.
- No vertical clipping at 768 px viewport height or 200% zoom; sidebar must scroll if content exceeds available height.
- Current route must have text, icon, and non-color active indication.

### 4.4 Mobile drawer

**Current behavior**

- **CODE-CONFIRMED:** `matchMedia("(max-width: 900px)")`, focus enters drawer, Tab wraps, Escape closes/restores toggle, body scroll locks, backdrop closes, app content and bottom nav become inert.
- **RUNTIME-CONFIRMED:** at 390 × 844 the open drawer measured 336 × 844, the background and bottom nav were inert, body overflow was hidden, focus moved to Home, and the last action remained within the drawer.

**Exact selectors**

- `.app-shell__mobile-toggle`
- `#app-sidebar.app-sidebar.is-open`
- `.app-shell__backdrop`
- `.app-content[inert]`
- `.mobile-bottom-nav[inert]`

**Open checks**

- **VERIFY-IN-BROWSER:** 320 px, landscape, 200%/400% zoom, Hindi/Hinglish labels, virtual keyboard, forced colors, screen-reader dialog naming.
- **VERIFY-IN-BROWSER:** focus cannot reach duplicated hidden desktop/mobile links.
- **VERIFY-IN-BROWSER:** close button does not cover brand or first link.
- Any failed containment, hidden account action, or clipped drawer control is P0.

### 4.5 Mobile bottom navigation

**Exact references**

- `AppShell` `.mobile-bottom-nav`
- `design-system.css` mobile rules at max-width 900 px
- `html` and focusable-element `scroll-padding`/`scroll-margin`

**Confirmed defects**

- `/sms` guided CTA collision: **P0 / RUNTIME-CONFIRMED**.
- `/conversation` session-start collision: **P0 / RUNTIME-CONFIRMED**.

**Requirements**

- Reserve `nav height + env(safe-area-inset-bottom) + spacing` in page flow.
- A programmatically focused or browser-scrolled target must land fully above nav.
- Bottom nav cannot cover error actions, form buttons, details summaries, SMS composer, cookie/system UI, or browser find results.
- Labels cannot clip at 320 px or with Hindi/Hinglish.
- Current route must remain understandable when a nested route has no exact bottom-nav destination.

### 4.6 Language

**Exact references**

- `LanguageContext.tsx`: `LanguageProvider`, `LanguageToggle`, `COPY`, `LANGUAGE_OPTIONS`.
- `.language-selector`, `.language-selector__trigger`, `.language-selector__listbox`, `.language-mode-note`.

**P0 defect**

`LanguageProvider` unconditionally writes `document.documentElement.lang = "en"`. This is **CODE-CONFIRMED** and contradicts both selected Hindi/Hinglish mode and an existing E2E expectation.

**Requirements**

- `en` → `html[lang="en"]`
- `hi` → `html[lang="hi"]`
- `hi-Latn` → `html[lang="hi-Latn"]`
- Apply local `lang` to mixed-language examples and SMS content where the document language differs.
- Preserve listbox keyboard behavior: arrows, Home/End, Enter/Space, Escape, outside click, focus return.
- Translate the complete critical journey or clearly label source/technical terms that remain English; never present a partially translated action without the visible language-mode note.

### 4.7 Theme

**Exact references**

- `ThemeContext.tsx`
- `ThemeToggle.tsx`
- `.theme-segmented-control`
- `html[data-theme]`

**Requirements**

- Preserve System/Light/Dark and persistence.
- No flash that hides text or shows wrong-theme blank loading.
- Verify every status tone, form error, disabled control, illustration, SMS bubble, map-replacement list, drawer, toast, and focus ring in all three modes.
- Theme labels may visually condense on mobile only when accessible names remain complete.

### 4.8 API/context loading and error layers

**Exact references**

- `DemoContext`: `loading`, `action`, `error`, `handleError`.
- `CitizenContext`: `loading`, `resourceStatus`, `error`.
- `Shared.tsx`: `LoadingOverlay`, `ErrorToast`.
- `.loading-overlay`, `.error-toast`, `.citizen-loading`.

**Requirements**

- Freeze `CitizenContext`, `DemoContext`, API contracts/clients, polling behavior, and provider/bootstrap composition; this UI remaster may consume their existing states but must not restructure them.
- The sole additive API-adjacent allowance is a frontend presentation projection in `lib/citizenApi.ts` that retains knowledge sections and every source reference already returned by the current Help API response. It may not alter endpoint, request, payload, backend, data/status semantics, or fabricate content.
- Global overlay is only for blocking operations; it must not suppress message interpretation feedback.
- Route-local loading retains a task-specific H1.
- Toast must not be the only error when the route has no usable data.
- Retry must call the correct context and must not duplicate a successful-but-delayed request.
- Dismiss must not clear unrelated useful state.
- Mobile toast/bottom-nav collision is P0 until browser-verified.
- Off-route polling cleanup and a portal-catalog split are deferred engineering follow-ups, not release gates.
- Catalog presentation copy, localization, and CTA wording may change. Service IDs, category enums, paths, priority, source/status metadata, and existing match phrases are frozen; additive localized aliases are allowed only when existing aliases and destination behavior remain.

### 4.9 Canonical CSS and responsive contract

- Current `styles.css`, `portal.css`, and `design-system.css` are a transitional lowest legacy layer, not the target architecture.
- Final styling has one `apps/web/src/styles/index.css` entry importing flat sibling files under the same directory, in order: `tokens.css`, `base.css`, `layout.css`, `primitives.css`, `shell.css`, `public.css`, `services.css`, `recovery.css`, `forms.css`, `support.css`, and `utilities.css`.
- Each old sheet retires only after its remaining selector use reaches zero; no old-sheet rule may override a canonical module.
- Responsive rules are mobile-first base plus shared `48rem`, `64rem`, and `80rem` breakpoints. Containers are `30rem`, `42rem`, and `60rem`; `1440px+` is a verification width, not a fourth breakpoint.
- Every screen matrix includes 320 stress plus 360, 375, 390, 412, 768, 1024, 1280, and 1440+ verification.

---

## 5. Public service hub — `/`

### Current screen contract

**File/symbol:** `pages/PublicServiceHub.tsx` → `PublicServiceHub`.

**Primary selectors**

- `.public-service-hub`
- `.public-nav`
- `.portal-hero`
- `.universal-service-search`
- `.example-queries`
- `.service-route-preview`
- `.hero-service-scene`
- `.portal-service-grid`
- `.snapshot-board`
- `.comparison-toggle`
- `.status-comparison`
- `.portal-sms-story`
- `.portal-help`
- `.portal-trust`

### Current states

| State | Trigger | Current output | Evidence |
|---|---|---|---|
| Navigation closed/open | Menu button | Public anchors and demo CTA; Escape closes. | **CODE-CONFIRMED** |
| Search `IDLE` | Initial/query edit | Prompt, examples, welcome scene. | **CODE-CONFIRMED** |
| `UNDERSTANDING` | Submit | Delayed “finding service” status; zero delay for reduced motion. | **CODE-CONFIRMED** |
| `READY` | Catalog phrase match | You said → understood → destination and “Open this service.” | **CODE-CONFIRMED** |
| `NO_MATCH` | No local match | Guided help route. | **CODE-CONFIRMED** |
| Comparison `CURRENT` | “Bare status” | Failed / bank mapping mismatch. | **CODE-CONFIRMED** |
| Comparison `REDESIGNED` | Default | Actor/ask/bring/safety guidance. | **CODE-CONFIRMED** |
| Live feed checking/off/live/stale/unavailable | `LiveSmsMirror` context | Conditional channel explanation. | **CODE-CONFIRMED** |

### Findings

- **RUNTIME-CONFIRMED:** at 624 × 414, the local page had no horizontal overflow, but the first viewport was dominated by the large hero heading; complete task controls were not all visible.
- **RUNTIME-CONFIRMED:** rendered document height was 10,045 px at that narrow viewport.
- **VISUAL-BASELINE:** the tracked full-page light screenshot shows a long sequence of hero, six service cards, updates, comparison, SMS, help, trust, CTA, and footer.
- **VISUAL-BASELINE:** the tracked 390 px dark screenshot contains only the first viewport, so it cannot prove the lower page or menu.
- P1: payment recovery competes with generic service discovery and extensive marketing sections.
- P1: public copy still promises “map and list views” through beneficiary service descriptions after the canonical map rejection.

### Target hierarchy

1. Independent synthetic label.
2. PM-KISAN in one sentence.
3. “Expected ₹2,000 but it did not arrive?” flagship prompt.
4. Primary: “See my recovery path” / natural-language query.
5. Secondary: “Explore all PM-KISAN services.”
6. Short status → actor → action → recheck proof.
7. Compact breadth section retaining all public task links.
8. SMS continuity, trust, sources, footer.

### Acceptance

- First task viewport includes problem, primary action, and safety boundary at 320/360/390 px.
- Search keyboard, no-match, reduced-motion, and login state handoff work.
- Open matched service retains `from`, `serviceId`, and query assistance.
- Menu has full focus containment/return at mobile.
- No claim of live AI or live SMS unless runtime state proves it.
- No map wording remains.

---

## 6. Safety and boundaries — `/about-safety`

### Current screen contract

**File/symbol:** `pages/AboutSafety.tsx` → `AboutSafety`.

**Selectors**

- `.safety-page`
- `.simple-header`
- `.safety-page__content`
- `.safety-principles`
- `.data-note`
- `.safety-page__footer`

### Content blocks

- No real identity.
- No authentication secrets.
- Synthetic storage only.
- No submission.
- No live adapters.
- Bounded model use.
- Sensitive-input behavior.
- Future production requirements.
- Accessibility/feedback.

### Findings and requirements

- **CODE-CONFIRMED:** screen is public and not wrapped by `AppShell`.
- Preserve all six boundary concepts; do not compress away “No submission” or “No live adapters.”
- P1: lead with a short plain-language summary before policy prose.
- External issue link must announce new tab and never invite personal data.
- Footer routes must remain keyboard-visible.
- **VERIFY-IN-BROWSER:** long Hindi/Hinglish content, 400% zoom, external link focus, dark mode, and footer reflow.
- Acceptance: a citizen can answer “Is this government?”, “Can I enter Aadhaar?”, “Was anything filed?”, and “What happens to sensitive input?” without reading every card.

---

## 7. Login, unauthorized return, and logout — `/login` plus shell action

### Current screen contract

**Files/symbols**

- `pages/ReviewerLogin.tsx` → `ReviewerLogin`, `submit`.
- `context/DemoContext.tsx` → `login`, `logout`.
- `App.tsx` → `RequireReviewer`.
- `components/AppShell.tsx` → `.app-sidebar__back` sign-out button.

**Selectors**

- `.reviewer-access`
- `.reviewer-access__header`
- `.reviewer-access__main`
- `.reviewer-access__intro`
- `.reviewer-access__form`
- `.reviewer-access__error`

### State matrix

| State | Required screen behavior |
|---|---|
| Empty | Username/password empty; no placeholder credentials; clear independent/synthetic copy. |
| Loading | Submit disabled; “Opening your demo…”; no duplicate run creation. |
| Invalid credentials | Inline focused alert; fields retain entered values; both inputs `aria-invalid`; safe message only. |
| Requested route | On success, replace to validated `state.from`; carry assistance query when present. |
| No requested route | Open `/app`. |
| Already authenticated | **VERIFY-IN-BROWSER:** decide and document whether `/login` shows access page or routes to `/app`; avoid confusing second session. |
| Logout | Clear reviewer, active case, session, interpretation; protected route redirects to login; no stale flash. |
| Expired token | Explain session expiry, return to login, preserve intended path if safe. |

### Findings

- **VISUAL-BASELINE:** tracked desktop login image shows a two-column intro/form with empty fields and disclosure. Freshness unknown.
- **CODE-CONFIRMED:** error focus is implemented through `errorRef`.
- P1: on narrow screens, illustration precedes the form and can delay the only task; form action should precede decorative art.
- **VERIFY-IN-BROWSER:** password manager behavior despite `autoComplete="off"`, Enter submit, error announcement once, 320 px, screen-reader names, and logout history/back button.

### Acceptance

- Login and logout never imply government authentication.
- No credentials appear in client copy, placeholder, local/session storage, screenshot, or URL.
- Requested destination survives exactly once.
- Login form and error are fully visible above mobile browser UI.

---

## 8. Citizen home — `/app`

### Current screen contract

**File/symbol:** `pages/CitizenHomePage.tsx` → `CitizenHomePage`, `submitSearch`.

**Selectors**

- `.citizen-home`
- `.citizen-home__welcome`
- `.citizen-home__identity`
- `.citizen-service-search`
- `.citizen-home__grid`
- `.home-payment-summary`
- `.citizen-notifications`
- `.home-actions`
- `.home-service-catalog`

### State matrix

| State | Code branch | Remaster requirement |
|---|---|---|
| Account loading | `!account && loading` | Task-specific loading, stable shell, no fake account values. |
| Account error | `!account && error` | Alert semantics, retry, no dead end. |
| Account unavailable/no error | `!account && !loading` | Explain unavailability and offer login/home recovery. |
| Attention | latest action-needed, eKYC not done, or any action-needed request | Payment recovery is first card and first meaningful action. |
| Clear | No attention condition | “No action now” plus status source; do not imply future payment guarantee. |
| Notifications populated | First three notifications | Preserve tone with text/icon. |
| Notifications empty | zero notifications | “You’re all caught up” and no fake urgency. |
| Service requests present/empty | `serviceRequests.length` | Accurate count and link to profile/request context. |
| Search routing | `routeQuery` result | Announce interpretation, navigate with `assistance`, preserve query. |
| Search no direct match | context fallback to FAQ | Explain fallback rather than pretending confidence. |

### Findings and target

- **CODE-CONFIRMED:** six popular services and three next actions preserve breadth.
- P1: “Everything you need, in one place” is broad; the first task should name the current payment action.
- Keep account identity synthetic; do not expose run ID or raw identity token.
- Primary order:
  1. current payment answer/action;
  2. one natural-language task input;
  3. next actions;
  4. updates;
  5. popular services;
  6. boundary.
- **VERIFY-IN-BROWSER:** attention and clear fixtures, empty notifications, routing to non-payment services, Hindi/Hinglish, error retry.

### Acceptance

- A first-time judge can start payment recovery from `/app` without opening Services or SMS.
- A returning user can still see notifications and all common tasks.
- No card or bottom nav covers “Open Payment Centre” at 320–412 px.

---

## 9. Payment Centre — `/payments`

### Current screen contract

**File/symbols**

- `pages/PaymentsPage.tsx` → `PaymentsPage`, `startRecovery`, `recoveryPaymentSteps`, `installmentStatus`, `installmentTone`.
- `components/CaseWorkspace.tsx` embedded through `#embedded-recovery`.

**Selectors**

- `.payments-page`
- `.context-route-banner`
- `.status-case-card`
- `.payment-hero-visual`
- `.payment-blocker-summary`
- `.portal-progress-steps`
- `.payment-history-filter`
- `.installment-history`
- `.fy-ekyc-card`
- `.staged-payment-control`
- `#embedded-recovery`

### State matrix

| State | Current condition | Required treatment |
|---|---|---|
| Account loading | `!account && !error` | H1 and progress; no placeholder installment list. |
| Account error | `!account && error` | Persistent retry and safe error. |
| Routed assistance | `location.state.assistance` payment service | Explain why opened; start one recovery message only. |
| Snapshot only | No `activeCase` | Show account status, stages, history, eKYC; primary “Check likely reasons.” |
| One/multiple blockers | `activeCase.diagnosis` | First blocker and action first; count and order agree with case workspace. |
| Prerequisites clear | no failures, not credited | Explain ready-to-advance synthetic state; no guarantee. |
| Credited simulation | `PMK_LIFECYCLE_PAYMENT_CREDITED` | “Synthetic credited outcome”; retain original snapshot unchanged. |
| History all/year filter | `historyYear` | Clear selected state and result count; details remain associated. |
| Installment status | credited/action/processing/returned/not started | Text + icon + tone; details on demand. |
| eKYC pending/done/original snapshot | account and recovery state | Keep request, account snapshot, and recovery simulation distinct. |
| Advance stage | active case, no failures, not credited | One persisted synthetic stage per action. |
| Embedded recovery | `activeCase` | Avoid duplicate headline/status while retaining full actions. |

### Findings

- **RUNTIME-CONFIRMED at 390 × 844:** header height 358.5 px; status card began at y=470.8; “Check likely reasons” began at y=1002, below the viewport.
- **VISUAL-BASELINE:** tracked desktop image shows snapshot, six installments, eKYC, and terms, but no active recovery cards. Freshness unknown.
- P1: flagship action is visually subordinate to illustration/header and a tall status card.
- P1: six-installment history precedes active recovery when no case exists.
- P1: embedded `CaseWorkspace` repeats case hero and status language after Payment Centre already introduced the case.

### Target hierarchy

The non-negotiable order is **status → reason → action → current recovery → journey/history**:

1. Latest synthetic ₹2,000 installment and act/wait/credited status.
2. One-sentence reason.
3. Primary start/continue/view recovery action.
4. Current recovery action card when active.
5. Payment journey and eKYC prerequisite detail.
6. Installment history and terms.
7. Boundary repeated at the point of consequential action.

### Acceptance

- At 390 × 844 after route focus, the answer and primary recovery action are fully visible above bottom nav.
- Assistance starts at most once (`initiated` behavior preserved).
- First blocker in summary equals first open task.
- History filtering, details, and years remain functional.
- Credited simulation never rewrites or visually replaces original snapshot.
- All active-case states have one primary action and no duplicate contradictory status.

---

## 10. Services catalog — `/services`

### Current screen contract

**File/symbol:** `pages/ServicesPage.tsx` → `ServicesPage`.

**Selectors**

- `.services-page`
- `.service-finder`
- `#service-filter`
- `.service-category-filter`
- `.service-result-count`
- `.complete-service-grid`
- `.service-no-results`

### State matrix

| State | Current behavior | Requirement |
|---|---|---|
| All | Twenty services | Preserve all twenty and accurate count. |
| Category filter | Seven categories + All | Keyboard/touch operable; selected not color-only. |
| Text query | Matches title, description, phrases | Results update without losing category. |
| Query + category | Intersection | Announce count politely. |
| No results | Help copy and reset | Keep explicit clear/reset; add Help link if useful. |
| Broken official route | Name correction danger chip | Preserve source-gap meaning without making internal demo route look broken. |

### Findings

- **VISUAL-BASELINE:** desktop snapshot is a dense three-column grid of twenty cards. Freshness unknown.
- **RUNTIME-CONFIRMED:** deployed mobile accessible tree contained all twenty service links.
- P1: breadth is correct, but card visual weight and repeated “Open…” footer create long scan time.
- P1: beneficiary card still promises map/list.

### Target

- Payment recovery gets a featured first row.
- Remaining services retain category grouping and filter.
- Cards prioritize title + one-line outcome + action; illustration becomes compact support.
- Do not hide P2 services from search or category navigation.
- No map promise in beneficiary description.

### Acceptance

- All twenty definitions map to active routes.
- Filter and reset work at 320 px and 400% zoom.
- No card has clipped chips, title, description, or action in any language.
- Search “paisa,” “mobile,” “registration,” “village,” and equivalent Hindi/Hinglish phrases finds intended services.

---

## 11. Profile and corrections — `/profile`, `/profile/:kind`

### 11.1 Profile

**File/symbol:** `pages/ProfilePages.tsx` → `ProfilePage`.

**Selectors**

- `.profile-page`
- `.profile-identity-hero`
- `.profile-detail-grid`
- `[data-profile-detail="name|mobile|location|bank|language"]`
- `.correction-choice-grid`
- `.profile-request-history`
- `.profile-empty-history`

**States**

- account loading;
- account error + retry;
- ready profile;
- correction history empty;
- correction history with completed/action-needed/under-review/saved statuses.

**Requirements**

- “Demo farmer” and aliases stay visibly synthetic.
- Put correction actions adjacent to the exact field.
- Preferred language display reflects the selected UI language or explicitly says it is account snapshot language.
- Empty history includes clear start actions, not only explanatory copy.
- Request chips wrap and retain full receipt reference.
- **VERIFY-IN-BROWSER:** long receipt/reference, all request tones, empty state, dark/Hindi.

### 11.2 Mobile correction — `/profile/mobile`

**Config:** `correctionConfig.mobile`.

Preserve:

- two demo mobile aliases;
- mock self/assisted verification choice;
- required synthetic confirmation;
- no OTP/phone collection;
- generic flow stages and receipt.

Target:

- answer “what changes” before form;
- keep current and requested alias visible in review;
- confirmation must say no phone, OTP, Aadhaar, or PM-KISAN record changed.

### 11.3 Name correction — `/profile/name`

**Config:** `correctionConfig.name`.

Preserve:

- `SYNTH-FARMER-*` safe pattern;
- bundled evidence choices;
- source-route gap card;
- exact qualification that `NameCorrection.aspx` returned 404 on the stated research date;
- no Aadhaar authentication claim.

P0:

- any error message or clipping that prevents understanding/meeting the safe pattern.

### 11.4 Missing information — `/profile/missing`

**Config:** `correctionConfig.missing`.

Preserve:

- missing field choices;
- `SYNTH-*` replacement safe pattern;
- synthetic confirmation;
- receipt/status.

Target:

- explain why the selected field matters;
- do not imply land or registration verification;
- keep “current → requested” comparison readable.

### 11.5 Invalid correction — `/profile/not-a-correction`

**Current behavior:** header with allowed choices and back to Profile; no mutation.

**Requirements**

- Keep H1 and “no change made.”
- Add direct links to mobile/name/missing choices; a back link alone is weaker recovery.
- Specific document title.
- Must not reuse stale valid-flow content.

### 11.6 Shared correction-flow states

See `SyntheticServiceFlow`:

| Stage/state | Required behavior |
|---|---|
| `INPUT` | Full labels/help, required state, safe defaults, no placeholder-only meaning. |
| Validation error | Focused summary; links focus exact field; values retained. |
| `REVIEW` | All fields shown; change answers; consequence if applicable. |
| Verify busy | Specific busy label; one request only. |
| Verify failure before request | Values retained; retry creates/checks once. |
| Verify failure after request | Same request retained; retry checks it. |
| `VERIFY` | Explicit mock result and no official check. |
| Submit busy | Specific save/receipt label. |
| Submit failure | Verified request retained; retry save. |
| `CONFIRMATION` | Never-filed receipt, timeline, next action. |

**Acceptance for all three**

- Complete keyboard-only.
- Error summary and operation errors receive focus.
- Back/change does not lose values.
- Success is announced and not covered by fixed navigation.
- No double request on impatient double activation.

---

## 12. Registration and status — `/registration`, `/registration/status`

### 12.1 Registration

**File/symbols**

- `pages/RegistrationPages.tsx` → `RegistrationPage`, `registrationGroups`.
- `SyntheticServiceFlow`.

**Selectors**

- `.registration-page`
- `.registration-roadmap`
- `.flow-question-intro`
- `.synthetic-service-flow`

**States**

- existing synthetic account notice present;
- grouped input step 1 Basic information;
- step 2 State and land;
- step 3 Contact and consent;
- review;
- verify busy/failure/success;
- submit busy/failure;
- receipt;
- existing account detail.

**Requirements**

- Preserve five-step user model and three input groups.
- Clearly distinguish “explore a new demo request” from existing account.
- Existing-account notice must not obscure the main form or imply duplicate official registration.
- Consent begins unchecked.
- No Aadhaar, real mobile, OTP, or legal land upload.
- Receipt exposes synthetic temporary/farmer ID and never-filed status.

### 12.2 Registration status

**File/symbol:** `RegistrationStatusPage`.

**Selectors**

- `.registration-status-page`
- `.registration-current-status`
- `.registration-help-route`
- `.portal-progress-steps`

**State matrix**

| State | Condition | Primary message/action |
|---|---|---|
| Loading | no account | Checking stages. |
| Under review | default submitted/review | Wait; no citizen action. |
| Needs correction | action-needed/needs-correction | Open correction centre. |
| Complete | approved/completed | No registration action; payment/eKYC separate. |

**Requirements**

- Do not conflate registration and payment.
- Timeline must keep State review and decision distinct.
- Grievance link remains contextual, not default escalation before reasonable wait.
- **VERIFY-IN-BROWSER:** every status variant; current code normalization often supplies approved account, so test fixtures must explicitly exercise other branches.

### Acceptance

- Full registration and status routes remain reachable independently.
- The status screen always says who acts next or that the citizen should wait.
- Long IDs and stages wrap without horizontal scroll.

---

## 13. Grievance Centre — `/grievances`

### Current screen contract

**File/symbols**

- `pages/GrievancePage.tsx` → `GrievancePage`, `grievanceDraft`, `grievanceStatusLabel`.
- `SyntheticServiceFlow`.

**Selectors**

- `.grievance-page`
- `.existing-request-warning`
- `.grievance-category-grid`
- `.appropriateness-check`
- `.grievance-not-ready`
- `.grievance-draft-helper`
- `.generated-draft-preview`
- `.grievance-history`
- `#grievance-history`

### State matrix

| State | Trigger/condition | Required UI |
|---|---|---|
| Loading | no account/no error | Task-specific status. |
| Error | no account/error | Alert + retry. |
| Category | payment/profile/registration/land/other | Native state exposed; selection not color-only. |
| Appropriateness unset | Initial | Explain why check matters; do not show filing flow. |
| `NO` | Action still incomplete | Route to relevant recovery, default Payment Centre only when payment category. |
| `UNSURE` | User needs help | Route to Help/service discovery. |
| `YES` | Steps completed/rechecked | Draft and flow appear. |
| Existing request on entry | `existingOnEntry` | Prevent duplicate and link to existing request. |
| Manual draft | no helper activation | Editable safe default. |
| Generated structured draft | “Build safe draft” | Label structured/synthetic/user-review/no filing. |
| Form stages | generic flow | Review, mock check, demo inbox, receipt. |
| History | requests exist | Reference, category, date, status. |
| No history | no requests | Do not render an unexplained blank panel. |

### Findings

- **VISUAL-BASELINE:** tracked desktop grievance image masks `.grievance-page .portal-detail-list`, so it cannot validate linked context layout/content. Freshness unknown.
- P1: category selection precedes appropriateness in code but baseline image starts with appropriateness; source/runtime parity must be freshly checked.
- P1: “Open Payment Centre” for `NO` is not category-aware for non-payment grievances.

### Target hierarchy

1. Is grievance the right next step?
2. Existing duplicate warning, if any.
3. Topic.
4. Structured draft.
5. Review/mock verify/demo-only receipt.
6. History and linked case context.

### Acceptance

- No route or copy says filed with PM-KISAN or CPGRAMS.
- Existing request prevents duplicate creation.
- Generated draft cannot hide review controls.
- Category-specific not-ready action is correct.
- All radio/category/form states fit at 320 px and 400% zoom.

---

## 14. Beneficiary discovery and Coverage Explorer — `/beneficiaries`

### Current screen contract

**Files/symbols**

- `pages/BeneficiaryPage.tsx` → `BeneficiaryPage`, `selectNode`, `goUp`, `safeCount`.
- `components/SyntheticGeographyMap.tsx` → `SyntheticGeographyMap`, `mapLayouts`, `safeCount`.
- `lib/citizenApi.ts` → `flattenGeography`, `friendlyGeographyName`.

**Current selectors**

- `.beneficiary-page`
- `.geography-breadcrumbs`
- `.beneficiary-toolbar`
- `.beneficiary-view-toggle`
- `.geography-list`
- `.geography-summary`
- `.synthetic-geography-map`
- `.map-country-silhouette`
- `.map-list-alternative`
- `.privacy-suppression`
- `.village-aggregate-list`

### Current state matrix

| State | Current behavior | Remaster disposition |
|---|---|---|
| Resource loading/no nodes | “Preparing fictional location hierarchy.” | KEEP, rename Coverage Explorer. |
| Resource error/no nodes | Error + retry. | KEEP. |
| Root LIST | Default list of top-level States. | KEEP as source of truth. |
| MAP | Lazy SVG, generated region shapes, country silhouette, map/list equivalent. | **REMOVE/REPLACE — P0 canonical decision.** |
| Search match | Filters children at current level. | KEEP. |
| Search no match | Clear search or go up. | KEEP. |
| Node selected | Breadcrumb + aggregate summary + child list. | KEEP. |
| Up one level | Select parent. | KEEP. |
| Village count <20 | “Suppressed.” | KEEP. |
| Village count ≥20 | Aggregate-only rows. | KEEP. |
| No lower-level children | Empty list or current map empty copy. | Make explicit list empty state. |

### Evidence and decision

- **RUNTIME-CONFIRMED at 390 × 844:** root list contained exactly one State, “Riverland (fictional),” with 312 synthetic beneficiaries.
- **RUNTIME-CONFIRMED:** switching to Map created one SVG link, one generated region shape, a `.map-country-silhouette` node, pin circles, and the title “Synthetic beneficiary coverage map.”
- **CODE-CONFIRMED:** no `GeographyNode` contains coordinates or geometry.
- **CODE-CONFIRMED:** `mapLayouts(1)` fabricates a rounded path unrelated to data.
- **VISUAL-BASELINE:** tracked desktop map image shows one large region and one equivalent list choice. Freshness unknown.
- Research explicitly recommends an administrative hierarchy with **no geographic shape**.

### Target: list-first Coverage Explorer

The route and data remain. The map does not.

Order:

1. H1: “Explore synthetic beneficiary coverage.”
2. Scope note: “This fixture contains one fictional State; it is not national coverage.”
3. Current path breadcrumb.
4. Current-level search.
5. Semantic results list.
6. Selected aggregate summary.
7. Next-level guidance or village aggregate/suppression.

### Target URL and comparison state matrix

The route pattern remains `/beneficiaries`; optional query parameters may make UI state durable without adding a route or changing the API.

| State | Required behavior |
|---|---|
| Bare URL | Root list, one-State fixture scope, no comparison selected. |
| Valid hierarchy URL | Direct load restores the selected `GeographyNode` and breadcrumb. |
| Valid search URL | Restores current-level query and result count without searching another level. |
| Valid compare URL | Restores two distinct sibling IDs under the same parent and displays semantic count/bar comparison. |
| One comparison candidate | Compare control disabled/explained: at least two sibling areas are required. |
| First candidate only | Prompt for a distinct second sibling; do not compare an item with itself. |
| Two valid siblings | Show labels, exact synthetic aggregates, suppression rules, and swap/clear actions. |
| Same ID twice | Normalize to one selection and prompt for another. |
| Cross-parent or stale ID | Reject comparison safely, preserve the valid current path, explain and clear invalid value. |
| Unknown query key | Ignore safely; do not expose an error or alter data. |
| Back/Forward | Restore path, search, and comparison exactly without stale summary. |
| Reload/share | Reconstruct the same valid state from URL; no previous-run leakage. |
| Clear/reset | Return to bare root list and remove target query parameters. |
| Suppressed comparison cell | Preserve `<20` suppression; never derive or reveal a hidden count. |
8. Privacy/prototype boundary.

### List state

- Each row: level, fictional name, aggregate count/suppressed, pending count if helpful, and “Open next level.”
- Announce result count and level.
- Earlier breadcrumb levels remain actionable.
- Changing an earlier selection clears descendants visibly.

### Compare state

“Compare” is allowed only as a non-geographic sibling comparison using existing aggregates.

- Two or more siblings: semantic comparison list or compact horizontal bars with numeric labels.
- One sibling (the root today): explain “Comparison needs at least two fictional areas”; do not render an empty chart.
- No geometry, map icon, compass, pin, “India map,” scale, area, adjacency, or location permission.
- Compare never replaces the authoritative list.

### Acceptance

- No `SyntheticGeographyMap` mounted on this route.
- No map toggle or map promise in page/catalog/public copy.
- Root scope accurately says one fictional State.
- Full State → District → Sub-District → Block → Village task works by keyboard and touch.
- No real person row, official report request, or eligibility implication.
- Suppression cannot be bypassed by compare or search.

---

## 15. eKYC Centre — `/ekyc`

### Current screen contract

**File/symbol:** `pages/EkycPage.tsx` → `EkycPage`.

**Selectors**

- `.ekyc-page`
- `.ekyc-channel-grid`
- `.ekyc-recheck-card`
- `.source-qualified-note`

### State matrix

| State | Current condition | Required meaning |
|---|---|---|
| Loading | no account | Checking snapshot and channels. |
| Action needed | account not done, request not complete | Synthetic prerequisite needs action. |
| Request complete / snapshot pending | request completed, account still pending | Two separate records; no silent merge. |
| Account complete | account eKYC done | Snapshot complete, no identity system contacted. |
| No service request | show generic flow | Demonstrate channel safely. |
| Request submitted/reviewing | latest request not draft/review/complete | Separate synthetic completion action. |
| Request complete | hide flow/recheck | Explain snapshot distinction and payment next step. |

### Channel cards

- OTP web route gap.
- Documented CSC biometric route.
- Documented mobile face route.

Preserve the distinction between documented information and a working prototype action. No camera, OTP, biometric, Aadhaar, or CSC finder.

### Findings and target

- P1: three method cards are explanatory, but the current action can fall below them; status/action should precede method detail.
- P1: status tone uses account completion only; request-complete/snapshot-pending needs a distinct text/icon treatment.
- “About 24 hours” remains source-qualified, not a guarantee.

### Acceptance

- Account snapshot and service request never appear merged.
- Recheck action is explicitly synthetic.
- Payment link remains.
- Public route gap is visible.
- All channel cards and long qualification text reflow.

---

## 16. Help, contacts, resources, and PM-KMY

### 16.1 Help — `/help`

**File/symbol:** `HelpResourcePages.tsx` → `HelpPage`, `CatalogState`, `servicePath`.

**Selectors**

- `.help-page`
- `.help-search`
- `.help-category-filter`
- `.faq-list`
- `.term-help-list`
- `.help-route-cards`
- `.service-no-results`

**States**

- resource loading;
- resource error + retry;
- all/category/query;
- article details closed/open;
- article current/historical/route-gap labels;
- no results;
- ExplainThis closed/open;
- related-service link;
- external source link.

**Requirements**

- Search result count and active category announced.
- No-result state includes reset plus contact/service discovery.
- Source date and status remain visible inside opened article.
- External links announce new tab.
- ExplainThis is not presented as live AI output.

### 16.2 Contacts — `/help/contacts`

**File/symbol:** `ContactsPage`.

**Selectors:** `.contacts-page`, `.contact-filters`, `.contact-results`, `.service-no-results`.

**States**

- resource loading;
- resource error + retry;
- all State/service filters;
- filtered results;
- no results.

**Requirements**

- Clearly say roles and contact tokens are invented.
- Do not style aliases like callable real phone numbers.
- Filter labels remain programmatic and visible.
- Empty state offers reset.
- Long office/role aliases wrap.

### 16.3 Resources — `/resources`

**File/symbol:** `ResourcesPage`.

**Selectors**

- `.resources-page`
- `.resource-category-tabs`
- `.resource-grid`
- `.resource-grid__scheme-card`
- `.resource-unavailable`

**States**

- resource loading;
- resource error + retry;
- All/category filter;
- CURRENT/HISTORICAL/BROKEN_SOURCE/EXTERNAL;
- official-source link;
- unavailable source;
- no results;
- PM-KMY internal card.

**Requirements**

- A broken source is never rendered as an active external link.
- Source date, format, and status remain visible.
- “Official source” describes the destination, not Kisan Sahayak.
- No-result reset is visible.

### 16.4 PM-KMY — `/resources/pm-kmy`

**File/symbol:** `PmKmyPage`.

**Selectors:** `.pmkmy-page`, `.scheme-fact-grid`, `.scheme-journey`, `.pmkmy-source-links`, `.source-warning`.

**Requirements**

- Keep PM-KMY explicitly separate from PM-KISAN income support.
- Keep information-only and no-enrollment boundary.
- Preserve source warning for the observed 503 route.
- Never calculate eligibility/contribution or imply pension account creation.
- PDF link metadata must not claim size if unconfirmed.

### Family acceptance

- Loading/error/empty/results work independently.
- Every external source has current/historical/gap status and date where supplied.
- Help remains reachable from every dead end.
- No long card, URL label, or status chip clips.

---

## 17. Manage benefits — `/manage`, `/manage/:action`, `/manage/revocation-status`

### 17.1 Manage index — `/manage`

**File/symbol:** `ManageBenefitsPage`.

**Selectors:** `.manage-benefits-page`, `.manage-service-grid`, `.manage-request-history`.

**States**

- five service choices;
- managed request history empty;
- history populated with saved/review/action/complete states.

**Requirements**

- Consequential actions are not visually equivalent to ordinary help links.
- Refund and surrender show consequence language in cards.
- History links to relevant status where possible without changing backend contracts.

### 17.2 Refund — `/manage/refund`

**Config:** `manageConfig.refund`.

Preserve:

- one/two installment synthetic amounts;
- reason;
- unchecked consent;
- destructive warning;
- mock receipt;
- no money movement.

The consequence explanation and explicit consent confirmation are substates inside `INPUT`; they do not add `EXPLAIN` or `CONFIRM` stages.

### 17.3 Surrender — `/manage/surrender`

**Config:** `manageConfig.surrender`.

Preserve:

- benefit/reason;
- consequence acknowledgment;
- separate final confirmation;
- source uncertainty about surrender/revocation interaction;
- no official submission.

Both consequence acknowledgment and final confirmation remain `INPUT` substates. After valid input, the unchanged flow is `INPUT → REVIEW → VERIFY → CONFIRMATION`.

### 17.4 Revocation — `/manage/revocation`

**Config:** `manageConfig.revocation`.

Preserve:

- conspicuous safe surrender reference pattern;
- reason and consent;
- district/State synthetic review language;
- no promise of restoration.

Reference explanation and consent confirmation remain `INPUT` substates; the shared stage machine is unchanged.

### 17.5 State/District location correction — `/manage/state-transfer`

**Config:** `manageConfig["state-transfer"]`.

Preserve:

- narrow wrong-State/District ineligibility scenario;
- fictional destination;
- bundled proof alias;
- consent;
- source-qualified timing;
- no geographic map.

Scenario explanation and consent confirmation remain `INPUT` substates; no extra workflow stage is introduced.

### 17.6 Invalid action — `/manage/not-a-service`

**Current:** “service not available,” allowed choices in description, no mutation.

**Target:** direct links to four valid actions and index; no stale form; specific title; `NO CHANGE MADE`.

### 17.7 Revocation status — `/manage/revocation-status`

**File/symbol:** `RevocationStatusPage`.

**States**

| State | UI |
|---|---|
| No request | Clear empty state and Create request CTA. |
| Request prepared | District review current; Start synthetic review. |
| Under review | State review current; Complete synthetic review. |
| Complete | All stages complete; no further mutation. |
| Operation error | Preserve request/stage; retry correct transition. |

### Acceptance

- Destructive flows require explicit unchecked confirmations.
- Every Explain/Confirm interaction is an `INPUT` substate; the only stage sequence remains `INPUT → REVIEW → VERIFY → CONFIRMATION`.
- Back/navigation cannot accidentally submit.
- Generic flow operation failures preserve request identity.
- Receipt and status always say synthetic/not filed.
- Invalid routes are recoverable.
- No map/geometry appears in State-transfer UI.

---

## 18. SMS access — `/sms`

### Current screen contract

**Files/symbols**

- `pages/SmsAccessPage.tsx` → `SmsAccessPage`.
- `components/SmsSimulator.tsx` → `SmsSimulator`.
- `components/LiveSmsMirror.tsx` → `LiveSmsMirror`.
- `hooks/useLiveSmsFeed.ts`.

**Selectors**

- `.sms-access-page`
- `.sms-access-intro`
- `.sms-guided-journey-link`
- `.sms-access-simulator`
- `.sms-simulator`
- `.phone-shell`
- `.message-log`
- `.sms-composer`
- `.sms-quick-actions`
- `.sms-simulator__footer`
- `.live-sms-mirror`

### Live-feed state matrix

| State | Header/status requirement |
|---|---|
| Initial loading | Simulator remains default; checking live state; no live claim. |
| Live off | Simulator active; signed architecture may be described, not carrier delivery. |
| Endpoint unavailable/no live feed | Simulator active; live status unavailable; retry. |
| Live active | Provider label only when runtime says live; public number copy action. |
| Live feed stale/unavailable | Last known redacted data clearly stale; retry; no new delivery claim. |
| Live waiting/no messages | Await allowlisted event; no simulated event inserted. |
| Live route/actions present | Optional recovery link, actor actions, redacted source. |

### Simulator state matrix

| State | Current behavior | Requirement |
|---|---|---|
| No session | Start button in phone empty state; composer/quick actions/language/restart disabled. | Primary start must be fully visible and not covered. |
| Session active | Composer enabled; suggestions fill draft. | Distinguish fill from send. |
| Busy | `aria-busy`; controls disabled. | Preserve message on failure. |
| Awaiting confirmation | “Waiting for YES or NO.” | Explain self-report only. |
| Task marked | “Self-reported - reply CHECK.” | Separate recheck. |
| Stopped | “Messages stopped.” | Provide explicit safe restart semantics. |
| Expired | “Session expired.” | Explain how to restart; no dead composer. |
| Language switch | English/Hindi/Hinglish. | Session state retained. |
| Restart | Restart existing session. | Confirmation if history loss is meaningful. |

### Domain-complete SMS and delivery-state matrix

Every one of the 13 `KS_SMS_STATES` in `packages/domain/src/index.ts` must have plain-language, non-dead-end UI:

| Domain state | Required presentation/action |
|---|---|
| `KS_SMS_NEW` | Start/disclosure pending; no active-session claim. |
| `KS_SMS_DISCLOSURE_SENT` | Disclosure delivered in simulator; next consent instruction. |
| `KS_SMS_AWAITING_CONSENT` | Clear YES/NO consent, safety boundary, no task action yet. |
| `KS_SMS_ACTIVE` | Composer/commands active with current case context. |
| `KS_SMS_AWAITING_CASE_SELECTION` | Valid synthetic choices and recovery from invalid choice. |
| `KS_SMS_AWAITING_INTENT` | Prompt for task in plain language; safe examples. |
| `KS_SMS_AWAITING_CONFIRMATION` | Explain exactly what YES/NO confirms and that it is self-report. |
| `KS_SMS_TASK_MARKED` | Self-reported only; separate `CHECK` action. |
| `KS_SMS_HELP_REQUESTED` | Assisted/help handoff options without implying live operator. |
| `KS_SMS_HANDOFF_IVR` | Mock/conditional IVR boundary and next safe action. |
| `KS_SMS_STOPPED` | Commands stopped; explicit restart path. |
| `KS_SMS_EXPIRED` | Expiry explanation and new-session path. |
| `KS_SMS_ABUSE_LOCKED` | Safe lock message, no reflected abusive/sensitive content, allowed recovery path. |

Every one of the 9 `SMS_DELIVERY_STATES` must use text plus icon and must not overclaim carrier delivery:

| Delivery state | Required presentation |
|---|---|
| `QUEUED` | Accepted locally for processing; not sent. |
| `SUBMITTED` | Submitted to provider boundary; not carrier-confirmed. |
| `SENT_TO_CARRIER` | Carrier submission only; not delivery. |
| `DELIVERED` | Delivery confirmation only when runtime evidence reports it. |
| `FAILED` | Provider/general failure with safe retry guidance. |
| `UNDELIVERED` | Carrier could not deliver; no retry-success implication. |
| `BLOCKED_DLT` | Template/compliance block in plain language. |
| `BLOCKED_DND` | DND block in plain language; do not advise bypass. |
| `EXPIRED` | Delivery attempt window expired; next safe action. |

### P0 runtime defect

At 390 × 844:

- `.sms-guided-journey-link`: y=763.2–823.6.
- `.mobile-bottom-nav`: y=774.4–844.
- Browser click was intercepted by the fixed navigation.

This is **RUNTIME-CONFIRMED P0**. It is not a cosmetic spacing issue.

### Target hierarchy

1. H1 and current transport truth.
2. Primary guided recovery CTA or simulator start.
3. Simulator.
4. Three concise channel benefits.
5. Optional live mirror and architecture explanation.

### Acceptance

- Guided CTA and session start are fully visible/clickable at every supported width/zoom.
- No fixed nav covers composer or newest message.
- Live states cannot be confused with simulator states.
- Message log is keyboard-scrollable; focus is visible.
- Busy/error/restart/stopped/expired states are manually verified.

---

## 19. Guided conversation — `/conversation`

### Current screen contract

**File/symbols**

- `pages/AppHome.tsx` → `AppHome`, `InterpretationPanel`, `TraceStep`.
- `SmsSimulator`.
- `DemoContext`.

**Selectors**

- `.app-home--consumer`
- `.consumer-hero`
- `.consumer-stage`
- `.sms-simulator--primary`
- `.recovery-experience`
- `.interpretation-panel`
- `.experience-trace`
- `.recovery-reveal`
- `.recovery-empty`
- `.recovery-card-list`
- `.recovery-success`
- `.demo-boundary-strip`

### State matrix

| State | Current condition | Required output |
|---|---|---|
| No session/journey | no active case tasks/diagnosis | Start action and short example. |
| Busy sending | `loading`, no interpretation | In-progress trace and usable status. |
| Interpretation ready | `interpretation` | You said, understood as, language, source. |
| Diagnosed | diagnosis length >0 | Ordered recovery cards. |
| Task open | task `OPEN` | Mark done/self-report. |
| Self-reported | `MARKED_DONE_BY_USER` | Explain no official change; recheck. |
| Rechecked/one blocker left | diagnosis reduced | Remaining action becomes current. |
| Prerequisites clear | journey, no failures, no packet | Success with “See what happens next.” |
| Reply prepared | outbound after interpretation | Trace complete. |
| Sensitive input blocked | interpretation original text redacted | Never reflect sensitive value. |
| Send error | context error | Preserve draft; retry; no duplicate message. |

### Findings

- **RUNTIME-CONFIRMED:** route title is generic “PM-KISAN service — Kisan Sahayak.”
- **RUNTIME-CONFIRMED at 390 × 844:** Start button y=747.7–791.7 intersects bottom nav beginning y=774.4.
- **RUNTIME-CONFIRMED:** recovery panel starts below the 941.8 px simulator, so the initial page puts a phone mockup before the product output.
- P1: this can still read as a chatbot because the recovery output is far below the simulator.

### Target hierarchy

- Initial: compact message/start + adjacent “what happens” preview.
- After send: interpretation summary then recovery plan moves above phone chrome.
- Keep the phone visualization secondary on mobile after diagnosis.
- Preserve source label: validated AI only when true; otherwise deterministic fallback.
- Never show hidden reasoning.

### Acceptance

- Start action is unobstructed.
- First diagnosed recovery action becomes visible without a long manual scroll.
- Two blockers, one blocker, self-reported, and clear states all have correct headings.
- Route title is specific.
- Canonical flow can be completed with keyboard at 320, 360, and 390 px.

---

## 20. Recovery and case routes — `/recovery`, `/case/:caseAlias`, `/case/:caseAlias/sms`, `/case/:caseAlias/packet`

### Shared case loading

**File/symbol:** `pages/CasePage.tsx` → `CasePage`.

**States**

| State | Condition | Required behavior |
|---|---|---|
| Active case present | `/recovery` and `activeCase` | Render current plan. |
| No active case | `/recovery`, no `activeCase` | `CaseWorkspace` “Start with a message” empty state and direct CTA to conversation/payments. |
| Alias loading | route alias differs from active | Named loading state; do not show stale active case. |
| Alias loaded | `selectCase` succeeds | Correct plan/mode. |
| Alias load failure | catch sets `loadFailed` | H1, Payment Centre CTA, no stale case. |
| Route changes alias | effect reruns | Reset failure and load exact alias. |

### 20.1 Plan — `/recovery` and `/case/:caseAlias`

**File/symbol:** `components/CaseWorkspace.tsx` → `CaseWorkspace`.

**Selectors**

- `.case-page`
- `.case-workspace`
- `.case-hero`
- `.citizen-explanation`
- `.recovery-plan-section`
- `.task-list`
- `.recovery-action-card`
- `.recovery-card__toggle`
- `.recovery-card__expanded`
- `.recovery-details`
- `.recovery-card__footer`
- `.what-next`
- `.advance-payment`
- `.escalation-panel`
- `#packet-panel`

**Task states**

- `OPEN`: action needed; “I did this.”
- `MARKED_DONE_BY_USER`: self-reported; “Check again.”
- `CLOSED`: synthetic recheck complete.
- all complete but prerequisites not advanced;
- ready to advance;
- credited;
- no citizen action.

**Requirements**

- Current task expanded by default.
- “Responsible,” “Where to go,” and “What to ask” precede optional details.
- Safety warning remains visible before self-report.
- Self-report and recheck remain separate controls and explanatory copy.
- One current task at a time, but later tasks remain discoverable.
- No raw failure IDs, adapter IDs, state enum, run ID, or UUID in primary UI.

### 20.2 Focused SMS — `/case/:caseAlias/sms`

Current:

- page intro;
- link back to plan;
- full `SmsSimulator`.

Requirements:

- Load/validate route case before allowing message send.
- Show compact current task/status context above simulator.
- Preserve DONE/YES/CHECK instructions.
- Handle invalid alias with the same case error, not a functioning simulator tied to stale case.
- Specific title and focus.
- No duplicate full recovery workspace.

### 20.3 Focused packet — `/case/:caseAlias/packet`

Current:

- renders full `CaseWorkspace`;
- effect focuses and scrolls `#packet-panel`.

Packet states:

| State | Condition | Required UI |
|---|---|---|
| Not ready | no packet and `packetReady=false` | Why not ready; current action; no generate button. |
| Ready | qualifying unresolved failure or closed unresolved tasks | Prepare factual draft; no filing claim. |
| Generating | context loading | Busy state and no duplicate generation. |
| Generated | `activeCase.packet` | Label, issue summary, requested action, disclaimer, copy/download. |
| Copied | local `copied` | Polite confirmation without relabeling packet. |
| Download | blob JSON | Safe file name/content; no navigation loss. |
| Generation error | context error | Remain ready; retry; no stale success. |

Requirements:

- Focus `#packet-panel` without top/bottom obstruction.
- Focused packet route should not force reading all recovery cards first.
- Show “Filed: NO / Not filed” adjacent to actions.
- Copy/download controls remain fully visible.

### 20.4 Case errors

**Selector:** `.case-load-error`.

Requirements:

- Distinguish invalid/not-found, expired reviewer session, network failure, and render failure.
- Never show another case’s content during load/failure.
- Offer Payment Centre and start-new-message actions.
- Error H1 receives focus.

### Evidence

- **VISUAL-BASELINE:** `recovery-cards-light...png` depicts a tall narrow embedded recovery area with two cards and packet-not-ready state. It is not fresh/current proof.
- **CODE-CONFIRMED:** packet readiness, copy, download, expansion, self-report, recheck, advance, and credited states exist.

### Acceptance

- Canonical two-blocker path and KS-93 packet fallback both complete.
- Every mode has distinct purpose/title/focus.
- Unknown alias never renders stale case.
- Packet remains gated and never-filed.
- No card or action clips in Hindi/Hinglish, at 320 px, or 400% zoom.

---

## 21. Internal reviewer — `/internal/reviewer`

### Current screen contract

**File/symbol:** `pages/ReviewerPage.tsx` → `ReviewerPage`, `startCanonical`, `startFallback`.

**Selectors**

- `.reviewer-page`
- `.reviewer-scenarios`
- `.reviewer-proof`

### State matrix

| Action/state | Current behavior | Requirement |
|---|---|---|
| Canonical | Reset; initialize `SYNTH-PMK-001`, Hinglish; navigate conversation. | Keep one-click judge start and honest loading. |
| Fallback | Reset; initialize `SYNTH-PMK-005`, English; navigate conversation. | Keep KS-93 packet story and exact instructions. |
| Fresh reset | Rotate run, clear case/session/interpretation. | Confirm outcome and next action; avoid apparent no-op. |
| Loading | buttons disabled. | Per-action label or progress; no ambiguous global overlay only. |
| Error | context toast. | Persistent local recovery and no partial navigation. |

### Requirements

- Internal route stays out of primary citizen navigation.
- Alias redirects `/demo` and `/reviewer` remain.
- Run ID may appear here only because this is reviewer mode, but must remain clearly synthetic and never leak into citizen screens.
- “What the judge should remember” remains concise.
- Do not add dashboards.
- **VERIFY-IN-BROWSER:** card stacking, loading/error, reset success announcement, direct-link auth return, 320 px.

### Acceptance

- Judge can start canonical and fallback journeys without terminal/database/devtools.
- Reset cannot affect another reviewer run.
- Internal tooling never appears to be a citizen account setting.

---

## 22. Redirect aliases — `/demo`, `/reviewer`

**CODE-CONFIRMED:** both use `<Navigate to="/internal/reviewer" replace />` inside reviewer protection.

Requirements:

- Unauthenticated direct link first goes to login, then returns and replaces to reviewer.
- Browser Back does not loop through alias.
- Canonical URL/title becomes `/internal/reviewer`.
- No duplicate analytics/page announcement if telemetry is later used.
- **VERIFY-IN-BROWSER:** both authenticated and unauthenticated histories.

---

## 23. Not found — `*`

### Current screen contract

**File/symbol:** `App.tsx` → `NotFound`.

**Selectors**

- `.not-found-page`
- `.simple-header`
- `#not-found-content.not-found`

**Current actions**

- “Tell us what you need” → `/`
- “Open synthetic demo” → `/login`

### Requirements

- Preserve public availability and one H1.
- Add no search suggestions that imply the missing route exists.
- If authenticated, consider “Back to my PM-KISAN” as a contextual third action without changing route behavior.
- Unknown dynamic profile/manage paths must continue to use their tailored invalid states, not wildcard 404.
- Dark/theme behavior remains available or inherits preference.
- **VERIFY-IN-BROWSER:** focus, 320 px, long unknown URL, direct server fallback, back navigation.

---

## 24. Loading states

### Inventory

| UI | Selector/symbol | Applies to | Required check |
|---|---|---|---|
| Lazy route | `.route-loading` / `Suspense` | all lazy routes | Theme, announcement, chunk failure |
| Blocking demo action | `.loading-overlay` / `LoadingOverlay` | demo mutations | Focus/inert, no hidden result |
| Account/resource route | `.citizen-loading` | app/payment/profile/grievance/beneficiary/eKYC/help/etc. | Correct H1, role, retry |
| Generic flow operation | button spinner / `operation` | verify/submit | no duplicate, clear label |
| Live feed | `LiveSmsMirror` loading | public/SMS | simulator remains default |
| Map lazy load | `.map-loading` | current beneficiary MAP | Remove with map |

### Acceptance

- Every loading state names the operation.
- No indefinite loading without timeout/error recovery.
- Layout does not jump enough to move a destructive action under pointer/focus.
- Inert content cannot retain accessible focus.
- Reduced motion keeps visible progress text.

---

## 25. Empty and no-result states

### Inventory

| State | Current surface | Required next action |
|---|---|---|
| No active recovery case | `CaseWorkspace` / `.empty-state` | Start message or Payment Centre |
| No notifications | `.notification-empty` | No action; Services optional |
| No correction history | `.profile-empty-history` | Start a correction |
| No service matches | `.service-no-results` | Clear filters + Help |
| No geography match | `.service-no-results` | Clear search / up level |
| No contact match | `.service-no-results` | Reset State/service |
| No resource category | `.service-no-results` | Show all |
| No revocation request | `.no-revocation-request` | Create request |
| No live messages | `.live-waiting` | Explain allowlisted wait |
| No lower geography level | current map empty/list emptiness | Explain terminal node; show aggregate/up |

### Requirements

- Empty is not error unless data failed.
- Every unexpected empty state has a recovery action.
- Decorative `EmptyState` illustration cannot be clipped.
- No-result text announces filter scope and result count.
- Empty state cannot be hidden under bottom nav.

---

## 26. Success and partial-success states

### Generic request success

**Symbol:** `SyntheticServiceFlow` → `.flow-confirmation`.

Must show:

- what was saved in the demo;
- reference;
- current synthetic status;
- timestamp;
- official filing: not filed;
- timeline on demand;
- next route/action.

### Recovery success

Must distinguish:

1. user self-reported an offline action;
2. synthetic recheck closed a blocker;
3. visible prerequisites are clear;
4. synthetic payment stage advanced;
5. synthetic credited outcome;
6. original account snapshot remains unchanged.

No one green treatment may collapse those meanings.

### eKYC partial success

Request complete + account snapshot pending is not failure and not full account completion. It needs a distinct “request complete; recheck pending” presentation.

### Registration/revocation success

Completion refers to the synthetic request workflow only. It does not imply official registration, restored benefits, or filing.

### Acceptance

- Success receives programmatic focus or polite announcement.
- Success is never color-only.
- “Next” is explicit.
- No success card is covered by fixed UI.

---

## 27. Validation and operation errors

### Generic form validation

**Exact references**

- `SyntheticServiceFlow.validate`
- `.form-error-summary`
- `.synthetic-flow-field.has-error`
- `.field-error`
- `#field-*`, `#help-*`, `#error-*`

Requirements:

- Summary receives focus.
- Each link focuses the corresponding field.
- `aria-describedby` includes help then error.
- Corrected field clears only its error.
- Error copy never repeats sensitive input.

### Verify/submit operation errors

**Exact references**

- `operationFailure`
- `#flow-verification-operation-error`
- `#flow-submission-operation-error`
- `operationErrorMessage`

Requirements:

- Distinguish request not created, request created/check failed, and verified/save failed.
- Preserve values and request.
- Retry label names exact outcome.
- Focus error once, not on every render.

### Context/API errors

**Exact reference:** `ErrorToast`.

Requirements:

- Identify citizen versus demo retry source correctly.
- Avoid a generic “Try again” that replays the wrong mutation.
- Toast does not cover mobile navigation/current action.
- Fatal route data error becomes in-flow state.

---

## 28. Runtime render error

### Current gap

**CODE-CONFIRMED P0:** `main.tsx` renders provider tree and `<App />` with no React error boundary. `ErrorToast` cannot catch render/lazy-component exceptions.

### Required error-boundary screen

- One page-level H1: “Kisan Sahayak could not display this page.”
- Short safe explanation; no stack, token, request body, or PII.
- “Try this page again” reload action.
- “Go to service hub” and, when authenticated safely, “Go to my PM-KISAN.”
- Report/reference only if already-safe observability ID exists; do not invent backend work for the remaster.
- Current theme/language where possible.
- Focus H1 on activation.
- `role="alert"` only for concise announcement; avoid reading the entire page twice.

### Verification

- Force a controlled test component throw before and after authentication.
- Force lazy chunk rejection.
- Force a child render exception while drawer is open.
- Confirm no blank page, infinite suspense, protected-data flash, or fixed-nav collision.

---

## 29. Mobile first-viewport and drawer matrix

Every listed screen must be manually inspected at 320, 360, 375, 390, and 412 px.

| Screen | First meaningful content | First primary action | Fixed-layer risk |
|---|---|---|---|
| Public | problem + synthetic boundary | recovery/query CTA | fixed public nav/menu |
| Login | form purpose | submit | header tools |
| App | payment status | start/open recovery | bottom nav |
| Payments | ₹2,000 state/reason | start/continue recovery | topbar + bottom nav |
| Services | filter + featured payment | open payment recovery | bottom nav |
| Profile | key account details | choose correction | bottom nav |
| Correction/registration/manage flow | question group | continue/review | bottom nav + keyboard |
| Grievance | appropriateness | radio/next contextual action | bottom nav |
| Coverage Explorer | scope + breadcrumb | first list row | bottom nav |
| eKYC | current state | start/recheck/return payment | bottom nav |
| Help/resources | search/filter | article/source/related task | bottom nav |
| SMS | transport truth | guided recovery/start simulator | **known collision** |
| Conversation | compact start | start/send | **known collision** |
| Recovery | current blocker | self-report/recheck | bottom nav |
| Packet | readiness/filing truth | prepare/copy/download | bottom nav |
| Reviewer | canonical scenario | start canonical | bottom nav/drawer |
| 404/runtime error | failure + recovery | home/retry | any fixed layer |

### Universal mobile acceptance

- No meaningful element extends outside viewport.
- No bottom-nav intersection.
- No topbar/disclosure/heading intersection.
- Virtual keyboard does not hide active field or submit path.
- Focused control is fully visible after programmatic focus.
- Drawer is a contained dialog and all actions are reachable.
- Text at 200% and 400% zoom reflows without two-dimensional scrolling.
- Safe-area insets are honored.

---

## 30. Low-literacy and translation screen validation

Use five representative assisted or low-digital-literacy participants. For the public entry, Payments, current recovery action, one Manage action, Grievance appropriateness, Coverage Explorer, SMS consent/recheck, and one error:

- ask each participant to identify the current status, responsible actor, icon meaning, ₹ amount/date, next action, consent consequence, error meaning/recovery, and what must not be shared;
- allow task copy and normal assistive UI, but no facilitator coaching;
- require at least four of five participants to comprehend and complete each critical measure;
- treat any safety, actor, consent, numeracy, or error misunderstanding as a failed screen requirement, revise, and retest;
- run the complete critical screen set in English, Hindi, and Hinglish.

The product/content owner signs canonical English meaning and glossary. Fluent Hindi and Hinglish reviewers sign accuracy and natural phrasing. The UI owner signs full string coverage, `lang`/fragment metadata, wrapping, and parity across loading, validation, action, consent, error, and success states. Machine translation alone cannot close a critical-copy gate.

---

## 31. Screen audit completion gate

This audit is complete only when every row below has attached evidence:

- [ ] `/` all search/menu/comparison/feed states.
- [ ] `/about-safety`.
- [ ] `/login`, invalid login, requested return, logout, expired access.
- [ ] `/app` loading/error/attention/clear/empty notifications/routing.
- [ ] `/payments` snapshot, assistance, blockers, clear, credited, filters, embedded recovery.
- [ ] `/services` all/category/query/no-results/broken-source label.
- [ ] `/profile` loading/error/empty/history.
- [ ] all correction routes, flow stages, failures, success, invalid kind.
- [ ] registration flow and all status variants.
- [ ] grievance categories, three appropriateness branches, draft, duplicate, history, failures, success.
- [ ] Coverage Explorer loading/error/list/drilldown/search/no-result/suppression/aggregate plus bare/valid/stale URL, Back/Forward/reload/reset, first/second/same/cross-parent comparison, compare-unavailable, and suppressed comparison states.
- [ ] eKYC action/request-complete/account-complete/recheck.
- [ ] help, contacts, resources, PM-KMY states.
- [ ] manage index, four actions, destructive states, revocation status, invalid action.
- [ ] SMS feed, all 13 `KS_SMS_STATES`, all 9 `SMS_DELIVERY_STATES`, and simulator states.
- [ ] conversation initial/interpretation/two blockers/one blocker/self-report/clear/error.
- [ ] recovery active/empty/credited.
- [ ] case plan/SMS/packet/load-error/readiness/generated/copy/download.
- [ ] reviewer canonical/fallback/reset/error.
- [ ] alias redirects.
- [ ] 404.
- [ ] suspense, route loading, route-local loading, empty, validation, operation error, toast, runtime error, success.
- [ ] closed/open mobile drawer and fixed-layer geometry.
- [ ] low-literacy protocol passes `>=4/5` for actor/icon/numeracy/consent/error measures; English/Hindi/Hinglish critical-copy owners sign.

Passing this list is necessary but not sufficient; the final release contract is [29 — Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md).

