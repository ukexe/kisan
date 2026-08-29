# Mobile Remediation Plan

Status: mobile-mechanics implementation and route-verification plan only  
Scope: responsive shell, sizing, wrapping, visibility, scrolling, sticky/fixed behavior, safe areas, keyboard avoidance, and mobile state reachability for every route rendered by `apps/web/src/App.tsx:102-136`  
Goal: preserve all functionality while making the compact experience the reliable baseline

This plan does not define or reorder route DOM/content. Plans 10–19 own each route's canonical content order and take precedence if any shorthand here appears to imply otherwise. Plan 20 verifies that mobile layout mechanics preserve that order without CSS reordering.

## 1. Non-negotiable mobile contract

- Mobile-first styles are the no-query fallback.
- At widths below `64rem`/1024 CSS px, the authenticated shell uses a modal drawer plus bottom navigation; it does not use a squeezed desktop sidebar.
- At `64rem` and above, the desktop sidebar appears and stays within `13.5–14.75rem`.
- Below `80rem`, the public site uses a modal top-sheet menu with a labelled close control, focus trap, inert background, Escape/route dismissal, and focus return. Inline public links appear only at `80rem+` and when the named navigation container is at least `60rem`.
- Required viewport widths are 360, 375, 390, 412, 768, 1024, 1280, and 1440+ CSS px.
- Named component thresholds are 30rem, 42rem, and 60rem only.
- No route has accidental horizontal document scrolling.
- The only intentional nested vertical scroll regions are an open menu/drawer and a labelled SMS history. Everything else uses document scroll.
- Fixed/sticky UI respects safe-area insets, zoom, short viewports, virtual keyboards, and focused controls.
- Primary task CTAs appear immediately after the information needed to choose them.
- Visual order, DOM reading order, and keyboard order are identical.
- Illustrations support comprehension but never gate a task or create a second axis.
- Beneficiary discovery becomes a list-first Coverage Explorer. A geographic India map is explicitly out of scope and must not remain active.
- Every surface is static at rest; motion is limited to user-action, route, and result transitions and becomes static/instant under reduced motion.
- Citizen SMS surfaces show conversation and citizen-safe transport/context only; raw provider, processing-stage, timestamp, confidence, and event diagnostics exist only on `/internal/reviewer`.

## 2. Required dimensions and expected shell

Run the complete active-route matrix at every width, not a sampling.

| Width | Baseline height(s) | Expected shell and composition |
| --- | --- | --- |
| 320 | 568 | Supported geometry/accessibility stress case; complete tasks without clipping, overlap, hidden focus, or inaccessible targets; not the performance baseline |
| 360 | 640 and 800 | Compact fallback; modal top sheet/app drawer; five-item bottom nav; one-column pages/cards/forms; full-width critical CTAs. `360×800` is the canonical mobile performance reference |
| 375 | 667 and 812 | Same compact contract; verify safe areas and long labels |
| 390 | 664 and 844 | Same compact contract; no special 390-only CSS repair |
| 412 | 732 and 915 | Same compact contract; components may use 30rem container behavior only if their actual container reaches it |
| 768 | 1024 and 600 landscape/short | `48rem` medium enhancements; still drawer and bottom nav; no desktop sidebar; eligible two-column local components only |
| 1024 | 768 and 600 short | `64rem` desktop shell begins; sidebar is exactly within range and starts at its 13.5rem floor |
| 1280 | 800 | `80rem` expansive layout; public nav may become inline after container fit; eligible three-column collections |
| 1440+ | 900 and 700 short | Sidebar caps at 14.75rem; content/readability maxima; no oversized art or empty card height |

Additional stress cases:

- `844×390` and `915×412` landscape phones;
- 200% zoom at every desktop/tablet width;
- 400% zoom or equivalent 320 CSS px reflow;
- virtual keyboard open on login, search, guided forms, Coverage Explorer, and SMS;
- English, हिन्दी, and Hinglish at 360 and 768 minimum.

