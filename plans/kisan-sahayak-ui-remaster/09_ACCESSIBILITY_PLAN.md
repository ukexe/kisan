# Accessibility Plan

Status: implementation and verification plan only  
Conformance target: WCAG 2.2 Level AA  
Additional product standard: 44×44 CSS px targets for primary controls, plain-language status, and equivalent low-bandwidth/list paths  
Scope: every active route, shared component, state transition, language, theme, and required viewport

## 1. Conformance policy

The remaster is not complete when automated checks pass. Conformance requires:

- WCAG 2.2 A and AA success criteria supported by code, content, design, and manual evidence;
- no route/state with a keyboard blocker, hidden focus, inaccessible name, missing error relation, or two-dimensional reflow;
- English, हिन्दी, and Hinglish checks;
- light, dark, system, reduced-motion, and Windows forced-colors checks;
- screen-reader checks on representative route/state families;
- a written exception only when the underlying third-party/browser platform prevents a fix, with an equivalent path and owner.

Do not describe the product as “WCAG compliant” or certified until the release evidence is complete. Update the outdated “WCAG 2.1 AA principles” wording at `pages/AboutSafety.tsx:100-104` only during implementation and only to an accurate statement.

## 2. Current evidence and priority findings

### P0 — must fix before remaster release

1. **Document language is wrong after language changes.** `LanguageProvider` always writes `document.documentElement.lang = "en"` at `context/LanguageContext.tsx:239-242`, even when visible copy is हिन्दी or Hinglish. Set `lang` to the selected BCP 47 value: `en`, `hi`, or `hi-Latn`. Mark intentionally mixed passages with their own `lang`.
2. **Mobile shell threshold and modal semantics are incomplete.** `AppShell` uses a 900 px media query in JavaScript (`components/AppShell.tsx:48-54`) and assigns `role="dialog"` to the open aside (`:129-138`) without `aria-modal`. Replace with the canonical 64rem behavior and shared Drawer contract.
3. **Public menu behavior is not a complete modal top-sheet pattern.** It focuses the first link and handles Escape (`pages/PublicServiceHub.tsx:76-91`) but has no complete focus trap, labelled close, modal/inert behavior, focus-return contract, or state synchronization when the layout changes. Below `80rem`, implement the public-menu dialog contract in `06_COMPONENT_REDESIGN_PLAN.md`; inline navigation is allowed only at `80rem+` with a `60rem` navigation container.
4. **Global horizontal clipping can conceal failures.** `design-system.css:231-236` applies `overflow-x: clip` to `html`, `body`, and `#root`. Remove the global mask and repair component overflow so focused/zoomed content remains discoverable.
5. **Visual/DOM action order diverges on mobile.** `.flow-actions` uses `flex-direction: column-reverse` at `portal.css:2894-2903`. Keep visual, reading, and Tab order identical.
6. **The active map is not the required equivalent-first experience.** `/beneficiaries` offers a focusable India-like schematic SVG (`components/SyntheticGeographyMap.tsx:28-83`) plus a list alternative only in map mode. Replace it with the always-present list-first Coverage Explorer; do not retain a geographic India map.

### P1 — component migration blockers

1. `ServicePanel` passes an optional ID directly to `aria-labelledby` (`components/PortalShared.tsx:91-117`). Generate a stable ID so every landmark-like section has a valid name or omit the landmark role when it has no naming value.
2. `SmsSimulator` uses fixed IDs `sms-simulator-title` and `sms-message` (`components/SmsSimulator.tsx:60-68,135-151`). Generate instance-safe IDs so embedded/multiple instances cannot create duplicate relations.
3. Repeated live/status regions risk verbosity. `PublicServiceHub` wraps a multi-part route preview in `role=status` (`pages/PublicServiceHub.tsx:212-252`); `LiveSmsMirror` has multiple status/log regions (`components/LiveSmsMirror.tsx:68-101,117-188,221-235`). Announce a concise atomic message, not a whole changing composite.
4. Several decorative Lucide icons are not explicitly hidden, including AppShell topbar and some list/status icons. Component APIs must hide decorative icons by default and require a label for informative icons.
5. The custom language listbox has a substantial keyboard model (`context/LanguageContext.tsx:285-403`) but needs Tab/focus-out dismissal, layout-change dismissal, robust active-descendant/option testing, and correct root `lang`.
6. Fixed/short targets remain in old layers: footer links are 32/36 px high (`styles.css:1694-1696`; `design-system.css:1915-1920`), older example/filter buttons are 38/40 px (`portal.css:128-138,1436-1448`). Consolidate on a 44 px product target.
7. Resource-card negative overlap and clipping (`design-system.css:4342-4368`) and header illustration clipping (`:5162-5177,5390-5396`) can hide content/focus at zoom.

