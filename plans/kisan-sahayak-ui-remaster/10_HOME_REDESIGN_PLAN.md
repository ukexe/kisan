# Home Redesign Plan

## Purpose and scope

Redesign the authenticated citizen home at `/app` so payment recovery is the unmistakable flagship journey without turning Kisan Sahayak into a single-purpose payment screen. The home must continue to expose the complete PM-KISAN service surface through search, shortcuts, and `/services`.

This is an implementation plan, not an authorization to change routes, state machines, API payloads, safety boundaries, or backend behavior.

### Evidence baseline

The plan is grounded in:

- `apps/web/src/pages/CitizenHomePage.tsx`
- `apps/web/src/App.tsx`
- `apps/web/src/components/AppShell.tsx`
- `apps/web/src/components/PortalShared.tsx`
- `apps/web/src/components/Shared.tsx`
- `apps/web/src/components/ServiceIllustration.tsx`
- `apps/web/src/context/CitizenContext.tsx`
- `apps/web/src/context/LanguageContext.tsx`
- `apps/web/src/context/ThemeContext.tsx`
- `apps/web/src/lib/citizenApi.ts`
- `apps/web/src/lib/portalCatalog.ts`
- `apps/web/src/styles.css`, `portal.css`, and `design-system.css`
- Current Playwright citizen, route, responsive, accessibility, and visual suites.

Severity labels apply only to confirmed defects, not implementation phases, test groups, or delivery order:

- **P0:** blocks or materially falsifies a primary citizen task; any clipping, overlap, incorrect document language, or false core status is P0.
- **P1:** major trust, comprehension, responsive, or accessibility failure.
- **P2:** significant friction or incomplete state handling.
- **P3:** polish that can follow the safe functional remaster.

## Route and state inventory

### Route contract

- `/app` renders `CitizenHomePage` inside authenticated `AppShell` (`apps/web/src/App.tsx:106-109`).
- Unauthenticated access redirects to `/login` while preserving the requested pathname (`apps/web/src/App.tsx:146-153`).
- The shell labels `/app` as Home/My PM-KISAN, exposes it in desktop and mobile navigation, and retains Payments, Services, Help, and Profile as peers (`apps/web/src/components/AppShell.tsx:32-46`, `225-238`).
- The document title is `My PM-KISAN — Kisan Sahayak` (`apps/web/src/App.tsx:234-271`).
- Outbound routes currently used by Home:
  - `/payments`
  - `/recovery`, only when the aggregate `attention` flag is true
  - `/services`
  - `/ekyc`
  - `/profile`
  - `/registration`
  - `/grievances`
  - `/beneficiaries`
  - `/profile/mobile`
- The natural-language router may also send the citizen to any path represented by `PORTAL_SERVICES`; both `PAYMENT_STATUS` and `PAYMENT_RECOVERY` intentionally resolve to `/payments` (`apps/web/src/lib/portalCatalog.ts:52-97`, `apps/web/src/lib/citizenApi.ts:843-865`).

### Source state

`CitizenHomePage` consumes:

- `account?: SyntheticCitizenAccount`
- `serviceRequests`
- `routeQuery`
- `routeResult`
- `loading`
- `error`
- `refreshCitizen`

from `CitizenContext` (`apps/web/src/pages/CitizenHomePage.tsx:32-35`; context contract at `apps/web/src/context/CitizenContext.tsx:37-68`).

The context has these meaningful states:

1. unauthenticated/idle: account and requests are cleared;
2. bootstrap loading;
3. bootstrap ready;
4. bootstrap error;
5. route-query loading;
6. remote route result;
7. deterministic local fallback;
8. no-match fallback to `/help`.

Those transitions are implemented at `apps/web/src/context/CitizenContext.tsx:88-129` and `131-173`.

### Local and derived state

- `query` is local input state (`CitizenHomePage.tsx:37`).
- A successful route result is delayed 280 ms before navigation, except under reduced motion (`CitizenHomePage.tsx:39-47`).
- `latest` is `account.installments[0]` (`CitizenHomePage.tsx:70`).
- `attention` is currently true when:
  - the latest installment is `ACTION_NEEDED`;
  - eKYC is anything except `DONE`; or
  - **any** service request has `ACTION_NEEDED`
  (`CitizenHomePage.tsx:71-74`).