## 3. Shell remediation

### 3.1 Public shell

Current behavior uses a fixed header and changes navigation at 900 px (`styles.css:559-619,3292-3332`; `design-system.css:964-1013,4836-4885`). Target:

- keep brand, language, theme, and menu control on one compact row;
- let nonessential visible brand tagline collapse without changing the link name;
- use a modal top-sheet menu at every width below 80rem;
- provide a visible, programmatically labelled close control; move focus inside; trap focus; make the background inert; close on Escape, explicit close, route selection, permitted backdrop activation, and transition to inline mode; return focus to the opener when it remains mounted;
- bound the independently scrollable menu body with `100dvh` and safe areas;
- keep skip link above the fixed header;
- offset hash targets below the current header height;
- ensure main content owns enough top padding without hard-coded duplicated 92/104/118/138 px values.

### 3.2 Authenticated shell

Current behavior changes at 900 px in both JS and CSS (`AppShell.tsx:48-54`; `design-system.css:4909-5000`). Target:

- below 1024: drawer toggle, hidden/inert closed drawer, modal open drawer, fixed bottom nav;
- at 1024+: persistent desktop sidebar, no drawer toggle/backdrop/bottom nav;
- close drawer on route selection and restore focus only when closure does not navigate to a new route heading;
- topbar content may hide redundant prototype badge on compact widths, but language/theme remain reachable;
- reserve content block padding for bottom nav plus `env(safe-area-inset-bottom)`;
- topbar/menu button use `env(safe-area-inset-top/left/right)`;
- toast sits above bottom nav;
- route h1 receives focus after navigation and is not obscured.

### 3.3 Short viewport

For heights below 38rem:

- drawer header/close remain visible; links/status/footer share one scrollable drawer body;
- persistent desktop sidebar scrolls as one region and never overlays sign-out;
- related asides are not sticky;
- topbar remains compact; avoid two sticky headers;
- service illustrations cap at 24svh/9rem and decorative art may be hidden;
- SMS history is at least 10rem and at most 40dvh so the composer remains reachable;
- no form/recovery/destructive CTA is fixed over content;
- bottom nav remains fixed and safe-area padded.

## 4. Global CTA placement rules

1. **Primary first in comprehension, last in the local action sequence.** Put the primary button after title, explanation, status, required fields, and warnings. In a Back/Continue pair, DOM and visual order are Back then Continue.
2. **Full width only where it helps.** Under a 30rem action container, primary and secondary task CTAs are full width. At larger containers they become an intrinsic cluster.
3. **No global sticky CTA.** The fixed bottom nav already consumes the bottom edge. Login, form submit, refund, surrender, grievance, recovery, and packet actions remain in flow.
4. **Destructive separation.** Refund/surrender final actions follow the consequence and confirmation controls; cancel/change remains visibly separate.
5. **State continuity.** Pending labels describe the operation; errors appear beside the failed action; retry preserves values and focus; confirmation actions follow the receipt.
6. **No icon-only task actions.** Send/dismiss/menu may be icon controls with required names; service and workflow CTAs retain visible text.
7. **Safe bottom spacing.** The final route action has at least bottom-nav height + safe-area inset of scroll clearance below 1024.

## 5. Illustration rules

- `ServiceIllustration` is transitional current-state code only; it is not the final visual system.
- Final assets are selected and owned route-by-route by `07_ILLUSTRATION_ASSET_PLAN.md`. Plan 20 controls only their mobile sizing, placement, overflow, and visibility mechanics.
- The Coverage Explorer may use the route-owned plan-07 coverage-hierarchy asset, but the hierarchy/list remains primary and fully operable without it.
- Public hero: task copy/search/result/CTA comes before art. Art is in flow and compact on phones.
- Service page header: h1 and description precede art in DOM. Phone art is a short supporting panel; it is not clipped if informative.
- Service cards: use intrinsic/aspect-ratio visual regions and never fixed text heights.
- Empty states: art follows the state semantics and may be omitted on short viewports.
- SMS phone frame is interface chrome, not a full-page illustration; it must adapt to the available block size.
- Every illustration is either explicitly decorative (`aria-hidden`) or has a concise purpose-specific title. Do not repeat adjacent text as alt text.
- No India outline, geographic silhouette, political boundary, pan/zoom map, or tappable SVG regions are used. Coverage Explorer uses hierarchy and lists.

