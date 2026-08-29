# 21 — Dark Mode Remediation

Status: implementation plan  
Depends on: [global design system](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md), [canonical colors and contrast](./03_COLOR_CONTRAST_PLAN.md), and [typography](./04_TYPOGRAPHY_PLAN.md)

## 1. Outcome

Dark mode must be a complete, independently tuned experience, not a token swap applied to light-only components. It must preserve public, citizen, reviewer, SMS, recovery, guided-form, Coverage Explorer list/comparison, and named route-owned scene capabilities while meeting the exact pair contracts in the color plan.

Canonical dark anchors:

- canvas `#0E1714`;
- surface `#19251F`;
- text `#F3F6F2`;
- muted text `#BAC7C0`;
- primary foreground `#82D8BD`;
- primary fill `#1F6A58`.

## 2. Current failure analysis

### 2.1 Dual palette owners

`styles.css` defines light, explicit dark, and system-dark values for legacy names. `design-system.css`, imported last, defines a different light and dark palette plus compatibility aliases. Rendering currently depends on source order, selector matching, and whether a legacy or newer name is consumed.

Required fix: final token values live only in flat `apps/web/src/styles/tokens.css`, and `apps/web/src/styles/index.css` is the sole stylesheet entry. The complete physical CSS set is the twelve flat files specified by Section 4 of the global plan; nested CSS directories are prohibited. `styles.css`, `portal.css`, and `design-system.css` are transitional legacy migration sources and retire.

### 2.2 Theme applies after first paint

`ThemeContext` resolves the preference in React and applies `data-theme` in an effect. The metadata still uses current colors `#fff9ef` and `#0d1915`. This can paint the wrong canvas before hydration/effect and leaves browser chrome out of sync with the new palette.

Required fix:

- resolve the stored/system preference before the application stylesheet paints;
- set `data-theme` and `color-scheme` synchronously;
- keep the existing Light/System/Dark preference behavior and storage fallback;
- set theme-color metadata to `#FFF8ED` for light and `#0E1714` for dark.

### 2.3 Primary hover uses a foreground as a fill

The current dark `--color-primary-strong` is `#ADEBD8`. `.button--primary:hover` uses it as a background while retaining white text. White on `#ADEBD8` is `1.34:1` and fails.

Required fix: separate primary `fg`, `fill`, `fill-hover`, `fill-active`, and `on-fill`. Dark hover is `#175A4B` with `#F3F6F2` (`7.41:1`).

### 2.4 Registration and grievance foregrounds become fills

- `.registration-roadmap li > span` uses the dark registration foreground `#A8C6F7` as a fill with white text: `1.74:1` FAIL.
- `.grievance-category-grid button.is-selected > span` uses dark grievance foreground `#F1A8B8` as a fill with white text: `1.90:1` FAIL.

Required fix:

- registration fill `#365FA8` + on-fill `#F3F6F2` = `5.74:1`;
- grievance fill `#963B52` + on-fill `#F3F6F2` = `6.33:1`.

### 2.5 Control boundaries drift

The current light control border `#88A398` on white is `2.71:1`, below the `3:1` meaningful-boundary target. Some controls use the still lighter separator. Dark controls fare better but share ambiguous names.

Required fix:

- light control border `#748C81`: `3.61:1` on white;
- dark control border `#6A8479`: `3.91:1` on surface and `3.17:1` on muted surface;
- keep low-contrast border tokens for non-essential separators only.

### 2.6 SMS is a fixed light island

The current phone shell, contact, thread, inbound/outbound bubbles, composer, placeholder, and send button contain direct hex values. They remain light in dark mode and bypass the system palette. This produces glare, a visibly separate palette, and no role guarantee for future SMS states.

Required fix: replace every phone/SMS literal with the light/dark aliases in Section 6.4. Keep message direction, sender label, position, and delivery text; color is supplemental.

### 2.7 Inverse islands and overlays use local colors

Public hero/footer, live SMS presentation, phone mockup, sidebar legacy rules, and some transitional illustration strokes use local white/translucent/dark values. These can override canonical text and muted roles.

Required fix: use `surface-strong`, `on-surface-strong`, family `on-fill`, overlay, and named-scene tokens. No opacity on important text.

### 2.8 Forced colors is incomplete

