# Component Redesign Plan

Status: implementation plan only  
Constraint: preserve current routes, data transitions, validation, recovery rules, SMS behavior, and prototype boundaries  
Related plans: `05_LAYOUT_RESPONSIVE_PLAN.md`, `07_ILLUSTRATION_ASSET_PLAN.md`, `09_ACCESSIBILITY_PLAN.md`, `20_MOBILE_REMEDIATION.md`

## 1. Design goals

The remaster should turn the current selector-driven UI into a small, typed component system:

- native semantics first;
- one component owns its structure, states, responsive contract, and accessibility behavior;
- mobile-first layout with the 30/42/60rem named container thresholds;
- no API that permits a button to silently become a link or vice versa;
- status never communicated by color or icon alone;
- every async operation has idle, pending, success, empty, stale, and error behavior as applicable;
- all generated IDs are instance-safe;
- service-specific color and illustration are optional context, not the only label;
- components are static at rest; motion is permitted only for user-action, route, or result transitions and must have a reduced-motion equivalent;
- active behavior remains unchanged unless this plan explicitly fixes an accessibility or responsive defect.

The present shared layer is split between `Shared.tsx`, `PortalShared.tsx`, page-local markup, and three CSS files. Target components should be colocated by responsibility and exported through one public UI entry point. Do not rewrite data fetching, routing, or domain state into the component layer.

## 2. Target component tiers

### Foundation

- tokens: color, type, spacing, radius, elevation, motion, focus, content widths, safe areas;
- layout: `Stack`, `Cluster`, `ResponsiveGrid`, `PageContainer`, `VisuallyHidden`;
- interaction hooks: disclosure state, modal focus management, reduced motion, generated IDs, live announcements.

### Shared primitives

- `Button`, `ButtonLink`, `IconButton`;
- `Badge`, `StatusBadge`;
- `Card`, `CardHeader`, `CardBody`, `CardFooter`, `ServiceCard`;
- `PageHeader`, `PageLayout`, `SectionHeading`;
- `Field`, `TextField`, `TextAreaField`, `SelectField`, `CheckboxField`, `RadioGroup`, `FilterGroup`;
- `Disclosure`, `Dialog`, `Drawer`;
- `Alert`, `Notice`, `InlineFeedback`, `AsyncState`, `EmptyState`, `ToastRegion`, `BusyOverlay`;
- `ProgressSteps`, `TaskList`, `TaskRow`, `DetailsList`;
- `LanguageSelector`, `ThemeSelector`;
- `RouteVisualSlot` for sizing/semantics only; it does not choose artwork.

### Domain composites

- `PublicServiceSearch`, `ServiceCatalog`, `PaymentStatusCard`;
- `GuidedServiceFlow`;
- `SmsConversation`, `SmsSimulator`, `LiveSmsMirror`, and internal-only `ReviewerSmsDiagnostics`;
- `RecoveryPlan`, `RecoveryTaskCard`, `RecoveryPacket`;
- `CoverageExplorer`;
- `PrototypeBoundary`.

Domain composites can know Kisan Sahayak language and state. Shared primitives cannot import citizen/demo contexts.

`ServiceIllustration` is a transitional adapter for current assets, not a final primitive or final asset registry. `07_ILLUSTRATION_ASSET_PLAN.md` owns final route-selected assets and their mapping, including the coverage-hierarchy visual. Shared cards/headers accept a visual slot and enforce layout/accessibility; the route chooses the plan-07 asset.

## 3. Action primitives

### 3.1 `Button`

Target API:

```ts
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "inverse";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  loadingLabel?: string;
  fullWidth?: boolean | "compact-container";
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
};
```

Obligations:

- always renders `<button>` and defaults to `type="button"`;
- submit use must be explicit;
- supports idle, hover, active, focus-visible, disabled, and loading;
- loading keeps the accessible name stable or uses `loadingLabel`, sets `aria-busy`, and prevents duplicate activation;
- icons are hidden from assistive technology unless they are the only label, which is not allowed for `Button`;
- label wraps; minimum target is 44×44 CSS px;
- full-width below a 30rem action container, intrinsic above it;
- danger is reserved for consequential actions and cannot rely on red alone.