## 6. Scrolling and sticky behavior

### Document scroll

- one vertical document scroll per route;
- no root `overflow-x: clip` mask;
- page headers, cards, forms, details, recovery tasks, resource lists, and Coverage Explorer expand intrinsically;
- horizontal overflow is a failure, not an accepted mobile pattern.

### Intentional nested scroll

- public menu/drawer: vertical scroll only while open, with visible close control;
- SMS history: labelled `role=log`, keyboard focusable, overscroll contained, composer outside the history;
- avoid nested scroll for contact/resource tables by using stacked records.

### Sticky/fixed

- public nav/topbar may be sticky when enough height remains;
- authenticated bottom nav is fixed below 1024;
- desktop sidebar and related aside may be sticky only at 1024+, non-short height, and sufficient container width;
- SMS composer is not viewport-sticky;
- filter bars, progress, form actions, and recovery buttons are not sticky;
- focused content receives scroll margin equal to top/bottom fixed surfaces.

## 7. Route-by-route mobile verification

The route rows below constrain mobile mechanics and state reachability only. Canonical DOM/content sequences come from plans 10–19. For cross-plan acceptance, preserve these specifically corrected sequences without CSS `order`, `column-reverse`, duplicated mobile markup, or focus-order divergence:

- Home: payment/status, then search.
- Payment: status/reason/action/current recovery, then journey/eKYC/history/details.
- Grievance: appropriateness, then topic/draft.
- SMS: transport/safety and conversation/start, then feature cards; remove citizen raw diagnostic panels.
- Diagnosed Conversation: recovery summary, then secondary phone chrome.
- Packet route: packet readiness/review first; do not lead with or duplicate the full recovery plan.

### 7.1 Public and access routes

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/` | Header menu; hero copy → service search → examples → interpreted result/CTA → scene; service cards one column; snapshot journey vertical; updates/help/trust/CTA stacked. Search submit and matched-service CTA are full width under 30rem. Final demo CTA remains in flow. | Hero scene follows the search; service-card art uses bounded aspect ratio; snapshot/trust art is supporting. | One document scroll; fixed/sticky public header accounted for; menu is the only nested scroll. Test idle, understanding, ready, no-match, live SMS checking/off/live/stale. |
| `/about-safety` | Brand/tools/back fit without truncating the route; trust label, h1, disclosure, six principles, data note, report CTA, footer. Back link may move below controls on phones. | No new art; icons decorative where headings already label cards. | Header does not obscure h1; external issue CTA remains visible at zoom. Test long text, footer links, short height. |
| `/login` | Header tools wrap safely; intro/h1/disclosure then form. Submit follows both fields and note/error; full width on compact. Keep destination return state. | Welcome illustration follows intro copy and caps on short height; it never separates labels from fields. | Document scroll only. Virtual keyboard must not hide password/submit/error. Test empty required fields, bad credentials, loading, success, direct/deep-link return. |
| `*` | State h1, explanation, primary home/service CTA, secondary demo CTA stacked under 30rem. | Optional success/help art only if it does not delay actions. | Use 100svh minimum but allow scroll; top alignment in short height; no viewport-centered clipping. |

### 7.2 Account home and catalog

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/app` | Preserve the plan 10–19 order with payment/status before search. Stack each region intrinsically; Payment/Recovery CTA follows status explanation, and the later search CTA is full width below 30rem. | Service cards use compact art; no fixed 9rem row on phones. | Bottom nav fixed; one document scroll. Test account loading/error, attention/clear, notifications present/empty, route-search status. |
| `/services` | Header → search → category filter → result count → service cards/no results. Filter chips wrap; no horizontal chip scroller. Each card is one anchor with action text. | Card illustration above title but remains inside the anchor; source-gap badge cannot overlap art. | Search/filter stay in flow, not sticky. Test every category, long Hindi, no results, source-gap card, 200/400% zoom. |

