# 25 Performance Plan

## Performance Decision

The UI remaster must make Kisan Sahayak faster on a low-end Android phone over Slow 4G, not merely look faster on a development laptop. Text, status, and the primary action render before optional art. Below-fold illustration is deferred, route-owned code/art stays bounded, and no new runtime, motion, image, chart, or component library is allowed. This release optimizes rendering, assets, CSS, and route chunks without changing frozen data or polling contracts.

Asset ceilings come from [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md), motion must follow [08 Interaction Motion Plan](./08_INTERACTION_MOTION_PLAN.md), user-critical routes are identified in [24 Interaction Matrix](./24_INTERACTION_MATRIX.md), and permanent release gates are in [26 UI Regression Plan](./26_UI_REGRESSION_PLAN.md). Budgets assume the shared ownership and responsive contracts in [02 Global Design System](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md), [05 Layout and Responsive](./05_LAYOUT_RESPONSIVE_PLAN.md), [06 Component Redesign](./06_COMPONENT_REDESIGN_PLAN.md), [09 Accessibility](./09_ACCESSIBILITY_PLAN.md), [20 Mobile Remediation](./20_MOBILE_REMEDIATION.md), and [21 Dark Mode Remediation](./21_DARK_MODE_REMEDIATION.md). The list-first and SMS delivery constraints are detailed in [16 Beneficiary Discovery](./16_BENEFICIARY_MAP_REDESIGN.md) and [18 SMS](./18_SMS_REDESIGN.md); [28 Implementation Order](./28_IMPLEMENTATION_ORDER.md) owns sequencing/frozen API-domain behavior and [30 Execution Order](./30_EXECUTION_ORDER.md) carries the exact polling exception forward. This plan tightens the earlier [Mobile Web Experience](../kisan-sahayak-transformation/10_MOBILE_WEB_EXPERIENCE.md) and [Testing Plan](../kisan-sahayak-transformation/22_TESTING_PLAN.md).

## Current-State Findings

- Vite already route-splits most authenticated pages with `React.lazy`; keep that foundation.
- `PublicServiceHub` is in the entry graph and renders several copies of the large inline `ServiceIllustration`. Inline SVG markup contributes to JavaScript parse/execute cost rather than an independently cached image budget.
- `main.tsx` globally imports `styles.css`, `portal.css`, and `design-system.css`. The current Playwright gate allows up to 180,000 decoded CSS bytes, but route-unused selectors still parse on every page.
- The current Playwright performance test runs only desktop Chromium, collects three samples, and gates LCP `<2.5 s`, CLS `<0.02`, INP `<200 ms`, TTFB `<800 ms`, decoded CSS `<180 KB`, and decoded JS `<600 KB`. It does not emulate a low-end CPU or Slow 4G and does not enforce route chunks, image bytes, request count, or idle polling.
- After authentication, `CitizenProvider` concurrently loads bootstrap/service requests, knowledge, geography, contacts, and resources even when the user only opens Home or Payments. The API clients, `CitizenContext`, and this catalog bootstrap are frozen for the remaster.
- Correct provider architecture: `LiveSmsProvider` is inside `BrowserRouter` but above `App`/`Routes`. It begins a `GET /v1/sms/live-feed` request plus the existing 1.5-second visible-tab interval across routes; `LiveSmsContext`, `useLiveSmsFeed`, API clients, provider placement, and cadence are frozen.
- The beneficiary pseudo-map is lazy, but the remaster no longer needs that chunk because the current fictional fixture will use a list-first hierarchy and HTML comparison bars.
- System fonts, no remote media, local deterministic routing fallback, and immutable Vite assets are strong constraints to retain.

## Reference Test Profile

Release measurements use the production Worker/static build, a cold browser profile, and no dev server/HMR.

| Dimension | Required profile |
|---|---|
| Device class | Android-class device with 2 GB RAM and four low-power CPU cores; CI proxy uses Chromium mobile viewport with 4× CPU slowdown |
| Viewport | `360 × 800` CSS px, DPR 2; repeat geometry checks at 320, 390, and 412 px |
| Network | Slow 4G: 1.6 Mbps down, 750 Kbps up, 150 ms added RTT, cold HTTP cache |
| Browser | Current stable Chromium; one real low-end Android smoke before release |
| Run method | Five cold runs per High-value route; report median and p75, discard no run without a recorded infrastructure reason |
| State | Fresh synthetic reviewer run for authenticated tests; deterministic fixture; no browser extensions |
| Background behavior | Visible tab for interactive metrics; a separate hidden-tab/polling assertion |