Current-to-target migration:

- replace `ActionButton` at `components/Shared.tsx:186-198`;
- replace direct `<button className="button ...">` uses in `PublicServiceHub.tsx`, `ServicesPage.tsx`, `SyntheticServiceFlow.tsx`, and state pages;
- retain click handlers, submit types, disabled logic, and labels;
- remove `.button--full` as a string-concatenated modifier in favor of the typed prop.

### 3.2 `ButtonLink`

Target API:

```ts
type ButtonLinkProps = {
  to: To;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  fullWidth?: ButtonProps["fullWidth"];
  state?: unknown;
  replace?: boolean;
  children: ReactNode;
};
```

Obligations:

- always renders a React Router link and never receives `disabled`;
- uses an actual anchor for navigation;
- external destinations use a separate `ExternalLink`, include a visible or screen-reader “opens in a new tab” cue, and never masquerade as a button action;
- current route may use `aria-current` only when appropriate;
- shares visual variants with `Button`, not semantics.

Migration:

- replace `PrimaryLink` (`Shared.tsx:169-184`);
- replace all `<Link className="button ...">` call sites;
- preserve `state` used by the public service router (`PublicServiceHub.tsx:327-337`) and login return path.

### 3.3 `IconButton`

Target API:

```ts
type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  icon: ReactNode;
  variant?: "ghost" | "outline" | "solid";
  size?: "md" | "lg";
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
};
```

Obligations:

- required nonempty `label`;
- 44×44 minimum target even if the icon is smaller;
- supports pressed/toggle and disclosure states without conflating them;
- icon is `aria-hidden`;
- tooltip is optional and never the accessible-name source;
- no circular fixed size may clip focus at 200/400% zoom.

Migration:

- public menu and app drawer toggles (`PublicServiceHub.tsx:125-135`, `AppShell.tsx:110-120`);
- SMS send (`SmsSimulator.tsx:148-154`);
- toast dismiss (`Shared.tsx:370-379`);
- copy/refresh controls remain labelled text buttons unless icon-only presentation is explicitly justified.

## 4. Badges

### 4.1 `Badge`

API: `tone: "neutral" | "info" | "success" | "warning" | "danger" | "prototype"`, optional decorative icon, `size`, and children.

States and rules:

- static metadata only; never clickable;
- wraps by default and has no all-caps transformation requirement;
- `prototype` replaces the ambiguous `synthetic`/`mocked` style split while copy still says the precise boundary;
- no live-region behavior;
- icons are decorative because visible text is mandatory.

Migration: consolidate `LabelChip` (`Shared.tsx:55-70`) and page-local category/status pills. Map old tones deterministically and keep visible copy unchanged during the first migration.

### 4.2 `StatusBadge`

API: `status`, `tone`, optional `icon`, and optional `visuallyHiddenPrefix`.

Obligations:

- status text is always present;
- icon shape and text reinforce color;
- minimum contrast applies in light, dark, and forced colors;
- status changes are announced by the owning composite, not by every badge;
- wraps without changing card width.

Migration: replace `StatusBadge` at `Shared.tsx:72-93` and status uses in `StatusCaseCard`; retain “Action needed”, “Current step”, “Completed”, and similar explicit words.

## 5. Cards and service cards

### 5.1 `Card`

API: semantic `as` limited to `article | section | div`, `tone`, `accent`, `interactive`, and composed header/body/footer slots.

Obligations:

- no implicit heading level;
- interactive cards contain one primary link stretched by structure, not nested interactive descendants;
- intrinsic height by default;
- equal-height appearance may use grid stretch but never a fixed text block height;
- focus ring remains visible outside rounded/clipped visuals;
- state surfaces use border/text/icon, not color alone.

Migration:

- service panels, status cards, notice cards, resources, contacts, reviewer scenarios, help cards, and route-local card markup;
- retain semantic `section`/`article` choices and labels during migration;
- remove decorative negative-margin card headers in `design-system.css:4342-4368`.

### 5.2 `ServiceCard`

API:

```ts
interface ServiceCardProps {
  to: To;
  title: string;
  description: string;
  family: "payments" | "registration" | "profile" | "grievance" | "discovery" | "help";
  visual?: ReactNode;
  badges?: ReactNode;
  actionLabel?: string;
  routeState?: unknown;
}
```

States: default, hover, focus-visible, unavailable/source-gap, visited where browser policy permits.

Responsive:

- one intrinsic column below card-grid 30rem;
- auto-fit two columns at 30rem and up;
- three only at card-grid 60rem;
- visual uses a bounded aspect-ratio, not a 9/10rem fixed row;
- title and action remain visible if images/styles fail.

Accessibility:

- one anchor per card;
- heading level supplied by the owning list/section;
- informative illustration has a concise title only when it adds information; otherwise hidden;
- unavailable services are not represented by a dead link.

Migration:

- public `.portal-service-card` (`PublicServiceHub.tsx:327-354`);
- authenticated `.home-service-card` (`CitizenHomePage.tsx:259-270`);
- catalog `.complete-service-grid > a` (`ServicesPage.tsx:137-165`);
- preserve routes, service IDs, route state, source-gap badges, and localization.

## 6. Page structure

### 6.1 `PageHeader`

API: eyebrow, title, description, back link, optional status, optional route-owned visual slot, optional actions, and generated heading ID. The header does not select an asset kind; plan 07 and the owning route do.

Variants: public, service, compact, recovery.

Obligations:

- exactly one route-level `<h1>` in the normal loaded state;
- back navigation is a link with destination, not browser-history-only behavior;
- DOM order is back link → context/status → h1 → description → actions → optional art;
- art never precedes the h1 in accessibility order;
- compact one-column base; optional split at `page-region >=42rem`;
- long Hindi/Hinglish and 400% zoom cannot crop status or art.

Migration: replace `ServicePageHeader` (`PortalShared.tsx:16-66`), `page-intro` headers in `CasePage`/`ReviewerPage`, and compatible public state headings.

### 6.2 `PageLayout`

API: main children, optional related aside, `width: "reading" | "form" | "wide"`, optional container name.

Obligations:

- main content precedes aside in DOM;
- one column by default;
- aside split at `page-region >=60rem`;
- aside sticky only at viewport 64rem+, sufficient height, and no modal open;
- no child has to know app sidebar width;
- related content uses `<aside aria-labelledby>` with a visible heading where practical.

Migration: replace `ServicePageLayout` (`PortalShared.tsx:68-89`) and page-specific wrappers; keep all existing aside content.

### 6.3 `SectionHeading`

API retains eyebrow/title/description/alignment but adds `level: 2 | 3` and `id`.

Migration: `Shared.tsx:110-128`. Alignment is visual only; centered text must retain readable line lengths.

## 7. Fields, radio groups, and filters

### 7.1 `Field`

API:

```ts
interface FieldProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  children: ReactElement;
}
```

`TextField`, `TextAreaField`, `SelectField`, and `CheckboxField` compose it.

Obligations:

- persistent visible label; placeholder is example only;
- generated hint/error IDs merged into `aria-describedby`;
- `aria-invalid` only on invalid controls;
- required is conveyed visually and programmatically;
- errors name the problem and correction;
- minimum 44 px target, 16 px mobile font to avoid automatic zoom;
- text area includes current/maximum count where a maximum exists;
- autocomplete/input mode are intentional; sensitive demo fields keep current restrictions;
- error summary focuses after submit, links to fields, and does not erase user input.

Migration:

- move field rendering and validation presentation out of `SyntheticServiceFlow.tsx:348-488`;
- retain `safePattern`, required validation, values, group progression, and noValidate behavior;
- preserve the strong existing focus management at `SyntheticServiceFlow.tsx:95-111,348-372`;
- migrate login fields (`ReviewerLogin.tsx:92-116`), service/help searches, contacts filters, and SMS composer.