### 7.3 Payments and recovery

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/payments` | Preserve status/reason/action/current recovery before journey/eKYC/history/details. Stack mobile regions without visual reordering; the recovery action follows its reason, current recovery remains reachable before secondary history, and filters wrap. | Payment art remains compact and cannot displace status/reason/action; no fixed card height. | Related aside is static below 1024. Focus moves to recovery only after explicit start. Test snapshot/recovery states, credited separation, all year filters, details, active blockers, errors. |
| `/recovery` | Standalone recovery plan first, SMS simulator second on phones. Tasks stack; action guide opens below its task; CTA follows guide; what-next, payment advance, packet, boundary follow. | Recovery status uses small supporting art only through shared states; SMS phone is the secondary composite. | One document scroll plus SMS log. No sticky task CTA. Test no case, blockers, self-report, recheck, all clear, credited, packet not ready/ready/generated. |
| `/case/:caseAlias` | Same as `/recovery`; preserve selected-case loading/error. SMS follows full plan on compact and may form a secondary rail only at an expansive page container. | Same recovery/SMS treatment. | Route h1 and selected case load focus are stable; no automatic jump during background updates. |
| `/case/:caseAlias/sms` | Page intro → “Open recovery plan” link → SMS simulator. On compact, recovery link is full width after intro. | Phone simulator is the focal interface; no additional header art. | One document scroll plus bounded message log; composer visible with virtual keyboard. Test invalid case, no session, active session, stopped/expired. |
| `/case/:caseAlias/packet` | Preserve the packet route's packet-readiness/review-first order from plans 10–19; do not put the full recovery plan ahead of it or duplicate that plan for mobile. Stack readiness, review, and copy/download controls intrinsically, with not-filed disclosure adjacent. | No packet illustration required. | Initial route focus reaches the packet heading without a hidden jump; any explicit hash scroll respects reduced motion/top offset. Test not-ready, ready, generated, copy result, download, errors. |

### 7.4 Profile and corrections

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/profile` | Header → profile identity → detail cards → technical details → correction choices → request history → boundary. Each “Correct/Change/Review” link follows its field card. | Profile art stays inside identity summary and caps without cropping. | One document scroll; aside static below 1024. Test loading/error, long aliases, no/history requests, all languages. |
| `/profile/mobile` | Header → before/after → guided flow. Previous/Continue, Change/Verify, and Submit remain in DOM order and full width on compact. | Header profile art is supporting and compact. | Focus error summary and stage headings; no top jump that hides heading. Test validation, verify failure/retry, save failure/retry, confirmation. |
| `/profile/name` | Same correction layout plus official-route-gap notice before related boundary. | Same as mobile correction. | Long source-gap text wraps; test invalid safe pattern and all operation states. |
| `/profile/missing` | Same correction layout; long location/detail labels stack. | Same as mobile correction. | Test select/text/checkbox errors and confirmation. |
| `/profile/:kind` invalid | Header-only not-found-within-profile state with clear Profile CTA. | Optional compact profile art. | Must have one h1 and enough bottom clearance; no blank main area. |