The current block changes two border variables, adds borders to selected components, and preserves author colors on two markers. It does not comprehensively cover focus, controls, selection, links, route-owned scenes, or overlays.

Required fix: implement the system-color contract in the [color plan](./03_COLOR_CONTRAST_PLAN.md) and remove marker-level `forced-color-adjust: none`.

## 3. Target theme architecture

### 3.1 One resolved theme

The DOM contract is:

```text
data-theme="light" | data-theme="dark"
data-theme-preference="light" | "dark" | "system"
```

- `data-theme` always contains the resolved theme.
- `data-theme-preference` records the user choice for control state and diagnostics.
- System changes update `data-theme` only while preference is `system`.
- Storage failure does not prevent the in-session selection.
- A system-dark media fallback may protect no-JavaScript first paint, but it must reference the same canonical values rather than repeat another palette.

### 3.2 Pre-paint sequence

Before stylesheet-dependent UI paints:

1. read the stored preference defensively;
2. resolve `system` through `matchMedia`;
3. set `document.documentElement.dataset.theme`;
4. set `document.documentElement.style.colorScheme`;
5. set the matching theme-color metadata;
6. let React initialize from the same result without changing the first rendered theme.

The bootstrap and provider must share one storage key and accepted-value parser. A failure falls back to system without blocking render.

### 3.3 Dark token block

At minimum, the dark token block must implement:

```css
:root[data-theme="dark"] {
  color-scheme: dark;
  --color-canvas: #0e1714;
  --color-surface: #19251f;
  --color-surface-raised: #203029;
  --color-surface-muted: #23362d;
  --color-surface-strong: #09110e;
  --color-on-surface-strong: #f3f6f2;
  --color-on-surface-strong-muted: #bac7c0;
  --color-text: #f3f6f2;
  --color-text-muted: #bac7c0;
  --color-text-subtle: #a4b3ab;
  --color-border: #3a5147;
  --color-border-control: #6a8479;
  --color-primary-fg: #82d8bd;
  --color-primary-soft: #193f35;
  --color-primary-fill: #1f6a58;
  --color-primary-fill-hover: #175a4b;
  --color-primary-fill-active: #10483c;
  --color-on-primary-fill: #f3f6f2;
  --color-secondary-fill-hover: #2e528f;
  --color-secondary-fill-active: var(--color-secondary-fill-hover);
  --color-disabled-text: var(--color-text-muted);
  --color-disabled-surface: var(--color-surface-muted);
  --color-disabled-border: var(--color-border-control);
  --color-focus-ring: #ffe174;
  --color-focus-gap: #0e1714;
}
```

All status and service values come from Sections 5 and 6 of the color plan; they are not recomputed with `color-mix()`.

## 4. Dark component matrix