### 7.2 `RadioGroup`

API: legend, value, options with label/description/disabled, error/hint, and change handler.

Obligations:

- native `fieldset`/`legend` and radio inputs;
- entire label target activates the input;
- one Tab stop for the group under native behavior, arrows change selection;
- selected state visible in forced colors;
- one column base, optional compact split at 30rem only when descriptions fit.

Migration: grievance appropriateness choices (`GrievancePage.tsx:180-217`). Do not convert native radios to `aria-pressed` buttons.

### 7.3 `FilterGroup`

API: accessible label/legend, single or multi mode, options, selected values, result-control ID.

Obligations:

- use a fieldset of toggle buttons for a small immediate filter or a select for long lists;
- `aria-pressed` reflects state;
- result count is a separate polite, atomic status;
- buttons wrap and remain 44 px high;
- changing a filter does not move focus or announce the entire result grid.

Migration:

- service categories (`ServicesPage.tsx:114-127`);
- payment years (`PaymentsPage.tsx:228-241`);
- resource categories (`HelpResourcePages.tsx:346-358`);
- beneficiary list/map toggle is removed when Coverage Explorer replaces the map;
- add a semantic group label to `.help-category-filter` (`HelpResourcePages.tsx:101-113`), which is currently only a `<div>`.

### 7.4 `GuidedServiceFlow`

The public API accepts typed field groups, validation/errors, progress labels, review data, operation callbacks, and a controlled state machine. Manage-benefit flows use this canonical state shape:

```ts
type GuidedFlowState =
  | { phase: "INPUT"; substate: "EDIT" | "EXPLAIN" | "CONFIRM" }
  | { phase: "VERIFY"; pending?: boolean; error?: string }
  | { phase: "SAVE"; pending?: boolean; error?: string }
  | { phase: "COMPLETE"; receipt: FlowReceipt };
```

`EXPLAIN` and `CONFIRM` are `INPUT` substates for Manage flows, not top-level phases and not separate route content. This keeps field values, error ownership, Back behavior, and progress semantics stable while consequence explanation and consequential confirmation are shown.

Obligations:

- one `<form>` with shared `Field`, `RadioGroup`, feedback, progress, and action primitives;
- Back/Change then Continue/Submit in identical DOM, visual, and keyboard order;
- failed verify/save returns to the relevant state without clearing values;
- Explain and Confirm retain the `INPUT` step announcement and heading context;
- review/confirmation for consequential actions names the action and affected synthetic record;
- transition motion occurs only after a user action or result and is static under reduced motion.

Migration: refactor `SyntheticServiceFlow.tsx` into this domain composite without changing its validation, grouping, retry, receipt, or callback behavior. Configure refund, surrender, revocation, and state-transfer Explain/Confirm screens through the `INPUT` substate contract.

## 8. Disclosure, dialog, and drawer

### 8.1 `Disclosure`

API: summary/trigger label, children, default open, controlled open, tone, and ID.

Obligations:

- prefer native `<details>/<summary>` for independent content;
- custom disclosure uses button with `aria-expanded` and `aria-controls`;
- expanded content has a stable ID;
- opening never steals focus unless it starts a workflow;
- animation is optional and removed under reduced motion;
- summary target is at least 44 px.

Migration:

- `ContextualAssist` (`Shared.tsx:300-311`);
- `ExplainThis` (`PortalShared.tsx:274-305`);
- recovery task action guide (`CaseWorkspace.tsx:184-208`);
- FAQ, payment details, profile technical details, recovery details, request timeline.

### 8.2 `Dialog`

API: open/onOpenChange, title, description, children, initial focus, return-focus reference, close label, size.

Obligations:

- use native `<dialog>` where support/testing permits, otherwise a proven ARIA dialog pattern;
- `aria-modal="true"`, labelled title, optional description;
- focus enters, cycles, and returns;
- Escape closes unless an explicitly documented destructive confirmation is in progress;
- background is inert and body scroll is locked without layout shift;
- screen-reader virtual cursor cannot reach the background;
- safe-area and 100dvh-aware, with an internally scrollable body.

No current generic dialog exists. Introduce it before any modal confirmation or mobile navigation migration.

### 8.3 `Drawer`

API extends Dialog with side (`inline-start` only here), navigation mode, and optional footer.

Responsive:

- active below 64rem;
- no drawer instance or modal semantics at 64rem+;
- max inline size `min(88vi, 21rem)`;
- header/close and footer remain reachable in short viewports.

Migration: replace hand-rolled AppShell state/focus trap (`AppShell.tsx:24-102,110-191`). Preserve its Escape, loop, inert, hidden, body-lock, route-close, and focus-return behavior while adding `aria-modal` and canonical 64rem matching.

The public navigation menu below `80rem` composes `Dialog` as a modal top sheet. Its API requires an accessible menu title, a visible labelled close control, opener/return-focus reference, route-selection close callback, and safe-area-aware scroll body. It traps focus, makes the background inert, closes on Escape, and returns focus when the opener remains mounted. At `80rem+`, render inline navigation only when the `public-nav` container is at least `60rem`; do not leave dialog semantics mounted.

## 9. Feedback and state components

### 9.1 `Alert` and `Notice`

API: tone, title, children, optional action, `announce?: "assertive" | "polite" | false`.

Rules:

- static guidance does not use `role=alert`;
- newly injected blocking errors are assertive;
- newly injected confirmations/statuses are polite;
- visible title and icon accompany tone;
- action stays adjacent and stacks below 30rem.

Migration: `DisclosureBanner`, `NoticeCard`, `SyntheticNotice`, route-gap/source cards, safety notes, context banners, and inline grievance/eKYC states.

### 9.2 `AsyncState` and `EmptyState`

API: state (`loading | empty | error | stale | success`), title, description, illustration, primary/secondary actions, heading level.

Rules:

- loaded route has one h1 even when data fails;
- loading status is polite and atomic, error is assertive only after a user-triggered failure;
- retry button retains focus and state;
- no fixed 12/18/26rem blank area;
- illustration is optional and collapses in short viewports.

Migration: merge `EmptyState` and `AsyncState` (`Shared.tsx:200-259`) with repeated `citizen-loading`, `service-no-results`, `no-revocation-request`, map-empty, and catalog-state patterns.

### 9.3 `ToastRegion`

API: queue of typed notifications with title/message/actions/dismiss/persistence.

Rules:

- one named region, `aria-live=polite`; urgent failures may use a dedicated alert;
- focus is not moved for passive notices;
- retry and dismiss are normal 44 px controls;
- persistent errors remain until dismissed; success can time out with enough reading time and pause on hover/focus;
- safe-area-aware and above mobile navigation;
- does not obscure focused elements at 200/400% zoom.

Migration: `ErrorToast` (`Shared.tsx:351-383`). Preserve both citizen and demo retry paths.

### 9.4 `BusyOverlay`

Rules:

- only for truly blocking work;
- route region gets `inert`/`aria-busy`;
- status text is announced once;
- no spinner-only label;
- nonblocking operations keep local button loading states instead.

Migration: `LoadingOverlay` (`Shared.tsx:313-349`), preserving current exclusion of public and interpretation work.

## 10. Progress, tasks, and details

### 10.1 `ProgressSteps`

API keeps id/label/description/status and adds optional status label override and orientation `auto | vertical | horizontal`.

Rules:

- ordered list;
- explicit visible status text;
- `aria-current="step"` for current only;
- decorative connectors hidden from accessibility;
- vertical base; horizontal only at `flow-region >=42rem`;
- no fixed step height; translation may wrap.

Migration: `PortalShared.tsx:154-202`, payment stages, registration status, revocation status, and `GuidedServiceFlow`.

### 10.2 `TaskList` / `TaskRow`