### Existing strengths to preserve

- route focus moves to `main h1` after navigation (`App.tsx:203-230`);
- skip links exist on public, safety, login, and app shells;
- guided flow errors focus a summary, link to controls, and use `aria-invalid`/`aria-describedby` (`SyntheticServiceFlow.tsx:95-111,348-465`);
- drawer Escape, focus loop, inert background, scroll lock, and focus return are already partially implemented (`AppShell.tsx:56-102,121-138,193-223`);
- progress uses ordered lists, visible status text, and `aria-current=step` (`PortalShared.tsx:154-202`);
- SMS history uses a labelled `role=log` and retains failed text (`SmsSimulator.tsx:29-50,92-100`);
- external links include a new-tab cue in the shared component (`Shared.tsx:290-297`);
- reduced-motion and forced-color rules exist (`design-system.css:5604-5650`) and should be expanded, not discarded.

## 3. WCAG 2.2 AA requirements by topic

### 3.1 Document language and language of parts

Relevant criteria: 3.1.1 Language of Page; 3.1.2 Language of Parts.

Requirements:

- update `<html lang>` immediately when UI language changes;
- use `hi-Latn` for Hinglish, `hi` for Devanagari Hindi, and `en` for English;
- put `lang="en"` around retained official/technical English phrases inside Hindi passages when pronunciation materially improves;
- preserve option-level `lang` in LanguageSelector;
- route titles and live announcements use the active UI language where copy exists;
- do not infer language from user-entered SMS content for the whole page;
- verify voice/pronunciation in NVDA and mobile screen readers.

Acceptance:

- browser accessibility tree reports the selected page language;
- switching language does not reload, lose focus, or leave stale `lang`;
- Hindi headings are not letter-spaced by English typography rules.

### 3.2 Headings and page titles

Relevant criteria: 1.3.1 Info and Relationships; 2.4.2 Page Titled; 2.4.6 Headings and Labels; 2.4.10 Section Headings.

Requirements:

- one descriptive h1 in every normal, loading, empty, error, invalid-dynamic-route, and not-found route state;
- preserve hierarchy: route h1, major section h2, nested card/disclosure h3; do not choose level by visual size;
- card lists must not jump levels when reused;
- disclosure labels describe the hidden content;
- document title changes for every active route, including `/conversation`, `/recovery`, `/case/*`, `/registration/status`, `/help/contacts`, `/resources/pm-kmy`, and `/manage/*`; extend `App.tsx:234-284` where current exact-route coverage is incomplete;
- dynamic titles must not expose synthetic identifiers unnecessarily;
- loading h1 must be replaced by the loaded h1 without announcing both repeatedly.

Route-focus behavior:

- use a route-boundary ref rather than querying/retrying any `main h1` for 90 animation frames;
- focus the h1 after the route content is committed;
- preserve hash-link focus behavior;
- do not focus on background polling or passive status updates.

### 3.3 Landmarks, semantics, and relationships

Relevant criteria: 1.3.1; 1.3.2 Meaningful Sequence; 4.1.2 Name, Role, Value.

Requirements:

- one primary `<main>` per rendered route;
- label multiple nav regions distinctly: public primary, footer services/help/trust, app primary, app secondary, mobile primary, breadcrumbs;
- label asides by a visible heading or concise `aria-label`;
- use lists for collections, `<ol>` for ordered stages/actions, `<dl>` for term/value details, tables only for genuinely tabular comparisons;
- status cards remain articles/sections with real headings;
- static rows must not be disabled buttons;
- links navigate; buttons act; no clickable generic containers;
- visual source order equals DOM order at every breakpoint;
- decorative SVG is `aria-hidden`; informative illustration uses `role=img` and a concise accessible name;
- no content or control relies on CSS-generated text.

Coverage Explorer:

- hierarchy selection is a list/navigation interaction, not an SVG map;
- breadcrumbs identify current location with `aria-current`;
- aggregate labels and values are programmatically paired;
- suppression is written text;
- selection result and next level are announced concisely.

