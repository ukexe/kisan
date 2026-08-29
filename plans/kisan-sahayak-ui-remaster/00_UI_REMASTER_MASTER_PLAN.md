# Kisan Sahayak UI Remaster — Master Plan

> **Scope:** implementation-ready UI plan only. This document does not authorize a framework migration, route removal, API change, domain change, database change, deployment change, or new 3D/geospatial feature.
>
> **Evidence cut:** 29 August 2026. Code references describe the repository at this cut. Tracked screenshots are historical evidence, not asserted-current screenshots.

## Document set

- **This document:** master decisions, invariants, sequencing, ownership, risks, and release gates.
- [01 — Screen-by-Screen Audit](./01_SCREEN_BY_SCREEN_AUDIT.md): every active route, dynamic state, shared state, and dead/unrouted page.
- [27 — Hackathon Alignment](./27_HACKATHON_ALIGNMENT.md): criterion-by-criterion judgment and the 60-second judge story.
- [29 — Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md): the exhaustive “no more UI bugs” contract and adversarial self-critique.

Supporting, non-controlling references:

- [`../../UI_REDESIGN.md`](../../UI_REDESIGN.md)
- [`../../docs/DESIGN_SYSTEM.md`](../../docs/DESIGN_SYSTEM.md)
- [`../kisan-sahayak-transformation/00_MASTER_PLAN.md`](../kisan-sahayak-transformation/00_MASTER_PLAN.md)
- [`../kisan-sahayak-transformation/30_FINAL_DEFINITION_OF_DONE.md`](../kisan-sahayak-transformation/30_FINAL_DEFINITION_OF_DONE.md)
- [`../../research/pmkisan-redesign/08_BENEFICIARY_LIST_AUDIT.md`](../../research/pmkisan-redesign/08_BENEFICIARY_LIST_AUDIT.md)
- [`../../research/pmkisan-redesign/12_MAP_OPPORTUNITY.md`](../../research/pmkisan-redesign/12_MAP_OPPORTUNITY.md)

If an older plan conflicts with this document, this remaster set controls **UI presentation only**. Existing runtime behavior remains the source of truth until an implementation change is separately approved and merged.

---

## 1. Executive decision

Kisan Sahayak will remain a broad, working, synthetic PM-KISAN service prototype, but its UI will tell one unmistakable flagship story:

> **A missing ₹2,000 installment becomes a truthful, actor-owned recovery plan: what is blocked, why it matters, who can help, what to ask, what not to share, how to self-report, how a separate synthetic recheck works, and when a draft escalation becomes available.**

The remaster is not a product rewrite. It is a presentation, hierarchy, accessibility, and state-completeness pass over the existing React application.

### Canonical decisions

| Decision | Required outcome | Explicit rejection |
|---|---|---|
| Preserve behavior | Keep the active route graph, reviewer guard, backend/API contracts, deterministic recovery semantics, domain states, and broad PM-KISAN capability set. | No route-family deletion disguised as simplification; no workflow reinterpretation in CSS or copy. |
| Flagship payment recovery | `/payments`, `/conversation`, `/recovery`, and `/case/:caseAlias*` form one coherent flagship journey. | Do not make the service catalog, generic AI search, map, dashboard, or illustrations the product’s main story. |
| P0 means user-blocking | Any clipped, overlapping, inaccessible, or core-journey failure is P0 at any supported viewport, zoom, language, theme, input mode, or state. | Do not downgrade a responsive or keyboard defect because desktop mouse use still works. |
| Coverage is list-first | Replace the geographic/map affordance with a **Coverage Explorer** whose source of truth is the State → District → Sub-District → Block → Village list hierarchy. | No India silhouette, geographic blob, map tab, coordinate, boundary, tile, pin, choropleth, or geometry claim for a one-State fixture with no geometry. |
| Keep the stack; normalize CSS | Continue with React, React Router, Vite, Lucide, and existing components. The final CSS entry is `apps/web/src/styles/index.css`, importing flat sibling files `tokens.css`, `base.css`, `layout.css`, `primitives.css`, `shell.css`, `public.css`, `services.css`, `recovery.css`, `forms.css`, `support.css`, and `utilities.css` in that order. | No nested CSS module directories, new framework, UI framework, animation framework, 3D library, backend, database, infrastructure, or deployment work; do not preserve the current three-sheet model as the target. |
| Honest evidence | Label observations by evidence quality and capture fresh post-change evidence before any “done” claim. | Do not call the tracked visual baselines fresh or current. |

### Intended end state

1. A judge understands the problem in ten seconds.
2. A citizen sees their answer and next action before implementation details.
3. Payment recovery is the dominant path, not merely one card among twenty services.
4. The broad service set remains visible and usable without competing with the flagship story.
5. Every active route has deliberate loading, empty, error, success, invalid-parameter, responsive, keyboard, and runtime-failure behavior where applicable.
6. No supported state clips, overlaps, hides, truncates, or obscures meaningful content or controls.
7. The product remains visibly independent, synthetic, non-authoritative, and never-filed.

---

## 2. Evidence protocol

Every implementation issue, review comment, and acceptance result must use one of these labels.

| Label | Meaning | What it can prove | What it cannot prove |
|---|---|---|---|
| **RUNTIME-CONFIRMED** | Observed in a rendered browser during this audit session only. Because no durable capture manifest records the audited commit/build, browser version, and complete environment, every such observation must be reproduced at B0 before implementation acceptance. | What the audit session observed: rendered text, accessible tree, measured geometry, focus, current URL/title, and actual interaction result at the recorded viewport. | Release evidence, final-commit behavior, other browsers/states, or a durable regression result. |
| **CODE-CONFIRMED** | Directly established by active source, route declarations, or tests. | The implemented branch, symbol, selector, or contract exists. | That the rendered result is visually correct in every browser. |
| **VISUAL-BASELINE** | Observed in a tracked screenshot under `tests/e2e/visual.spec.ts-snapshots/`. | What that image depicts. | Freshness, current runtime parity, interaction, focus, screen-reader behavior, or correctness outside that image. |
| **VERIFY-IN-BROWSER** | A required check or a code-derived risk not yet reproduced at runtime. | The exact verification obligation. | A passed or failed result until evidence is recorded. |

### Evidence inspected for this plan

**Active code**

