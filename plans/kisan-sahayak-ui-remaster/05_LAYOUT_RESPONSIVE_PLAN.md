# Layout and Responsive Plan

Status: implementation plan only  
Scope: active web route graph and every stylesheet loaded by `apps/web/src/main.tsx`  
Primary goal: preserve all current behavior while replacing viewport-specific patches with a mobile-first, zoom-safe layout system

## 1. Audited surface

`apps/web/src/App.tsx:102-136` is the source of truth for active routes. The active UI includes:

- public shell: `/`, `/about-safety`, `/login`, and the `*` not-found route;
- authenticated citizen shell: `/app`, `/payments`, `/services`, `/profile`, `/profile/:kind`, `/grievances`, `/registration`, `/registration/status`, `/beneficiaries`, `/ekyc`, `/help`, `/help/contacts`, `/resources`, `/resources/pm-kmy`, `/manage`, `/manage/:action`, `/manage/revocation-status`, `/sms`, and `/conversation`;
- recovery and reviewer surfaces: `/recovery`, `/case/:caseAlias`, `/case/:caseAlias/sms`, `/case/:caseAlias/packet`, `/internal/reviewer`, plus `/demo` and `/reviewer` redirects.

The active shared component set is `AppShell`, `Shared`, `PortalShared`, `ServiceIllustration`, `SyntheticServiceFlow`, `SmsSimulator`, `LiveSmsMirror`, `LiveSmsRouteBridge`, `CaseWorkspace`, `SyntheticGeographyMap`, `ThemeToggle`, and `LanguageToggle`.

The CSS cascade is significant:

1. `apps/web/src/styles.css`
2. `apps/web/src/portal.css`
3. `apps/web/src/design-system.css`

That flat path order is established at `apps/web/src/main.tsx:10-12`. Keep CSS ownership at these existing flat `apps/web/src/*.css` paths: do not create route CSS folders, nested replacement stylesheets, or a fourth corrective stylesheet. A later override can hide a brittle earlier rule without removing its maintenance risk, so the remaster must consolidate ownership in place.

`PublicSite.tsx`, `DashboardPages.tsx`, `PublicInteraction.tsx`, and `DependencyGraph.tsx` are not imported by the active route graph. They were checked for reachability and are excluded from route acceptance tests unless they are made active in a separate change.

## 2. Canonical responsive contract

### 2.1 Global viewport breakpoints

Use only the following global layout thresholds. Author base styles first and add `min-width` enhancements.

| Token | CSS condition | Intended change |
| --- | --- | --- |
| compact | default, below `48rem` | One-column source order, drawer plus bottom navigation, full-width critical actions |
| medium | `@media (min-width: 48rem)` / 768 CSS px at a 16 px root | Tablet spacing, selected two-column groups, wider dialogs; still no desktop sidebar |
| wide | `@media (min-width: 64rem)` / 1024 CSS px | Desktop citizen sidebar, desktop page gutters, eligible sticky asides |
| expansive | `@media (min-width: 80rem)` / 1280 CSS px | Full public navigation after its content also fits, three-column card families, larger whitespace |
| verification only | 1440 CSS px and above | Verify max-line length, max-content width, art balance, and no excessive whitespace; do not add a 1440-only breakpoint without measured need |

Do not recreate the current `380`, `390`, `540`, `640`, `700`, `760`, `900`, `1000`, or `1100` px layout breakpoints found in `styles.css:3265-3759`, `portal.css:591-619,2729-2749`, and `design-system.css:4798-5568`. Component density may change through container queries, not new one-off viewport queries.

Breakpoints are in `rem` so browser text-size changes trigger reflow earlier. “768/1024/1280” describes their normal 16 px-root equivalents, not permission to duplicate them as px queries.

Verification uses `360`, `375`, `390`, `412`, `768`, `1024`, `1280`, and `1440+` CSS px. In addition, `320×568` is a supported geometry and accessibility stress case, not an unsupported edge or a performance baseline. `360×800` is the canonical mobile performance reference viewport.