### 3.4 Keyboard operation

Relevant criteria: 2.1.1 Keyboard; 2.1.2 No Keyboard Trap; 2.1.4 Character Key Shortcuts; 2.4.3 Focus Order; 2.4.11 Focus Not Obscured (Minimum).

Global requirements:

- every operation works with Tab, Shift+Tab, Enter, Space, arrows where native patterns require them, and Escape for dismissible overlays;
- no positive tabindex;
- no focusable hidden/offscreen drawer/menu content;
- focus order follows reading/visual order;
- sticky top/bottom surfaces never cover the focused target; use scroll margins and shell padding;
- nested message logs scroll with keyboard but Tab exits normally;
- no single-character application shortcut is introduced;
- hover-only affordances have focus-visible equivalents.

Manual keyboard scripts:

1. Enter through each skip link and verify visible focus on h1/main.
2. Open/close public menu and app drawer from keyboard; traverse first/last item; close with Escape; verify return.
3. Operate language and theme groups, including arrows/Home/End for a custom listbox.
4. Search/filter all catalogs without losing focus.
5. Complete guided form errors → summary → field → review → verify → retry/error → confirmation.
6. Operate every native details/summary and recovery disclosure.
7. Start SMS, choose suggestion, type, send, scroll log, switch language, restart.
8. Complete recovery mark/recheck/advance/packet/copy/download.
9. Traverse Coverage Explorer root to village and back with keyboard only.

### 3.5 Focus appearance and management

Relevant criteria: 2.4.7 Focus Visible; 2.4.11 Focus Not Obscured (Minimum); 2.4.13 Focus Appearance.

Requirements:

- shared focus style remains at least a 2 CSS px equivalent perimeter with 3:1 contrast between focused/unfocused states;
- focus ring is not clipped by cards, illustrations, global root overflow, or negative margins;
- `:focus-visible` is used for keyboard focus; do not remove native outline without a stronger replacement;
- opening a modal moves focus to its title/close/first logical control;
- closing returns focus to the exact opener when it still exists;
- workflow stage changes focus the new stage heading once;
- form validation focuses the error summary; selecting its link focuses the invalid control;
- loading overlays do not strand focus in an inert subtree;
- toast appearance does not steal focus; its actions are reachable in normal Tab order;
- route navigation focuses the route h1, not the sticky topbar.

Test focus at 200% and 400% zoom with the topbar, bottom nav, toast, on-screen keyboard, and drawer.

### 3.6 Drawer, dialog, and popover

Relevant criteria: 1.3.2; 2.1.2; 2.4.3; 2.4.11; 4.1.2.

App Drawer:

- modal only below 64rem;
- labelled role dialog/navigation with `aria-modal=true`;
- close button is first or immediately discoverable;
- focus cycles within the open drawer;
- Escape, backdrop, route selection, and close button dismiss;
- background, bottom nav, and route content are inert/hidden from interaction;
- body scroll lock preserves the prior scroll position and scrollbar compensation;
- focus returns to menu button;
- 100dvh and safe-area handling keep close/sign-out available in short viewports.

Public menu:

- trigger exposes expanded and controls relations;
- closed menu is hidden from rendering and accessibility;
- opening focuses the first logical item only on compact mode;
- Escape returns focus; pointer outside closes; Tab behavior follows the chosen disclosure/popover pattern;
- viewport/container transition closes stale menu state;
- menu can scroll without the document being trapped.

Dialogs:

- every future confirmation/dialog uses the shared component contract;
- destructive confirmation includes title, consequence, cancel, and explicit action;
- no alertdialog for ordinary information;
- verify with screen reader browse and focus modes.

### 3.7 Forms, instructions, and errors

Relevant criteria: 1.3.1; 1.3.5 Identify Input Purpose; 3.2.2 On Input; 3.3.1 Error Identification; 3.3.2 Labels or Instructions; 3.3.3 Error Suggestion; 3.3.4 Error Prevention (Legal, Financial, Data); 3.3.7 Redundant Entry; 3.3.8 Accessible Authentication (Minimum); 4.1.3 Status Messages.

Requirements:

- visible label for every input/select/textarea;
- labels, hints, errors, counters, required state, and controls have stable relationships;
- placeholder is not a label;
- required marker has text available to assistive technology;
- error text names the field and correction; color/icon supplement it;
- error summary lists all current errors and links to each;
- errors clear when corrected without removing unrelated errors;
- user values survive validation, network, verification, and submission failures;
- changing filters/selects does not unexpectedly navigate or submit;
- consequential refund/surrender flows retain review, explicit consent, separate final confirmation, and reversible demo boundaries;
- authentication fields permit password-manager/paste behavior in production; the demo’s current `autoComplete=off` must be reassessed against 3.3.8 rather than copied blindly;
- no cognitive test, transcription puzzle, or blocked paste;
- avoid re-requesting data already present in the current synthetic account;
- textarea maximum exposes a character count before the limit is reached.

The strong guided-flow pattern at `SyntheticServiceFlow.tsx:348-465` is the baseline. Component migration must not regress it.

### 3.8 Live regions, logs, and status

Relevant criterion: 4.1.3 Status Messages.

Use a deliberate announcement model:

| Event | Pattern | Announcement |
| --- | --- | --- |
| search/filter count | `role=status`, polite, atomic text node | “6 services shown” |
| route/service match | polite status | “Payment service found. Open this service.” |
| field errors after submit | focused `role=alert` summary | count plus first correction |
| background loading | polite status | short operation label once |
| blocking operation failure | focused alert | failure plus retained-state guidance |
| successful workflow stage | focused heading plus concise polite status if needed | new stage/title, not entire receipt |
| SMS messages | `role=log`, additions/relevant text | only newly added message |
| live transport stale | polite status | stale/unavailable and whether cached data remains |
| copy success | polite status adjacent to button | “Draft copied” / “Number copied” |
| toast error | alert only for user-impacting failure | title and safe message |

Rules:

- do not nest live regions;
- do not put `aria-live` on large regions containing buttons and historical content;
- use `aria-atomic=true` only for short status strings;
- debounce rapid polling/filter announcements;
- visual status and accessible announcement must match;
- citizen SMS surfaces expose conversation plus plain-language transport availability/context only; raw provider, processing-stage, timestamp, confidence, and event diagnostics are excluded from citizen DOM and accessibility trees;
- raw SMS diagnostics are available only on `/internal/reviewer`, where each field is explicitly labelled as internal synthetic evidence and timestamps include a timezone.
- “loading” and “ready” cannot be announced repeatedly on every render;
- `aria-busy` belongs on the region being updated.

### 3.9 Contrast and non-color cues

Relevant criteria: 1.4.1 Use of Color; 1.4.3 Contrast (Minimum); 1.4.11 Non-text Contrast.

Targets:

- normal text: at least 4.5:1;
- large text: at least 3:1;
- control boundaries, state icons, focus indicators, and meaningful graphics: at least 3:1 against adjacent colors;
- disabled text remains perceivable but need not meet normal contrast only where WCAG exempts inactive controls; avoid opacity-only presentation;
- status always has text and, where useful, shape/icon/border;
- links in body copy use underline or a second non-color cue;
- charts/comparisons use labels/patterns, not only colors.

Verification:

- calculate every semantic token pair in both themes;
- verify brand/accent/status text on soft surfaces;
- verify inverse public footer/SMS story;
- verify focus halo against every surface;
- verify selected filters, radios, pressed theme buttons, progress states, disabled controls, error summary, warning cards, and toasts;
- test system high-contrast, not only simulated grayscale.

No unmeasured color pair may be accepted because it “looks readable.”

### 3.10 Reduced motion, animation, and timing

Relevant criteria: 2.2.1 Timing Adjustable; 2.2.2 Pause, Stop, Hide; 2.3.1 Three Flashes; 2.3.3 Animation from Interactions.

Requirements:

- preserve the existing reduced-motion media handling (`design-system.css:5604-5625`);
- remove transforms/animations rather than shortening them to a perceptible flash where possible;
- keep every surface static at rest; motion is limited to user-action, route, and result transitions;
- route, hash, SMS, and recovery auto-scroll use instant behavior under reduced motion;
- JS delays used only for animation become zero under reduced motion (`PublicServiceHub.tsx:93-103`; `CitizenHomePage.tsx:39-47`);
- decorative illustration motion does not run at rest;
- no state information is available only during an animation;
- copy confirmations/timeouts remain available long enough and pause on focus/hover if they disappear;
- no flashing content approaches three flashes per second.

### 3.11 Reflow, resize text, spacing, orientation, and zoom

Relevant criteria: 1.3.4 Orientation; 1.4.4 Resize Text; 1.4.10 Reflow; 1.4.12 Text Spacing.