### 7.5 Registration and eKYC

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/registration` | Header → existing-account notice if present → vertical five-step roadmap → grouped guided form → existing account link → related guidance. Primary Next/Review/Verify/Submit follows each group. | Documents art remains in “What you need” guidance after main form content on compact; header art compact. | One document scroll; no horizontal progress. Test grouped back/next, consent unchecked, all failures and confirmation, account/no-account. |
| `/registration/status` | Header → current status → vertical progress → details → grievance-help CTA. CTA follows status explanation and is full width under 30rem. | Header registration art only. | Test review, correction-needed, complete, latest request/account fallback. No sticky progress. |
| `/ekyc` | Header → status/return CTA → channels → synthetic flow or recheck → source note → related term/boundary. Channels are one column and labels precede descriptions. | Header/profile art compact; channel icons decorative. | Test account complete, request complete/snapshot pending, action needed, flow, recheck pending/completion. Keep return CTA near status. |

### 7.6 Grievance

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/grievances` | Preserve appropriateness before topic/draft. Render the native appropriateness radio group as one column, then expose the applicable topic/draft mechanics without CSS reorder; selected icons stay in flow and actions remain full width below 30rem. | Header grievance art compact; category icons never replace labels. | One document scroll. No sticky submit. Test duplicate entry, every topic, unselected/NO/UNSURE/YES, draft off/on, validation/failures/confirmation, history. |

### 7.7 Coverage Explorer

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/beneficiaries` | Header → privacy guidance → breadcrumb → current-level search → selected summary → always-present child-area list → village aggregates/suppression → boundary. “Up” follows current heading; list rows are large text controls. Remove MAP/LIST toggle. | No geographic India map. Optional non-geographic bars/table are secondary and follow the canonical list. Header may use generic location illustration. | One document scroll, no SVG pan/zoom, no horizontal table. After selecting a node, focus new level heading and announce level/name/count. Test root through village, search/no results, suppression, loading/error/retry. |

### 7.8 Help and resources

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/help` | Header → search → labelled category filter → result count/FAQ → contact/grievance/resources route cards → term help/boundary. Related-service/source links follow answer text. | Header/help art only; no decorative art inside every FAQ. | Details expand in document; filters do not become horizontal scrollers. Test loading/error, search, category, no results, source links. |
| `/help/contacts` | Header → State/Service selects stacked → result cards/no results → boundary. Contact label/value pairs stack; no table. | Header/help/location art compact. | One document scroll. Virtual keyboard/select popups do not hide results. Test all filters and empty result. |
| `/resources` | Header → category filter → intrinsic resource cards → PM-KMY card → no-results state. External CTA follows description/source date. | Card decorative visual row is explicit, with no negative overlap; header art compact. | One document scroll; no clipped focus from card overflow. Test categories, historical/broken source, external links, no results. |
| `/resources/pm-kmy` | Header → facts → ordered journey → source links → boundary. Source links stack full width under 30rem and retain format/language cues. | Header documents/help art only. | One document scroll. Long URLs are not shown; link names wrap; test external-link focus and short height. |