| Component / selectors | Current risk | Required dark contract | Verification |
|---|---|---|---|
| body, `#root`, page canvas | current anchors and radial mixes differ; possible first-paint flash | canvas `#0E1714`, text `#F3F6F2`; decorative gradients use dark soft tokens and never sit behind low-contrast text | first paint, route transition, system switch |
| public/app top bars | translucent light surface and blur can reveal the wrong backing color | surface `#19251F` at sufficient opacity, separator border, readable muted text; opaque fallback when blur unsupported | scroll over every background |
| public footer / strong hero islands | local whites and alpha-muted text | strong `#09110E`, on-strong `#F3F6F2`, muted `#BAC7C0`; links use dark primary/warm foreground | all footer links and disclosures |
| app sidebar | legacy strong surface competes with newer normal-surface design | normal surface or strong surface by one declared pattern; active route uses service soft + text, not translucent white | all primary/secondary links |
| drawer and backdrop | arbitrary z-index/overlay and possible bleed | overlay token, declared z tiers, surface-raised drawer, visible control border, focus containment unchanged | open/close, Escape, focus return |
| mobile bottom navigation | selected hue may be the only cue | surface-raised, control border, service accent plus active bar and `aria-current` | five routes; compact/medium base until the `64rem` shell transition; dedicated 320px stress |
| cards/panels/popovers | light surface aliases, weak nested boundaries | surface/surface-raised/muted hierarchy; separator for internal rows; control border when boundary is essential | flat and nested cards |
| primary button | hover becomes `#ADEBD8` under white text | fill `#1F6A58`, hover `#175A4B`, active `#10483C`, on-fill `#F3F6F2` | default, hover, active, focus, disabled |
| secondary/ghost/link actions | foreground/fill role ambiguity | tuned secondary fg `#AFC8F4`; secondary fill `#365FA8`; hover and active both `#2E528F` until active is separately measured; primary link `#82D8BD`; underlines in prose | every surface and soft panel |
| badges/chips/notices | family foreground may be placed on family fill | soft variants use `fg`; solid markers use `fill` + `on-fill`; labels/icons remain | all status tones |
| inputs/selects/textarea | border token ambiguity, custom select arrow mixes | surface `#19251F`, text `#F3F6F2`, control border `#6A8479`, subtle placeholder, native scheme; disabled uses muted text/muted surface/control border at opacity `1` | default, autofill, invalid, disabled |
| checkbox/radio | service foreground can produce low-contrast native check | use primary/service fill only where its on-mark contrast is tested; retain native indicator and label | checked, mixed, focus, disabled |
| language selector/theme segmented control | hover/active can use light foreground as background | surface-raised popover; primary soft hover; active underline/check plus `aria-selected`/`aria-pressed` | keyboard listbox and three themes |
| service page header | gradients combine route and warm colors unpredictably | explicit service soft to surface gradient; service fg only for border/icon; body uses text/muted | six service families |
| service cards/nav markers | service fg reused as fill in descendants | bind four service aliases at root; marker uses service fill/on-fill | selected/current/hover/focus |
| registration roadmap/status | light-blue dark foreground used as solid background | fg `#A8C6F7`, soft `#203959`, fill `#365FA8`, on-fill `#F3F6F2` | every roadmap marker and status |
| grievance category/appropriateness | light-rose dark foreground used on selected icon | fg `#F1A8B8`, soft `#4C2934`, fill `#963B52`, on-fill `#F3F6F2` | unselected, selected, checked, error |
| payment/recovery cards | warm identity and warning semantics can merge | payment identity uses payment family; waiting/attention uses warning family; labels/icons distinguish both | current, waiting, complete, blocked |
| status case/progress/timeline | one global inverse foreground on filled markers | each status consumes matching fill/on-fill; connectors use separator, current uses label and shape | all progress states |
| SMS phone/thread/bubbles | hard-coded light palette | exact SMS aliases in Section 6.4; citizen/service labels and direction remain | empty, inbound, outbound, long text |
| live SMS mirror | inherited public inverse rules conflict with embedded surface rules | surface/surface-muted, service-help identity, semantic stale warning; no alpha-muted critical text | loading, live, stale, unavailable |
| tables/detail lists | separator used as outer/interactive boundary | separators for rows, control border for scroll container/focus; text/muted tokens | horizontal overflow and focus |
| Coverage Explorer | current pseudo-geography and SVG text do not match the final information contract | list plus semantic HTML comparison bars only; normal text/status/control tokens; no pseudo-geography or SVG data display | list drill-down, filtering, comparison, keyboard, forced colors |
| named route-owned scenes | current generic paper/cloud/ink values can glare or disappear | independently tuned dark scene tokens; meaningful strokes at least 3:1; decorative shapes may soften; exact asset keys come from Plan 07 | each route-owned scene actually used |
| loading/error/toast/async states | global inverse text and overlay assumptions | semantic status roles, surface-raised card, overlay token, explicit on-fill only on solid markers | loading, empty, error, retry |
| reviewer login/safety | radial light tints and form boundary drift | dark soft radial tokens, surface card, control border, primary action state set | login error and long safety copy |
| focus | yellow halo/dark shadow geometry is inconsistent | ring `#FFE174`, gap `#0E1714`, 3px ring + 3px separation; `a11y` layer wins | every interactive state |
| forced colors | partial selector allowlist | system-color mapping, no author-color preservation on markers, controls/selection/focus retained | Windows HC black/white/custom |
| print | dark values could print large backgrounds | explicit white canvas/black text, hide purely interactive chrome, preserve content/status labels | print preview |

## 5. State rules

