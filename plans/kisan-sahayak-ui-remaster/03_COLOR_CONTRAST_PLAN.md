# 03 — Color and Contrast Plan

Status: normative implementation plan  
Related: [global design system](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md), [typography](./04_TYPOGRAPHY_PLAN.md), and [dark-mode remediation](./21_DARK_MODE_REMEDIATION.md)

## 1. Contrast policy

All ratios in this plan were calculated from WCAG 2.2 sRGB relative luminance and rounded to two decimals. Implementation must use unrounded values for pass/fail assertions.

Required thresholds:

- normal text, including labels and 0.75rem metadata: at least `4.5:1`;
- large text: at least `3:1`, but tokens should still target `4.5:1` so size changes do not create regressions;
- meaningful icons, focus indicators, input boundaries, selected markers, and state graphics: at least `3:1` against adjacent colors;
- decorative separators and disabled controls have no WCAG minimum, but they may not be the only way to perceive content or state;
- focus must be visible in default, hover, selected, error, light, dark, and forced-colors conditions.

Alpha and `color-mix()` values must be composited against their actual background before measurement. A token does not inherit a passing claim from one background when it is rendered on another.

## 2. Role model

Each actionable, semantic, or service family uses explicit roles:

- `fg`: accessible text, icon, and meaningful-border color on the approved canvas, surface, or matching `soft`;
- `soft`: low-emphasis context background; it never serves as the sole component boundary;
- `fill`: solid interactive/status/identity fill;
- `on-fill`: the only foreground allowed on that fill.

Rules:

1. Never place `fg` text on `fill` unless that exact pair is listed as passing.
2. Never place a global inverse token on a family fill. Consume the family `on-fill`.
3. `soft` surfaces use normal text for prose and family `fg` for short labels/icons.
4. The low-contrast separator token is not a control border.
5. Warm bright orange is a fill/decorative color with dark text; white on it fails.
6. Service color is identity, not status. Every status also has text and an icon.
7. `--color-on-primary-fill` is the canonical primary fill foreground name; no inverse/contrast alias may replace it.
8. Until a separately measured secondary-active value is approved, `--color-secondary-fill-active` resolves to the verified `--color-secondary-fill-hover`.
9. Disabled controls use `--color-text-muted` on `--color-surface-muted` with `--color-border-control` at opacity `1`. Optional `--color-disabled-{text|surface|border}` aliases must map directly to those roles and introduce no new values.

## 3. Canonical light foundation

| Token | Value | Purpose |
|---|---|---|
| `--color-canvas` | `#FFF8ED` | warm page canvas |
| `--color-surface` | `#FFFFFF` | standard card/control surface |
| `--color-surface-raised` | `#FFFFFF` | popover and elevated surface |
| `--color-surface-muted` | `#F1F5F2` | grouped or secondary surface |
| `--color-surface-strong` | `#143D33` | deliberate inverse brand island |
| `--color-on-surface-strong` | `#FFFFFF` | text on strong surface |
| `--color-on-surface-strong-muted` | `#C8D8D1` | secondary text on strong surface |
| `--color-text` | `#1D302A` | primary text |
| `--color-text-muted` | `#4D625A` | secondary text |
| `--color-text-subtle` | `#5B6F67` | lowest approved live text |
| `--color-border` | `#CBD7D1` | decorative separator only |
| `--color-border-control` | `#748C81` | meaningful control/component boundary |
| `--color-primary-fg` | `#176C5C` | forest link/icon/foreground |
| `--color-primary-soft` | `#DCF2EA` | primary context surface |
| `--color-primary-fill` | `#0E6554` | primary action fill |
| `--color-primary-fill-hover` | `#0A5749` | primary action hover |
| `--color-primary-fill-active` | `#08483D` | primary action active |
| `--color-on-primary-fill` | `#FFFFFF` | primary fill foreground |
| `--color-secondary-fg` | `#365FA8` | secondary indigo link/icon |
| `--color-secondary-soft` | `#E8EEFA` | secondary context surface |
| `--color-secondary-fill` | `#365FA8` | secondary solid fill |
| `--color-secondary-fill-hover` | `#2B4F8E` | secondary hover fill |
| `--color-secondary-fill-active` | `#2B4F8E` | reuses verified hover pending separate measurement |
| `--color-on-secondary-fill` | `#FFFFFF` | secondary fill foreground |
| `--color-warm-fg` | `#A45110` | accessible warm foreground |
| `--color-warm-soft` | `#FFF0DC` | warm context surface |
| `--color-warm-fill` | `#E9863B` | bright warm highlight/fill |
| `--color-on-warm-fill` | `#1D302A` | required dark foreground on orange |
| `--color-focus-ring` | `#1D302A` | 3px outer focus ring |
| `--color-focus-gap` | `#FFF8ED` | 3px ring separation |
| `--color-overlay` | `rgb(14 23 20 / 62%)` | modal/drawer overlay |