Requirements:

- portrait and landscape work; do not lock orientation;
- 200% browser zoom retains content and operation;
- 400% zoom reflows to one logical column at a 1280→320 CSS px equivalent;
- no two-dimensional document scroll; intentional data regions need an accessible alternative before horizontal scrolling;
- text remains visible with line height 1.5, paragraph spacing 2× font size, letter spacing .12×, and word spacing .16× overrides;
- controls grow with wrapped labels;
- no fixed height clips translated or user-generated content;
- sticky/fixed surfaces account for zoom and do not reduce usable viewport excessively;
- illustrations are never required to understand the task and do not force width.

Required widths are 360, 375, 390, 412, 768, 1024, 1280, and 1440+. At each, include at least one short-height/landscape pass. `320×568` is additionally a supported geometry/accessibility stress case and must remain operable; it is not the performance baseline. `360×800` is the mobile performance reference.

### 3.12 Forced colors

Relevant criteria: 1.4.1; 1.4.11; 2.4.7/2.4.13.

Expand `design-system.css:5628-5650` so:

- buttons, links, inputs, selects, textareas, checkboxes, radios, summaries, cards, drawer, menu, toast, progress markers, selected filters, and focus indicators retain visible boundaries;
- selected/current/attention/complete states use system colors plus text/icon shape;
- `forced-color-adjust:none` is limited to elements whose custom colors are essential and are explicitly tested;
- background images/gradients may disappear without removing information;
- SVG illustrations/maps are never the only information source;
- hidden outlines are restored with system `Highlight`/`CanvasText`;
- disabled and invalid states remain distinguishable.

Manual test with Windows High Contrast themes: Aquatic, Desert, Dusk, and Night Sky (or current OS equivalents).

### 3.13 Pointer gestures and target size

Relevant criteria: 2.5.1 Pointer Gestures; 2.5.2 Pointer Cancellation; 2.5.7 Dragging Movements; 2.5.8 Target Size (Minimum).

Requirements:

- no path requires multipoint, path-based, hover, or drag interaction;
- activation occurs on click/up, with normal cancellation;
- WCAG minimum target is 24×24 CSS px or sufficient spacing; product target is 44×44 for controls and navigation;
- inline textual links may use the WCAG inline exception, but repeated footer/nav links use 44 px rows;
- icon-only controls are 44×44;
- radio/checkbox visible controls may be smaller only when the label creates a 44 px activation area;
- adjacent chips and bottom-nav items do not overlap;
- Coverage Explorer uses list controls, not tiny SVG regions.

### 3.14 Consistency and help

Relevant criteria: 3.2.3 Consistent Navigation; 3.2.4 Consistent Identification; 3.2.6 Consistent Help.

Requirements:

- app primary destinations remain in the same order in sidebar and bottom nav;
- “Help”, “Payments”, “Profile”, and “Services” labels are consistent across routes/languages;
- back links use consistent placement and destination wording;
- help/contact/safety entry points are consistently available;
- identical icons and controls use identical accessible names;
- destructive and demo-only wording is consistent;
- the disclosure boundary remains visible without overwhelming every interaction.

## 4. Component accessibility obligations

Every component story/test must document:

- rendered element and role;
- accessible name and description sources;
- states and state attributes;
- keyboard interaction;
- focus entry/exit behavior;
- live announcement behavior;
- target size;
- forced-colors and reduced-motion behavior;
- 200/400% zoom behavior;
- localization/wrapping;
- semantic usage constraints.

The API contracts are defined in `06_COMPONENT_REDESIGN_PLAN.md`. A component cannot be marked complete with only visual snapshots.

## 5. Automated verification

Execute automated browser accessibility and geometry checks in Chromium through the repository's existing test configuration. This plan does not authorize dependency, Playwright/Vitest configuration, or tooling changes. If an intended check is unavailable in the current setup, record the gap instead of adding a package or silently substituting a pass.

### Static and component checks

- existing TypeScript/lint checks for anchor/button misuse, duplicate IDs where detectable, missing labels, invalid ARIA, and heading misuse;
- existing React accessibility checks where already configured;
- unit tests for generated IDs, ARIA state, error relationships, language changes, focus restoration, and reduced-motion branches;
- component-level accessibility scans for every variant and state;
- token contrast script covering both themes and semantic pairs.

### Browser checks