### 2.2 Named container thresholds

Use named inline-size containers where the component, not the viewport, determines fit. These are the only component thresholds:

| Threshold | Query | Meaning |
| --- | --- | --- |
| compact container | default, below `30rem` | Stack all content; no side-by-side label/value assumptions |
| comfortable container | `@container <name> (min-width: 30rem)` | Two short controls or summary facts may share a row |
| split container | `@container <name> (min-width: 42rem)` | Content plus compact visual/action rail may split |
| expansive container | `@container <name> (min-width: 60rem)` | Three-card grids, main/aside layouts, and horizontal progress may be used |

Required names and ownership:

- `public-nav`: the inner public header; full links are allowed only when this container is at least `60rem`;
- `page-region`: each routed page root inside `.app-main`; controls page header and main/aside composition;
- `card-grid`: service, resource, help, grievance, and manage-benefit collections;
- `flow-region`: guided forms, payment progress, registration roadmap, recovery details, and CTA groups;
- `sms-region`: simulator/live-mirror composition;
- `coverage-region`: Coverage Explorer hierarchy, summary, filters, and result list.

Container names must be explicit (`container: page-region / inline-size`, for example). A component may query only its nearest named owner. Avoid accidental behavior changes caused by an unrelated wrapper becoming a container.

### 2.3 Mobile-first fallback

The no-query fallback must be complete and usable:

- semantic DOM order is the visual order;
- all page, panel, card, form, and CTA layouts are one column;
- `min-inline-size: 0` is applied to every grid/flex child that may contain translated text;
- controls and critical CTAs use `inline-size: 100%` when the container is below `30rem`;
- text and status labels wrap; only machine identifiers may use controlled `overflow-wrap: anywhere`;
- illustrations remain in flow and never create horizontal overflow;
- no content requires hover, a map, a sticky aside, or a second axis of scrolling;
- browser zoom and text-only zoom must not depend on the initial viewport meta scale.
- all surfaces are static at rest; motion is reserved for user-action, route, and result transitions and never runs merely to decorate an idle layout.

## 3. Shell architecture

### 3.1 Authenticated application shell

Below `64rem`:

- hide the desktop sidebar from layout and accessibility trees when closed;
- provide a modal navigation drawer opened by the menu button;
- retain the five-destination bottom navigation for Home, Payments, Services, Help, and Profile;
- expose Recovery, Manage benefits, SMS, Safety, sign-out, and project website in the drawer;
- reserve bottom padding equal to bottom-nav block size plus `env(safe-area-inset-bottom)`;
- close the drawer on route change, Escape, backdrop activation, or explicit close;
- trap focus while open, mark the rest of the shell inert, and restore focus to the opener.

At `64rem` and above:

- use `--app-sidebar-width: clamp(13.5rem, 16vw, 14.75rem)`;
- use `grid-template-columns: var(--app-sidebar-width) minmax(0, 1fr)`;
- show the persistent sidebar and remove the drawer toggle, backdrop, modal behavior, and bottom navigation;
- keep the sidebar within `13.5–14.75rem` at every desktop width;
- make the sidebar independently scrollable only when its content exceeds the available block size.

The present shell changes at 900 px (`styles.css:3385-3418`; `design-system.css:4909-5000`) and fixes the desktop width to `14.75rem` (`design-system.css:1987-1994`). Move the single shell transition to `64rem`.

### 3.2 Public navigation

The public header must render its menu-button pattern by default and through the 768 and 1024 checks. Reveal the inline link set only when both conditions are true:

1. viewport is at least `80rem`; and
2. the named `public-nav` container is at least `60rem`.

This “menu until enough space” rule prevents English from barely fitting while Hindi, Hinglish, 200% text, language selection, or theme controls collide. The current fixed switch at 900 px (`PublicServiceHub.tsx:76-91`; `design-system.css:4836-4885`) must be replaced by a shared navigation state contract using the canonical threshold.

