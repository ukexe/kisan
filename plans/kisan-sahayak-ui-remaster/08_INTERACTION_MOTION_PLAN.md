# 08 Interaction Motion Plan

## Decision

Motion in Kisan Sahayak must explain cause, action, and result. The resting interface is static. A transition begins only after a user action and may accompany the resulting authenticated response or route/state change; it ends with a stable status, focus target, or next action. Passive page load, asset load, background refresh, polling, scrolling, and viewport entry never trigger a reveal.

Implementation is CSS-first and adds no motion library. Use the existing React state, semantic DOM, CSS custom properties, and `prefers-reduced-motion`. The plan follows [02 Global Design System](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md), [05 Layout and Responsive](./05_LAYOUT_RESPONSIVE_PLAN.md), [06 Component Redesign](./06_COMPONENT_REDESIGN_PLAN.md), [09 Accessibility](./09_ACCESSIBILITY_PLAN.md), [20 Mobile Remediation](./20_MOBILE_REMEDIATION.md), and [21 Dark Mode Remediation](./21_DARK_MODE_REMEDIATION.md). Asset behavior follows [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md), complete interaction ownership is in [24 Interaction Matrix](./24_INTERACTION_MATRIX.md), runtime ceilings are in [25 Performance Plan](./25_PERFORMANCE_PLAN.md), permanent validation is in [26 UI Regression Plan](./26_UI_REGRESSION_PLAN.md), and [28 Implementation Order](./28_IMPLEMENTATION_ORDER.md) places motion after Stage 1 structure and route behavior are stable. Future implementation follows [30 Execution Order](./30_EXECUTION_ORDER.md).

## Current-State Findings

- The flat stylesheet `apps/web/src/design-system.css` already defines the correct target scale: `--motion-fast: 130ms`, `--motion-base: 210ms`, and `--motion-slow: 360ms`.
- The loaded legacy CSS also contains 160 ms and 180 ms transitions. The remaster should converge these onto the three-token scale instead of adding more timings.
- Current illustrations float, bounce, pop, pin, and move a pencil for repeated multi-second cycles. The payment snapshot also pulses attention on mount. These are ambient and should be removed.
- `CitizenHomePage` waits 280 ms before navigation and `PublicServiceHub` inserts a 320 ms interpretation delay. Motion must not create artificial latency; a user-triggered result may animate when it exists, but navigation and data work must not wait for theater.
- `AppHome` uses smooth scrolling on mobile after interpretation, while route focus and flow-stage focus are already managed. Preserve the focus behavior and remove passive or programmatic smooth travel; scrolling is immediate in both motion modes.
- `SyntheticServiceFlow` correctly separates input, review, verify, and confirmation and moves focus to the new stage heading. The remaster should preserve this state model and apply a consistent transition to it.
- Reduced motion currently collapses global animation and transition durations and disables illustration classes. Keep this global safety net, then define explicit non-motion equivalents so state change remains understandable.
- Architecture statement: `LiveSmsProvider` is inside `BrowserRouter` but above `App`/`Routes`. The API clients, `CitizenContext`, `LiveSmsContext`, `useLiveSmsFeed`, provider placement, 1.5-second polling cadence, and catalog bootstrap are frozen for this remaster. Motion must neither hide nor restart that known background cost. Route-owned catalog fetching and zero off-route polling are deferred follow-ups, not remaster release gates.

## Motion Principles

1. **Cause first:** the pressed control visibly acknowledges input before any result appears.
2. **Action is truthful:** a pending treatment means work is actually pending. No fake progress, artificial delay, or looping “AI thinking.”
3. **Result is explicit:** the final state has text, icon, focus/announcement where needed, and a stable next action.
4. **Static at rest:** no floating sun, bouncing coin, pulsing pin, breathing card, rotating decoration, parallax, marquee, autoplay carousel, shimmer, passive load reveal, scroll-triggered reveal, or asset-load reveal.
5. **One focal transition:** do not animate the whole page when one card changed.
6. **Motion never carries meaning alone:** status labels, `aria-current`, `aria-expanded`, visible values, and live-region copy define the result.
7. **No blocked navigation:** route changes and backend calls begin immediately. Animation may accompany them but never gates them.
8. **Compositor-friendly:** prefer `transform` and `opacity`; use color/border changes for control feedback. Avoid layout animation and large painted effects.
9. **Interruptible:** rapid filter changes, back navigation, Escape, or another selection ends the prior transition cleanly with no queued choreography.
10. **Same model on mobile:** mobile may reduce distance and simplify layout, but never introduce swipe-only or gesture-only actions.

## Canonical Timing Scale

