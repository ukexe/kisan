# 02 — Global Design System Plan

Status: implementation plan  
Scope: global web UI foundations and shared component grammar  
Companion plans: [color and contrast](./03_COLOR_CONTRAST_PLAN.md), [typography](./04_TYPOGRAPHY_PLAN.md), and [dark-mode remediation](./21_DARK_MODE_REMEDIATION.md)

## 1. Outcome

Kisan Sahayak will have one citizen-first design system that preserves every public, citizen, reviewer, SMS, Coverage Explorer, recovery, and guided-form capability while removing visual drift. The system must:

- use semantic roles instead of framework, route, or component-specific colors;
- work in English, हिन्दी, and Hinglish without cramped or clipped text;
- meet WCAG 2.2 AA in light, dark, system, forced-colors, reduced-motion, zoom, and reflow conditions;
- keep service identity separate from status meaning;
- make interaction state visible without relying on color alone;
- retain native control behavior and a minimum 44px target;
- permit route composition without permitting route-local palettes.

The canonical light canvas is `#FFF8ED`; the canonical dark canvas is `#0E1714`. The complete, normative color contract is in [03_COLOR_CONTRAST_PLAN.md](./03_COLOR_CONTRAST_PLAN.md).

## 2. Audited baseline

The plan is based on:

- transitional legacy `apps/web/src/design-system.css`;
- transitional legacy `apps/web/src/styles.css`;
- transitional legacy `apps/web/src/portal.css`;
- `docs/DESIGN_SYSTEM.md`;
- shared components in `apps/web/src/components`, including `Shared`, `PortalShared`, `AppShell`, `ThemeToggle`, `SmsSimulator`, `LiveSmsMirror`, `SyntheticServiceFlow`, the current pseudo-geographic component, `ServiceIllustration`, and `CaseWorkspace`. The pseudo-geographic component and `ServiceIllustration` are current-state evidence, not final component contracts.

Current strengths to preserve:

1. Shared React primitives already expose outcome-based buttons, status badges, notices, panels, progress, task rows, disclosures, async states, illustrations, and guided forms.
2. Theme, language, responsive navigation, reduced motion, route focus, live regions, drawer containment, and a current beneficiary list fallback are already represented.
3. Components generally communicate through class names and data attributes rather than inline color.
4. Stable service families already exist for payments, registration, profile, grievance, discovery, and help.
5. The current editorial illustration family supplies useful migration geometry; final art is the named, route-owned scene set in [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md).

Current system risks:

1. `main.tsx` imports the legacy `styles.css`, `portal.css`, and `design-system.css` files; they are unlayered. Later selectors currently win through source order and specificity rather than declared ownership.
2. Both `styles.css` and `design-system.css` define root and dark palettes. Compatibility aliases create a second naming system, so the rendered palette depends on cascade order.
3. Foreground and fill roles are overloaded. In dark mode this causes the primary hover, registration markers, and selected grievance marker to put light text on light fills.
4. The light control border is below the 3:1 meaningful-boundary threshold.
5. The phone and SMS thread use hard-coded light values inside the newer design-system file.
6. Type sizes, weights, tracking, and uppercase treatment are repeated across the legacy style sheets; multiple labels are below 0.75rem.
7. Forced-colors coverage only addresses a small selector list and does not fully cover actions, selection, focus, controls, or route-owned scenes.
8. The current pseudo-geographic visualization and SVG text are transitional. The final target is the Coverage Explorer list plus semantic HTML comparison bars only.

## 3. Non-negotiable system rules

1. `apps/web/src/styles/index.css` is the only application stylesheet entry. It imports modular physical CSS; the three current root style sheets are migration sources and retire.
2. A visual rule consumes a semantic token. A component or route must not consume a raw palette value.
3. A service family may color an icon, illustration, top/side rule, selected marker, or soft context surface. It must not redefine success, warning, danger, info, focus, or primary action.
4. Every filled role has an explicit `on-fill` role. Never infer foreground color from the theme.
5. Every important state has at least two cues: label plus icon, shape, border, position, or text.
6. No framework change is required. Existing React components, routing, state, API behavior, and test capabilities remain.
7. No visual fix may hide, truncate, or remove content.
8. Final illustrations use explicit named route-owned scenes from Plan 07. `ServiceIllustration` is only a transitional adapter and is removed after route migration.
9. All art and UI are static at rest. No passive, scroll-triggered, reveal-on-scroll, ambient, or repeating animation is allowed.