- `unread` is the count of unread account notifications (`CitizenHomePage.tsx:75`).
- Home renders up to three notifications and six hard-coded quick-service IDs (`CitizenHomePage.tsx:23-30`, `175-203`, `252-273`).

### Required target states

The remaster must explicitly render these independent state axes rather than compressing them into one boolean:

- account bootstrap: loading / ready / error / unavailable;
- latest installment: absent / not started / processing / action needed / returned / credited;
- linked recovery: absent / available but not diagnosed / blockers / self-report pending recheck / waiting / clear prerequisites / processing / credited simulation / contradiction / packet ready;
- eKYC: done / pending / failed / unavailable;
- service requests: none / active / action needed / completed;
- notifications: none / unread / all read;
- service routing: idle / submitting / understood / fallback / error;
- language: English / Hindi / Hinglish;
- theme: light / dark / system;
- viewport: desktop / tablet / mobile / narrow mobile.

## Current composition

The current DOM order is:

1. welcome heading plus synthetic identity tile (`CitizenHomePage.tsx:78-95`);
2. natural-language service search (`97-123`);
3. two-column status/notifications grid (`125-206`);
4. “Your next actions” task rows (`208-243`);
5. six illustrated popular-service cards (`245-274`);
6. prototype boundary card (`276`).

The status card is the shared `StatusCaseCard`; it always labels itself `YOUR PM-KISAN STATUS` and gives the amount the largest type treatment (`apps/web/src/components/PortalShared.tsx:120-151`). The six service cards use three direct `span` children: visual, copy, and action (`CitizenHomePage.tsx:259-269`).

## Confirmed defects and root causes

### H-01 — P0 — all three service-card spans collapse to 40 × 40

**User impact:** the service illustration, title/description, and “Open service” row are forced into tiny boxes. The whole link may remain clickable, but the catalog is not legible or reliably understandable.

**Actual root cause:**

- Legacy selector `.home-service-catalog > div > a > span` sets every direct span to `width: 40px; height: 40px` at `apps/web/src/portal.css:1363-1371`.
- The remastered card intentionally makes all three semantic regions direct spans at `apps/web/src/pages/CitizenHomePage.tsx:259-269`.
- Later rules try to restore `width: auto; height: auto` on `.home-service-card__visual`, `.home-service-card__copy`, and `.home-service-card__action` at `apps/web/src/design-system.css:2734-2743`, `2769-2779`, and `2785-2799`.
- `design-system.css` is imported after `portal.css` (`apps/web/src/main.tsx:10-12`), but source order cannot beat specificity here: `.home-service-catalog > div > a > span` has specificity `0-1-3`, while each single-class override has `0-1-0`.

This is a source-level cascade defect, not an illustration sizing problem.

### H-02 — P1 — the one-column mobile catalog is unnecessarily long

**User impact:** payment recovery, notifications, and next actions are followed by a long wall of six illustrated cards; secondary services dominate scroll depth and obscure the footer boundary.

**Actual root cause:**

- Six cards are always mounted (`CitizenHomePage.tsx:23-30`, `252-273`).
- Desktop cards have `min-height: 20rem` and a fixed `9rem 1fr auto` row structure (`design-system.css:2708-2722`).
- The catalog changes to one column at 760 px (`portal.css:2749-2788`), so widths from 541–760 px still stack at least `6 × 20rem`.
- `min-height` is removed only at 540 px (`design-system.css:5341`, `5420-5426`), and the 9rem illustration row remains. The smaller phone layout therefore remains long even after H-01 is fixed.
- Existing mobile coverage checks only horizontal overflow and the visibility of “Open Payment Centre” (`tests/e2e/responsive.spec.ts:4-15`); it does not constrain first-viewport hierarchy, service-card height, or total catalog length.

### H-03 — P0 — payment status is contaminated by unrelated request status

**User impact:** a name, mobile, or missing-information request needing action can turn the ₹2,000 payment card into “Action needed,” implying a payment problem that the source account did not report.

**Actual root cause:**