An additional non-blocking adverse smoke uses 400 Kbps down and 400 ms RTT to confirm text-first usability and error recovery. It does not raise the release budgets.

## User-Centred Timing Budgets

| Metric | Release budget | Measurement point |
|---|---:|---|
| TTFB | p75 ≤800 ms | Navigation response start |
| FCP | p75 ≤1.8 s | First meaningful text/surface |
| LCP | p75 ≤2.5 s | Text or reserved above-fold scene; optional below-fold art cannot become LCP late |
| CLS | max ≤0.02 per tested route | From navigation through primary interaction result |
| INP | p75 ≤200 ms | Search, filter, disclosure, drawer, workflow action |
| TBT | median ≤200 ms; no single app long task >50 ms | From navigation to 5 s after primary control ready |
| Primary control visible | p75 ≤2.0 s | Search/message/first route action in viewport |
| Primary control usable | p75 ≤2.5 s | Enabled, labelled, focusable, and responsive |
| Route transition feedback | ≤130 ms | Control acknowledgement after input |
| Cached route content ready | p75 ≤1.0 s | In-app navigation with shell/data cache warm |

If the backend exceeds its budget, the page must still render the shell, heading, safe loading copy, and a non-jumping reserved content region. Motion never conceals backend latency.

## Transfer Budgets

All transfer figures are production compressed bytes (Brotli where the deployment serves it, gzip in tooling fallback). Record decoded bytes separately because CSS parsing and JavaScript execution still operate on decoded content.

### Cold public and authenticated entries

| Entry | HTML | CSS | JavaScript | Eager art/icons | Total static transfer |
|---|---:|---:|---:|---:|---:|
| Public `/` | ≤15 KiB | ≤48 KiB | ≤180 KiB | ≤24 KiB (`brand-mark` + `service-guide`) | ≤267 KiB |
| Reviewer `/login` | ≤15 KiB | ≤48 KiB | ≤170 KiB | ≤18 KiB shared eager art (`brand-mark` ≤3 KiB + `service-guide` ≤15 KiB) | ≤251 KiB |
| Authenticated Home `/app` after login | ≤5 KiB additional | ≤4 KiB additional | ≤65 KiB additional | ≤20 KiB | ≤94 KiB additional |
| Direct authenticated High-value route with cold route chunks | Entry/shell reused | ≤8 KiB route CSS | ≤80 KiB route JS | ≤25 KiB route art | ≤113 KiB incremental |

Global decoded ceilings:

- all CSS active on one route: **≤180 KiB decoded**, matching the existing gate; target **≤150 KiB decoded** after legacy overlap removal;
- entry JavaScript: **≤500 KiB decoded** and **≤180 KiB compressed**;
- no single lazy route chunk: **>160 KiB decoded** or **>80 KiB compressed**;
- no source map, social preview, unused route art, or test fixture in production transfer.

### Warm-shell route increments

| Route family | Route JS | Route CSS | Route art | Incremental static total |
|---|---:|---:|---:|---:|
| Home | ≤45 KiB | ≤4 KiB | ≤20 KiB | ≤69 KiB |
| Payments | ≤65 KiB | ≤6 KiB | ≤20 KiB | ≤91 KiB |
| Recovery / case | ≤70 KiB | ≤6 KiB | ≤25 KiB including actor spots | ≤101 KiB |
| Services | ≤45 KiB | ≤5 KiB | ≤20 KiB visible-first-row cap | ≤70 KiB |
| Profile / correction | ≤55 KiB | ≤6 KiB | ≤18 KiB | ≤79 KiB |
| Registration / status | ≤60 KiB | ≤6 KiB | ≤20 KiB | ≤86 KiB |
| Grievance | ≤65 KiB | ≤6 KiB | ≤22 KiB | ≤93 KiB |
| Beneficiary | ≤45 KiB | ≤5 KiB | ≤14 KiB; no map chunk | ≤64 KiB |
| Help / contacts / resources | ≤55 KiB | ≤6 KiB | ≤18 KiB | ≤79 KiB |
| SMS / conversation | ≤70 KiB | ≤7 KiB | ≤20 KiB | ≤97 KiB |

These are per-route maxima, not a license to preload every route. Shared chunks count once, and a route budget report must show both shared and route-owned bytes.

## Illustration and Media Delivery