API: stable ID, title, description, status/tone, link or action (mutually exclusive), metadata, and optional disclosure content.

Rules:

- use link for destination, button for same-page action, static element for unavailable task;
- disabled static rows must not be rendered as disabled buttons;
- status is text;
- one-column base with status below title; optional compact row at 30rem;
- focus target includes task title and outcome.

Migration: `TaskRows` (`PortalShared.tsx:204-242`), request histories, notifications, geography rows (into Coverage Explorer), and recovery task headers.

### 10.3 `DetailsList`

API: items with term, description, value, optional copy action, and sensitivity classification.

Rules:

- semantic `<dl>`;
- one column below 30rem, paired term/value at 30rem+;
- values wrap anywhere only for tokens/references;
- never truncate consequential content;
- can announce changed values only through the owning state, not the full list.

Migration: `DetailList` (`PortalShared.tsx:322-333`), recovery detail cards, profile data, contacts, payment receipts, and synthetic request receipts.

## 11. Language and theme

### 11.1 `LanguageSelector`

API: selected `en | hi | hi-Latn`, change callback, compact mode, placement.

Rules:

- label is always programmatically available;
- native select is acceptable and preferred if custom listbox behavior cannot meet the full keyboard model;
- custom implementation supports arrows, Home/End, Enter/Space, Escape, click outside, Tab exit, selected state, focus return, and unique IDs;
- option text carries its own `lang`;
- selecting a language updates `<html lang>` to `en`, `hi`, or `hi-Latn`, not always `en`;
- translated content is not hidden merely to make the header fit.

Migration: `LanguageToggle` (`LanguageContext.tsx:271-418`). Keep stored preference and current copy lookup. Correct the hard-coded root language in `LanguageContext.tsx:239-242`.

### 11.2 `ThemeSelector`

API: light/system/dark preference, resolved theme, compact mode.

Rules:

- labelled group with pressed state;
- target size and forced-color selection remain visible;
- system option announces current resolved theme without changing its underlying value;
- compact presentation may hide visible labels only while retaining names;
- no dependence on color preview alone.

Migration: rename `ThemeToggle` (`ThemeToggle.tsx:14-39`) after behavior is covered; preserve context persistence and system change response.

## 12. SMS components

### 12.1 `SmsConversation`

API: messages, sender labels, delivery state, busy state, empty state, composer props, max length. `SmsConversation` is the single presentational conversation API used by simulator, diagnosed conversation, and live-mirror compositions; do not introduce a parallel phone-log primitive.

States: no session, ready, sending, response pending, delivery pending/delivered/failed, stopped, expired, error.

Responsive:

- phone chrome is a visual variant, not a fixed 590 px container;
- message log is bounded with dynamic viewport units;
- composer remains visible without becoming globally sticky;
- bubbles use readable line length and break long tokens;
- support controls move below the log under 42rem.

Accessibility:

- unique IDs per instance;
- labelled `role=log`, additions only, polite announcements;
- historic messages are not all reannounced on each update;
- delivery text is visible, not icon-only;
- log is keyboard scrollable but does not trap Tab;
- form has a visible label, character limit feedback, and error preservation.

Migration: extract from `SmsSimulator.tsx:59-214`; preserve initialize, send, retry text retention, auto-scroll, suggested messages, language switch, restart, and demo labels.

### 12.2 `SmsSimulator`

Becomes a stateful domain adapter around `SmsConversation`, not the owner of phone layout primitives. API remains optional class/variant plus an optional initial suggestion. It continues to call DemoContext exactly as today.

### 12.3 `LiveSmsMirror`

Citizen API: conversation feed, citizen-safe transport availability/context, refresh, copied state, and service-route action; the current hook can remain in a connected wrapper but must sanitize its presentation model.

States: checking, simulator default, live, live stale, unavailable with cached data, empty live feed, actions ready.

Obligations:

- one live status announcement per meaningful transition;
- conversation `role=log` specifies additions/relevant behavior;
- stale and unavailable are written text;
- copy and refresh expose completion without relying on a short timeout alone;
- transport/public number is never treated as identity.
- citizen routes never receive or render raw provider, processing-stage, timestamp, confidence, or event diagnostics.

Migration: `LiveSmsMirror.tsx:15-242` and route bridge. Preserve feed truthfulness, stale cache, retry, link state, and allowlist copy while replacing citizen diagnostic panels with safe transport/context copy.

### 12.4 `ReviewerSmsDiagnostics`

API: raw provider, processing stage, provider timestamp, interpretation confidence, event type/payload summary, correlation/reference, and diagnostic status. This composite is available only under `/internal/reviewer`; citizen routes must not import or render it.

Obligations:

- label raw fields explicitly as internal synthetic diagnostics;
- use a semantic details list/event list, not color-only badges;
- format timestamps with visible timezone and machine-readable `<time>`;
- disclose confidence as reviewer evidence, never as citizen certainty;
- redact secrets and personal data;
- stack below `42rem`; a diagnostic rail is allowed only when the reviewer container reaches `42rem`.

## 13. Recovery components

### 13.1 `RecoveryPlan`

API: case summary, explanation, tasks, completion, payment advance, packet state, and callbacks. It must receive domain data; it must not compute rule outcomes.

Regions:

1. case status and prototype label;
2. plain-language explanation;
3. ordered task list;
4. what happens next;
5. optional payment advance;
6. escalation packet;
7. boundary notice.

Accessibility:

- one h1 when standalone, h2 when embedded;
- status changes announced once at the plan level;
- task order preserved;
- no automatic focus to every updated card;
- packet copy/download has persistent textual result and error handling.

Migration: `CaseWorkspace.tsx:21-425`; preserve `markTaskDone`, `applyMockTask`, `advancePayment`, `generatePacket`, packet readiness, clipboard/download, and embedded heading behavior.

### 13.2 `RecoveryTaskCard`

API: number, title, status, why, actor, location, ask text, carry items, expected next, safety, expanded, and callbacks.

States: open, self-reported/waiting recheck, complete, operation pending, operation error.

Responsive/a11y:

- title receives width priority;
- action guide is a controlled disclosure with stable ID;
- status, responsible party, place, ask, safety, and expected next use visible labels;
- CTA follows its explanation and becomes full width below 30rem;
- self-report and external/synthetic recheck remain visibly separate events.

Migration: merge duplicate recovery-card structures in `AppHome.tsx:140-221` and `CaseWorkspace.tsx:147-284` without changing domain semantics.

### 13.3 `RecoveryPacket`

API: readiness, packet content, generate/copy/download callbacks, errors.

Rules:

- draft/not-filed boundary is adjacent to every export action;
- copy confirmation uses a live status and does not disappear before it can be perceived;
- download name/type stay deterministic;
- unavailable state explains the prerequisite action.

## 14. Coverage Explorer — map replacement

The active `/beneficiaries` route currently offers list and map modes (`BeneficiaryPage.tsx:25-30,152-170,211-275`) and lazy-loads `SyntheticGeographyMap` (`BeneficiaryPage.tsx:23`). The SVG uses an India-like silhouette despite calling itself non-geographic (`SyntheticGeographyMap.tsx:30-40`). The remaster rejects that pattern.

Target `CoverageExplorer` API:

```ts
interface CoverageExplorerProps {
  nodes: GeographyNode[];
  selectedId?: string;
  query: string;
  onQueryChange(value: string): void;
  onSelect(id: string): void;
  onGoToAncestor(id?: string): void;
  suppressionThreshold: number;
  loading?: boolean;
  error?: string;
  onRetry?(): void;
}
```

Required composition:

- heading and brief explanation;
- semantic breadcrumb navigation;
- current-level search;
- current selection summary;
- list of child areas as buttons or links;
- aggregate fact cards/list;
- privacy-suppression notice;
- empty/loading/error states;
- optional route-owned coverage-hierarchy asset defined by `07_ILLUSTRATION_ASSET_PLAN.md`, secondary to and never a substitute for the hierarchy/list;
- optional non-geographic comparison view, such as ordered bars backed by the same accessible list/table data; no map mode or geographic silhouette is a target state.