### 7.9 Manage benefits

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/manage` | Header → service choices → request history → boundary. Each service card is one link and intrinsic height. | Header documents/service art compact; card icons decorative. | One document scroll. Test no/history requests and long translated labels. |
| `/manage/refund` | Header → consequence notice → guided flow → source context/boundary. Amount/reason/consent precede review and final demo action. | Header payment/documents art compact. | No sticky destructive CTA. Test unchecked consent, validation, verify/save failure, confirmation. |
| `/manage/surrender` | Header → consequence notice → guided flow with both consequence and final confirmation → source/boundary. Final action follows both checks. | Header documents art compact. | No accidental activation from Enter before review; test every confirmation/error state. |
| `/manage/revocation` | Header → guided flow → source/boundary. Reference/reason/consent stack; CTA after consent. | Header documents art compact. | Test safe-pattern failure and all workflow stages. |
| `/manage/state-transfer` | Header → guided flow → source/boundary. Long location and proof labels stack. | Use generic location/document art, never India map. | Test all fields, long option text, virtual keyboard/select, errors/confirmation. |
| `/manage/:action` invalid | In-context service-not-found h1 with Manage benefits return CTA. | Optional compact documents art. | No empty route shell; bottom clearance and route focus pass. |
| `/manage/revocation-status` | Header → current details → vertical progress → next synthetic review CTA or empty state/create CTA → boundary. | Header documents/status art compact. | Test no request, district current, state current, complete, operation pending/error. |

### 7.10 SMS and reviewer routes

| Route | Mobile mechanics / cross-plan order check | Illustration | Scroll/sticky and state checks |
| --- | --- | --- | --- |
| `/sms` | Preserve transport/safety and conversation/start before feature cards. Keep start/send/suggestions/language/restart controls reachable without fixed positioning. Remove raw provider, processing-stage, timestamp, confidence, and event diagnostic panels from the citizen route; show only plain-language transport/context. | Phone chrome supports the conversation rather than displacing transport/safety; the final route-owned plan-07 SMS asset remains compact and may be decorative. | Document scroll plus conversation/live logs only. Test checking, simulator default, live, stale cached, unavailable, messages/actions/route, and absence of raw diagnostics. Virtual keyboard must keep composer visible. |
| `/conversation` | In the diagnosed state, preserve recovery summary before secondary phone chrome. The shared `SmsConversation` can remain available without becoming the first mobile region; result-triggered focus/scroll occurs only after a submitted message and respects reduced motion. | Recovery result is primary; phone chrome is secondary and bounded. Empty/recovery icons are supporting. | Document scroll plus message log. Test no journey, interpreting, blockers, marked/recheck, clear, reply prepared, loading/error. |
| `/internal/reviewer` | Header → three scenario cards → proof. Each scenario CTA follows its description and is full width under 30rem. Raw SMS provider, processing-stage, timestamp, confidence, and event diagnostics may appear only here; stack them as labelled internal evidence on compact widths. | No large illustration needed; icons are decorative. | One document scroll; test loading/disabled, canonical navigation, fallback navigation, reset error, raw-field wrapping, timestamp timezone, and diagnostic labelling. Bottom nav remains available but reviewer context is clearly named. |
| `/demo` | Redirects to `/internal/reviewer`; render no intermediate duplicate layout. | None. | Route focus/title settles on destination; no redirect loop. |
| `/reviewer` | Redirects to `/internal/reviewer`; same requirement. | None. | Same redirect checks. |

## 8. Conditional and failure states required on every applicable route

Each route matrix run must include:

- route-level lazy fallback;
- data loading, empty, stale, and safe error states;
- retry pending/success/failure;
- no-results filter/search state;
- disclosure closed/open;
- long badge/status values;
- operation pending with disabled action;
- validation summary and field errors;
- successful confirmation/receipt;
- toast present above bottom nav;
- drawer/menu open;
- Hindi and Hinglish labels;
- 200% text/zoom and text-spacing override.

Dynamic routes additionally need valid, unknown, and load-failed parameters.

## 9. Width-specific assertions

### 360, 375, 390, and 412

- no special-case breakpoint between these widths;
- gutters remain at least 0.75rem without forcing a 320 px root minimum;
- topbar tools and public header never overlap;
- bottom-nav labels remain readable and may wrap to two lines;
- every task CTA is at least 44 px and full width in narrow action groups;
- cards, badges, aliases, receipt references, Hindi, and Hinglish wrap;
- no illustration exceeds the task content width or dominates the first viewport;
- forms do not trigger browser auto-zoom from sub-16 px text;
- toast and virtual keyboard do not cover submit/composer.

### 768

- medium spacing/two-column enhancements are local only;
- drawer and bottom nav remain the shell;
- no 200/218/236 px sidebar;
- public nav remains a menu;
- service/card grids may use two columns only when the named container reaches 30/42rem and 200% text still fits;
- progress remains vertical unless its flow container reaches 42rem and translated labels pass.

### 1024

- desktop sidebar appears at its 13.5rem floor;
- drawer toggle, backdrop, and bottom nav are absent/noninteractive;
- main content gets the remaining width with `minmax(0,1fr)`;
- public navigation remains menu-first until 1280/content fit;
- related aside may become sticky only if its page container reaches 60rem and viewport height exceeds 38rem;
- no route is trapped in the current compressed 901–1100 px layout.

### 1280

- sidebar may grow but stays below 14.75rem;
- public nav may become inline only after `public-nav >=60rem`;
- eligible catalogs use three columns; equal height never clips copy;
- SMS/recovery may use a second rail when their own containers meet thresholds;
- content max widths prevent unreadably long lines.

### 1440+

- sidebar is capped at 14.75rem;
- page content does not stretch beyond its wide/readable maximum;
- service cards do not become excessively wide; add columns only through existing 60rem component behavior, not a 1440 breakpoint;
- illustrations remain bounded and do not scale indefinitely;
- blank space is intentional and balanced;
- sticky aside/topbar behavior passes 700 px short-height verification.

## 10. Safe-area and virtual-keyboard acceptance

- bottom nav padding includes `env(safe-area-inset-bottom)`;
- content final padding includes nav block size plus safe area exactly once;
- drawer and public menu use top/inline safe areas;
- toast uses safe logical insets and sits above bottom nav;
- skip link is not placed under a notch/header;
- when the virtual keyboard opens, the focused field, its label/error, and local submit/send action can be brought into view;
- SMS composer is not fixed to the layout viewport behind the keyboard;
- closing keyboard does not leave stale `100vh` gaps;
- rotation preserves state, scroll position where reasonable, and selected route.

## 11. Performance and low-bandwidth behavior

- list-first Coverage Explorer ships no map chunk;
- transitional `ServiceIllustration` and final route-owned plan-07 assets do not block task text;
- route lazy loading preserves a small, named, accessible fallback;
- avoid layout shifts from fixed card/illustration dimensions changing after load;
- public/service text and CTAs remain usable before nonessential illustration code;
- live SMS polling does not cause scroll jumps or repeated announcements;
- no mobile route requires downloading reviewer-only/orphaned dashboard UI.

## 12. Remediation order

1. Remove global overflow masking; establish compact gutters, intrinsic heights, target sizes, safe areas, and dynamic viewport units.
2. Move the shell transition to 64rem and public inline navigation to the 80rem + container-fit rule.
3. Apply mobile page-header, main/aside, CTA sizing, and illustration mechanics without changing route order defined by plans 10–19.
4. Normalize cards, filters, progress, fields, and feedback at named container thresholds.
5. Remediate guided workflows and destructive confirmations.
6. Remediate SMS logs/composer/live mirror and short-height behavior.
7. Merge and remediate recovery task/card/packet patterns.
8. Replace map mode with list-first Coverage Explorer.
9. Execute the full route × width × state matrix, then accessibility matrix.
10. Remove every superseded 380/390/540/640/700/760/900/1000/1100 layout rule from active component ownership.

## 13. Mobile definition of done

- Every active route listed in section 7 passes every width in section 2.
- `320×568` passes supported geometry/accessibility stress, and `360×800` is used for the mobile performance reference.
- 360/375/390/412 use one coherent compact design without device-specific patches.
- 768 retains drawer and bottom nav; 1024 begins the desktop sidebar; 1280 controls expansive composition; 1440+ is verified without a new mandatory breakpoint.
- Desktop sidebar stays within 13.5–14.75rem.
- Public navigation remains a menu until enough content width exists.
- CTAs appear after required context, remain in DOM order, and are never covered.
- Illustrations are bounded, optional to comprehension, and safe at short heights/zoom.
- Document, drawer/menu, and SMS scrolling follow section 6; no accidental nested or horizontal scroll remains.
- Safe areas, virtual keyboard, short viewport, landscape, 200% zoom, and 400% reflow pass.
- All loading/error/empty/stale/confirmation/dynamic-route states pass.
- All existing route, search, filter, form, SMS, recovery, reviewer, copy/download, retry, and redirect behavior is preserved.
- Coverage Explorer is always list-first, and no geographic India map remains active.
- Citizen routes contain no raw SMS provider/stage/timestamp/confidence/event diagnostics; those details are restricted to `/internal/reviewer`.
- `ServiceIllustration` is treated as transitional only; final mobile visuals, including coverage hierarchy, follow route ownership in plan 07.