- axe scan every active route in default loaded state;
- axe scan meaningful conditional states: menu/drawer open, validation errors, operation failure, confirmation, no results, stale SMS, recovery expanded, packet ready, Coverage Explorer suppression;
- keyboard smoke scripts for shell, forms, disclosures, SMS, recovery, and explorer;
- DOM assertion that there is one main and one h1 in each route state;
- duplicate-ID check;
- horizontal overflow assertion at all requested widths and zoom emulations;
- focused-element bounding-box assertion against top/bottom fixed surfaces.

Automated tools do not determine screen-reader usability, reading order, status verbosity, or content clarity.

## 6. Manual screen-reader matrix

### Platform matrix

| Assistive technology | Browser/device | Requirement and coverage |
| --- | --- | --- |
| NVDA current stable | Chrome current, Windows | Required manual execution: full representative route/state suite, including shell, forms, SMS/log, recovery, and Coverage Explorer |
| NVDA current stable | Firefox current, Windows | Required manual execution: full representative route/state suite |
| TalkBack current stable | Chrome current, Android | Required when an Android test environment is available: public top sheet, app drawer/bottom nav, forms, SMS, and Coverage Explorer |
| VoiceOver current stable | Safari current, available supported macOS or iOS environment | Required when an Apple test environment is available: public top sheet, app navigation, forms, language/theme, SMS, disclosures, and Coverage Explorer |

NVDA + Chrome and NVDA + Firefox are mandatory Windows evidence for hackathon V1. Neither may be skipped, marked conditional, or replaced by another browser/screen reader.

TalkBack + Chrome and VoiceOver + Safari are conditional on platform availability. If the corresponding Android or Apple environment is unavailable, record exactly `NOT RUN—PLATFORM UNAVAILABLE`, plus owner and follow-up date; never mark or infer a pass. That unavailable-platform record is non-blocking for hackathon V1, but it blocks every cross-platform accessibility, WCAG-completeness, or production-readiness claim until the test is executed and passes.

“Current” means the supported release at implementation time; record exact versions, OS, date, tester, and result. JAWS with Chrome/Edge may be recorded as supplemental evidence but does not replace any required row.

### Representative route/state suite

1. `/`: menu closed/open, language switch, search idle/matching/no-match, service cards, snapshot, live-SMS states.
2. `/login`: empty submit, invalid credentials, loading, successful destination return.
3. `/app`: status, notifications, tasks, service cards, no/error account.
4. `/payments`: action/no-action, progress, year filter, payment details, recovery start and embedded recovery.
5. `/services`: search, category filters, results/no results, source-gap service.
6. one correction route and `/registration`: field errors, group movement, review, failed verify, retry, failed save, confirmation.
7. `/grievances`: category choices, radio group, not-ready/unsure/yes, draft, duplicate warning, history.
8. `/beneficiaries` after migration: root, filter, drill-down, up/breadcrumb, summary, suppression, empty/error.
9. `/help` and `/resources`: filter, details, external links, no results.
10. `/sms` and `/conversation`: no session, send/reply, log reading, language, restart, and citizen-safe transport checking/off/live/stale context; verify raw provider/stage/timestamp/confidence/event diagnostics are absent.
11. `/recovery` and `/case/*`: task disclosure, self-report, recheck, completion, payment advance, packet.
12. `/about-safety`, dynamic invalid routes, and `*`; on `/internal/reviewer`, verify raw SMS provider/stage/timestamp/confidence/event diagnostics are labelled and usable.

### Screen-reader assertions

- page title and h1 identify destination;
- landmarks and nav labels are concise and unique;
- selected/current/expanded/pressed/invalid/busy states are announced;
- language pronunciation follows page/part language;
- status updates are timely but not repetitive;
- error summary and field errors are discoverable;
- dialogs isolate background and restore focus;
- SMS announces only additions;
- task/progress order and status are understandable without layout;
- Coverage Explorer conveys hierarchy and counts without a visual map;
- links/buttons describe destination/action without nearby visual context.

## 7. Manual non-screen-reader matrix