## 4. Canonical dark foundation

Dark mode is independently tuned; it is not an inverted light palette.

| Token | Value | Purpose |
|---|---|---|
| `--color-canvas` | `#0E1714` | page canvas |
| `--color-surface` | `#19251F` | standard card/control surface |
| `--color-surface-raised` | `#203029` | popover/elevated surface |
| `--color-surface-muted` | `#23362D` | grouped or secondary surface |
| `--color-surface-strong` | `#09110E` | darkest brand island |
| `--color-on-surface-strong` | `#F3F6F2` | text on strong surface |
| `--color-on-surface-strong-muted` | `#BAC7C0` | secondary text on strong surface |
| `--color-text` | `#F3F6F2` | primary text |
| `--color-text-muted` | `#BAC7C0` | secondary text |
| `--color-text-subtle` | `#A4B3AB` | lowest approved live text |
| `--color-border` | `#3A5147` | decorative separator only |
| `--color-border-control` | `#6A8479` | meaningful control/component boundary |
| `--color-primary-fg` | `#82D8BD` | forest-mint link/icon/foreground |
| `--color-primary-soft` | `#193F35` | primary context surface |
| `--color-primary-fill` | `#1F6A58` | primary action fill |
| `--color-primary-fill-hover` | `#175A4B` | primary action hover |
| `--color-primary-fill-active` | `#10483C` | primary action active |
| `--color-on-primary-fill` | `#F3F6F2` | primary fill foreground |
| `--color-secondary-fg` | `#AFC8F4` | tuned indigo foreground |
| `--color-secondary-soft` | `#263855` | secondary context surface |
| `--color-secondary-fill` | `#365FA8` | secondary solid fill |
| `--color-secondary-fill-hover` | `#2E528F` | secondary hover fill |
| `--color-secondary-fill-active` | `#2E528F` | reuses verified hover pending separate measurement |
| `--color-on-secondary-fill` | `#F3F6F2` | secondary fill foreground |
| `--color-warm-fg` | `#F2B572` | tuned warm foreground |
| `--color-warm-soft` | `#4A2F1C` | warm context surface |
| `--color-warm-fill` | `#E9863B` | warm fill retained across themes |
| `--color-on-warm-fill` | `#1D302A` | fixed dark foreground on orange |
| `--color-focus-ring` | `#FFE174` | 3px high-visibility focus ring |
| `--color-focus-gap` | `#0E1714` | 3px ring separation |
| `--color-overlay` | `rgb(0 0 0 / 72%)` | modal/drawer overlay |

## 5. Semantic status colors

### 5.1 Light

| Family | `fg` | `soft` | `fill` | `on-fill` | `fg`/`soft` | `on-fill`/`fill` |
|---|---|---|---|---|---:|---:|
| success | `#17623B` | `#E2F5E9` | `#17623B` | `#FFFFFF` | `6.49:1` PASS | `7.38:1` PASS |
| warning | `#794900` | `#FFF0C5` | `#875200` | `#FFFFFF` | `6.70:1` PASS | `6.49:1` PASS |
| danger | `#9D2E3F` | `#FBE5E9` | `#9D2E3F` | `#FFFFFF` | `6.04:1` PASS | `7.25:1` PASS |
| info | `#1C607E` | `#E1F2F8` | `#1C607E` | `#FFFFFF` | `6.04:1` PASS | `6.94:1` PASS |

Canonical names are `--status-{family}-{fg|soft|fill|on-fill}`. “Error” is an application state that consumes the danger family; do not maintain a second red palette.

### 5.2 Dark