- `attention` includes `serviceRequests.some(request.status === "ACTION_NEEDED")` without filtering by payment service (`CitizenHomePage.tsx:71-74`).
- That aggregate controls both status text/tone and whether “Start recovery” appears (`CitizenHomePage.tsx:126-145`).
- `StatusCaseCard` labels the aggregate as PM-KISAN status rather than a multi-service inbox (`PortalShared.tsx:136-147`).

Payment, identity prerequisite, and service-request attention must remain separately named even when they contribute to a common “Things to do” count.

### H-04 — P0 — localized UI keeps the document language set to English

**User impact:** screen readers and speech engines may pronounce Hindi incorrectly; Hinglish passages have no accurate language metadata.

**Actual root cause:**

- `LanguageProvider` always assigns `document.documentElement.lang = "en"` while only changing `data-language` (`apps/web/src/context/LanguageContext.tsx:239-242`).
- Home mixes translated keys with many hard-coded English strings (`CitizenHomePage.tsx:81-83`, `101-102`, versus `90-93`, `119-120`, `151-162`, `171-201`, and `211-269`).
- The suite expects Hindi mode to set `html[lang="hi"]` (`tests/e2e/citizen-services.spec.ts:70-84`), so the implementation and test contract disagree.

### H-05 — P2 — “no account” has an unrecoverable non-error branch

**User impact:** if bootstrap ends without `account` and without a populated `error`, Home says the account is unavailable but supplies no retry action.

**Actual root cause:** the retry button is rendered only inside `{error && ...}` (`CitizenHomePage.tsx:50-66`), although the adjacent copy explicitly handles `!loading && !error`.

### H-06 — P2 — routing feedback is transient and empty input is silent

**User impact:** submitting whitespace appears to do nothing, while successful routing shows a short status and navigates after an unmanaged timer.

**Actual root cause:**

- `routeQuery` returns `undefined` for trimmed empty input without setting a validation state (`CitizenContext.tsx:131-136`).
- Home does not validate before calling it (`CitizenHomePage.tsx:39-47`).
- The timeout handle is not retained or cancelled on unmount (`CitizenHomePage.tsx:42-46`).

### H-07 — P2 — automated coverage can miss the catalog regression

**User impact:** H-01 can ship while route, axe, and no-overflow tests remain green.

**Actual root cause:**

- Route coverage checks only a visible `main h1` and horizontal overflow (`tests/e2e/route-matrix.spec.ts:4-10`, `23-65`).
- The citizen flow checks search-to-payment, not Home card geometry (`tests/e2e/citizen-portal.spec.ts:4-24`).
- The visual suite has Services and Payment baselines but no authenticated Home or Profile baseline (`tests/e2e/visual.spec.ts:40-112`).

## Target information hierarchy

Order content by citizen decision, not by component type:

1. **Account scope:** “My PM-KISAN · synthetic demo” plus the friendly profile label; keep the prototype disclosure in the shell.
2. **Flagship payment answer:** latest installment status, period, source (“account snapshot”), plain-language reason, and one next action.
3. **Recovery entry:** if payment is missing/returned/blocked, show “Find out why” / “Continue recovery”; if no blocker exists, show “View payment journey.”
4. **Ask Kisan Sahayak:** natural-language service search supporting every catalog route, not only payment.
5. **Things to do:** separate payment/eKYC tasks from correction/grievance/service-request tasks.
6. **Updates:** concise unread items with meaningful service destinations when one is available.
7. **Other PM-KISAN services:** compact grouped shortcuts and a prominent “View all services.”
8. **Trust boundary:** compact, persistent, non-alarming disclosure.

Payment recovery is visually first, but service discovery remains one interaction away.

## Responsive composition

Follow the canonical mobile-first contract in [05 Layout and Responsive Plan](./05_LAYOUT_RESPONSIVE_PLAN.md): global base styles plus only `48rem`, `64rem`, and `80rem` `min-width` enhancements; component composition uses only named `page-region`, `card-grid`, and `flow-region` containers at `30rem`, `42rem`, and `60rem`. Do not introduce replacement `380`, `540`, `760`, `900`, or `1100` px route breakpoints.

### Global base, below `48rem`