States:

- root, intermediate level, village/leaf, filtered results, no results, suppressed count, loading, error;
- current location uses text plus `aria-current`;
- after selection, focus moves to the new level heading and a polite status announces level/name/result count;
- Back/Up is a labelled action and browser back continues to work if route state is later encoded in the URL.

Responsive:

- list is always first and always present;
- one column below 30rem;
- summary facts may use two columns at 30rem and four only at 60rem;
- results may use two columns at 42rem if every row retains a coherent reading order;
- no SVG minimum height, pan, zoom, hover-only region, or geographic India shape.

Migration:

1. preserve `selectedId`, hierarchy traversal, query filtering, `safeCount`, breadcrumbs, summaries, and privacy threshold from `BeneficiaryPage.tsx`;
2. remove the MAP/LIST state and toggle;
3. remove the active lazy import and all active references to `SyntheticGeographyMap`;
4. retain a single accessible list-first route called Coverage Explorer in UI copy;
5. delete the old map component/CSS only in the implementation change after reachability tests pass.

## 15. Migration map by current file

| Current file | Target ownership |
| --- | --- |
| `components/Shared.tsx` | action, badge, feedback/state, boundary, and utility primitives |
| `components/PortalShared.tsx` | page header/layout, panel/card, progress, tasks, disclosure, details |
| `components/AppShell.tsx` | responsive shell using `Drawer`, desktop sidebar, and mobile bottom navigation |
| `components/SyntheticServiceFlow.tsx` | `GuidedServiceFlow` using shared fields, progress, feedback, and actions |
| `components/SmsSimulator.tsx` | connected simulator wrapper plus shared `SmsConversation` |
| `components/LiveSmsMirror.tsx` | connected citizen-safe SMS composite; raw diagnostics move to internal reviewer ownership |
| `components/CaseWorkspace.tsx` | `RecoveryPlan`, `RecoveryTaskCard`, `RecoveryPacket` |
| `components/ServiceIllustration.tsx` | transitional adapter only; final route-owned assets and coverage-hierarchy visual come from plan 07 |
| `components/SyntheticGeographyMap.tsx` | removed from active UI; replaced by `CoverageExplorer` |
| `context/LanguageContext.tsx` | preference/copy provider plus corrected document language; selector moves to UI layer |
| `components/ThemeToggle.tsx` | `ThemeSelector` |
| active page files | composition only; no repeated card/field/filter/state structure |

## 16. Migration order

1. Add tests for current route/state behavior before moving markup.
2. Implement foundations and action/badge primitives.
3. Implement Card, PageHeader, PageLayout, DetailsList, and status/state components.
4. Implement fields, filters, disclosure, dialog, and drawer.
5. Migrate AppShell and public navigation.
6. Migrate catalog/home/help/profile/payment pages.
7. Migrate GuidedServiceFlow and every service that consumes it.
8. Migrate SMS and recovery composites.
9. Replace beneficiary map mode with Coverage Explorer.
10. Remove duplicate selectors and dead component APIs only after all active routes pass.

Each step must be independently shippable. Do not combine component migration with domain-state changes.

## 17. Component definition of done

- Every target component has a typed semantic API and documented state set.
- A component’s accessibility name, focus behavior, and responsive rules are tested with the component.
- Shared primitives do not import application contexts.
- Pages compose components and no longer duplicate base card, field, filter, feedback, or CTA markup.
- Button/link/icon-button semantics are unambiguous.
- Form errors and values survive failed operations.
- Progress, status, task, SMS, and recovery state changes are perceivable without color or motion.
- English, हिन्दी, and Hinglish fit at all required widths and zoom levels.
- Current routes and all synthetic workflow transitions remain functional.
- Coverage Explorer is list-first and no geographic India map is present in the active UI.