- [`../../apps/web/src/App.tsx`](../../apps/web/src/App.tsx): `App`, `RequireReviewer`, `NotFound`, `ScrollToHash`, `RouteFocus`, `RouteMetadata`.
- [`../../apps/web/src/components/AppShell.tsx`](../../apps/web/src/components/AppShell.tsx): shell, drawer, bottom navigation, logout.
- All routed pages under [`../../apps/web/src/pages/`](../../apps/web/src/pages/).
- [`../../apps/web/src/components/PortalShared.tsx`](../../apps/web/src/components/PortalShared.tsx): headers, panels, status cards, progress, task rows, explanations.
- [`../../apps/web/src/components/SyntheticServiceFlow.tsx`](../../apps/web/src/components/SyntheticServiceFlow.tsx): `INPUT → REVIEW → VERIFY → CONFIRMATION` UI.
- [`../../apps/web/src/components/CaseWorkspace.tsx`](../../apps/web/src/components/CaseWorkspace.tsx): recovery actions and packet readiness.
- [`../../apps/web/src/components/SmsSimulator.tsx`](../../apps/web/src/components/SmsSimulator.tsx) and [`LiveSmsMirror.tsx`](../../apps/web/src/components/LiveSmsMirror.tsx).
- [`../../apps/web/src/context/CitizenContext.tsx`](../../apps/web/src/context/CitizenContext.tsx), [`DemoContext.tsx`](../../apps/web/src/context/DemoContext.tsx), and [`LanguageContext.tsx`](../../apps/web/src/context/LanguageContext.tsx).
- [`../../apps/web/src/lib/portalCatalog.ts`](../../apps/web/src/lib/portalCatalog.ts): twenty broad service definitions.
- **Current/transitional CSS:** [`../../apps/web/src/styles.css`](../../apps/web/src/styles.css), [`portal.css`](../../apps/web/src/portal.css), and [`design-system.css`](../../apps/web/src/design-system.css), currently imported in that order by `main.tsx`. These are the lowest legacy layer during migration, not the final architecture.
- **Final CSS contract:** `apps/web/src/styles/index.css` is the sole application stylesheet entry and imports flat sibling files under `apps/web/src/styles/`: `tokens.css`, `base.css`, `layout.css`, `primitives.css`, `shell.css`, `public.css`, `services.css`, `recovery.css`, `forms.css`, `support.css`, and `utilities.css`; each old sheet retires only after its remaining selectors reach zero use.

**Browser runtime sampled**

- **RUNTIME-CONFIRMED:** local `/` at a 624 × 414 browser viewport.
- **RUNTIME-CONFIRMED:** deployed `/payments`, `/beneficiaries`, `/sms`, `/conversation`, and the mobile drawer at 390 × 844.
- The runtime pass used read-only navigation and state inspection; it did not claim exhaustive form, mutation, recovery, packet, dark-mode, or cross-browser validation.
- These are audit-session observations, not release proof. B0 must reproduce them with a durable manifest before they can close or validate any implementation issue.

**Tracked visual evidence**

Eight files exist:

1. `public-hub-light-desktop-chromium-win32.png`
2. `public-hub-mobile-dark-desktop-chromium-win32.png`
3. `login-light-desktop-chromium-win32.png`
4. `services-light-desktop-chromium-win32.png`
5. `payment-centre-light-desktop-chromium-win32.png`
6. `grievance-centre-light-desktop-chromium-win32.png`
7. `beneficiary-map-light-desktop-chromium-win32.png`
8. `recovery-cards-light-desktop-chromium-win32.png`

**VISUAL-BASELINE:** these images informed density, hierarchy, masking, and map observations. Their generating commit and recency are not encoded beside the images. `visual.spec.ts` skips them unless `VISUAL_REGRESSION=1`, Windows, and the `desktop-chromium` project are all active. Therefore:

> **The existing visual baselines are not accepted as fresh.**

Before implementation, capture a commit-bound “before” matrix without overwriting the tracked images. After implementation, create a separately reviewed “after” matrix and only then decide whether tracked snapshots should be updated.