| Token | Target duration | Use | Never use for |
|---|---:|---|---|
| `--motion-fast` | 130 ms | Press, hover, focus-within border, selected chip, checkbox/radio feedback, icon rotation start | Content entrance, route navigation, fake loading |
| `--motion-base` | 210 ms | Disclosure expand/collapse, inline validation, card selection, drawer open/close, result replacement, compact state change | Multi-step progress across the page |
| `--motion-slow` | 360 ms | User-triggered route/content handoff, causal progress completion, message-to-plan handoff, one major workflow-stage change | Ambient loops, passive load/scroll reveals, delayed navigation, repeated list-item staggering |

Rules:

- Durations are ceilings, not targets to apply everywhere. An immediate update is valid.
- Use the existing standard ease for reversible control transitions and ease-out for content arriving at rest.
- Do not stagger items. Long lists, service grids, FAQ results, history rows, and beneficiary nodes appear together.
- No user-triggered transition should take longer than 360 ms after the underlying result is available.
- A pending indicator may remain while a real request is pending, but the animated portion must be bounded to that operation and replaced by an error/retry state at the request timeout.
- Use exactly `130ms`, `210ms`, or `360ms` when a duration is warranted; do not introduce approximate or neighboring values.

## Property Contract

Preferred:

- `transform: translate/scale/rotate` for a small control, chevron, drawer, or localized card transition;
- `opacity` for a newly available result;
- `background-color`, `border-color`, `color`, and a restrained `box-shadow` for feedback;
- a clipped grid-row or discrete content swap for disclosures when intrinsic height cannot be animated safely.

Avoid:

- animating `width`, `height`, `top`, `left`, margins, or page-level grid tracks;
- animating large blur, filter, gradient position, SVG stroke drawing, or box shadows across full-screen surfaces;
- `transition: all`;
- JavaScript frame loops, timers whose only purpose is visual delay, canvas/WebGL, animated SVG elements, GIFs, video backgrounds, or a runtime animation package;
- motion attached to scroll position, pointer tracking, or device orientation.

## Cause–Action–Result Grammar

| Phase | Visible behavior | Timing | Semantic behavior |
|---|---|---:|---|
| Cause | Control press settles by 1–2 px or changes border/fill | 130 ms | Native activation, focus remains visible, disabled state is not used before activation is accepted |
| Action | Label changes to a truthful verb such as “Checking…”; local busy marker appears | Immediate state change; optional 130 ms fade | `aria-busy` on the affected region; button has a specific pending label; duplicate activation prevented |
| Result—success | Changed card/status enters once, progress marker updates, next action is exposed | 210 ms local or 360 ms major stage | Focus moves only when context changed; polite status announces concise result |
| Result—error | Error summary appears without shaking; retry remains adjacent | 210 ms | `role="alert"` where immediate action is required; focus moves to summary; entered values remain |
| Result—no change | Stable status explains why nothing changed | Immediate or 210 ms | Announce “No official status changed” or equivalent; never imply success through a check animation |

## Interaction Motion Inventory

| Interaction | Normal-motion treatment | Reduced-motion equivalent | Required completion signal |
|---|---|---|---|
| Button/link feedback | 130 ms color/border and at most 2 px lift; active returns to origin | No translation; immediate color/outline change | Native focus/active state and unchanged accessible name unless pending |
| Selected filter/chip/radio card | 130 ms border/fill; selection mark appears | Immediate border/fill and mark | `aria-pressed`, checked input, or selected option |
| Disclosure / FAQ / action guide | Chevron rotates and content appears in 210 ms; no page-wide shift animation | Immediate open/close; chevron jumps to final angle | `aria-expanded`, `aria-controls`, visible summary |
| Mobile navigation drawer | 210 ms horizontal transform with static backdrop | Immediate show/hide | Dialog semantics, focus trap, Escape close, focus restore |
| User-triggered route handoff | Destination may fade/settle no more than 8 px in 360 ms; direct navigation and passive reload render statically; no exit wait | Immediate render | Focus `main h1`, route title and URL updated |
| Search interpretation | Local “understanding” state only while real/local classification executes; result replaces it in 210 ms | Immediate result | Polite announcement names matched service or no match |
| Workflow stage | Old stage is replaced; new heading settles over 360 ms | Immediate replacement | Focus new heading, progress `aria-current="step"` |
| Progress update | Changed step marker/color and connector settle over 360 ms once | Immediate final marker and text | Visible “Completed / Current / Needs action” text |
| Async operation | User-triggered spinner may rotate only while the request is active; no decorative spinner elsewhere | Static busy icon plus “Working…” | `aria-busy`; timeout/error path; button disabled against duplicate submit |
| Success receipt | Receipt/check spot appears once over 210 ms | Immediate receipt | Heading focus, reference in HTML, “not filed” boundary |
| Error / validation | Field border uses 130 ms; summary uses 210 ms; no shake | Immediate summary and border | Focus summary; `aria-invalid`; linked field errors |
| Copy action | Label changes `Copy` → `Copied` for a bounded interval; 130 ms color | Immediate label change | Polite status; clipboard failure has error fallback |
| Beneficiary drill-down/comparison | Selected row changes, breadcrumb/list replaces over 210 ms; bars may grow once only after an explicit comparison action and only from direct source fields | List and bars jump to final values | Heading/breadcrumb names level; printed source values accompany decorative bars; no derived metric |
| SMS message send | Pending message/label, then one inbound/outbound message settles over 210 ms; recovery handoff may use 360 ms | Messages appear immediately in reading order | Log/live region announces concise new message; focus stays at composer unless a major plan opens |