Below `80rem`, the public menu is a modal top sheet, not a disclosure popover or desktop link row positioned offscreen. It has a visible, programmatically labelled close control; moves focus inside on open; traps focus; makes the page background inert; closes on Escape, explicit close, route selection, or permitted backdrop activation; and returns focus to its opener when the opener still exists. Its body is independently scrollable within safe-area-aware `100dvh` bounds. At `80rem+`, modal behavior is removed only when the `public-nav` container also reaches `60rem` and the inline links fit.

### 3.3 Safe areas and viewport units

Apply safe-area padding at the owning fixed/sticky surface:

- top header and drawer: `max(layout-padding, env(safe-area-inset-top))`;
- drawer inline edges: `env(safe-area-inset-left/right)`;
- bottom nav and any mobile action bar: `max(layout-padding, env(safe-area-inset-bottom))`;
- toast: safe-area-aware inset on all four edges.

Use `min-block-size: 100svh` for page-level minimums. Use `100dvh` only for the open drawer, where reacting to the mobile browser chrome is desirable; keep `100vh` solely as a legacy fallback before the modern declaration.

Never put safe-area padding on both the shell and child CTA. Define one owner to avoid double padding.

### 3.4 Short-viewport behavior

Add a height capability query, not another width breakpoint:

```css
@media (max-height: 38rem) {
  /* reduce nonessential sticky behavior, never text or targets */
}
```

For short viewports:

- the public header remains sticky only if it leaves at least 20rem of content viewport; otherwise it becomes static after initial scroll;
- drawer header and close control remain visible, while drawer navigation/body scrolls;
- desktop sidebar keeps one scroll container and does not pin its status/footer over links;
- page asides become static even at desktop widths;
- illustrations cap at `min(24svh, 9rem)` and may be omitted only when decorative;
- SMS composer remains reachable; conversation history uses a bounded region of at least 10rem and at most `40dvh`;
- do not sticky-pin form CTAs, error summaries, or recovery controls over content;
- bottom navigation stays available and content padding accounts for it.

Also test landscape `844×390` and `915×412` as height-stress cases even though the required width matrix is portrait-oriented.

## 4. Core layout algorithms

### Public hub

- Base: copy, search, result, CTA, then illustration/status scene in source order.
- `42rem` hero container: optional two-column copy/scene split only if both columns remain at least 20rem.
- `60rem` card-grid container: three service cards; below it use one or two with `auto-fit`.
- Snapshot, trust, help, and SMS stories split only at their own `60rem` container.
- Public navigation remains a menu until the rule in section 3.2 passes.

### Citizen page

- `.app-main` owns a `page-region` container and readable max widths, not each page.
- `ServicePageHeader` is copy-first. At `42rem`, a compact illustration can occupy the second column.
- `ServicePageLayout` adds its related-guidance aside only at `60rem`; the aside is sticky only at viewport `64rem+`, container `60rem+`, and non-short height.
- Card grids use `repeat(auto-fit, minmax(min(100%, <card-min>), 1fr))`, with the min selected by card type.

### Forms and progress

- Guided form fields stay one column at every width unless a specific field group is demonstrably parallel and independent.
- Review details can become two columns at `42rem`.
- Progress is a vertical ordered list below `42rem`; horizontal progress is permitted at `42rem+` only when all translated labels fit at 200% text.
- CTA order is DOM order: Back/Change, then Continue/Submit. Do not use `column-reverse`.

### SMS

- Base: simulator header, phone/conversation, quick actions, language/restart.
- At `42rem` in `sms-region`, simulator and supporting actions may split; never require a 24rem phone column.
- Message history is the only intentional nested vertical scroll region, is keyboard focusable and labelled, and must expose start/end without trapping wheel or touch scroll.
- Citizen surfaces expose only safe transport availability/context and conversation state. They do not render raw provider, processing-stage, timestamp, confidence, or event diagnostics at any width.
- Raw diagnostic panels may use a side rail only inside `/internal/reviewer`, at `sms-region >=42rem`; compact reviewer layouts stack them without horizontal scrolling.