See the artifact-by-artifact forensic and missing-capture ledger in [01 — Screen-by-Screen Audit](./01_SCREEN_BY_SCREEN_AUDIT.md#screenshot-forensic-ledger).

---

## 3. Current route truth

The only controlling route graph is `App` in `apps/web/src/App.tsx`.

### Public routes

| Pattern | Element | Access |
|---|---|---|
| `/` | `PublicServiceHub` | Public |
| `/about-safety` | `AboutSafety` | Public |
| `/login` | `ReviewerLogin` | Public |

### Reviewer-protected routes inside `AppShell`

| Pattern | Element or behavior |
|---|---|
| `/app` | `CitizenHomePage` |
| `/payments` | `PaymentsPage` |
| `/services` | `ServicesPage` |
| `/profile` | `ProfilePage` |
| `/profile/:kind` | `CorrectionPage` |
| `/grievances` | `GrievancePage` |
| `/registration` | `RegistrationPage` |
| `/registration/status` | `RegistrationStatusPage` |
| `/beneficiaries` | `BeneficiaryPage` |
| `/ekyc` | `EkycPage` |
| `/help` | `HelpPage` |
| `/help/contacts` | `ContactsPage` |
| `/resources` | `ResourcesPage` |
| `/resources/pm-kmy` | `PmKmyPage` |
| `/manage` | `ManageBenefitsPage` |
| `/manage/revocation-status` | `RevocationStatusPage` |
| `/manage/:action` | `ManageBenefitFlowPage` |
| `/sms` | `SmsAccessPage` |
| `/conversation` | `AppHome` |
| `/internal/reviewer` | `ReviewerPage` |
| `/demo` | Redirect to `/internal/reviewer` |
| `/reviewer` | Redirect to `/internal/reviewer` |
| `/recovery` | `CasePage` in plan mode using the active case |
| `/case/:caseAlias` | `CasePage` in plan mode |
| `/case/:caseAlias/sms` | `CasePage` in SMS mode |
| `/case/:caseAlias/packet` | `CasePage` in packet-focus mode |

### Fallback

| Pattern | Element |
|---|---|
| `*` | `NotFound` |

All protected routes continue to use `RequireReviewer`. Unauthenticated navigation must continue to redirect to `/login` with `state.from`, and successful login must continue to return to a safe requested path.

See the exhaustive route and state treatment in [01 — Screen-by-Screen Audit](./01_SCREEN_BY_SCREEN_AUDIT.md).

---

## 4. Preservation invariants

These are release-blocking. A UI implementation that violates one has failed even if it looks better.

### 4.1 Route and navigation invariants

1. Preserve every route pattern and redirect listed above.
2. Preserve `RequireReviewer` and safe `state.from` handling.
3. Preserve direct-link behavior for valid dynamic values:
   - `/profile/mobile`
   - `/profile/name`
   - `/profile/missing`
   - `/manage/refund`
   - `/manage/surrender`
   - `/manage/revocation`
   - `/manage/state-transfer`
   - case plan/SMS/packet paths.
4. Preserve explicit invalid dynamic-route states rather than silently redirecting:
   - unknown `:kind`
   - unknown `:action`
   - unknown/stale `:caseAlias`.
5. Preserve `/demo` and `/reviewer` redirects.
6. Preserve hash navigation and route-heading focus, but fix visual obstruction.
7. Keep every currently reachable broad service reachable from `/services`.

### 4.2 Backend and domain invariants

The UI remaster must not require changes to:

- `/v1/citizen/*` or recovery API paths;
- request/response envelopes;
- reviewer tokens or run scoping;
- `SyntheticCitizenAccount`;
- `SyntheticServiceRequest`;
- service request status transitions;
- `PMK_LIFECYCLE_*`, `KS_CASE_*`, or `KS_SMS_*` semantics;
- deterministic blocker ordering;
- task self-report versus separate mocked recheck;
- packet readiness or `NOT_FILED_IN_PROTOTYPE`;
- live-SMS provider contracts or polling;
- PostgreSQL schema, migrations, seeds, Hyperdrive, Worker bindings, or deployment topology.

UI copy may explain these states more clearly. It may not merge, skip, invent, or relabel them in a way that changes meaning.

`CitizenContext`, `DemoContext`, API clients/contracts, polling behavior, and provider/bootstrap composition are frozen implementation boundaries for this remaster. Off-route polling cleanup and splitting the portal catalog are deferred engineering follow-ups, not UI release gates and not permission to alter behavior now.

The one permitted API-adjacent frontend change is an additive presentation projection in `apps/web/src/lib/citizenApi.ts` that preserves knowledge sections and every source reference already returned by the current Help response. It may not change endpoint, request, payload, backend, data/status semantics, or fabricate data.

`portalCatalog.ts` presentation copy, localization, and CTA wording may change. Service IDs, category enum values, route paths, priority, source/status metadata, and existing match phrases are frozen; new localized match aliases may be additive when they preserve existing matches and destination behavior.

### 4.3 Capability invariants

Preserve the complete `PORTAL_SERVICES` set:

- payment status;
- payment recovery;
- registration;
- self/CSC registration status;
- mobile correction;
- name correction;
- missing-information correction;
- eKYC;
- grievance;
- beneficiary discovery;
- refund;
- surrender;
- surrender revocation;
- revocation status;
- narrow cultivable-land location correction;
- point of contact;
- FAQ;
- resources;
- PM-KMY information;
- SMS access.

“Payment recovery is flagship” means **prioritize**, not **hide the rest**.

### 4.4 Safety and honesty invariants

Keep visible, context-appropriate statements that:

- this is an independent prototype;
- all citizen/government/bank/payment/land data is synthetic or mocked;
- it is not a government service;
- real identifiers and secrets must not be entered;
- self-report is not official confirmation;
- a synthetic recheck is not a live government or bank lookup;
- a credited outcome is synthetic, not a payment guarantee;
- packets and grievances are not filed;
- eKYC, OTP, biometric, and face authentication do not occur here;
- source gaps and broken official routes remain qualified.

Never visually imply official endorsement through an emblem, official seal, copied PM-KISAN identity, or authoritative success language.

### 4.5 Interaction invariants

- Theme remains System / Light / Dark with persistence.
- UI language remains English / Hindi / Hinglish with persistence.
- SMS language remains independently selectable for an active session.
- `DONE`/natural completion, confirmation, and `CHECK` remain semantically separate.
- Generic flows retain details → review → mock verification → receipt.
- Consequential refund/surrender flows retain explicit consent and consequence review.
- Packet copy/download remains draft-only.
- Live SMS remains conditional and honestly reports loading, off, stale, unavailable, and live states.

---

## 5. Priority definitions

Priority is based on user impact, not implementation effort.

| Priority | Definition | Examples | Release rule |
|---|---|---|---|
| **P0 — blocking correctness** | Any meaningful content or control is clipped, overlapped, obscured, unreachable, inaccessible, mislabeled in a safety-critical way, or broken in a core journey. Also includes runtime blank screens and a flagship flow that cannot complete. | Fixed bottom navigation covers a CTA; keyboard focus lands under a sticky header; Hindi content keeps `html[lang="en"]`; a render exception produces a blank app; the one-State fixture is presented as a geographic map. | Zero open P0. One reproducible P0 blocks release. |
| **P1 — major usability/coherence** | Task can complete, but hierarchy, comprehension, consistency, or recovery is materially poor. | Payment action below excessive decorative content; generic document title; missing useful empty-state recovery; broad page too dense; stale visual proof. | Zero open P1 for flagship and global shell. Any secondary-route P1 requires explicit owner and pre-release fix; it cannot be waived for “no bugs.” |
| **P2 — contained defect** | Localized visual/content inconsistency with a clear workaround and no loss of meaning or access. | Minor spacing drift, inconsistent chip casing, non-core source-card alignment. | Fix before final “no UI bugs” claim. May be triaged during implementation, not silently ignored. |
| **P3 — minor defect** | A real but low-impact visual/content defect: the implemented UI diverges from the accepted design or consistency contract without impairing access, truth, comprehension, or task completion. | Minor spacing drift, non-semantic alignment inconsistency, or a harmless token mismatch. | Optional for release and for the operational “no known UI bugs” gate; disclose or schedule it, and never call it an enhancement merely to remove defect status. |

**A1 — enhancement stage** is the separate, non-defect package for illustration integration and causal motion after R1–R4. Illustrations, motion, and optional refinement are A1 work, not automatically P2 or P3. A visual defect discovered during A1 keeps its independently assessed P0–P3 severity.

### Mandatory severity rules

- A defect at 320 px is not lower priority because 390 px works.
- A defect at 200% or 400% zoom is not lower priority because default zoom works.
- A keyboard, switch, screen-reader, touch, reduced-motion, forced-colors, Hindi, Hinglish, or dark-mode failure is not lower priority because English/light/mouse works.
- “The user can scroll around it” does not make overlap or clipping acceptable.
- A fixed layer that covers a focused element is P0 even if the element remains in the DOM.
- Intentional decorative cropping is allowed only when the graphic is truly decorative, no meaningful content is removed, and the crop is visually deliberate at every breakpoint. Any ambiguity is P0 until verified.

---

## 6. Confirmed and high-risk current findings

This is not a complete bug list. It is the minimum remaster backlog established by evidence.

| ID | Priority | Evidence | Finding | Exact implementation surface | Required outcome |
|---|---:|---|---|---|---|
| UI-P0-001 | P0 | **RUNTIME-CONFIRMED** at 390 × 844 | On `/sms`, `.sms-guided-journey-link` occupied y=763.2–823.6 while `.mobile-bottom-nav` occupied y=774.4–844. Browser click was intercepted. | `SmsAccessPage`; `.sms-guided-journey-link`; `.mobile-bottom-nav`; mobile rules in `design-system.css`. | Core CTA is fully visible, clickable, focusable, and scrolled clear of fixed UI. |
| UI-P0-002 | P0 | **RUNTIME-CONFIRMED** at 390 × 844 | On `/conversation`, “Start synthetic messages” occupied y=747.7–791.7 while bottom nav began at y=774.4. | `AppHome`; `SmsSimulator`; `.phone-empty .button`; `.message-log`; `.mobile-bottom-nav`. | Initial session action never intersects fixed navigation at any supported width/zoom. |
| UI-P0-003 | P0 | **RUNTIME-CONFIRMED** at 390 × 844 | Route focus produced `scrollY=121`; `.app-content > .disclosure` rendered from y=-38.6 to 70.6 behind the sticky `.app-topbar` at y=0–69.6. | `RouteFocus` in `App.tsx`; `AppShell`; `.app-topbar`; `.app-content > .disclosure`; global `scroll-margin`. | Route focus remains accessible and no disclosure or heading is visually obscured. |
| UI-P0-004 | P0 | **CODE-CONFIRMED** | `LanguageProvider` sets `document.documentElement.lang = "en"` for every language, contradicting Hindi/Hinglish state and the existing browser expectation. | `LanguageContext.tsx`, `LanguageProvider` effect; `html[data-language]`. | `lang` reflects `en`, `hi`, or `hi-Latn`; mixed-language fragments use local `lang` where needed. |
| UI-P0-005 | P0 | **RUNTIME-CONFIRMED.** **CODE-CONFIRMED.** | Beneficiary discovery has one top-level State and no geometry, yet exposes a Map toggle, “Coverage map,” an SVG “country silhouette,” pins, and a generated region shape. Runtime had one SVG link only. | `BeneficiaryPage`; `SyntheticGeographyMap`; `mapLayouts`; `.beneficiary-view-toggle`; `.synthetic-geography-map`; `.map-country-silhouette`. | Remove the geographic/map affordance; deliver a list-first Coverage Explorer and optional non-geographic hierarchy/progress summary only. |
| UI-P0-006 | P0 | **CODE-CONFIRMED** | `main.tsx` mounts `App` without a React error boundary. `ErrorToast` handles context/API errors but not render exceptions. | `main.tsx`; `App`; `ErrorToast`; `.error-toast`; new or reused route-level error fallback. | A render error produces a branded, accessible recovery screen with reload/home actions, not a blank root. |
| UI-P0-007 | P0 pending check | **VERIFY-IN-BROWSER** | `.error-toast` is fixed near the viewport bottom while mobile bottom navigation is also fixed. Their collision behavior is not covered by current route tests. | `.error-toast` in `styles.css`; `.mobile-bottom-nav` in `design-system.css`; `ErrorToast`. | Error alert clears bottom nav/safe area, remains dismissible, and does not cover the current action. |
| UI-P0-008 | P0 pending check | **CODE-CONFIRMED**; **VERIFY-IN-BROWSER** | Mobile `.service-page-header__visual` and `.empty-state__visual` use `overflow: hidden` with fixed maximum heights. Meaningful illustration clipping has not been ruled out. | `design-system.css` selectors `.service-page-header__visual`, `.empty-state__visual`; `ServicePageHeader`; `EmptyState`. | No meaningful graphic or text is clipped; decorative crops are explicit and tested. |
| UI-P1-001 | P1 | **RUNTIME-CONFIRMED** at 390 × 844 | On `/payments`, the service header is 358.5 px tall; the status card begins at y=470.8 and its flagship “Check likely reasons” action begins at y=1002. | `PaymentsPage`; `ServicePageHeader`; `.service-page-header`; `.status-case-card`; `.payment-hero-visual`. | Payment answer and primary recovery action appear in the first task viewport, ahead of decorative art and secondary explanation. |
| UI-P1-002 | P1 | **RUNTIME-CONFIRMED** | On `/sms`, the three-card intro pushes the guided recovery CTA below the first 844 px viewport even before the overlap defect. | `SmsAccessPage`; `.sms-access-intro`; `.sms-guided-journey-link`. | Put the main SMS/recovery action before explanatory feature cards. |
| UI-P1-003 | P1 | **RUNTIME-CONFIRMED** | `/conversation` receives generic title “PM-KISAN service — Kisan Sahayak.” | `RouteMetadata` title table in `App.tsx`. | Every active route family and focused case mode has a specific title. |
| UI-P1-004 | P1 | **RUNTIME-CONFIRMED** | The local public page measured 10,045 px tall at a 624 × 414 viewport; the first viewport was dominated by heading content before the complete task control. | `PublicServiceHub`; `.portal-hero`; `.public-service-hub`; long section stack. | First viewport communicates problem, flagship action, and prototype boundary; breadth moves into a compact proof/capability section. |
| UI-P1-005 | P1 | **VISUAL-BASELINE.** **CODE-CONFIRMED.** | Visual snapshots are sparse, conditional, masked, and not commit/freshness-labeled. Several routed families and dynamic states have no tracked visual evidence. | `tests/e2e/visual.spec.ts`; snapshot directory. | Establish a fresh, commit-bound baseline matrix before judging regressions. |
| UI-P1-006 | P1 | **CODE-CONFIRMED** | Three imported CSS layers contain overlapping legacy and remaster selectors. Source-order overrides make layout ownership hard to reason about. | `main.tsx` CSS import order; duplicate `.service-page-header`, `.status-case-card`, app shell, and mobile rules across `styles.css`, `portal.css`, `design-system.css`. | Migrate to sole entry `styles/index.css` plus the named flat sibling `*.css` files; keep old sheets only as the lowest transitional layer and retire each after zero-use. |

All other routes remain subject to the full audit in document 01 and the release gates in document 29.

---

## 7. Citizen information hierarchy

Every citizen-facing screen should answer questions in this order:

1. **Where am I?** A plain task title, not an internal system name.
2. **What is true now?** Current synthetic status or information answer.
3. **Do I need to act or wait?** One unambiguous state.
4. **What do I do first?** One primary action.
5. **Who owns that action?** Citizen, CSC/authorized channel, bank, State/district role, or demo system.
6. **What exactly should I ask or prepare?** Short script/checklist.
7. **What must I not share?** Point-of-risk safety copy.
8. **What happens next?** Expected synthetic transition, wait, recheck, or escalation.
9. **What are the details and sources?** Progressive disclosure after the answer.
10. **What is the prototype boundary?** Persistent but proportionate, never hidden at a risky action.

### Payment-specific hierarchy

For payment recovery, the first viewport must contain:

- “Latest synthetic installment: ₹2,000”;
- act/wait/credited state in words and icon;
- one-sentence reason;
- “Start recovery,” “Continue recovery,” or “View outcome” as the single primary action;
- the current recovery action/status when a case exists;
- a brief “No real payment or government lookup” qualifier.

The canonical order is **status → reason → action → current recovery → journey/history**. The following belong lower or behind disclosure:

- six-installment history;
- UTR/DBT/FTO explanations;
- original snapshot versus simulation detail;
- all recovery cards after the first current action;
- packet mechanics;
- source and technical boundary detail.

### Broad-capability hierarchy

Breadth remains easy to discover:

- Home: payment priority plus six common tasks.
- Services: all twenty services with filtering.
- Contextual related links: registration ↔ status; profile ↔ corrections; payment ↔ eKYC/recovery; help ↔ contacts/resources/grievance.
- “More services” remains in app navigation/drawer.

The UI must never imply that the broad service set is fake, hidden, or removed merely because payment recovery is featured.

---

## 8. Target experience architecture

### 8.1 Public front door

`PublicServiceHub` remains at `/`.

First viewport:

1. Independent/synthetic label.
2. One-sentence PM-KISAN context.
3. Flagship question: “Expected ₹2,000 but it did not arrive?”
4. Natural-language entry or “See payment recovery” CTA.
5. Secondary “Explore all services” link.
6. Compact safety disclosure.

Below:

- short “status → actor → action → recheck” proof;
- compact broad-capability grid;
- one honest before/after;
- SMS continuity;
- help/trust/resources;
- footer.

Do not lead with a decorative scene or a long service-marketing page.

### 8.2 Reviewer access

`ReviewerLogin` remains credential-empty, safe, and non-official.

- Preserve requested destination.
- Explain that credentials open an isolated synthetic run.
- Keep error focus.
- Put the form action above explanatory illustration on narrow screens.
- Logout must land on `/login` or `/` with no stale protected content flashed.

### 8.3 Application shell

Desktop:

- compact sidebar;
- payment recovery visibly primary;
- broad services available;
- utility controls remain secondary;
- current route title and disclosure never overlap content.

Mobile:

- drawer for full navigation/account actions;
- five-item bottom navigation retained only if every page reserves its full block-size plus safe area;
- focused controls scroll above fixed navigation;
- errors, dialogs, toasts, and browser zoom cannot collide with either nav layer.

### 8.4 Flagship recovery cluster

The flagship is one journey with four entry modes:

```text
/ or /app natural-language entry
  → /payments answer and recovery start
  → /conversation optional SMS-guided interaction
  → /recovery or /case/:caseAlias action plan
  → /case/:caseAlias/sms focused conversation
  → /case/:caseAlias/packet focused readiness/draft
```

These routes may retain distinct screens, but labels, status language, task order, self-report semantics, and next actions must agree.

### 8.5 Coverage Explorer

`/beneficiaries` keeps the existing synthetic hierarchy and aggregate data. The target UI is:

```text
Coverage Explorer
  Current path: India demo / Riverland (fictional) / …
  Search this level
  Results list
  Select one result
  Aggregate summary
  Next level
```

Optional comparison is data-based, not geographic:

- compare sibling aggregate counts in a semantic list or compact bars;
- use the exact same `GeographyNode[]`;
- never imply location, area, adjacency, boundary, scale, or national coverage;
- when only one State exists, say “This fixture contains one fictional State” and skip meaningless comparison.

Delete or retire the routed use of `SyntheticGeographyMap`; do not replace it with another shape-based visualization.

---

## 9. Design and interaction rules

### Visual character

- Calm, civic, warm, independent, and task-first.
- Keep the current deep green / cream / service-accent system.
- Use status colors only for status and pair them with text plus icon.
- Keep original 2D illustrations, but illustrations must support—not precede—the task.
- No official insignia, glossy government styling, corporate banking dashboard, neon AI aesthetic, stock photography, pseudo-3D cards, particles, or parallax.

### Typography

- Preserve the system/Indic-capable font stack currently defined in `design-system.css`, moving its canonical token to `apps/web/src/styles/tokens.css`.
- Core body text: at least 16 CSS px under default sizing.
- Controls and recovery instructions: line-height at least 1.45.
- Avoid long uppercase labels.
- Tolerate Hindi/Hinglish expansion without clipping.
- Keep task labels specific: “Start payment recovery,” not “Proceed.”

### Layout

- No fixed content heights for text-bearing components.
- Every grid child that can shrink uses `min-width: 0`.
- Use content-driven rows.
- Cards wrap before text is squeezed.
- Reading text stays near 60–75 characters.
- One primary action per decision point.
- Reserve fixed-navigation space through layout, not one-off margins.
- Use mobile-first base rules, then only global structural breakpoints at `48rem`, `64rem`, and `80rem`.
- Use canonical content containers of `30rem`, `42rem`, and `60rem`; `1440px+` is a verification width, not another layout breakpoint.

### Controls

- Minimum target: 44 × 44 CSS px.
- Focus ring cannot be clipped by `overflow`.
- Disabled state remains readable and explains prerequisites where needed.
- Toggle labels describe state, not just icon.
- Summary/details controls remain keyboard and touch operable.

### Motion

- Motion communicates input → interpretation → result only.
- No continuous decorative motion.
- All useful state is present when motion is disabled.
- `prefers-reduced-motion: reduce` means immediate, stable updates.
- Do not add an animation dependency.

---

## 10. Shared state contract

Every applicable route must implement and visually verify these states.

| State | Required UI behavior |
|---|---|
| Initial | Clear task, primary action, and boundary. No stale prior-run content. |
| Loading | Named operation, stable layout where possible, `role="status"`/`aria-busy`, no double submission. |
| Empty | Explain what is empty, whether it is expected, and the next safe action. |
| Validation error | Summary receives focus; every item links to its field; field keeps value; error is not color-only. |
| Operation error | Explain what was and was not saved; preserve values/state; specific retry. |
| Unauthorized | Redirect to login with intended path; no protected content flash. |
| Invalid parameter | Explain allowed choices; no mutation; safe return link. |
| Success | Name what completed in the demo, show receipt/reference when relevant, state “not filed/not official,” and provide the next task. |
| Partial success | Distinguish user self-report, request completion, account snapshot, and external/mock recheck. |
| Stale/live unavailable | Preserve last known redacted data only if labeled stale; provide retry; never claim live. |
| Runtime render error | Branded error boundary with retry reload, home/service link, no sensitive stack detail, and a focusable H1. |
| Offline/network error | Retain safe draft/input, explain connectivity, retry without duplicate side effects. |

`LoadingOverlay` and `ErrorToast` are not substitutes for route-local recovery where the entire screen depends on missing data.

---

## 11. Implementation workstreams

The following describes a future implementation. No source or test file is changed by this documentation task.

### `B0` / `F1` — Fresh evidence and canonical CSS ownership

**Files/symbols**

- `tests/e2e/visual.spec.ts`
- tracked snapshot directory
- `apps/web/src/main.tsx` CSS imports
- target `apps/web/src/styles/index.css` and flat sibling files `tokens.css`, `base.css`, `layout.css`, `primitives.css`, `shell.css`, `public.css`, `services.css`, `recovery.css`, `forms.css`, `support.css`, `utilities.css`
- transitional `styles.css`, `portal.css`, `design-system.css`

**Work**

1. Record commit, browser version, OS, viewport, theme, language, auth state, fixture/run, and route state for each fresh “before” capture.
2. Capture the full route/state matrix listed in document 29.
3. Create one `apps/web/src/styles/index.css` entry that imports flat sibling files in this exact order: `tokens.css`, `base.css`, `layout.css`, `primitives.css`, `shell.css`, `public.css`, `services.css`, `recovery.css`, `forms.css`, `support.css`, `utilities.css`.
4. Load the current three old sheets only as the lowest transitional legacy layer while migration is incomplete; they must never override a canonical module.
5. Move selectors by ownership, remove duplicate declarations, record remaining-use count per old sheet, and retire each old sheet only at zero use.
6. Replace ad hoc media queries with mobile-first base behavior and shared `48rem`, `64rem`, and `80rem` structural breakpoints; apply `30rem`, `42rem`, and `60rem` container limits.

**Gate**

- No screenshot is called current without commit-bound metadata.
- `styles/index.css` is the sole final entry; old-sheet use is zero, and no legacy import remains.

### `P0-C` / `F2` / `S1` — Global shell, focus, fixed layers, and runtime fallback

**Files/symbols/selectors**

- `App.tsx`: `RouteFocus`, `RouteMetadata`, `NotFound`, `Suspense`.
- `main.tsx`: root render.
- `AppShell.tsx`: drawer effects, mobile toggle, `primaryLinks`, `secondaryLinks`.
- `Shared.tsx`: `LoadingOverlay`, `ErrorToast`, `AsyncState`, `EmptyState`.
- `.app-topbar`, `.app-main`, `.app-content > .disclosure`, `.app-sidebar`, `.app-shell__mobile-toggle`, `.app-shell__backdrop`, `.mobile-bottom-nav`, `.error-toast`, `.route-loading`.

**Work**

1. Define shared custom properties for sticky top offset, mobile nav block-size, and safe-area padding.
2. Preserve hash-target outcomes and one-time H1 focus for non-hash navigation, but replace the current up-to-90-animation-frame polling with a route/lazy-boundary-owned one-shot handoff.
3. Ensure every focusable element can be scrolled fully between topbar and bottom nav.
4. Add a React error boundary around the routed app.
5. Make errors clear fixed navigation or render in flow on small screens.
6. Complete route-specific document titles.
7. Verify drawer focus trap, Escape, backdrop, focus restoration, body scroll lock, `inert`, and account actions.

**Gate**

- UI-P0-001 through UI-P0-004, UI-P0-006, and UI-P0-007 pass at all supported widths.

### `F2` — Shared page grammar

**Files/symbols/selectors**

- `PortalShared.tsx`: `ServicePageHeader`, `ServicePageLayout`, `ServicePanel`, `StatusCaseCard`, `ProgressSteps`, `TaskRows`, `ExplainThis`.
- `Shared.tsx`: `LabelChip`, `StatusBadge`, `DisclosureBanner`, `NoticeCard`, `EmptyState`.
- `.service-page-header`, `.service-page-header__visual`, `.service-page-layout`, `.service-panel`, `.status-case-card`, `.portal-progress-steps`, `.portal-task-rows`, `.label-chip`.

**Work**

1. Create compact and standard header density through existing props/classes; do not fork another page system.
2. Put status and action content before illustration on task routes.
3. Standardize panel header wrapping and long-label behavior.
4. Standardize empty/error/success/action regions.
5. Ensure every status label answers act/wait/done and does not rely on color.

**Gate**

- The same content order and state words are recognizable across all route families.

### `R1` — Public, login, home, and service discovery

**Files/symbols/selectors**

- `PublicServiceHub.tsx`: `PublicServiceHub`, `routeQuery`, `openService`.
- `ReviewerLogin.tsx`: `ReviewerLogin`, `submit`.
- `CitizenHomePage.tsx`: `CitizenHomePage`, `submitSearch`.
- `ServicesPage.tsx`: `ServicesPage`.
- `.portal-hero`, `.universal-service-search`, `.service-route-preview`, `.hero-service-scene`, `.portal-service-grid`, `.reviewer-access__main`, `.citizen-service-search`, `.complete-service-grid`.

**Work**

1. Shorten public first viewport and foreground missing-payment recovery.
2. Keep all public service links and search states.
3. Keep login destination/query handoff.
4. Reorder home so current payment/next action precedes generic catalog content.
5. Keep all twenty services, category filters, query filtering, and no-result recovery.

**Gate**

- Public → login → requested service works without losing context.
- Payment flagship is obvious; broad capability count and access remain obvious.

### `R2` — Payment recovery flagship

**Files/symbols/selectors**

- `PaymentsPage.tsx`: `PaymentsPage`, `startRecovery`, `recoveryPaymentSteps`.
- `AppHome.tsx`: `AppHome`, `InterpretationPanel`, `TraceStep`.
- `CasePage.tsx`: `CasePage`.
- `CaseWorkspace.tsx`: `CaseWorkspace`, `packetReady`, `readyToAdvance`.
- `SmsSimulator.tsx`: `SmsSimulator`.
- `recoveryPresentation.ts`.
- `.payments-page`, `.payment-hero-visual`, `#embedded-recovery`, `.consumer-stage`, `.sms-simulator`, `.recovery-experience`, `.case-workspace`, `.recovery-action-card`, `.what-next`, `#packet-panel`.

**Work**

1. Put answer/reason/current action in the first `/payments` task viewport.
2. Remove redundant repeated headers/status chips within embedded recovery.
3. Keep two blockers ordered and independently actionable.
4. Preserve `OPEN → MARKED_DONE_BY_USER → CLOSED` meaning.
5. Make self-report and separate recheck visually unmistakable.
6. Keep payment simulation separate from original account snapshot.
7. Make `/conversation` a direct, unobstructed entry.
8. Make case plan, SMS, and packet routes visibly focused, not near-duplicate shells.
9. Preserve invalid-case recovery.

**Gate**

- The canonical and fallback judge journeys pass document 29 without dashboard/devtools/terminal use.

### `R3` / `R4` — Guided services, support, and manage actions

**Files**

- `RegistrationPages.tsx`
- `ProfilePages.tsx`
- `GrievancePage.tsx`
- `EkycPage.tsx`
- `HelpResourcePages.tsx`
- `ManageBenefitsPages.tsx`
- `SyntheticServiceFlow.tsx`

**Work**

1. Apply one shared information order without flattening service-specific facts.
2. Preserve every field, safe pattern, consent, review, mock verification, receipt, and timeline.
3. Preserve name-route and eKYC source-gap language.
4. Preserve duplicate grievance handling and grievance appropriateness states.
5. Preserve destructive-action warnings and invalid dynamic-route states.
6. Treat Manage “Explain” and “Confirm” as substates within `INPUT`; do not add stages or alter `INPUT → REVIEW → VERIFY → CONFIRMATION`.
7. Add clear next action to every confirmation.
8. Verify long Hindi/Hinglish copy at every flow stage.

**Gate**

- Every generic flow can fail verification or save, retry without data loss, and complete with a never-filed receipt.

### `R4` — List-first Coverage Explorer

**Files/symbols/selectors**

- `BeneficiaryPage.tsx`: `BeneficiaryPage`, `selectNode`, `goUp`, `safeCount`.
- `SyntheticGeographyMap.tsx`: retire/remove routed usage.
- `portalCatalog.ts`: beneficiary title/description only if copy needs to stop promising a map.
- `.beneficiary-toolbar`, `.beneficiary-view-toggle`, `.geography-breadcrumbs`, `.geography-list`, `.geography-summary`, `.privacy-suppression`, `.synthetic-geography-map`.

**Work**

1. Remove Map/List mode and map language.
2. Rename screen to “Coverage Explorer” while preserving route.
3. State fixture scope: one fictional State at the root.
4. Keep text breadcrumb, current-level search, drilldown, up navigation, result count, aggregate summary, suppression, and no-result recovery.
5. Add optional sibling comparison only when two or more siblings exist; use semantic list/bars, not geometry.
6. Keep all data from the existing `GeographyNode[]`; no endpoint change.

**Gate**

- DOM/network/package scans contain no map/geometry dependency or geographic affordance in this route.
- Full task completes in list-only mode.

### `V1` — Language, theme, responsive, and accessibility matrix

**Files/symbols/selectors**

- `LanguageContext.tsx`: `LanguageProvider`, `LanguageToggle`.
- `ThemeContext.tsx`, `ThemeToggle.tsx`.
- all routed pages.
- canonical base + `48rem` / `64rem` / `80rem` breakpoints and `30rem` / `42rem` / `60rem` containers in the modular CSS architecture.

**Work**

1. Correct document and fragment languages.
2. Verify three themes × three languages on global shell and flagship routes.
3. Verify 320 stress plus 360, 375, 390, 412, 768, 1024, 1280, and 1440+ px; treat 1440+ as verification, not a breakpoint.
4. Verify 200% and 400% zoom/reflow.
5. Verify text spacing overrides, reduced motion, forced colors, and high contrast.
6. Verify keyboard-only, touch, and screen-reader landmarks/names/status announcements.

**Gate**

- No P0 geometry/access failure anywhere in the supported matrix.

### `V1` — Final visual and interaction regression

**Files**

- Existing Playwright suites; add coverage to existing files rather than introducing a new testing framework.
- `tests/e2e/visual.spec.ts` for accepted visual states.

**Work**

1. Assert bounding-box non-overlap for fixed top/bottom layers and primary controls.
2. Assert focused element is fully visible.
3. Assert no horizontal overflow and no meaningful clipping.
4. Capture representative dynamic states, not only default pages.
5. Remove unnecessary screenshot masks; document every retained mask.
6. Run visual checks against a newly approved baseline.

**Gate**

- Final UI DoD is fully evidenced.

### `V1` — Low-literacy and translation validation

**Ownership**

- The product/content owner owns canonical English meaning and the glossary for status, actor, amount, consent, error, and safety terms.
- A fluent Hindi reviewer owns Hindi accuracy; a fluent Hinglish reviewer owns natural assisted-use phrasing. The UI implementer owns complete key coverage, `lang` metadata, wrapping, and state parity.
- Machine translation may assist drafting but cannot approve critical copy. English, Hindi, and Hinglish critical journeys each require full human review.

**Protocol**

1. Recruit five representative assisted or low-digital-literacy participants; do not substitute the implementation team.
2. Test, without coaching, the missing-payment start, identification of the current actor, reading icon-plus-text status, ₹2,000/date comprehension, consent consequence, recovery from one validation/operation error, and explanation of self-report versus recheck.
3. After each task ask the participant to explain in their own words: current status, who acts, next action, amount/date, what consent does, what failed, and what must not be shared.
4. Pass each critical comprehension/task measure only when at least four of five participants succeed. Any safety, consent, actor, or error misunderstanding is corrected and the affected task is retested.
5. Run the complete critical path in English, Hindi, and Hinglish; partial translated chrome with English-only action/error/consent content fails.

**Gate**

- At least `4/5` participants succeed for every critical comprehension/task measure, including actor, icon/status, numeracy, consent, and error recovery; translation owners sign all three language versions.

---

## 12. Delivery sequence

Delivery IDs are work packages, not defect severities. `P0-A`, `P0-B`, and `P0-C` are the established names of three packages that close P0 findings; an issue’s severity field remains exactly P0, P1, P2, or P3.

| Package | Type and scope | Depends on | Exit criterion |
|---|---|---|---|
| `B0` | Evidence: route/state inventory, runtime-observation reproduction, screenshot forensics, fresh baseline and failure ledger | none | Audit-session observations are reproduced or explicitly superseded with durable metadata; no old baseline is overwritten |
| `P0-A` | P0 package: structural selector/class-name collisions | `B0` | Four known span collisions and language-control class collision are removed at source |
| `P0-B` | P0 package: document language, root overflow, contrast, focus visibility | `B0` | English/Hindi/Hinglish root language, geometry, contrast, and keyboard checks pass |
| `P0-C` | P0 package: presentation truth, fixed-nav/focus geometry, runtime fallback, toast/art safety | `P0-A`, `P0-B` | Truth/runtime blockers pass without API/domain changes; active pseudo-map removed and actual runtime fallback added |
| `F1` | Foundation: flat modular CSS, tokens, themes, type, breakpoints, containers | `P0-C` | Sole `styles/index.css`; flat files and 48/64/80rem plus 30/42/60rem contracts active |
| `F2` | Foundation: typed primitives, async/error states, route/service presentation metadata | `F1` | Shared state and route-metadata tests pass |
| `S1` | Shell: public/authenticated navigation, sidebar, header, drawer, safe areas | `F2` | Shell mode, focus, and fixed-layer matrix passes |
| `R1` | Routes: Public hub, Home, Services | `S1` | Search/destination/catalog presentation remains behavior-compatible |
| `R2` | Flagship routes: Payments, Conversation, Recovery, case/packet modes | `S1`, `R1` | Canonical recovery and packet fallback preserve meaning and pass |
| `R3` | Routes: forms, Profile/corrections, Registration, eKYC, Manage, Grievance | `F2`, `S1` | Validation, retry, receipt, duplicate, invalid-route, consent, and no-filing gates pass |
| `R4` | Routes: Help, Resources, Contacts, Coverage Explorer, SMS/live mirror | `F2`, `S1` | Knowledge/source projection, hierarchy, SMS causality, and stale/unavailable states pass |
| `A1` | Enhancement: illustration integration and causal motion | `R1`–`R4` | Text-only, blocked-art, reduced-motion, performance, and visual checks pass |
| `X1` | Cleanup: retire old CSS/dead code/assets after zero-use proof | `A1` | No active reference; regression suite passes after each deletion batch |
| `V1` | Release verification: full route/theme/language/viewport/AT/performance/judge matrix | `X1` | Document 29 passes with final-commit evidence |

Do not begin lower-severity correction, route remodeling, or A1 enhancement work while any P0 is open. Do not update visual baselines merely to make a failing comparison green.

---

## 13. Acceptance gates

### Gate A — Scope and preservation

- [ ] All active route patterns and redirects remain.
- [ ] All twenty portal services remain reachable.
- [ ] No API/domain/database/deployment/config contract changed for the remaster.
- [ ] No new runtime framework, visualization dependency, 3D, or animation framework.
- [ ] Deterministic recovery and generic request transitions are unchanged.

### Gate B — Global P0

- [ ] No meaningful clipping or truncation.
- [ ] No control/content overlap.
- [ ] No focus obscured by sticky/fixed UI.
- [ ] No blank runtime-error screen.
- [ ] Correct document language.
- [ ] Drawer and bottom navigation remain operable.

### Gate C — Flagship

- [ ] Missing-payment problem and action are obvious in ten seconds.
- [ ] Payment answer and primary recovery CTA appear before secondary detail.
- [ ] Two blockers remain separate.
- [ ] Self-report and synthetic recheck remain separate.
- [ ] Original snapshot and simulation outcome remain separate.
- [ ] Packet is gated, draft-only, and visibly not filed.
- [ ] SMS entry is not covered by bottom navigation.

### Gate D — Breadth

- [ ] Every screen/state in document 01 is implemented deliberately.
- [ ] Broad services are not hidden from judge or citizen.
- [ ] Invalid profile/manage/case routes have recovery.
- [ ] Loading, empty, error, success, stale, and no-result states are useful.

### Gate E — Coverage Explorer

- [ ] List is the only source of truth and default interaction.
- [ ] No geographic map/India silhouette/blob/pin/geometry remains.
- [ ] Root explicitly says one fictional State in this fixture.
- [ ] Search, breadcrumb, drilldown, up, suppression, and aggregate states work.

### Gate F — Accessibility and responsive

- [ ] Supported widths, zoom, languages, themes, keyboard, reduced motion, and forced colors pass.
- [ ] Automated accessibility has no violations, and manual checks pass.
- [ ] Controls meet target sizes and visible focus requirements.
- [ ] Live state changes are announced without duplicate noise.
- [ ] Five-person low-literacy protocol passes at `>=4/5` per critical comprehension/task measure.
- [ ] Product/content, Hindi, and Hinglish owners complete the full critical-copy review.

### Gate G — Visual evidence

- [ ] “Before” and “after” are commit-bound.
- [ ] Baselines cover flagship dynamic states and representative secondary states.
- [ ] No unexplained mask hides a defect.
- [ ] Review confirms hierarchy, not only pixel similarity.

### Gate H — Honesty and judging

- [ ] Product never claims real payment recovery, official status, eKYC, filing, or government endorsement.
- [ ] Working build and synthetic/mock boundary are both obvious.
- [ ] The 60-second story in document 27 works without concealing breadth.
- [ ] “No more UI bugs” is used only under document 29’s definition.

---

## 14. Risk register

| Risk | Likelihood | Impact | Early signal | Mitigation |
|---|---:|---:|---|---|
| Flagship gets diluted by twenty services | High | High | First viewport reads like a catalog. | Payment problem/action first; breadth summarized then fully available in Services. |
| Remaster silently changes workflow meaning | Medium | Critical | UI labels self-report as verified or merges snapshots. | Preservation tests and terminology review against `DemoContext`, `CaseWorkspace`, and domain states. |
| CSS migration stalls in two architectures | High | High | New modules exist while old sheets still override them; use count never reaches zero. | One `styles/index.css` entry, canonical module order, old sheets at the lowest transitional layer, per-sheet zero-use retirement gate. |
| Fixed mobile layers regress elsewhere | High | Critical | One CTA fixed while another becomes obscured. | Shared top/bottom inset tokens and route-wide geometry assertions. |
| Fresh screenshots are mistaken for comprehensive QA | High | High | Pixel pass but keyboard/zoom/state fails. | Screenshots are one gate only; manual and geometry/state matrices remain mandatory. |
| Coverage redesign loses hierarchy behavior | Medium | High | Map removal also removes drilldown, search, or aggregates. | Preserve `GeographyNode[]`, `selectNode`, `goUp`, breadcrumb, list, and suppression semantics. |
| Broad copy overpromises | Medium | Critical | “Verified,” “credited,” or “submitted” appears without synthetic scope. | Point-of-risk honesty review and forbidden-claim scan. |
| Illustrations continue pushing actions down | High | Medium | First task viewport contains art but no action. | Compact header mode; order content before art; first-viewport assertions. |
| Hindi/Hinglish breaks layout | Medium | High | clipped chips, incorrect `lang`, squeezed bottom nav. | Expansion testing, fragment language, no fixed text heights. |
| Error handling remains happy-path only | Medium | Critical | blank screen, lost form values, repeated mutation on retry. | Root boundary plus route-local operation errors and idempotent retry UX. |
| Judge sees “chatbot” instead of recovery | High | High | demo spends most time in composer or AI explanation. | Show actor-owned recovery output within first minute; AI remains supporting. |
| “No bugs” becomes an unsupported marketing claim | High | High | only current screenshots or axe cited. | Use document 29’s evidence-bound wording and zero-known-defect gate. |

---

## 15. Adversarial self-critique

### Are we hiding broad PM-KISAN capabilities to manufacture a cleaner demo?

No. Every active route and all twenty service definitions are preserved. The hierarchy changes: payment recovery leads, Services proves breadth, and related-service links keep cross-navigation intact.

### Is this merely a visual facelift?

No. The primary work is interaction correctness: fixed-layer collisions, focus visibility, document language, runtime error recovery, state completeness, and truthful information order. Color/illustration polish is subordinate.

### Is payment recovery being overclaimed?

It will be overclaimed if “credited” or “recovered” is shown without “synthetic outcome” and snapshot separation. The preservation and honesty gates explicitly block that.

### Is the map being removed only because it looks weak?

No. The data has one State and no geometry. `SyntheticGeographyMap` invents a country silhouette and region shape unrelated to the fixture. A geographic affordance is semantically false, adds no decision value, and contradicts the research recommendation. List-first drilldown is the correct representation.

### Can current screenshots prove the UI is already good?

No. They are useful historical images, but their freshness is unknown, the suite is conditional, masks some content, and omits most route states. They cannot prove interaction, focus, zoom, screen-reader behavior, or current runtime parity.

### Does “no horizontal overflow” mean mobile works?

No. Runtime inspection found vertically fixed navigation physically covering core actions while document width still matched viewport width. Geometry, visibility, focus, and clickability must all be tested.

### Would a new component framework solve consistency faster?

Not safely. It would introduce new semantics, CSS specificity, bundle weight, and regression surface while leaving workflow/state problems untouched. Existing primitives already cover the necessary grammar.

### Is a perfect-looking public page enough for judging?

No. The build must show causal input, deterministic diagnosis, actor-owned action, self-report, separate recheck, and honest closure. Public polish without the working journey scores poorly.

### Does an error toast equal error recovery?

No. Toasts cannot recover from render exceptions and are insufficient when route data is absent or a mutation outcome is uncertain. The target requires local, persistent recovery and a root error boundary.

### Can P2 or P3 findings remain while saying “no more UI bugs”?

P2 cannot remain. The operational claim requires zero P0–P2. P3 is the disclosed optional minor-defect tier and does not block that defined claim; genuine illustration/motion/refinement enhancements belong to A1, never P3. See document 29.

---

## 16. DO / DON’T regression rules

| DO | DON’T |
|---|---|
| Preserve route, API, and domain semantics. | Change workflow truth to simplify a screen. |
| Put answer, act/wait state, and next action first. | Lead with illustration, technical terms, or six-item history. |
| Reserve space for fixed navigation using shared tokens. | Patch individual pages with arbitrary bottom margins. |
| Treat clipping, overlap, obscured focus, and blocked core journeys as P0. | Call them cosmetic or device-specific. |
| Use semantic list drilldown for coverage. | Render India, map shapes, pins, boundaries, or fake geography. |
| Keep all broad capabilities reachable and demonstrable. | Remove routes to make screenshots cleaner. |
| Keep self-report separate from recheck. | Label “I did this” as verified/complete. |
| Keep synthetic snapshot separate from simulated outcome. | Rewrite account history to imply a real status changed. |
| Preserve user input through recoverable errors. | Clear forms or create duplicate requests on retry. |
| Set correct document/fragment language. | Use visual language switching while leaving `lang="en"`. |
| Capture fresh, commit-bound baselines. | Update snapshots blindly or claim old baselines are current. |
| Verify keyboard, touch, screen reader, zoom, themes, and languages. | Treat axe or screenshots as complete accessibility proof. |
| Migrate to one `styles/index.css` entry and named flat sibling `*.css` files; retire old sheets at zero use. | Preserve the three-sheet model, nest CSS modules, add `!important`, negative offsets, or another override layer. |
| Use original 2D art as supporting context. | Add 3D, particles, stock government imagery, or decorative maps. |
| Show honest live-SMS off/stale/live states. | Fake carrier activity or imply a configured provider. |
| End every state with a useful next action. | Leave empty, invalid, or error states as dead ends. |

---

## 17. Completion statement

The UI remaster is complete only when:

1. all preservation invariants pass;
2. every P0 and P1 is closed for release, and every P0–P2 is closed before the defined “no known UI bugs” claim;
3. every active route/state in document 01 is verified;
4. the hackathon judgments in document 27 are supported by the build;
5. every checkbox and evidence requirement in document 29 is satisfied;
6. fresh, commit-bound browser evidence exists; and
7. no unsupported “fresh baseline,” “official,” “live,” “verified,” “filed,” “recovered,” or “no bugs” claim remains.

Until then, this is a plan—not a completion claim.