| Mode | Checks |
| --- | --- |
| Keyboard only | Complete every script in section 3.4; verify no trap, hidden focus, or mismatch |
| 200% zoom | All active routes, menus, forms, sticky surfaces, toasts, SMS, recovery |
| 400% zoom | Representative route/state suite at equivalent 320 CSS px reflow |
| Text-spacing override | No clipped headings, badges, cards, controls, logs, or receipts |
| Forced colors | Every interactive/state component and all themes |
| Reduced motion | No auto-smooth scroll, essential animation, or motion-only state |
| Touch | 360/375/390/412 widths; 44 px controls; no overlapping targets |
| Short viewport | 844×390 landscape and desktop 1024×600; drawer/composer/CTA reachability |
| Localization | English, हिन्दी, Hinglish long-label and mixed-language pronunciation |
| Low-literacy assisted use | A facilitator reads prompts aloud without taking control; verify task purpose, status/reason, next action, warning, recovery, and confirmation are understandable without design jargon or icon/color inference |
| Bilingual linguistic review | Named Hindi/Hinglish reviewer checks meaning, register, transliteration, official terms, pronunciation hints, truncation/wrapping, and equivalence with English; product/content owner resolves findings |

## 8. Route/state evidence record

For each test, record:

- route and exact state/fixture;
- viewport, zoom, orientation, language, theme;
- browser, OS, AT and versions;
- automated scan result;
- keyboard result;
- focus order and announcement notes;
- screenshot/video only if it contains no sensitive input;
- issue ID, WCAG criterion, severity, owner, fix version, retest result.
- for linguistic evidence, reviewer name, language, copy owner, disputed-term decision, and sign-off status;
- for assisted-use evidence, facilitator/tester, script, user comprehension outcome, intervention required, and follow-up owner.

Defect severities use only `P0`–`P3`:

- `P0`: task cannot be completed, safety-critical meaning is unavailable, or there is no accessible equivalent;
- `P1`: keyboard trap, inaccessible modal, missing essential name/role/value, hidden focus, unrecoverable form, or materially misleading status/order;
- `P2`: serious contrast/reflow, repeated live announcements, difficult but available operation, or substantial linguistic/comprehension defect;
- `P3`: localized verbosity, polish, or nonblocking consistency defect.

No open `P0`, `P1`, or `P2` is shippable under the hackathon's “no known UI bugs” criterion; `P2` cannot be waived through a release disposition. Any open `P3` must be fixed or explicitly removed from the defect set only when evidence shows it is an enhancement rather than a bug.

`A1` labels an enhancement only. It is not a defect severity, does not replace `P0`–`P3`, and cannot be used to relabel an unmet requirement, regression, accessibility failure, or known UI bug.

## 9. Implementation sequence

1. Correct document language and route heading/title infrastructure.
2. Remove global overflow masking and establish focus/target/safe-area foundations.
3. Implement semantic actions, fields, feedback, disclosure, Dialog, and Drawer.
4. Migrate public/app navigation and route focus.
5. Migrate forms/errors and consequential review flows.
6. Normalize live regions, status, SMS log, copy, and toast behavior.
7. Normalize progress/tasks/details/recovery.
8. Replace the map with Coverage Explorer.
9. Complete token contrast, forced colors, reduced motion, and zoom remediation.
10. Execute automated, keyboard, screen-reader, touch, and localization matrices.

## 10. Accessibility definition of done

- WCAG 2.2 AA target is met with recorded automated and manual evidence.
- `<html lang>` follows `en`, `hi`, or `hi-Latn`; language-of-parts is used where needed.
- Every route/state has a descriptive title, one h1, correct landmarks, and meaningful sequence.
- All functionality works by keyboard with visible, unobscured focus.
- Drawer/dialog/menu patterns have complete focus, inert, dismissal, and return behavior.
- Forms have persistent labels, instructions, error summaries, suggestions, retained values, and review protections.
- Status and SMS updates are concise, correct, and nonrepetitive.
- Text/non-text contrast, forced colors, reduced motion, target size, text spacing, 200% zoom, and 400% reflow pass.
- Mandatory NVDA + Chrome and NVDA + Firefox Windows runs pass.
- Conditional TalkBack + Chrome and VoiceOver + Safari runs pass when platforms are available; unavailable platforms are recorded exactly as `NOT RUN—PLATFORM UNAVAILABLE`, never passed by proxy.
- A conditional platform gap may remain for hackathon V1, but no cross-platform accessibility, WCAG-completeness, or production-readiness claim is made while it remains.
- Low-literacy assisted-use checks and bilingual linguistic review have named reviewers/owners and recorded outcomes.
- No task requires or privileges a geographic map; Coverage Explorer is list-first.
- No functional synthetic workflow, route, retry path, or safety boundary regresses.