## 4. Cascade and file ownership

### 4.1 Layer order

Declare this exact prelude once in `apps/web/src/styles/index.css` before its module imports:

```css
@layer reset, tokens, base, primitives, components, patterns, routes, states, utilities, a11y;

@import "./tokens.css";
@import "./base.css";
@import "./layout.css";
@import "./primitives.css";
@import "./shell.css";
@import "./public.css";
@import "./services.css";
@import "./recovery.css";
@import "./forms.css";
@import "./support.css";
@import "./utilities.css";
```

No rule may remain unlayered after migration. Layer order, not import order or specificity escalation, determines ownership. The layer model is logical; physical CSS is modular.

| Layer | Final physical module | Allowed content |
|---|---|---|
| `reset`, `base` | `styles/base.css` | box sizing, normalization, body, headings, links, selection, native inheritance |
| `tokens` | `styles/tokens.css` | all light/dark color, type, spacing, shape, depth, motion, and z-index properties |
| `patterns`, `routes` | `styles/layout.css` | grids, named containers, responsive composition, shared page geometry |
| `primitives`, `components`, `states` | `styles/primitives.css` | buttons, badges, notices, fields, icon containers, surfaces, stacks, clusters, shared states |
| `patterns`, `components`, `states` | `styles/shell.css` | app shell, authenticated navigation, drawer, bottom navigation, overlays |
| `patterns`, `routes`, `states` | `styles/public.css` | public site/header/footer/landing composition and states |
| `components`, `routes`, `states` | `styles/services.css` | citizen service pages, service cards, status/progress, named route scenes |
| `components`, `routes`, `states` | `styles/recovery.css` | recovery cards, details, ownership, action groups |
| `components`, `routes`, `states` | `styles/forms.css` | fields, guided flows, validation, review, submission states |
| `components`, `routes`, `states` | `styles/support.css` | SMS, Help/Resources, Coverage Explorer list/bars, reviewer and support states |
| `utilities`, `a11y` | `styles/utilities.css` | utilities, focus, reduced motion, forced colors, more contrast, print |

### 4.2 Ownership boundaries

- `main.tsx` imports only `./styles/index.css` in the final system.
- `styles/index.css` contains the layer prelude and ordered `@import` statements; it contains no component declarations.
- The twelve files listed above are the complete physical CSS set under `apps/web/src/styles/`; no nested CSS folders or additional page/component sheets are permitted.
- `styles.css`, `portal.css`, and `design-system.css` are transitional legacy inputs. They may coexist only during migration and are deleted after their rules move to modules.
- Transitional rules must be wrapped in their destination logical layer so legacy source order cannot change behavior.
- Route modules may bind `--service-accent` and `--service-soft` only to canonical service tokens; they do not define palettes or shared primitives.
- `docs/DESIGN_SYSTEM.md` is updated only in the eventual implementation change, after the four plans agree and tokens are implemented.

## 5. Token architecture

Use four explicit namespaces:

- foundation: `--color-*`, `--space-*`, `--radius-*`, `--border-*`, `--shadow-*`, `--size-*`, `--z-*`;
- semantic status: `--status-{success|warning|danger|info}-{fg|soft|fill|on-fill}`;
- service identity: `--service-{payments|registration|profile|grievance|discovery|help}-{fg|soft|fill|on-fill}`;
- component aliases only when a component has a real cross-theme contract, for example `--sms-thread`, not merely to rename a foundation token.

Every alias must resolve in one direction to a canonical token. Alias chains longer than one hop and circular aliases are prohibited.

## 6. Spacing

### 6.1 Fixed scale

| Token | Value | Use |
|---|---:|---|
| `--space-0` | `0` | explicit reset |
| `--space-1` | `0.25rem` | icon/text micro-gap only |
| `--space-2` | `0.5rem` | inline controls, compact stacks |
| `--space-3` | `0.75rem` | related field and card content |
| `--space-4` | `1rem` | mobile gutter, standard component inset |
| `--space-5` | `1.25rem` | card inset |
| `--space-6` | `1.5rem` | section groups and desktop card inset |
| `--space-8` | `2rem` | component separation |
| `--space-10` | `2.5rem` | compact section separation |
| `--space-12` | `3rem` | section separation |
| `--space-16` | `4rem` | large section block |
| `--space-20` | `5rem` | major desktop section block |
| `--space-24` | `6rem` | exceptional landing-page separation |