| Family | `fg` | `soft` | `fill` | `on-fill` | `fg`/`soft` | `on-fill`/`fill` |
|---|---|---|---|---|---:|---:|
| success | `#94DFB4` | `#183F2D` | `#28754A` | `#F3F6F2` | `7.54:1` PASS | `5.16:1` PASS |
| warning | `#F2CF7C` | `#463718` | `#875E00` | `#F3F6F2` | `7.69:1` PASS | `5.31:1` PASS |
| danger | `#F2A4AF` | `#4C252D` | `#A14250` | `#F3F6F2` | `6.65:1` PASS | `5.65:1` PASS |
| info | `#9CD6EB` | `#193D4A` | `#256A83` | `#F3F6F2` | `7.32:1` PASS | `5.56:1` PASS |

## 6. Stable service identity colors

These values identify routes and content families. They do not override status or primary-action roles.

### 6.1 Light

| Service | `fg` | `soft` | `fill` | `on-fill` | `fg`/`soft` | `on-fill`/`fill` |
|---|---|---|---|---|---:|---:|
| payments | `#A45110` | `#FFF0DF` | `#A45110` | `#FFFFFF` | `4.99:1` PASS | `5.58:1` PASS |
| registration | `#245FAE` | `#E7F0FF` | `#245FAE` | `#FFFFFF` | `5.51:1` PASS | `6.32:1` PASS |
| profile/corrections | `#6743A0` | `#F0EAFB` | `#6743A0` | `#FFFFFF` | `6.19:1` PASS | `7.27:1` PASS |
| grievance | `#A53650` | `#FBE8ED` | `#A53650` | `#FFFFFF` | `5.51:1` PASS | `6.47:1` PASS |
| discovery | `#08756E` | `#DEF3EF` | `#08756E` | `#FFFFFF` | `4.81:1` PASS | `5.56:1` PASS |
| help/resources/SMS | `#4056A3` | `#E9EDFF` | `#4056A3` | `#FFFFFF` | `5.86:1` PASS | `6.82:1` PASS |

### 6.2 Dark

| Service | `fg` | `soft` | `fill` | `on-fill` | `fg`/`soft` | `on-fill`/`fill` |
|---|---|---|---|---|---:|---:|
| payments | `#F1AF75` | `#4A2C1C` | `#8F440F` | `#F3F6F2` | `6.67:1` PASS | `6.42:1` PASS |
| registration | `#A8C6F7` | `#203959` | `#365FA8` | `#F3F6F2` | `6.75:1` PASS | `5.74:1` PASS |
| profile/corrections | `#CBB4EF` | `#392D51` | `#6743A0` | `#F3F6F2` | `6.78:1` PASS | `6.68:1` PASS |
| grievance | `#F1A8B8` | `#4C2934` | `#963B52` | `#F3F6F2` | `6.59:1` PASS | `6.33:1` PASS |
| discovery | `#94DCD2` | `#183F3A` | `#1F6A62` | `#F3F6F2` | `7.41:1` PASS | `5.85:1` PASS |
| help/resources/SMS | `#BDC6FF` | `#2B3256` | `#46549A` | `#F3F6F2` | `7.49:1` PASS | `6.44:1` PASS |

Canonical names are `--service-{service}-{fg|soft|fill|on-fill}`. Route roots may alias these to `--service-accent`, `--service-soft`, `--service-fill`, and `--service-on-fill`.

## 7. Required pair-by-pair matrix

### 7.1 Light foundation and actions