1. Do not derive hover by using a lighter `fg` token as a background.
2. Use explicit fill-state tokens for default, hover, and active.
3. Hover applies only under `@media (hover: hover) and (pointer: fine)`.
4. Focus remains visible over hover, selected, error, and filled states.
5. Selected/current uses a border/bar/check/label in addition to a soft or filled color.
6. Disabled controls map to `--color-text-muted`, `--color-surface-muted`, and `--color-border-control` (or the direct aliases in Section 3.3) with opacity `1`; disabled text remains understandable even though WCAG exempts it.
7. Secondary active reuses the verified secondary hover fill in each theme until a separately measured active value is approved.
8. Loading preserves the action label, adds a spinner, sets `aria-busy`, and blocks duplicate activation.
9. Status and service identity never share a variable merely because their hues look similar.

## 6. Exact remediation recipes

### 6.1 Primary actions

```css
.button--primary {
  border-color: var(--color-primary-fill);
  background: var(--color-primary-fill);
  color: var(--color-on-primary-fill);
}

@media (hover: hover) and (pointer: fine) {
  .button--primary:not(:disabled):hover {
    border-color: var(--color-primary-fill-hover);
    background: var(--color-primary-fill-hover);
  }
}

.button--primary:not(:disabled):active {
  border-color: var(--color-primary-fill-active);
  background: var(--color-primary-fill-active);
}
```

No selector may set the primary background to `--color-primary-fg`.

### 6.2 Registration and grievance fills

```css
.registration-roadmap li > span {
  background: var(--service-registration-fill);
  color: var(--service-registration-on-fill);
}

.grievance-category-grid button.is-selected > span {
  background: var(--service-grievance-fill);
  color: var(--service-grievance-on-fill);
}
```

Apply the same rule to service card markers, navigation markers, and any future solid service marker. Plan 07 scenes contain no baked labels.

### 6.3 Native controls

```css
:where(input, select, textarea) {
  border: 1px solid var(--color-border-control);
  background: var(--color-surface);
  color: var(--color-text);
}

:where(input, textarea)::placeholder {
  color: var(--color-text-subtle);
  opacity: 1;
}

:where(input, select, textarea)[aria-invalid="true"] {
  border: 2px solid var(--status-danger-fg);
}
```

Internal field separators may still use `--color-border`. The focus rule from the color plan applies after these declarations.

### 6.4 SMS token assignments

Aliases resolve directly to canonical semantic roles; they do not create a third palette.

Light:

| Alias | Canonical assignment | Resolved value |
|---|---|---|
| `--sms-device-frame` | `var(--color-text)` | `#1D302A` |
| `--sms-thread` | `var(--color-surface-muted)` | `#F1F5F2` |
| `--sms-contact` | `var(--color-surface-raised)` | `#FFFFFF` |
| `--sms-bubble-citizen` | `var(--color-primary-soft)` | `#DCF2EA` |
| `--sms-bubble-citizen-border` | `var(--color-primary-fg)` | `#176C5C` |
| `--sms-bubble-service` | `var(--color-surface)` | `#FFFFFF` |
| `--sms-bubble-service-border` | `var(--service-help-fg)` | `#4056A3` |
| `--sms-text` | `var(--color-text)` | `#1D302A` |
| `--sms-meta` | `var(--color-text-muted)` | `#4D625A` |
| `--sms-meta-on-citizen-fill` | `var(--color-text-muted)` | `#4D625A` |
| `--sms-composer` | `var(--color-surface)` | `#FFFFFF` |
| `--sms-control-border` | `var(--color-border-control)` | `#748C81` |

Dark:

| Alias | Canonical assignment | Resolved value |
|---|---|---|
| `--sms-device-frame` | `var(--color-surface-strong)` | `#09110E` |
| `--sms-thread` | `var(--color-canvas)` | `#0E1714` |
| `--sms-contact` | `var(--color-surface-raised)` | `#203029` |
| `--sms-bubble-citizen` | `var(--color-primary-fill)` | `#1F6A58` |
| `--sms-bubble-citizen-border` | `var(--color-primary-fg)` | `#82D8BD` |
| `--sms-bubble-service` | `var(--service-help-soft)` | `#2B3256` |
| `--sms-bubble-service-border` | `var(--service-help-fg)` | `#BDC6FF` |
| `--sms-text` | `var(--color-text)` | `#F3F6F2` |
| `--sms-meta` | `var(--color-text-muted)` | `#BAC7C0` |
| `--sms-meta-on-citizen-fill` | `var(--color-on-primary-fill)` | `#F3F6F2` |
| `--sms-composer` | `var(--color-surface)` | `#19251F` |
| `--sms-control-border` | `var(--color-border-control)` | `#6A8479` |