Fluid aliases:

```css
--space-page-gutter: clamp(1rem, 0.6rem + 2vw, 2.5rem);
--space-section: clamp(3rem, 2rem + 5vw, 6.5rem);
--space-cluster: clamp(0.75rem, 0.6rem + 0.75vw, 1.25rem);
```

Rules:

- A new arbitrary gap is not allowed when a scale token is within 2px.
- Internal component spacing uses fixed tokens; page and section framing may use the three fluid aliases.
- Spacing must survive 200% text spacing overrides without overlap.

## 7. Layout and grid

### 7.1 Width and measure

| Token | Value | Contract |
|---|---:|---|
| `--content-wide` | `76.25rem` | public and citizen maximum content width |
| `--content-reading` | `68ch` | prose and explanatory copy |
| `--content-compact` | `34rem` | notices, authentication, simple states |
| `--content-form` | `44rem` | guided form column |
| `--grid-gap` | `clamp(1rem, 0.75rem + 1vw, 1.5rem)` | page grid gap |

The standard container is:

```css
width: min(100% - (2 * var(--space-page-gutter)), var(--content-wide));
margin-inline: auto;
```

### 7.2 Responsive contract

Author complete base styles first. These are the only global layout thresholds:

| Mode | CSS condition | Required behavior |
|---|---|---|
| compact | base, below `48rem` | one-column source order, drawer plus bottom navigation, full-width critical actions |
| medium | `@media (min-width: 48rem)` | tablet spacing and selected two-column groups; no desktop sidebar |
| wide | `@media (min-width: 64rem)` | desktop citizen sidebar, desktop page gutters, eligible sticky asides |
| expansive | `@media (min-width: 80rem)` | full public navigation after content-fit checks, eligible three-column groups, larger outer whitespace |

Use named inline-size containers for component composition. The only container thresholds are base, `30rem`, `42rem`, and `60rem`:

| Container mode | Query | Required behavior |
|---|---|---|
| compact | base, below `30rem` | stack; no side-by-side label/value assumption |
| comfortable | `@container <name> (min-width: 30rem)` | two short controls or facts may share a row |
| split | `@container <name> (min-width: 42rem)` | copy plus compact visual/action rail may split |
| expansive | `@container <name> (min-width: 60rem)` | eligible three-card, main/aside, or horizontal-progress composition |

Required names are `public-nav`, `page-region`, `card-grid`, `flow-region`, `sms-region`, and `coverage-region`, matching [05 Layout and Responsive Plan](./05_LAYOUT_RESPONSIVE_PLAN.md).

Implementation requirements:

- Use `minmax(0, 1fr)` for flexible tracks.
- Use `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))` for reusable card collections.
- Do not encode fixed card heights. `min-height` is allowed for target size or deliberate rhythm only.
- Preserve DOM order when visual grid placement changes.
- Treat every current one-off pixel width query only as legacy evidence and a deletion boundary probe; none remains normative.
- Run a dedicated `320px` stress/reflow case, plus probes immediately below/at/above `48rem`, `64rem`, `80rem`, `30rem`, `42rem`, and `60rem`. A 1440px probe verifies max-width behavior without creating a new breakpoint.

## 8. Shape, borders, and elevation

### 8.1 Radius

| Token | Value | Use |
|---|---:|---|
| `--radius-xs` | `0.375rem` | tiny markers only |
| `--radius-sm` | `0.75rem` | controls, badges, compact cards |
| `--radius-md` | `1rem` | cards, notices, popovers |
| `--radius-lg` | `1.5rem` | major panels and page introductions |
| `--radius-xl` | `2rem` | hero or phone shell only |
| `--radius-pill` | `9999px` | chips and circular/pill controls |

### 8.2 Border

| Token | Value | Use |
|---|---:|---|
| `--border-0` | `0` | intentional removal |
| `--border-1` | `1px` | separators and component outlines |
| `--border-2` | `2px` | selected/error control |
| `--border-accent` | `4px` | status or service side/top cue |
| `--border-focus` | `3px` | focus indicator |

`--color-border` is separator-only. `--color-border-control` is mandatory for input, select, textarea, icon button, segmented control, and other meaningful boundaries. Their verified color values are in the color plan.