### Recovery

- Task title/status/toggle stack below `30rem`, split at `30rem`, and reserve the third column only at `42rem`.
- Action guide, safety, and “what happens next” remain in reading order.
- Primary action follows the explanation and is never displaced by equal-height card rules.

### Coverage Explorer

Replace the active `SyntheticGeographyMap` option with the list-first Coverage Explorer described in `06_COMPONENT_REDESIGN_PLAN.md`.

- The hierarchy, breadcrumbs, search, aggregate summary, and list are the canonical experience.
- Do not draw or imply a geographic India silhouette.
- An optional non-geographic coverage comparison may use bars or a simple table/list, but it must never be required for selection.
- Preserve the current fictional data, hierarchy traversal, search, suppression threshold, and aggregate counts.
- `ServiceIllustration` is transitional current-state code only. Final route visuals, including the coverage-hierarchy asset, are route-owned by `07_ILLUSTRATION_ASSET_PLAN.md` and must obey these intrinsic sizing/reflow rules.

## 5. Fixed-dimension forensic ledger

The recommendations below describe target rules, not edits in this documentation task.

| AREA / EXACT SELECTOR AND SOURCE | CURRENT RULE | PROBLEM | RECOMMENDED RULE | RATIONALE |
| --- | --- | --- | --- | --- |
| Root floor — `html`, `body`; `styles.css:124-132`, `design-system.css:225-236` | `min-width: 320px`; global `overflow-x: clip` | A width floor plus clipping can hide the component that actually overflows at 400% zoom. | Remove the body width floor; keep `max-inline-size:100%`; fix overflow at the component. | WCAG reflow is validated at 320 CSS px equivalent without concealing content. |
| Public page — `.public-site`; `styles.css:553-556`, `design-system.css:957-961` | Earlier `overflow: clip`, later `overflow: visible`; `min-height:100vh` | Conflicting ownership makes the final result import-order dependent; `vh` is unstable on mobile. | One rule: `min-block-size:100svh; overflow:visible`. | Stable browser-chrome behavior and no hidden focus ring. |
| Public header — `.public-nav__inner`; `styles.css:568-580`, `design-system.css:964-983` | Fixed 72/68 px-ish header with flex links/tools and ad hoc margins. | Translation and zoom can force collisions before the 900 px switch. | Container-name `public-nav`; menu fallback; inline links only at container `60rem` plus viewport `80rem`. | Fit follows actual content, not English at one viewport. |
| Public menu — `.public-nav nav`; `styles.css:3305-3319`, `design-system.css:4854-4870` | Absolutely/fixed positioned panel; `max-height:calc(100vh - 5.5rem)`; right/left hard insets. | `100vh` and fixed offsets fail safe areas/short viewports; two definitions compete, and the current panel does not provide the required modal isolation. | Below `80rem`, use a fixed modal top sheet with a labelled close control, focus trap, inert background, Escape/route dismissal, focus return, safe-area insets, `max-block-size:calc(100dvh - ...)`, and `overflow:auto`. | Keeps every link reachable and the background unavailable while the compact menu is open. |
| Hero grid — `.portal-hero__grid`; `portal.css:49-56`, `design-system.css:1028-1032` | Second column minimum changes from 340 px to `21rem`; viewport collapse at 900 px. | Fixed minimum and noncanonical switch couple component fit to viewport. | Base one column; `@container page-region (min-width:42rem)` split with `minmax(min(100%,20rem),.96fr)`. | The hero adapts in nested/zoomed contexts. |
| Hero art — `.hero-service-scene`; `design-system.css:1198-1211,4891-4894,5077-5091` | `min-height:29rem`, then 25rem, then zero; status absolutely placed with `right:-1rem`, later static with `margin-top:-.5rem`. | Three height modes, an out-of-bounds panel, and negative overlap are fragile at 200/400% zoom. | Content-driven block size; status in normal grid flow below `42rem`, overlay only at larger container with nonnegative inset and no negative margin. | Avoids clipping, overlap, and unexpected reading order. |
| Service cards — `.portal-service-card`; `portal.css:310-327`, `design-system.css:1295-1333,5093-5104` | `min-height:22rem`; fixed 10/9rem visual rows; equal grid rows. | Long Hindi/status copy can overflow or create empty space. | `min-block-size:0`; intrinsic rows `auto 1fr auto`; visual uses `aspect-ratio` plus bounded max block size. | Equal visual rhythm without fixed text height. |
| Snapshot split — `.portal-snapshot__grid`; `design-system.css:1409-1414,4798-4807` | `minmax(30rem,1.2fr)` until a 1100 px collapse. | A 30rem second column can squeeze copy; switch is noncanonical. | Base stack; split only at named container `60rem`. | Component width, translation, and zoom determine fit. |
| Snapshot journey — `.snapshot-journey`; `design-system.css:1484-1526,5114-5143` | Five equal columns with an absolutely positioned connector; mobile override at 760 px. | Labels are constrained and connector geometry is tied to fixed circles. | Vertical ordered list by default; horizontal only at `flow-region >=42rem`; connector uses logical properties. | Reflows before labels collide and preserves order. |
| Footer grid — `.public-footer__grid`; `design-system.css:1891-1933,4900-4906,5513-5524` | Four columns, then two at 900, one at 540. | Noncanonical thresholds and 36 px link heights (`:1915-1920`) weaken touch use. | One column; two at card-grid `30rem`; four at `60rem`; links target at least 44 px. | Predictable container behavior and product-level target sizing. |
| Desktop app shell — `.app-shell`; `styles.css:1812-1817,3279-3281`, `design-system.css:1986-1994` | 218 px, then 200 px, finally fixed `14.75rem`; switches to mobile at 900 px. | Three widths and wrong breakpoint create a compressed 901–1023 px desktop mode. | At `64rem+`, `clamp(13.5rem,16vw,14.75rem)`; below use drawer/bottom nav. | Meets the mandated desktop range and protects tablet widths. |
| Sidebar height — `.app-sidebar`; `styles.css:1819-1830`, `design-system.css:1992-2002,4913-4923` | `height:100vh`; mobile `height:100dvh`; vertical overflow. | Desktop mobile-browser chrome and short landscape can hide footer controls. | `block-size:100svh` desktop; `100dvh` drawer with `100vh` fallback; one internal scroll body and safe-area padding. | Sign-out and navigation stay reachable. |
| Sidebar offscreen state — `.app-sidebar`; `styles.css:3389-3399`, `design-system.css:4913-4928` | Competing `left:-270px` and `transform:translateX(-105%)`. | Mixed positioning strategies cause transition/cascade bugs and can leave focusable offscreen content. | Transform-only drawer controlled with `hidden`/`inert`/dialog state; no negative `left`. | One visual and accessibility state machine. |
| Mobile toggle — `.app-shell__mobile-toggle`; `styles.css:3401-3414`, `design-system.css:4930-4937` | Fixed at hard-coded top/left, no safe-area offset. | Can collide with a notch/system inset and topbar text. | Logical safe-area inset: `inset-block-start:max(.75rem,env(safe-area-inset-top))`. | Reliable placement on cutout devices. |
| Bottom nav — `.mobile-bottom-nav`; `design-system.css:4947-4999,5594-5600` | Five equal columns, fixed position, font shrinks to `.61rem` under 380 px. | Text reduction is used to solve fit; long translations may clip or become hard to read. | Keep readable text; allow two-line labels; each item min 44 px high; use safe-area padding; expose desktop shell at 64rem. | Preserves five actions and target size without microcopy. |
| Page header — `.service-page-header`; `design-system.css:2175-2242,5162-5182` | `minmax(10rem,.34fr)` visual; mobile art `max-height:7.5/6.5rem` with `overflow:hidden` and forced order. | Informative art can be cropped; CSS order can diverge from DOM order. | Copy-first DOM and visual order; art in flow; compact aspect-ratio slot; hide only decorative art with semantics unchanged. | Reading/focus order stays predictable. |
| Main/aside — `.service-page-layout--with-aside`, `.__aside`; `portal.css:763-783`, `design-system.css:2244-2259,4813-4821` | 260–340/16–19rem aside; sticky at 88/5.5rem; collapses at 1100 px. | Fixed viewport switch ignores available page container and short height. | Base stack; split at `page-region >=60rem`; sticky only at viewport `64rem+` and height above 38rem. | No squashed main column or trapped aside. |
| Home grid — `.citizen-home__grid`; `portal.css:1235-1241`, `design-system.css:2673-2675,5002-5004` | Aside minimum 300 px/17rem; collapse at 900 px. | At 901–1023 px the shell and aside compete for width. | Base stack; split at `page-region >=60rem`, which occurs only when content truly fits. | Eliminates the compressed tablet gap. |
| Home service cards — `.home-service-card`; `design-system.css:2708-2725,5424-5426` | `min-height:20rem`; fixed 9rem visual row. | Copy and translated labels can force overflow or excess whitespace. | Intrinsic rows and bounded `aspect-ratio`; no text-dependent min height. | Content owns height. |
| Catalog cards — `.complete-service-grid > a`; `portal.css:1458-1480`, `design-system.css:2853-2875,5301-5308` | Earlier 250 px, later `27rem`, then zero at 760 px. | Large discontinuity and equal-height assumption. | Auto-fit grid; intrinsic card height; align CTA with grid/flex only when content fits. | Smooth responsive behavior without route-specific override. |
| Status labels — `.label-chip`; `styles.css:343-358`, `design-system.css:347-352` | Earlier `white-space:nowrap`; later `white-space:normal`; special 390 px repair. | Primitive behavior depends on cascade and one narrow patch. | Badge primitive owns `white-space:normal; max-inline-size:100%; overflow-wrap:anywhere` from base. | Every width/language works without a 390 px exception. |
| Progress — `.payments-page .portal-progress-steps`; `design-system.css:3005-3051,5209-5234` | Five horizontal columns until 760 px; absolutely positioned connectors. | Breakpoint is noncanonical; 200% text can collide well before it. | Vertical base; horizontal at `flow-region >=42rem` only after zoom test; connectors decorative. | Status remains understandable without geometry. |
| Installment history — `.installment-history::before`; `design-system.css:3081-3112` | Absolute 3 px timeline at fixed `left:1.38rem`; cards use three columns. | Marker can misalign after text/target-size changes; narrow status squeezes copy. | Two-column marker/content base; status moves below content; connector tied to marker track with logical inset. | Robust translated and RTL-adjacent geometry. |
| Recovery header — `.recovery-card__header`; `design-system.css:3285-3315,5284-5290` | Three columns, then two; action group moves by grid line. | Long status/toggle content can squeeze the title at intermediate widths. | Stack base; `30rem` marker/title plus actions row; `42rem` optional third action column. | Title always receives priority. |
| Recovery details — `.recovery-details`; `styles.css:2818-2830`, `design-system.css:3355-3375,5293-5299` | Earlier fixed 155 px labels; later two card columns; mobile overrides differ. | Competing mental models and fixed labels produce awkward wrap. | Single definition: one column base, two detail cards at container `30rem`, wide items span all. | Consistent details at route, embedded, and zoom sizes. |
| Recovery footer — `.recovery-card__footer > small`; `design-system.css:3422-3433` | Help text `flex:1 1 16rem` beside actions. | CTA can be squeezed or detached from explanation. | Stack base; actions first in intended DOM order, explanation full row; cluster only at `42rem`. | Clear action association and target width. |
| Form actions — `.flow-actions`; `portal.css:1898-1903,2894-2903` | At 760 px `flex-direction:column-reverse`. | Visual order reverses DOM/tab order, confusing keyboard and screen-reader users. | DOM order equals visual order; `flex-direction:column`; full-width mobile, inline at container `30rem`. | Meets meaningful sequence and predictable keyboard order. |
| Guided progress — `.synthetic-service-flow > .portal-progress-steps`; `design-system.css:3490-3529,5236-5245,5488-5502` | Four, then two, then one columns across 760/540 px with fixed 6.6/5.5rem heights. | Many mode switches and fixed heights break translated labels. | Vertical base; horizontal only at `flow-region >=42rem`; no fixed block size. | One responsive model for all guided services. |
| Registration roadmap — `.registration-roadmap`; `design-system.css:3891-3923,5270-5278` | Five equal columns with `min-height:6.5rem`, then one at 760 px. | Five translated labels do not safely fit at tablet/zoom widths. | Vertical base; at `42rem` use an auto-fit list with min 10rem; preserve ordered semantics. | Reflows based on content rather than step count. |
| Grievance choices — `.grievance-category-grid`; `design-system.css:3940-4000,4823-4825,5280-5282,5476-5482` | Five → three → two → one columns at 1100/760/540; cards `min-height:10.5rem`; selected icon absolute. | Four breakpoints and absolute adornment complicate zoom and long labels. | `card-grid` auto-fit with min `min(100%,11rem)`; no min height; selected icon in normal grid area. | One component rule handles every route width/language. |
| Geographic visual — `.synthetic-geography-map`; `design-system.css:4115-4248,5336-5338,5527-5539` | Hidden overflow; SVG min-height 20/15rem; transformed regions; India-like silhouette. | Fixed SVG space, transform/focus complexity, and geographic implication add no selection value. | Remove from active route; use list-first Coverage Explorer with optional non-geographic comparison. | Better semantics, mobile efficiency, and no misleading India map. |
| Resource cards — `.resource-grid article::before` and `article > header`; `design-system.css:4342-4368` | 5.5rem decorative block uses negative outer margins and header `margin-top:-4.7rem`; card clips overflow. | Zoom/translation can overlap or clip focus/content. | Explicit visual/header/content grid rows; no negative margins; visible focus overflow. | Stable card structure and focus indicators. |
| SMS workspace — `.sms-access-simulator .sms-simulator`; `design-system.css:4468-4487,5006-5021` | Two columns with 18–24rem phone minimum until 900 px. | Noncanonical switch and large minimum squeeze support content. | Base one column; split at named `sms-region >=42rem`; phone max 25rem, no minimum column. | Adapts to actual panel width. |
| Phone shell/history — `.phone-shell`, `.message-log`; `styles.css:2072-2154,3679-3687`, `design-system.css:4489-4525,5327-5334` | Shell min-height 590/520 px; history 420/350 px, later `min-height:17rem; height:min(22rem,48vh)`, then fixed 20rem. | Multiple fixed heights fail short viewports and can create nested scroll traps. | Shell content-driven; log `min-block-size:10rem; block-size:clamp(12rem,40dvh,22rem)`; no mobile fixed override. | Composer remains visible while history is usable. |
| SMS bubbles — `.message-bubble`; `styles.css:2171-2189`, `design-system.css:4528-4546` | `max-width:88/86%`; pre-wrap text. | Long unbroken tokens can still widen nested content. | `max-inline-size:min(86%,36ch); overflow-wrap:anywhere`; preserve `white-space:pre-wrap`. | Readable line lengths and no horizontal scroll. |
| Live mirror — `.live-mirror-grid`; `styles.css:1256-1269` | Second column minimum 220 px; both panels min-height 250 px. | Fixed side rail and equal minimums waste mobile/short-height space. | One column base; split at `sms-region >=42rem`; intrinsic heights. | Stages follow conversation without forced blank space. |
| Login — `.reviewer-access__main`; `styles.css:1722-1731`, `design-system.css:4715-4719,5314-5325` | `min-height:calc(100vh - 90px)` and 320/20rem form minimum; collapse at 760 px. | `vh` and fixed form minimum can overflow at 400% zoom. | One-column base; `min-block-size:auto`; split at `page-region >=60rem`; form `min-inline-size:0`. | Login remains operable at zoom and short heights. |
| Toast — `.error-toast`; `styles.css:3227-3243,3752-3756` | Fixed bottom/right, width based on `100vw`; no bottom-nav or safe-area allowance. | Can cover bottom navigation/CTA and sit under device insets. | Safe-area logical insets; offset above bottom nav; `max-inline-size:min(28rem,calc(100% - gutters))`; max block size with overflow. | Error and recovery actions remain reachable. |
| Not found/loading — `.not-found`, `.route-loading`; `styles.css:3165-3193` | `min-height:100vh`; centered content. | Mobile browser chrome can crop vertically centered actions. | `min-block-size:100svh`; safe-area padding; start alignment on short viewports. | Complete state remains visible and scrollable. |