Verified SMS pairs:

- light muted `#4D625A` on citizen bubble `#DCF2EA`: `5.59:1` PASS;
- dark text `#F3F6F2` on citizen bubble `#1F6A58`: `5.91:1` PASS;
- dark muted `#BAC7C0` on citizen bubble: `3.69:1` FAIL, so citizen metadata uses `#F3F6F2`;
- dark text `#F3F6F2` on service bubble `#2B3256`: `11.38:1` PASS;
- dark muted `#BAC7C0` on service bubble `#2B3256`: `7.10:1` PASS.

Direction mapping in the existing component remains:

- `INBOUND` = citizen/“You”, aligned to the citizen side;
- `OUTBOUND` = Kisan Sahayak/service, aligned to the service side.

Both bubbles retain a sender label in live views or an accessible sender/time label in the simulator. Do not identify direction by color alone.

Replace direct colors in `.phone-shell`, `.phone-status`, `.phone-contact`, `.message-log`, `.message-bubble--inbound`, `.message-bubble--outbound`, bubble footers, `.sms-composer`, placeholder, and send control. The send control uses primary fill/on-fill tokens rather than a second SMS-specific action color.

### 6.5 Inverse surfaces

Use:

```css
.surface-strong {
  background: var(--color-surface-strong);
  color: var(--color-on-surface-strong);
}

.surface-strong :where(p, small) {
  color: var(--color-on-surface-strong-muted);
}
```

The exact muted values are `#C8D8D1` in light (`8.14:1` on `#143D33`) and `#BAC7C0` in dark (`10.94:1` on `#09110E`). Do not use opacity to manufacture inverse muted text.

## 7. Named route-owned scene rules

- Final assets are the explicit route-owned scene components named in [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md); routes import only the scene they own.
- `ServiceIllustration` is a transitional adapter. Replace title/string inference with explicit asset keys, then retire the adapter.
- Light and dark share scene geometry while their semantic fills/strokes are independently tuned.
- Use service `fg` for strokes/accents and service `fill` only where the adjacent semantic HTML supplies the label and meaning.
- Meaningful linework must reach `3:1` against adjacent fills. Decorative shapes may have lower contrast only when removing them loses no information.
- Never use CSS `filter: invert()` or global hue rotation.
- Scenes and UI are static at rest. Remove passive, scroll-triggered, reveal-on-scroll, ambient, and repeating animation.
- The Coverage Explorer renders its list and comparison values/bars as semantic HTML only; no scene or SVG duplicates those data.

## 8. Forced colors and more contrast

Dark-mode selectors must not fight forced colors. The `forced-colors` block is last in the `a11y` layer and replaces author colors with `Canvas`, `CanvasText`, `ButtonFace`, `ButtonText`, `LinkText`, `Highlight`, `HighlightText`, and `GrayText`.

For `prefers-contrast: more`:

- promote card separators to the control-border token;
- make current/selected borders 2px;
- remove translucent backgrounds and text;
- keep focus geometry and labels unchanged.

Do not preserve author dark colors with `forced-color-adjust: none`.

## 9. Implementation sequence

### Phase 0 — baseline

- Capture light/dark screenshots of all matrix rows.
- Record the five numeric failures in Section 2.
- Inventory every hard-coded color and every dark selector in the three transitional legacy style sheets.

### Phase 1 — theme and token ownership

- Establish CSS layers.
- Create exactly the twelve flat CSS files specified by Section 4 of the global plan and make `styles/index.css` the sole application stylesheet entry.
- Implement the exact light/dark token blocks from the color plan.
- move palette definitions into `styles/tokens.css`;
- move compatibility aliases into the single token owner;
- synchronize pre-paint resolution, provider state, `color-scheme`, and metadata.

### Phase 2 — role separation

- Migrate primary action states.
- Add `fg/soft/fill/on-fill` for every status and service family.
- Fix registration and grievance markers first.
- Split separator and control boundaries.

### Phase 3 — shared components