### 8.3 Elevation

Light:

```css
--shadow-1: 0 1px 2px rgb(29 48 42 / 8%), 0 8px 24px rgb(29 48 42 / 7%);
--shadow-2: 0 3px 8px rgb(29 48 42 / 9%), 0 20px 48px rgb(29 48 42 / 10%);
--shadow-3: 0 9px 24px rgb(29 48 42 / 11%), 0 34px 76px rgb(29 48 42 / 14%);
```

Dark:

```css
--shadow-1: 0 2px 4px rgb(0 0 0 / 30%), 0 9px 26px rgb(0 0 0 / 20%);
--shadow-2: 0 4px 10px rgb(0 0 0 / 36%), 0 22px 52px rgb(0 0 0 / 26%);
--shadow-3: 0 10px 28px rgb(0 0 0 / 42%), 0 38px 82px rgb(0 0 0 / 32%);
```

Elevation rules:

- A shadow never replaces a border for a meaningful boundary.
- `shadow-1` is the default raised card; `shadow-2` is a popover or emphasized case; `shadow-3` is a drawer, modal, or toast.
- Nested cards normally use no shadow.
- Dark surfaces must change tone as well as shadow.

## 9. Icons and controls

### 9.1 Icon scale

| Token | Size | Use |
|---|---:|---|
| `--icon-xs` | `1rem` | inline metadata |
| `--icon-sm` | `1.25rem` | buttons and fields |
| `--icon-md` | `1.5rem` | notices and status |
| `--icon-lg` | `2rem` | empty states and cards |
| `--icon-xl` | `2.5rem` | feature visual only |

Use a 1.75–2px stroke for Lucide icons. Decorative icons are `aria-hidden`; icon-only controls require a specific accessible label. Icons may reinforce but never replace text for status or primary action.

### 9.2 Control scale

| Token | Size | Use |
|---|---:|---|
| `--control-target-min` | `2.75rem` | absolute interactive target minimum |
| `--control-height` | `3rem` | standard button and input |
| `--control-height-comfortable` | `3.25rem` | search and high-priority forms |
| `--control-icon` | `2.75rem` square | icon button |
| `--control-check` | `1.25rem` visual within 44px label | checkbox/radio |

Controls must allow two-line labels, retain at least 0.75rem inline padding, and never reduce the target below 44px to fit a toolbar.

`--control-target-min` is the canonical minimum-target token; aliases such as `--control-min`, `--target-min`, or route-local target variables are prohibited.

## 10. Z-index

| Token | Value | Owner |
|---|---:|---|
| `--z-base` | `0` | normal content |
| `--z-raised` | `10` | local decorative overlap |
| `--z-sticky` | `100` | in-page sticky content |
| `--z-header` | `200` | public/app header |
| `--z-bottom-nav` | `300` | mobile navigation |
| `--z-backdrop` | `400` | drawer backdrop |
| `--z-drawer` | `500` | navigation drawer |
| `--z-popover` | `600` | language/theme menus |
| `--z-toast` | `700` | non-modal feedback |
| `--z-modal-backdrop` | `800` | modal backdrop |
| `--z-modal` | `900` | modal content |
| `--z-skip-link` | `1000` | focused skip link |

Components may not invent values between tiers. A component that needs local overlap creates an isolated stacking context and uses `--z-raised`.

## 11. Service identity

Stable families:

- payments — warm amber/brown;
- registration — blue;
- profile and corrections — purple;
- grievance — coral/rose;
- beneficiary discovery — teal;
- help/resources/SMS — indigo.

Bind identity through `data-service-family` or a route-root variable:

```css
[data-service-family="payments"] {
  --service-accent: var(--service-payments-fg);
  --service-soft: var(--service-payments-soft);
  --service-fill: var(--service-payments-fill);
  --service-on-fill: var(--service-payments-on-fill);
}
```

Rules:

1. Service identity can appear on a page introduction, a named route-owned scene from Plan 07, top/side border, icon container, selected service card, or route navigation marker.
2. Normal body copy uses `--color-text` or `--color-text-muted`, not service color.
3. Success remains success green on every service route; grievance coral does not mean error.
4. Primary actions remain primary forest unless the action is itself a service-selection control.
5. Service fills always use the matching `on-fill`; registration and grievance must never reuse their light dark-mode foreground accents as fills.