| Foreground / boundary | Background | Ratio | Decision |
|---|---|---:|---|
| text `#1D302A` | canvas `#FFF8ED` | `13.19:1` | PASS normal text |
| text `#1D302A` | surface `#FFFFFF` | `13.92:1` | PASS normal text |
| muted `#4D625A` | canvas `#FFF8ED` | `6.20:1` | PASS normal text |
| muted `#4D625A` | surface `#FFFFFF` | `6.54:1` | PASS normal text |
| subtle `#5B6F67` | canvas `#FFF8ED` | `5.08:1` | PASS normal text |
| control border `#748C81` | surface `#FFFFFF` | `3.61:1` | PASS meaningful boundary |
| control border `#748C81` | canvas `#FFF8ED` | `3.42:1` | PASS meaningful boundary |
| separator `#CBD7D1` | surface `#FFFFFF` | `1.48:1` | FAIL as control; separator-only |
| on-strong `#FFFFFF` | strong `#143D33` | `12.03:1` | PASS normal text |
| muted-on-strong `#C8D8D1` | strong `#143D33` | `8.14:1` | PASS normal text |
| primary fg `#176C5C` | canvas `#FFF8ED` | `5.97:1` | PASS normal text |
| primary fg `#176C5C` | surface `#FFFFFF` | `6.29:1` | PASS normal text |
| primary fg `#176C5C` | primary soft `#DCF2EA` | `5.38:1` | PASS normal text |
| on-primary `#FFFFFF` | primary fill `#0E6554` | `6.98:1` | PASS normal text |
| on-primary `#FFFFFF` | primary hover `#0A5749` | `8.49:1` | PASS normal text |
| on-primary `#FFFFFF` | primary active `#08483D` | `10.48:1` | PASS normal text |
| secondary fg `#365FA8` | secondary soft `#E8EEFA` | `5.37:1` | PASS normal text |
| on-secondary `#FFFFFF` | secondary fill `#365FA8` | `6.25:1` | PASS normal text |
| on-secondary `#FFFFFF` | secondary hover `#2B4F8E` | `8.04:1` | PASS normal text |
| warm fg `#A45110` | canvas `#FFF8ED` | `5.29:1` | PASS normal text |
| warm fg `#A45110` | warm soft `#FFF0DC` | `4.98:1` | PASS normal text |
| on-warm `#1D302A` | warm fill `#E9863B` | `5.26:1` | PASS normal text |
| white `#FFFFFF` | warm fill `#E9863B` | `2.65:1` | FAIL; prohibited |
| focus ring `#1D302A` | canvas `#FFF8ED` | `13.19:1` | PASS focus |
| focus ring `#1D302A` | surface `#FFFFFF` | `13.92:1` | PASS focus |

### 7.2 Dark foundation and actions

| Foreground / boundary | Background | Ratio | Decision |
|---|---|---:|---|
| text `#F3F6F2` | canvas `#0E1714` | `16.74:1` | PASS normal text |
| text `#F3F6F2` | surface `#19251F` | `14.54:1` | PASS normal text |
| muted `#BAC7C0` | canvas `#0E1714` | `10.44:1` | PASS normal text |
| muted `#BAC7C0` | surface `#19251F` | `9.07:1` | PASS normal text |
| subtle `#A4B3AB` | surface `#19251F` | `7.25:1` | PASS normal text |
| control border `#6A8479` | surface `#19251F` | `3.91:1` | PASS meaningful boundary |
| control border `#6A8479` | muted surface `#23362D` | `3.17:1` | PASS meaningful boundary |
| separator `#3A5147` | surface `#19251F` | `1.85:1` | FAIL as control; separator-only |
| on-strong `#F3F6F2` | strong `#09110E` | `17.55:1` | PASS normal text |
| muted-on-strong `#BAC7C0` | strong `#09110E` | `10.94:1` | PASS normal text |
| primary fg `#82D8BD` | canvas `#0E1714` | `10.86:1` | PASS normal text |
| primary fg `#82D8BD` | surface `#19251F` | `9.43:1` | PASS normal text |
| primary fg `#82D8BD` | primary soft `#193F35` | `6.93:1` | PASS normal text |
| on-primary `#F3F6F2` | primary fill `#1F6A58` | `5.91:1` | PASS normal text |
| on-primary `#F3F6F2` | primary hover `#175A4B` | `7.41:1` | PASS normal text |
| on-primary `#F3F6F2` | primary active `#10483C` | `9.57:1` | PASS normal text |
| secondary fg `#AFC8F4` | secondary soft `#263855` | `6.96:1` | PASS normal text |
| on-secondary `#F3F6F2` | secondary fill `#365FA8` | `5.74:1` | PASS normal text |
| on-secondary `#F3F6F2` | secondary hover `#2E528F` | `7.09:1` | PASS normal text |
| warm fg `#F2B572` | warm soft `#4A2F1C` | `6.78:1` | PASS normal text |
| fixed on-warm `#1D302A` | warm fill `#E9863B` | `5.26:1` | PASS normal text |
| dark-theme text `#F3F6F2` | warm fill `#E9863B` | `2.43:1` | FAIL; use fixed on-warm token |
| focus ring `#FFE174` | canvas `#0E1714` | `14.14:1` | PASS focus |
| focus ring `#FFE174` | surface `#19251F` | `12.28:1` | PASS focus |