- One-column source order: account scope, flagship payment answer/action, search, priority tasks, updates, then compact service shortcuts.
- First viewport contains the page title, latest payment status/reason, and one primary payment/recovery action.
- Show up to two priority tasks and two service shortcuts; place the remaining links behind an explicit “Show all services” disclosure or `/services`.
- Controls are full width below a `30rem` owner; service shortcuts use icon + title + one-line purpose and no fixed illustration row.
- Keep bottom navigation clear with safe-area padding.

### Global enhancements

- At `48rem`, increase spacing and allow selected pairs only when their named container also meets `30rem`.
- At `64rem`, the desktop shell appears; eligible sticky behavior still requires a `60rem` `page-region` and a non-short viewport.
- At `80rem`, increase whitespace within the bounded content width; do not enlarge cards or text measure merely because the viewport is wider.

### Named-container composition

- `page-region >= 42rem`: account/welcome and flagship summary may split copy/summary while preserving DOM order.
- `page-region >= 60rem`: use the 12-column desktop composition—welcome 4/payment 8, search 8/updates 4, full-width tasks, then compact service groups.
- `card-grid >= 30rem`: two compact service links may share a row; `>= 60rem`: the six preserved service capabilities may form a concise multi-column group.
- `flow-region >= 42rem`: task/update groups may split only when each has a readable measure; otherwise remain stacked.

### 320 CSS px stress state

- One column, 1rem-equivalent core text, 44 px minimum controls, and full-width primary then secondary actions.
- Status labels wrap without unreadable word splitting; machine tokens alone may use controlled `overflow-wrap: anywhere`.
- No clipping, overlap, document scroll, or content hidden behind bottom navigation is permitted. Global `overflow-x: clip` is not evidence of fit.

## Component and API changes

### Components

1. Extract a pure `deriveHomePresentation(account, serviceRequests, activeCase?)` view-model helper.
   - Return independent `payment`, `recovery`, `ekyc`, and `serviceRequest` presentations.
   - Never use a non-payment request to set payment tone.
2. Replace the generic Home use of `StatusCaseCard` with a purpose-specific `HomePaymentSummary`, or extend `StatusCaseCard` with explicit `eyebrow`, `amountSize`, `sourceLabel`, and `statusKind`.
   - Defaults must preserve every existing caller.
3. Add a `HomeServiceShortcut` whose root children are not styled through generic direct-child selectors.
4. Add `HomeTaskList` grouping:
   - “Payment and identity”
   - “Your requests”
5. Add reusable formatters for installment status and friendly synthetic aliases; coordinate names with the Profile plan.
6. Keep `PrototypeBoundaryCard`, `TaskRows`, buttons, chips, shell, language toggle, and theme toggle unless the shared implementation is safely generalized. `ServiceIllustration` is only a transitional adapter while route-owned assets replace it.

### Context and API

- No backend contract change is required.
- Freeze `CitizenContext`, citizen API payloads, domain unions, mutation semantics, and existing polling ownership/behavior; this plan adds render-time presentation only.
- Preserve `CitizenContext.routeQuery`, remote routing, deterministic fallback, and `/help` no-match behavior.
- Add client-only validation state for empty search.
- If recovery context is shown, use only an active case proven to be linked to `account.linkedCaseId`; never infer linkage from mere presence of `activeCase`.
- Preserve all fields in `SyntheticCitizenAccount` and `SyntheticServiceRequest`.
- Do not add live government, bank, identity, land, or grievance calls.

## CSS change plan

1. Delete or narrow `.home-service-catalog > div > a > span` at `portal.css:1363-1371`.
   - Safe replacement: target only a legacy icon class, never every direct span.
2. Give `.home-service-card__visual`, `__copy`, and `__action` selectors sufficient, consistent specificity; avoid an `!important` repair.
3. Replace the 20rem illustrated-card treatment at `design-system.css:2708-2799` with:
   - desktop compact tiles;
   - tablet two-column links;
   - mobile rows.
4. Remove fixed 9rem illustration rows from authenticated Home cards.
5. Define route-scoped variables on `.citizen-home` for payment, profile, and service accents instead of positional `:nth-child` color assignment (`design-system.css:2745-2763`).
6. Preserve semantic tokens, dark variables, focus ring, `--control-target-min`, reduced motion, forced colors, and print behavior (`design-system.css:7-223`, `302-305`, `5604-5651`).
7. Do not “fix” overflow by adding more clipping; test actual bounding boxes.
8. Author base layout first, then only the canonical global `48rem`/`64rem`/`80rem` queries and named `30rem`/`42rem`/`60rem` container queries.