Exact service values and ratios are normative in the [color plan](./03_COLOR_CONTRAST_PLAN.md).

## 12. Component and state grammar

| State | Visual contract | Non-color cue |
|---|---|---|
| default | surface + readable text + required boundary | label and component shape |
| hover | tokenized surface/border change; no layout shift | pointer affordance or underline |
| active/pressed | stronger fill or inset treatment | 1px visual press/scale, `aria-pressed` where applicable |
| focus-visible | 3px focus ring with 3px offset | persistent ring independent of hover |
| selected/current | soft context plus 2px/accent marker | check, current bar, `aria-current`, or selected label |
| disabled | `--color-text-muted` on `--color-surface-muted` with `--color-border-control`; opacity remains `1` | native `disabled`/`aria-disabled`, no pointer |
| read-only | normal readable text on muted surface | visible “Read only” helper where consequential |
| busy | control label remains specific | spinner plus `aria-busy`; prevent duplicate action |
| success | success foreground/soft/fill roles | check icon and explicit success text |
| warning | warning roles | alert/clock icon and “Needs action”/“Waiting” text |
| danger/error | danger roles | error icon, prefix, summary, field association |
| info | info roles | information icon and descriptive label |

Hover styles belong inside `@media (hover: hover) and (pointer: fine)`. Focus and selected rules must still work on touch and keyboard.

## 13. Native controls

1. Apply `font: inherit`, semantic text/surface tokens, and `color-scheme` at the theme root.
2. Keep native select affordances. Use `appearance: none` only when an equally visible arrow, high-contrast fallback, and platform tests are supplied.
3. Use `accent-color: var(--color-primary-fill)` for checkbox, radio, range, and progress where supported.
4. Inputs, selects, and textareas use `--color-border-control`; separators use `--color-border`.
5. Placeholder text is supplemental only and uses the approved subtle text token. It never replaces a persistent label.
6. Invalid controls use a 2px danger boundary, `aria-invalid`, associated error text, and an error summary for multi-field forms.
7. Disabled controls retain opacity `1`; browser autofill must preserve readable foreground and an explicit inset surface.
8. Textareas resize vertically and start at least `8rem` high.
9. Focus outlines are never removed. Component focus decoration may add to, not replace, the global indicator.

## 14. Typography and content

The exact type roles, Devanagari line heights, weight constraints, label minimums, wrapping behavior, and numeric formatting are normative in [04_TYPOGRAPHY_PLAN.md](./04_TYPOGRAPHY_PLAN.md). Global implementation must not merge until:

- essential prose, form input values, and recovery instructions are at least `1rem`; instructional and recovery prose keeps line-height `>= 1.45`;
- button, tab, and control labels may use the normative `0.9375rem/1.25` role from Plan 04;
- metadata is at least `0.75rem`;
- no Hindi heading inherits negative tracking or uppercase transformation;
- SMS messages use the body role and SMS metadata uses the caption role;
- amounts and identifiers use their defined numeric/technical behavior.

## 15. Implementation sequence

### Phase 0 — lock the baseline

- Capture representative light and dark screenshots for public home, citizen home, payments/recovery, registration, grievance, the Coverage Explorer list and semantic comparison bars, help/resources, SMS, guided form, reviewer login, safety, and error/loading states.
- Capture the current pseudo-geographic view only as retirement evidence; it is not a final visual baseline.
- Record current contrast failures listed in the color and dark-mode plans.
- Inventory every custom property definition and every raw color literal.

### Phase 1 — establish cascade and canonical tokens

- Create exactly the flat `apps/web/src/styles/` files listed in Section 4 and one entry point, `styles/index.css`; do not create nested CSS directories.
- Add the common layer prelude and ordered module imports to `styles/index.css`.
- Move all token values into `styles/tokens.css` in the `tokens` layer.
- Implement the canonical light and independently tuned dark token blocks.
- Remove root/theme token definitions from the three transitional legacy style sheets as modules take ownership.
- Keep one-release compatibility aliases only in `styles/tokens.css`; do not add aliases elsewhere.
- Update theme-color metadata to `#FFF8ED` and `#0E1714`.

### Phase 2 — migrate primitives

- Migrate body, headings, links, focus, buttons, badges, notices, fields, native controls, icon containers, and surface primitives.
- Replace global inverse text assumptions with family-specific `on-fill` roles.
- Replace small type literals and arbitrary radii/gaps with canonical tokens.