### 7.3 Status and service usage

The two ratio columns in Sections 5 and 6 are required pair tests, not examples. For every family:

- `fg`/`soft` must remain at least `4.5:1`;
- `on-fill`/`fill` must remain at least `4.5:1`;
- `fg` against the theme canvas and standard surface must remain at least `4.5:1`;
- a soft panel needs a visible family-colored side/top border or another boundary because its soft background is not required to be 3:1 against the surrounding surface.

The automated contrast registry must explicitly generate and assert every service `fg` × theme `canvas` and service `fg` × standard `surface` pair in both themes, in addition to the exact tabulated `fg`/`soft` and `on-fill`/`fill` pairs. A service family cannot ship unless both generated pairs are `>= 4.5:1`; no assumption may be inherited from the soft-surface result.

## 8. Known current failures and replacements

| Current pair or behavior | Measured result | Cause | Required replacement |
|---|---:|---|---|
| white on dark `--color-primary-strong: #ADEBD8` during primary-button hover | `1.34:1` FAIL | foreground accent is reused as hover fill | dark `#F3F6F2` on `--color-primary-fill-hover: #175A4B` (`7.41:1`) |
| white on dark registration accent `#A8C6F7` | `1.74:1` FAIL | registration `fg` is reused as marker fill | `#F3F6F2` on registration fill `#365FA8` (`5.74:1`) |
| white on dark grievance accent `#F1A8B8` | `1.90:1` FAIL | grievance `fg` is reused as selected fill | `#F3F6F2` on grievance fill `#963B52` (`6.33:1`) |
| current light strong border `#88A398` on white | `2.71:1` FAIL for controls | separator-like color is used for input boundaries | control border `#748C81` on white (`3.61:1`) |
| current light border `#CCDCD4` on white | `1.42:1` FAIL for controls | one token serves separators and controls | keep new separator `#CBD7D1` separator-only; use control token for controls |
| white on canonical warm fill `#E9863B` | `2.65:1` FAIL | assumed inverse foreground | fixed `#1D302A` on warm fill (`5.26:1`) |
| dark muted text `#BAC7C0` on primary fill `#1F6A58` | `3.69:1` FAIL for small SMS metadata | muted text is incorrectly reused on a fill | use `--color-on-primary-fill: #F3F6F2` (`5.91:1`) |
| hard-coded light SMS phone palette in both themes | theme-contract FAIL | phone selectors bypass semantic tokens | component aliases mapped separately in light and dark; see dark plan |
| root palettes in both `styles.css` and `design-system.css` | deterministic-ownership FAIL | same names have multiple value owners | one final `styles/tokens.css`, imported by `styles/index.css`; legacy files retire |

## 9. Foreground, soft, fill, and border recipes

### Notice or status panel

```css
.notice {
  border: 1px solid var(--status-info-fg);
  border-left-width: var(--border-accent);
  background: var(--status-info-soft);
  color: var(--color-text);
}

.notice__label,
.notice__icon {
  color: var(--status-info-fg);
}
```

### Filled state marker

```css
.state-marker {
  background: var(--status-success-fill);
  color: var(--status-success-on-fill);
}
```

### Service identity

```css
.service-card {
  border: 1px solid var(--color-border);
  border-top: var(--border-accent) solid var(--service-accent);
  background: var(--color-surface);
  color: var(--color-text);
}

.service-card[aria-current="page"],
.service-card[aria-selected="true"] {
  border-color: var(--service-accent);
  background: var(--service-soft);
}
```

### Focus

```css
:where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
  outline: var(--border-focus) solid var(--color-focus-ring);
  outline-offset: 3px;
  box-shadow: 0 0 0 3px var(--color-focus-gap);
}
```

The focus rule is applied after component state rules in the `a11y` layer. No component may set `outline: 0`.

## 10. Forced-colors contract