## Content transformations

- “Everything you need, in one place” becomes a contextual heading such as “Your PM-KISAN, at a glance”; retain localized equivalents.
- Replace the status card’s generic “Why” with:
  - “What the account shows”
  - “Why this needs attention”
  - “What to do next”
  as applicable.
- Label provenance explicitly:
  - “Account snapshot”
  - “Synthetic recovery case”
  - “Your self-report”
  - “Mocked recheck”
- Transform raw eKYC enum text through a formatter; never expose `NOT_DONE` through `replaceAll`.
- Keep `₹2,000`, installment period, financial year, eKYC, and bank label, but make amount supportive rather than dominant.
- Rename “Popular services” to “Other PM-KISAN services” when payment is already the flagship.
- Preserve every quick-service destination and the complete `/services` route.
- Do not use “eligible,” “approved,” “guaranteed,” “officially complete,” or “payment sent” unless the underlying synthetic source explicitly supports it and the synthetic boundary remains adjacent.

## Interactions and motion

- Search:
  - validate empty input inline;
  - set `aria-busy` on the form while routing;
  - announce “Understood as…” without delaying navigation for animation;
  - remove the artificial 280 ms navigation timer; routing begins as soon as the result is available;
  - keep user input on routing failure.
- Recovery CTA:
  - “Start” when no case exists;
  - “Continue” when a linked case exists;
  - “Review outcome” only for a non-contradictory synthetic outcome.
- Service expansion on mobile must be a native disclosure or direct `/services` link, keyboard operable and announced.
- The interface and every illustration are static at rest.
- Use exactly `130ms` for press/selection feedback, `210ms` for local disclosure/result replacement, and `360ms` for route or major workflow arrival; immediate updates are valid and no other duration is introduced.
- Under `prefers-reduced-motion`, navigation and expansion are immediate and SVG motion remains disabled.

## Illustration assets

- Final assets are the named, route-owned `payment-status` flagship scene and deferred `service-task-board` service-discovery scene from [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md).
- `ServiceIllustration` may temporarily adapt the old `payment` kind during migration, but it is not the final asset API or asset source.
- Use one compact `payment-status` illustration in the flagship area when the container has room.
- Hide or reduce it on mobile so status and action remain in the first viewport.
- Use Lucide icons for compact service shortcuts.
- If service family art is retained, render it only after the semantic title in DOM order and keep it decorative unless it conveys unique content.

## Light, dark, and accessibility states

- Validate every semantic tone against both token sets in `design-system.css:7-223`.
- Keep text/icon labels in addition to color.
- Preserve the global three-part focus treatment at `design-system.css:302-305`.
- Set the HTML `lang` attribute to `en`, `hi`, or `hi-Latn` as selected; add local `lang` attributes when English technical terms remain inside Hindi copy.
- Heading order: one `h1`; section headings `h2`; card headings `h3`.
- The search status uses `role="status"`; validation uses an associated error message, not a toast alone.
- Service tiles retain descriptive accessible names; do not rely on repeated “Open service.”
- At 200% zoom and 320 CSS px, no content overlaps the bottom navigation.
- Forced colors must retain visible boundaries for the payment card, task rows, service links, and status badges.

## Empty, loading, error, and success variants

### Account loading

- Skeleton or concise status for welcome, payment answer, and tasks.
- Keep one `role="status"` and avoid announcing every skeleton.

### Account unavailable

- Explain that this is the synthetic account, provide “Try loading again” regardless of whether an error string exists, and provide a safe sign-out/project-site path.

### Route-query loading/error

- Disable only the search submit control, not unrelated Home links.
- Keep the query.
- Show inline retry and preserve the global error toast as secondary feedback.

### No installments

- “No synthetic installment history is available.”
- Link to Services/Help; do not render `₹2,000` as if a record exists.

### No tasks or requests

- Distinguish “No payment action” from “No service requests.”
- Do not say payment is complete solely because the list is empty.