### Phase 3 — migrate shared patterns

- Migrate `Shared`, `PortalShared`, shell/navigation, status cards, progress, task rows, guided forms, recovery cards, SMS, the Coverage Explorer list and semantic HTML comparison bars, named route-owned scenes, async states, toast, and loading overlay.
- Retire the current pseudo-geographic component; do not reproduce its pseudo-geography or SVG text.
- Replace `ServiceIllustration` calls with explicit Plan 07 asset keys, then remove the transitional adapter.
- Bind service context at route roots; remove service-color declarations from descendants.
- Preserve all component props, route behavior, state transitions, accessibility semantics, and disclosures.
- Remove passive, scroll-triggered, reveal-on-scroll, ambient, and repeating animation; the interface and scenes remain static at rest.

### Phase 4 — dark, forced colors, and responsive states

- Execute [21_DARK_MODE_REMEDIATION.md](./21_DARK_MODE_REMEDIATION.md).
- Add complete forced-colors and more-contrast rules from the color plan.
- Verify default, hover, active, focus, selected, disabled, read-only, busy, empty, success, warning, danger, and info states.

### Phase 5 — remove the bridge

- Replace all compatibility alias consumption with canonical names.
- Remove aliases and redundant selectors only after repository search confirms zero consumers.
- Remove raw colors outside token declarations, forced-color system keywords, and print black/white.
- Delete `styles.css`, `portal.css`, and `design-system.css` after repository imports and consumers reach zero; `styles/index.css` remains the sole entry.
- Update `docs/DESIGN_SYSTEM.md` to the implemented contract.

## 16. DO / DON'T

| DO | DON'T |
|---|---|
| Use semantic status, service, and fill/on-fill pairs. | Put a hex, `rgb()`, or route palette in a component selector. |
| Keep one primary action per decision group. | Recolor every action to the current service family. |
| Let labels wrap and cards grow. | Use fixed heights, clipping, ellipsis, or tiny text to preserve a row. |
| Use border plus label/icon for state. | Communicate selected, blocked, or successful by color alone. |
| Use control-border tokens for meaningful boundaries. | Reuse a low-contrast separator as an input border. |
| Use native semantics and behavior. | Rebuild a native control for visual novelty. |
| Keep dark values independently tuned. | Derive dark mode with inversion, opacity, or one global mix. |
| Scope service identity at a route/card root. | Add page-specific arbitrary colors. |
| Preserve the Coverage Explorer list, filters, disclosures, and semantic comparison bars. | Recreate pseudo-geography, selectable regions, or SVG text/data bars. |
| Test Hindi, English, and Hinglish strings. | Assume English width, casing, or line-height. |
| Keep all UI and art static at rest. | Add passive, scroll-triggered, ambient, or repeating animation. |

## 17. Definition of done

- [ ] `styles/index.css` is the sole application CSS entry; the three transitional legacy style sheets are retired.
- [ ] The final CSS tree contains exactly the twelve flat files in Section 4 and no nested CSS directories.
- [ ] Exactly one token-value owner remains in `styles/tokens.css`.
- [ ] Every CSS rule belongs to a declared layer.
- [ ] No direct color literal remains outside canonical token blocks, forced-colors system keywords, or print black/white.
- [ ] All required contrast pairs pass the matrix in the color plan; intentional separator failures are never used as meaningful boundaries.
- [ ] Light, dark, and system modes render without a flash of the wrong canvas.
- [ ] Registration, grievance, primary hover, control border, SMS, and dual-palette failures are resolved.
- [ ] All shared components meet the state grammar in both themes.
- [ ] English, हिन्दी, and Hinglish pass wrapping and type minimums.
- [ ] Keyboard, focus return, route focus, live regions, drawer containment, reduced motion, forced colors, 200% zoom, and the dedicated 320px stress/reflow case work.
- [ ] Only the `48/64/80rem` viewport thresholds and `30/42/60rem` named-container thresholds govern final responsive composition.
- [ ] Public, citizen, reviewer, SMS, Coverage Explorer list/comparison, recovery, and guided-form capabilities remain available.
- [ ] Named Plan 07 scenes are route-owned, `ServiceIllustration` is retired, and all UI/art is static at rest.
- [ ] `docs/DESIGN_SYSTEM.md` reflects the implemented system and contains no obsolete names.