The final `@media (forced-colors: active)` block belongs in the last `a11y` layer and must cover all components, not a hand-maintained subset.

Required mapping:

```css
@media (forced-colors: active) {
  :root {
    --color-canvas: Canvas;
    --color-surface: Canvas;
    --color-surface-raised: Canvas;
    --color-surface-muted: Canvas;
    --color-text: CanvasText;
    --color-text-muted: CanvasText;
    --color-text-subtle: CanvasText;
    --color-border: CanvasText;
    --color-border-control: ButtonText;
    --color-primary-fg: LinkText;
    --color-primary-soft: Canvas;
    --color-primary-fill: Highlight;
    --color-on-primary-fill: HighlightText;
    --color-secondary-fg: LinkText;
    --color-secondary-soft: Canvas;
    --color-secondary-fill: Highlight;
    --color-on-secondary-fill: HighlightText;
    --color-warm-fg: CanvasText;
    --color-warm-soft: Canvas;
    --color-warm-fill: Highlight;
    --color-on-warm-fill: HighlightText;
    --color-focus-ring: Highlight;
    --color-focus-gap: Canvas;
  }

  *,
  *::before,
  *::after {
    box-shadow: none;
    text-shadow: none;
  }

  body {
    background: Canvas;
    color: CanvasText;
  }

  :where(button, input, select, textarea, summary, [role="button"]) {
    border: 1px solid ButtonText;
    background: ButtonFace;
    color: ButtonText;
  }

  :where(
    [aria-current]:not([aria-current="false"]),
    [aria-selected="true"],
    [aria-pressed="true"],
    .is-selected
  ) {
    border: 2px solid Highlight;
    background: Highlight;
    color: HighlightText;
  }

  a {
    color: LinkText;
    text-decoration: underline;
  }

  :where(:disabled, [aria-disabled="true"]) {
    border-color: GrayText;
    background: Canvas;
    color: GrayText;
    opacity: 1;
  }

  :where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
    outline: 3px solid Highlight;
    outline-offset: 3px;
  }
}
```

Enumerate every status and service family in the same block:

| Forced-color role | System value |
|---|---|
| every `--status-*-fg` | `CanvasText` |
| every `--status-*-soft` | `Canvas` |
| every `--status-*-fill` | `Highlight` |
| every `--status-*-on-fill` | `HighlightText` |
| every `--service-*-fg` | `LinkText` |
| every `--service-*-soft` | `Canvas` |
| every `--service-*-fill` | `Highlight` |
| every `--service-*-on-fill` | `HighlightText` |

Additional rules:

1. Remove gradients, translucent overlays, backdrop filters, and background images where they obscure system colors.
2. Use `LinkText` for links and preserve underline on body links.
3. Use `GrayText` only for genuinely disabled content.
4. State and service differences must remain in labels, icons, borders, and `aria-*`; service hues may collapse.
5. Named route-owned scenes may simplify to outlines. Meaningful strokes use `CanvasText`; decorative shapes may disappear.
6. Avoid `forced-color-adjust: none`. Permit it only for a tiny tested swatch whose adjacent text conveys the same information; do not retain it on progress or recovery markers.
7. Verify Windows High Contrast themes for black, white, and custom schemes.

For `@media (prefers-contrast: more)` outside forced colors:

- replace separator borders with control borders on cards and grouped regions;
- remove translucent text;
- increase selected/current border to 2px;
- keep the same colors and semantic labels.

## 11. Migration from current names