## Route-by-Route Choreography

| Area | User cause | Truthful action state | Result motion | Do not animate | Reduced-motion result |
|---|---|---|---|---|---|
| Home | Submit natural-language service search | Search region becomes busy while `/v1/citizen/route` resolves; local fallback is immediate | Matched label appears in 210 ms, then route begins immediately; a user-triggered destination handoff may use 360 ms | Initial/passive load, notifications, identity card, service-card scenery | Show matched label and destination immediately, focus destination `h1` |
| Payments | Filter year, start recovery, advance a saved synthetic stage | Only affected filter/card or backend action is busy | History replaces in 210 ms; persisted progress step settles in 360 ms | Route load, amount, payment illustration, attention badge at rest | Final rows/progress appear immediately with status text |
| Recovery | Expand guide, begin self-report confirmation, confirm self-report, recheck, advance outcome, prepare/copy/download draft | First self-report action opens an inline confirmation substate; only the second explicit confirmation starts the existing mutation and gets a precise busy label | Disclosure/inline confirmation 210 ms; self-report and recheck cards update once; major payment outcome 360 ms | Modal confirmation, route load, open cards after rest, warning/status pulses, actor spots | Immediate inline confirmation/state; announcement distinguishes confirmation, self-report, and recheck |
| Services | Type query, choose category, reset no-results | Filtering is local and immediate | Result count and grid replace in 210 ms; empty state appears once | Per-card stagger, hover motion on touch | Immediate grid/empty state and polite count |
| Profile | Choose correction, edit, validate, review, verify, save | Form section or operation is busy, never whole shell | Stage change 360 ms; corrected selection and receipt 210 ms | Route load, profile person/pen loop, request history | Immediate stage; focus stage/error/receipt heading |
| Registration | Move through grouped fields, review, verify, submit | Active group/stage owns busy state | Group or stage arrives in 360 ms; progress updates once | Route load and five roadmap items on load | Immediate group/stage and updated `aria-current` |
| eKYC | Choose documented channel, review/save demo request, run separate completion | Affected form/request owns busy state; account snapshot stays separate | Stage or request result uses 210 ms locally or 360 ms for a major stage; channel art remains static | Face/scan effects, route-gap pulse, implied authentication | Immediate state; status text/focus distinguishes request from account snapshot |
| Manage Benefits | Choose risk group, explain consequence, confirm intent, record request, track review | Explain and Confirm are substates inside `INPUT`; only persisted action is busy and the existing `INPUT → REVIEW → VERIFY → CONFIRMATION` stages remain unchanged | `INPUT` substate 210 ms; stage/progress 360 ms; receipt 210 ms | New flow stages, route load, money movement, undo, celebratory success, warning pulse | Immediate substate/stage; filing and no-outcome boundary remains visible |
| Grievance | Choose appropriateness, then topic, build draft, and submit | Decision/selection is local; later sections appear only after the preceding choice; backend flow is busy during request | Decision/topic panel and draft use 210 ms; major flow stage uses 360 ms | Warning icon pulse, evidence decoration | Immediate panel/draft; status text announces why grievance is/is not next |
| Beneficiary | Search current level, select node, go up, inspect comparison | Filtering is local; frozen bootstrap data remains unchanged | Hierarchy and direct-source comparison bars settle once in 210 ms or 360 ms after explicit selection | Route load, geographic map, pin bounce, passive or endlessly animated bars, derived metrics | Immediate list/breadcrumb/source-value update; focus selected-level heading when context changes |
| Help | Filter/search, expand answer, open source/action | Local results update immediately | Count/list 210 ms; answer disclosure 210 ms | Source icons, all FAQ rows, scroll reveals | Immediate list/disclosure with `aria-expanded` |
| SMS | Start simulator, send message/command, refresh live status, open routed service | Composer or refresh action is busy; polling causes no visual flicker | New message 210 ms; message-to-recovery handoff 360 ms only after actual result | Idle phone, radio beacon, waiting state, background polling | Immediate new message/result; same live announcement and focus order |
| Public | Open menu, submit phrase, choose example, switch comparison, navigate anchor/service | Menu state or interpretation region changes; classification starts immediately | Menu 210 ms; result/comparison 210 ms; user-triggered route handoff 360 ms; anchor jump is immediate | Initial load, passive scroll, hero art, cards, attention pulse, background shapes | Immediate menu/result/comparison/anchor jump; target focused |