- Migrate buttons, links, badges, notices, fields, selectors, navigation, panels, cards, progress, tables, Coverage Explorer list/comparison bars, named route-owned scenes, overlays, toasts, and async states.
- Retire the current pseudo-geographic component and the transitional `ServiceIllustration` adapter after explicit route-scene migration.
- Remove passive, scroll-triggered, reveal-on-scroll, ambient, and repeating animation so every route is static at rest.
- Replace all hard-coded inverse and alpha-muted important text.

### Phase 4 — SMS

- Add the exact aliases in Section 6.4 to both theme blocks.
- Replace every phone/SMS literal.
- Verify long Hindi/Hinglish messages, direction, timestamps, delivery states, composer, disabled send, quick actions, restart, and live/stale states.

### Phase 5 — forced colors and cleanup

- Implement full forced-colors and more-contrast rules.
- Search for obsolete palette names, duplicate token definitions, raw colors, and component-local dark patches.
- Remove compatibility aliases only after all consumers are migrated.
- Delete `styles.css`, `portal.css`, and `design-system.css` after their imports and consumers reach zero.

## 10. Verification plan

### Routes/capabilities

Verify public home, citizen home, services, payments, recovery, registration, profile/corrections, eKYC, grievance, the Coverage Explorer list and semantic comparison bars, manage benefits, help, contacts, resources, PM-Kisan information, SMS, live SMS mirror states, reviewer login, reviewer pages, safety, not-found, loading, and error.

### States

For every interactive family verify:

- default;
- hover on a fine pointer;
- active/pressed;
- keyboard focus;
- selected/current;
- disabled;
- read-only;
- loading/busy;
- empty;
- success;
- warning/waiting;
- danger/error;
- info.

### Environments

- explicit Light, explicit Dark, and System;
- system theme change while the app is open;
- first load with each stored preference and with storage denied;
- dedicated 320 CSS px stress/reflow;
- immediately below/at/above viewport `48rem`, `64rem`, and `80rem`;
- immediately below/at/above named containers `30rem`, `42rem`, and `60rem`;
- 1440 CSS px max-width verification only, with no new breakpoint;
- 200% and 400% zoom;
- English, हिन्दी, and Hinglish;
- reduced motion, more contrast, and Windows forced colors;
- keyboard, touch, and fine pointer.

### Automated gates

- assert all registered color pairs using unrounded WCAG luminance;
- run accessibility checks in both resolved themes;
- fail visual snapshots for wrong-theme first paint;
- fail repository search when style rules contain raw colors outside token, forced-color, or print exceptions;
- fail repository search when a theme token is defined outside `styles/tokens.css`;
- fail repository search unless `styles/index.css` is the sole application stylesheet import and the three legacy root style sheets are absent;
- preserve current route, interaction, and accessibility tests.

## 11. Definition of done

- [ ] Dark mode uses the exact canonical anchors and independently tuned status/service sets.
- [ ] Theme resolution occurs before first paint and browser chrome uses the matching canonical canvas.
- [ ] `styles/index.css` is the sole stylesheet entry, flat `styles/tokens.css` owns palette values, the other ten approved flat modules complete the physical CSS set, no nested CSS directories exist, and `styles.css`/`portal.css`/`design-system.css` are retired.
- [ ] Primary hover is `#F3F6F2` on `#175A4B`, not white on a light foreground accent.
- [ ] Registration and grievance solid markers use their dark fills and on-fill colors.
- [ ] Every meaningful control boundary passes `3:1`.
- [ ] The SMS phone, thread, bubbles, composer, quick actions, and live mirror are fully themed with no direct colors.
- [ ] No important inverse text uses alpha opacity.
- [ ] Cards, navigation, forms, tables, Coverage Explorer semantic list/bars, named route-owned scenes, overlays, toasts, and route states pass the component matrix.
- [ ] Forced colors preserves focus, selection, controls, state labels, route-owned scene meaning, and navigation.
- [ ] Secondary active reuses verified hover until separately measured; disabled controls use muted text/surface plus control border at opacity `1`.
- [ ] Plan 07 scenes are explicitly route-owned, `ServiceIllustration` is retired, and all UI/art is static at rest.
- [ ] The 320 CSS px stress case and canonical viewport/container boundary probes pass.
- [ ] No capability, route, disclosure, keyboard behavior, or language mode was removed to complete the visual remediation.