| Current name | Canonical replacement | Migration note |
|---|---|---|
| `--color-bg`, `--color-background` | `--color-canvas` | one temporary alias |
| `--color-bg-subtle`, `--color-background-alt`, `--color-surface-tint` | `--color-surface-muted` | inspect decorative gradients before collapsing |
| `--color-surface-soft` | `--color-surface-muted` | temporary alias |
| `--color-surface-strong` | `--color-surface-strong` + `--color-on-surface-strong` | foreground becomes explicit |
| `--color-brand`, `--color-primary` | `--color-primary-fg` | foreground only |
| `--color-brand-soft`, `--color-primary-soft` | `--color-primary-soft` | soft only |
| `--color-brand-strong`, `--color-primary-strong` | split into `--color-primary-fill-hover` and foreground hover as needed | never reuse one token for text and fill |
| `--color-primary-fill` | `--color-primary-fill` | value changes to canonical |
| `--color-text-inverse` | family-specific `--*-on-fill` or `--color-on-surface-strong` | remove global assumption |
| `--color-muted` | `--color-text-muted` | temporary alias |
| `--color-accent`, `--color-accent-warm` | `--color-warm-fg` | foreground role |
| `--color-accent-soft`, `--color-accent-warm-soft` | `--color-warm-soft` | soft role |
| `--color-accent-on-dark` | explicit family foreground/on-fill | remove ambiguous name |
| `--color-on-accent` | `--color-on-warm-fill` | fixed dark foreground |
| `--color-success*` | `--status-success-*` | split `fg`, `soft`, `fill`, `on-fill` |
| `--color-warning*`, `--color-attention*` | `--status-warning-*` | one warning family |
| `--color-danger*`, `--color-error*` | `--status-danger-*` | one danger family |
| `--color-info*` | `--status-info-*` | add fill/on-fill |
| `--color-border` | `--color-border` | separator-only after migration |
| `--color-border-strong` | `--color-border-control` | meaningful boundaries |
| `--color-focus`, `--color-focus-halo` | `--color-focus-ring`, `--color-focus-gap` | ring itself must pass 3:1 |
| `--service-{name}` | `--service-{name}-fg` | foreground only |
| `--service-{name}-soft` | unchanged semantic suffix | canonical owner changes |
| service marker background using `--service-{name}` | `--service-{name}-fill` + `--service-{name}-on-fill` | mandatory for registration/grievance |
| hard-coded phone/SMS colors | `--sms-*` aliases backed by canonical roles | values listed in dark plan |

Migration procedure:

1. Define canonical values and aliases in the flat file `apps/web/src/styles/tokens.css`, imported by the sole entry `apps/web/src/styles/index.css`.
2. Move consumers out of transitional `styles.css`, `portal.css`, and `design-system.css`, then delete those legacy files.
3. Replace consumers family by family, starting with buttons, controls, status, service fills, and SMS.
4. Search for obsolete names and direct color literals.
5. Remove aliases only when there are zero consumers.

## 12. Validation gates

### Automated

- Implement and maintain the contrast-pair registry at exactly `tests/e2e/contrast-registry.spec.ts`; this is the canonical executable registry for every pair in Sections 5–8.
- Assert `>= 4.5` for text pairs and `>= 3` for meaningful boundaries/focus.
- Fail when a component combines an unregistered `fill` and foreground.
- Resolve alpha and `color-mix()` against the rendered background before assertion.
- Run accessibility checks in light and dark, but do not treat automated scans as proof of visual contrast.
- Search CSS and TSX for color literals. Allowed locations are canonical token blocks, this documentation, forced-color system keywords, and print black/white.

### Manual

- Check default, hover, active, focus, selected, disabled, read-only, loading, success, warning, danger, and info.
- Check every representative component in both themes and at 200% and 400% zoom.
- Run a dedicated 320 CSS px stress/reflow pass; responsive conditions follow the `48/64/80rem` viewport and `30/42/60rem` named-container contract, not legacy pixel breakpoints.
- Check Windows forced colors, keyboard-only focus, and touch without hover.
- Check monochrome/grayscale: status and service identity must remain understandable.
- Check English, हिन्दी, and Hinglish because line wrapping changes which text qualifies as large.

## 13. Definition of done

- [ ] The exact canonical palette in this plan is implemented without local substitutions.
- [ ] Every status and service family has all four roles.
- [ ] Every listed pair is tested with unrounded math.
- [ ] No failed pair is used for normal text, meaningful graphics, controls, focus, or selected state.
- [ ] Separator-only colors are never used as input/control boundaries.
- [ ] White is never placed on `#E9863B`.
- [ ] Dark primary hover, registration fill, grievance fill, and SMS metadata use their approved on-fill roles.
- [ ] Forced colors preserve actions, focus, selection, controls, route-owned scene meaning, and state meaning.
- [ ] `tests/e2e/contrast-registry.spec.ts` contains and passes every required pair using unrounded math.
- [ ] `styles/index.css` is the sole CSS entry, flat `styles/tokens.css` owns values, and the three legacy root style sheets are retired.