- Follow every per-asset ceiling in [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md).
- Public first viewport eagerly loads only `brand-mark` and `service-guide`. Do not preload service-card, comparison, SMS, trust, or footer art.
- Authenticated routes load one principal scene with their route chunk. Actor spots load only when corresponding recovery actors exist.
- Add explicit intrinsic dimensions/aspect ratio to every image host. The host remains stable before load and when the request fails.
- Below-fold art uses native lazy loading where external images are used, or an IntersectionObserver already expressible without a dependency. Text and controls must not wait for the observer.
- Do not hide eager downloads with `display:none`, CSS background images, off-screen positioning, or a carousel.
- `social-card` is metadata-only and must never be imported by React or CSS.
- No font files, video, animated image, WebGL/canvas, 3D, or remote stock asset.
- The list-first beneficiary experience loads semantic HTML/CSS bars. It does not import `SyntheticGeographyMap` or a replacement mapping library.

## CSS Budget and Architecture

- CSS remains in the three existing flat paths only: `apps/web/src/styles.css`, `apps/web/src/portal.css`, and `apps/web/src/design-system.css`. Do not create nested route/component stylesheets, a generated CSS entry, or a fourth stylesheet.
- Converge remastered timing and component values in `apps/web/src/design-system.css`.
- Remove superseded selectors only during implementation after visual/functional coverage exists. This plan does not authorize unrelated CSS cleanup.
- Use CSS custom properties and shared component rules instead of duplicating light/dark blocks.
- Theme changes must not download another stylesheet or image set.
- Do not use `transition: all`, large filters, animated gradients, backdrop filters on scrolling content, or expensive full-page shadows.
- Critical first-viewport and route structure must remain available from those flat CSS files; route budgets report the selectors attributable to each route without inventing nested CSS paths.
- Build output records compressed and decoded CSS; crossing either budget fails even when the other passes.

## JavaScript and Main-Thread Budget

- Add no library. Continue with React, React Router, Lucide, browser APIs, and existing utilities.
- Do not add a chart package for beneficiary comparison bars; use semantic HTML and CSS.
- Do not add an animation package; use the three CSS motion tokens in [08 Interaction Motion Plan](./08_INTERACTION_MOTION_PLAN.md).
- Replace generic all-asset inline SVG rendering with route-owned optimized assets so unused path markup is not parsed as JavaScript.
- Keep catalog filtering, hierarchy filtering, and status formatting linear over the small fixture; memoize only where measurement shows repeat work.
- Avoid remounting the application shell or whole route when a live feed, filter, theme, or language value changes.
- Do not render hidden map/list duplicates, all closed FAQ bodies, or all route illustrations in the DOM.
- A user action may schedule at most one state transition and one required request chain; deduplicate double submissions and stale responses.
- Production long tasks >50 ms are release defects on the reference profile.

## Route Data and Request Budgets

| Surface | Allowed requests before primary interaction | Deferred/on-demand requests | Payload ceiling (compressed JSON) |
|---|---|---|---:|
| Public | Existing app/provider startup, including the frozen live-feed request behavior | Static/redacted citizen-safe SMS preview remains the visible public treatment | Record actual feed bytes separately; do not hide them from entry totals |
| Home | Frozen account/service-request + knowledge/geography/contacts/resources catalog bootstrap; existing global live-feed behavior | User-triggered mutations only | 45 KiB combined account/request target; catalog/feed reported separately |
| Payments | Reuse account; at most one active-case read if recovery context exists | Diagnosis/mutations only after user action | 45 KiB account/case each |
| Recovery | One case read + one session read when directly addressed | Mutations and packet only on explicit action | 45 KiB case; 24 KiB session; 20 KiB packet |
| Services | Reuse frozen bootstrap catalogs; existing global live-feed behavior remains | Destination mutations only after navigation/action | Record inherited catalog/feed requests |
| Profile / Registration / Grievance / Manage | Reuse account/request cache | Create/transition request on explicit workflow action | 20 KiB per request response |
| Beneficiary | Reuse frozen geography catalog from bootstrap | None for local drill-down | 30 KiB geography catalog |
| Help | Reuse frozen knowledge/contacts/resources catalogs from bootstrap | External link only after explicit activation | 35 KiB each catalog |
| SMS / reviewer diagnostics | Existing provider feed plus session/case when simulator starts | Existing 1.5-second visible-tab poll; mutations after send | 24 KiB feed response |

General rules:

- Preserve current knowledge, geography, contacts, and resources bootstrap behavior for this remaster; measure and report its cost.
- Reuse the immutable fixture catalogs already held for the reviewer run on back navigation.
- Never prefetch a mutation endpoint.
- Cancel or ignore stale route/search responses after navigation or a newer request.
- Avoid serial request waterfalls where independent data is genuinely required; do not parallel-fetch unrelated route data.
- A failed optional catalog must not invalidate the account/status already loaded.

## Frozen Data and Polling Contract

For this remaster, API clients, `CitizenContext`, `LiveSmsContext`, `useLiveSmsFeed`, catalog bootstrap, provider placement, and the 1.5-second polling cadence are frozen. `LiveSmsProvider` remains inside `BrowserRouter` and above `App`/`Routes`.

1. Preserve the existing global visible-tab live-feed request and 1.5-second interval behavior.
2. Preserve the existing visibility, manual refresh, stale, unavailable, and successful-feed behavior.
3. A background response must not steal focus, reset scroll, restart animation, produce a passive reveal, or remount the transcript.
4. Performance reports must count `/v1/sms/live-feed` requests and bytes on every measured route, including Public and non-SMS routes. The known off-route request cost is explicit evidence, not a hidden exception.
5. Route-owned catalog fetching and zero off-route polling remain desirable deferred follow-ups, but they require a separately approved architecture change and are not release gates for this remaster.
6. Do not add or change backend endpoints, payloads, context contracts, cadence, delivery labels, or SMS state transitions to improve a score.

## Caching and Resilience

- Serve hashed static assets with long-lived immutable caching; keep HTML revalidatable.
- Reuse route chunks and art on back/forward navigation.
- Preserve complete text UI if images are disabled, delayed, 404, or blocked by data saver.
- A request timeout yields a specific error and retry, not an indefinite spinner.
- Keep last confirmed state visible during retry and label stale live data; do not replace it with a blank shell.
- Data-saver or constrained connections may skip speculative prefetch and below-fold art entirely.
- Do not use service-worker complexity solely for this remaster.

## Measurement Plan

### Local implementation loop

1. Build production assets.
2. Record compressed and decoded size by entry, shared chunk, route chunk, CSS, and art.
3. Run the reference profile through Public, Login, Home, Payments, Recovery, and SMS.
4. Capture navigation/resource timing, FCP, LCP, CLS, INP, TBT/long tasks, request count, transferred bytes, and primary-control readiness.
5. Inspect the network log for unrelated route chunks, hidden art, duplicate catalog requests, and the measured known off-route live-feed polling cost.

### Automated gates

- Extend the existing Playwright performance coverage using Chromium/Playwright/CDP capabilities already installed; add no package.
- Keep three fast unthrottled samples for regression diagnosis and add five throttled samples for High-value release data.
- Add per-route static-byte and request-count assertions.
- Add an idle-network observation: spend at least 6.5 seconds on representative routes, count `/v1/sms/live-feed` requests/bytes, and record the known 1.5-second off-route cost without failing the release solely because the frozen behavior exists.
- Assert that polling remains at the frozen cadence/visibility behavior and does not multiply, remount UI, restart motion, or steal focus. Zero off-route polling and route-exit stop are deferred architecture checks, not release gates.
- Add a blocked-image run proving heading, primary action, status, and layout remain usable.
- Store traces and build-size reports only on failure or release-candidate runs.

## Release Gates

Release is blocked when any of the following occurs:

- a High-value route exceeds a transfer, route-chunk, CSS, timing, long-task, or Core Web Vital budget;
- Public or Home downloads below-fold/remotely unrelated illustration before it is needed;
- the beneficiary route downloads map code or a mapping library;
- a new runtime library is added for motion, images, charts, layout, or UI;
- text/primary action waits for optional art;
- an image or dynamic result causes CLS above 0.02;
- reduced motion causes a slower or less complete path;
- the performance test passes only by masking content, removing accessibility semantics, or weakening a budget.

Existing catalog bootstrap and global 1.5-second live-feed polling do not independently fail this remaster release. Their request counts and transfer cost must be recorded in the release report. A regression that increases cadence, duplicates poll owners, changes frozen contracts, causes UI remount/focus theft, or conceals the cost is release blocking. Route-owned catalog fetching and zero off-route polling remain deferred follow-ups.

If a budget must change, update this plan and [26 UI Regression Plan](./26_UI_REGRESSION_PLAN.md) in a reviewed decision before implementation merges; do not silently raise assertions.