### No notifications

- Preserve the current “You’re all caught up” state, but do not imply payment completion.

### Payment/recovery success

- Show credited only when the presentation source is internally non-contradictory.
- Keep “synthetic outcome” adjacent and preserve the original account snapshot.

## Preservation invariants

Implementation is rejected if any of these change:

- `/app` remains the authenticated Home route.
- All current routes and shell navigation destinations continue to work.
- Natural-language routing still supports the full catalog and deterministic fallback.
- Payment status and recovery remain synthetic and never imply a live lookup.
- The six current quick-service capabilities remain reachable, and `/services` retains all catalog capabilities.
- Account, request, notification, and installment backend shapes remain unchanged.
- `CitizenContext`, API normalization and payloads, domain states, and polling behavior are frozen.
- Existing eKYC, correction, registration, grievance, beneficiary, manage-benefit, help, resource, SMS, and recovery flows remain reachable.
- Dark/system/light themes, English/Hindi/Hinglish selection, keyboard navigation, reduced motion, forced colors, and print behavior are preserved.
- No real identifier input, official filing, payment movement, or government integration is introduced.

## Implementation sequence

1. Add focused tests that reproduce H-01, H-02, H-03, and the document-language mismatch.
2. Introduce shared friendly formatters and the pure Home presentation derivation.
3. Separate payment, eKYC, and service-request attention in Home rendering.
4. Replace the generic status composition with the flagship payment/recovery summary.
5. Replace the six large illustrated cards with responsive service shortcuts while preserving destinations.
6. Repair the legacy direct-span selector and remove conflicting Home CSS.
7. Add explicit loading, unavailable, empty-search, no-installment, and routing-error variants.
8. Complete copy for all three languages or mark untranslated technical fragments with correct `lang`.
9. Verify the 320 stress state and canonical 360/375/390/412/768/1024/1280/1440 width matrix, zoom, keyboard, reduced motion, and forced colors.
10. Refresh only the visual baselines intentionally changed by the remaster.

## Acceptance tests

### Core truth and task tests

- At desktop, tablet, and mobile widths, computed width/height of `.home-service-card__copy` and `.home-service-card__action` is content-driven and greater than 40 px when content requires it.
- Every Home service shortcut has a visible title, purpose, and descriptive destination.
- A non-payment `ACTION_NEEDED` request does not change the payment card’s status or tone.
- Payment recovery is visible and actionable in the first mobile viewport for the canonical blocked account.
- Search for “PM Kisan ka paisa nahi aaya” still opens `/payments` with assistance state and recovery.

### Responsive and accessibility tests

- At the 320 stress state and 360, 375, 390, 412, 768, 1024, 1280, and 1440 px checks there is no horizontal overflow, overlap, clipped text, or bottom-nav obstruction.
- On mobile, no more than two compact service shortcuts precede the “All services” action; the six capabilities remain reachable.
- Hindi sets `html[lang="hi"]`; Hinglish sets `html[lang="hi-Latn"]`.
- Light and dark status meaning is available through text and icon, not color alone.
- Keyboard order follows visual order and focus remains visible.
- Axe has no serious or critical violations in ready, error, and expanded-services states.

### Variant and regression tests

- Empty search is focused and explained inline.
- Account-unavailable state always has retry.
- Routing error retains the query.
- No-installment, no-notification, and no-request variants render distinct copy.
- Normal and reduced-motion paths never artificially delay navigation; reduced motion also removes travel and decorative SVG movement.
- Authenticated Home gains stable desktop-light, mobile-light, and mobile-dark visual baselines.

## Dependencies and delivery order

- Coordinate the payment presentation helper and provenance labels with [11 Payment Redesign Plan](./11_PAYMENT_REDESIGN_PLAN.md).
- Coordinate linked recovery CTA/state with [12 Recovery Redesign Plan](./12_RECOVERY_REDESIGN_PLAN.md).
- Coordinate synthetic alias, language, status, and request formatters with [13 Profile Redesign Plan](./13_PROFILE_REDESIGN_PLAN.md).
- Shared component work should precede route-specific CSS.
- CSS cleanup must happen before visual snapshots; otherwise baselines will encode H-01.
- No backend migration or contract release is required.