## CSS-First State API

Implementation should expose semantic state and let CSS render it:

- `data-state="idle|pending|success|error"` on an affected region;
- `data-enter="route|stage|result"` only when a real new node/state is mounted;
- native `[aria-expanded]`, `[aria-pressed]`, `[aria-current]`, `:focus-visible`, `:hover`, and `:active` selectors;
- `.is-complete`, `.is-current`, `.is-attention`, and `.is-selected` only when matching text/ARIA also exists;
- one shared class for bounded busy rotation, mounted only during a user-triggered operation.

Do not introduce a global route-transition state machine. React controls *what* exists; CSS controls the short transition to its resting state.

Preserve the existing shared workflow stages exactly as `INPUT → REVIEW → VERIFY → CONFIRMATION`; route-specific Explain/Confirm choices are `INPUT` substates, not new stages.

## Reduced-Motion Contract

When `prefers-reduced-motion: reduce` is active:

- set animation and transition durations to effectively zero and iteration count to one;
- disable smooth scrolling, illustration movement, pulse, spinner rotation, card lift, drawer travel, bar growth, and route/stage translation;
- show the final selected, expanded, progress, and status state immediately;
- replace a rotating busy glyph with a static glyph and explicit “Checking…”, “Saving…”, or “Refreshing…” text;
- preserve focus movement, `aria-busy`, live-region announcements, error focus, URL updates, and every control;
- do not replace movement with flashing, color cycling, or repeated opacity;
- do not delay navigation or results to match normal-motion timing.

Reduced motion is an equivalent experience, not a stripped experience: cause is acknowledged, action is named, and result is visible/announced in the same order.

## Focus and Announcement Rules

- Route navigation focuses the destination `h1` after it exists; hash navigation focuses the target.
- Opening a drawer moves focus inside; Escape/backdrop closes it and restores focus to the opener.
- Local disclosures keep focus on their trigger.
- Workflow group changes focus the group heading; review/verify/confirmation changes focus the stage heading.
- Validation and operation errors focus the summary, link errors to fields, and retain all entered values.
- A filter result count uses a polite live region but does not announce every keystroke; debounce announcements, not filtering.
- SMS logs announce only the newly appended message, not the full transcript.
- Self-report and mocked recheck must produce different announcements. A check mark may never collapse those two events into one.
- Do not move focus merely because a background poll returned, a decorative asset loaded, or a card changed off-screen.

## Performance and Resilience Rules

- Motion CSS is part of the shared design-system budget; no new JavaScript dependency or animation runtime.
- No transition may trigger unrelated route downloads, alter catalog bootstrap, or start/restart polling.
- Reserve geometry before result art arrives so opacity/transform does not hide layout shift.
- Slow or failed assets fall back to complete text/UI without animation.
- If a backend response arrives after the user navigated away, do not animate or announce it on the new route.
- Cancel stale search/filter visual states when a newer result wins.
- Background live-feed refresh must not remount the page, restart animations, steal focus, or reset scroll.

## Acceptance Gate

- [ ] The only timing values used for remastered interactions are exactly 130 ms, 210 ms, and 360 ms.
- [ ] No artificial timer delays backend work or route navigation.
- [ ] No ambient, repeated, scroll-driven, pointer-following, or decorative animation remains.
- [ ] Direct/passive load, asset load, background refresh, polling, scrolling, and viewport entry produce no reveal.
- [ ] Every transition can be named as cause → truthful action → result.
- [ ] Every backend mutation has pending, success, error, retry, and duplicate-activation behavior.
- [ ] Reduced motion provides the same state, content, focus, announcement, and action without travel or looping.
- [ ] Normal and reduced-motion paths pass the matrices in [26 UI Regression Plan](./26_UI_REGRESSION_PLAN.md).
- [ ] Motion adds no library and stays within [25 Performance Plan](./25_PERFORMANCE_PLAN.md).