Decorative fixed dimensions such as icon circles may remain when their parent can shrink and the icon does not carry text. Every retained fixed dimension must be classified as iconography, border/connector, or a tested touch target—not a content box.

## 6. Width verification matrix

All active routes and state branches must be checked at:

- 360 px: minimum product-supported phone width; no horizontal document scrolling;
- 375 px: compact iPhone-class width;
- 390 px: long-label and safe-area phone;
- 412 px: wider Android-class phone;
- 768 px: medium threshold, no desktop sidebar, drawer plus bottom nav;
- 1024 px: wide threshold, sidebar appears at `13.5rem` minimum;
- 1280 px: expansive threshold; public inline navigation may appear only if its container fit test passes;
- 1440 px and above: content maxima, sidebar cap `14.75rem`, reading length, art scale, and whitespace verification.

At every width repeat:

- default and 200% browser zoom;
- 400% zoom or an equivalent 320 CSS px reflow viewport;
- English, हिन्दी, and Hinglish;
- light, dark, system, forced colors, and reduced motion where supported;
- short-height check for all fixed/sticky shell surfaces.

## 7. Implementation sequence

1. Consolidate tokens, global breakpoints, logical properties, safe-area variables, and root overflow behavior.
2. Rebuild the public and authenticated shells at 64/80rem rules.
3. Add named containers and convert page header/main-aside composition.
4. Convert grids, progress, forms, and CTA groups to intrinsic mobile-first layouts.
5. Remediate SMS and recovery nested layouts.
6. Replace the map route with Coverage Explorer.
7. Remove superseded selectors and all noncanonical layout media queries.
8. Run the route/width/accessibility matrices in `09_ACCESSIBILITY_PLAN.md` and `20_MOBILE_REMEDIATION.md`.

## 8. Layout definition of done

- Only 48rem, 64rem, and 80rem global width breakpoints govern active UI layout.
- Only 30rem, 42rem, and 60rem named container thresholds govern component composition.
- The desktop sidebar exists only at 1024+ and stays within 13.5–14.75rem.
- Drawer and bottom navigation provide equivalent navigation below 1024.
- Public navigation remains a menu until its content genuinely fits.
- Every required width has no accidental horizontal document scroll.
- Sticky/fixed surfaces respect safe areas, short heights, focus, zoom, and the on-screen keyboard.
- No CTA is hidden, overlaid, reordered against DOM sequence, or dependent on hover.
- Functionality and route/state behavior are preserved.
- No geographic India map remains in the active experience; Coverage Explorer is list-first.
