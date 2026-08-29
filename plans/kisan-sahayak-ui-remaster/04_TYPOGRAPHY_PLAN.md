# 04 — Typography Plan

Status: normative implementation plan  
Related: [global design system](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md), [color and contrast](./03_COLOR_CONTRAST_PLAN.md), and [dark-mode remediation](./21_DARK_MODE_REMEDIATION.md)

## 1. Outcome

Typography must make complex public-service information readable in English, हिन्दी, and Hinglish without changing product capability. The system will use one role-based scale, Devanagari-aware font selection and line height, readable minimums, safe wrapping, and consistent Indian numeric formatting.

No page or component may invent a font size, line height, weight, tracking value, or text measure.

## 2. Audited baseline

Current strengths:

- the current stack already names Segoe UI Variable, Noto Sans Devanagari, and Nirmala UI;
- heading and numeric custom properties exist;
- the newer design-system removes negative tracking for Hindi headings;
- shared components provide stable selectors for labels, badges, status, forms, SMS, Coverage Explorer content, and amounts.

Current problems:

1. `styles.css`, `portal.css`, and `design-system.css` all contain type literals.
2. Live text appears at `0.61rem`, `0.64rem`, `0.65rem`, `0.66rem`, `0.68rem`, `0.69rem`, and `0.7rem`; a current one-off narrow-width rule also shrinks bottom-navigation text.
3. Several labels use `800–900` or `820–850` weights that are not consistently available in Devanagari system fonts.
4. English-oriented negative tracking reaches `-0.06em`; uppercase and tracked labels appear in language-dependent content.
5. The document root is currently forced to `lang="en"` even when the selected UI mode is `hi` or `hi-Latn`; only selector option labels carry local `lang`.
6. `white-space: nowrap`, fixed-height rows, and narrow labels can fail with Hindi or increased text spacing.
7. Numeric values, references, dates, phone-like strings, and technical identifiers do not share one formatting contract.

## 3. Font strategy

Use installed system fonts; do not add a remote font dependency for this remediation.

```css
--font-sans:
  "Segoe UI Variable Text",
  "Segoe UI",
  "Noto Sans Devanagari",
  "Nirmala UI",
  system-ui,
  sans-serif;

--font-devanagari:
  "Noto Sans Devanagari",
  "Nirmala UI",
  "Mangal",
  "Segoe UI",
  system-ui,
  sans-serif;

--font-mono:
  ui-monospace,
  "Cascadia Mono",
  "Segoe UI Mono",
  Consolas,
  monospace;
```

Rules:

- English and `hi-Latn` use `--font-sans`.
- `hi` uses `--font-devanagari`.
- Set `font-synthesis: none` so browsers do not synthesize unsupported bold/italic forms.
- Use only weights `400`, `500`, `600`, `700`, and `800`. Core content must not depend on intermediate or synthetic `750/820/850/900` behavior.
- Do not use italics for Hindi emphasis. Use weight, structure, or an explicit label.
- If a self-hosted font is introduced later, it must cover Devanagari and Latin, expose the required weights, use `font-display: swap`, and pass the same metrics/reflow suite before replacing this stack.

## 4. Language metadata

The selected language must set the actual root language:

- English: `<html lang="en" data-language="en">`;
- Hindi: `<html lang="hi" data-language="hi">`;
- Hinglish/Roman Hindi: `<html lang="hi-Latn" data-language="hi-Latn">`.

Mixed-language content must mark the smallest practical span with its real language. Official English abbreviations such as eKYC, DBT, FTO, UTR, PM-KISAN, and synthetic references may remain `lang="en"` inside a Hindi sentence. Do not keep the whole document at `lang="en"` to accommodate those terms.

Implementation selectors:

```css
:lang(hi):not(:lang(hi-Latn)),
html[data-language="hi"] {
  font-family: var(--font-devanagari);
}

:lang(en),
:lang(hi-Latn) {
  font-family: var(--font-sans);
}

:where(h1, h2, h3, h4, .eyebrow, .label-chip, .status-badge):lang(hi):not(
    :lang(hi-Latn)
  ) {
  letter-spacing: 0;
  text-transform: none;
}
```

The `:not(:lang(hi-Latn))` guard is required because CSS language-range matching can otherwise treat Hinglish as a Hindi subtag match. Hinglish keeps the Latin stack and default Latin metrics.

## 5. Weight tokens

| Token | Value | Use |
|---|---:|---|
| `--weight-regular` | `400` | body and long copy |
| `--weight-medium` | `500` | mild emphasis |
| `--weight-semibold` | `600` | labels, metadata headings |
| `--weight-bold` | `700` | headings, buttons, status labels |
| `--weight-extrabold` | `800` | short numeric emphasis only |

Long passages remain `400`. Do not use weight as the only difference between a label and its value.

## 6. Type roles

The `line-height` column is the Latin/default value. Hindi overrides are in Section 7.

| Token / role | Exact size | Line height | Weight | Maximum measure | Use |
|---|---|---:|---:|---:|---|
| `--type-display` | `clamp(2.25rem, 1.58rem + 3.35vw, 4.5rem)` | `1.08` | `700` | `18ch` | one public hero statement |
| `--type-h1` | `clamp(1.875rem, 1.54rem + 1.68vw, 3rem)` | `1.14` | `700` | `24ch` | route/page title |
| `--type-h2` | `clamp(1.5rem, 1.31rem + 0.94vw, 2.125rem)` | `1.22` | `700` | `32ch` | section title |
| `--type-h3` | `clamp(1.125rem, 1.05rem + 0.38vw, 1.375rem)` | `1.30` | `700` | `40ch` | card/subsection title |
| `--type-body-lg` | `1.125rem` | `1.60` | `400` | `60ch` | lead and high-priority explanation |
| `--type-body` | `1rem` | `1.60` | `400` | `68ch` | standard and essential copy |
| `--type-body-sm` | `0.875rem` | `1.55` | `400` | `68ch` | secondary non-essential detail |
| `--type-label` | `0.875rem` | `1.40` | `600` | `38ch` | field, filter, and definition label |
| `--type-control` | `0.9375rem` | `1.25` | `700` | unrestricted/wrapping | normative button, tab, and segmented-control label |
| `--type-input` | `1rem` | `1.50` | `400` | unrestricted/wrapping | form input, select, and textarea value |
| `--type-caption` | `0.75rem` | `1.45` | `600` | `60ch` | timestamp, source, chip, metadata |
| `--type-numeric` | `clamp(2.25rem, 1.73rem + 2.6vw, 4rem)` | `1.05` | `700` | `14ch` | primary amount or count |
| `--type-code` | `0.875rem` | `1.50` | `500` | unrestricted/wrapping | synthetic reference or technical ID |

There is no supported live-text role below `0.75rem`/12px at a 16px root.

## 7. Devanagari metrics

Devanagari needs more vertical room for matras and conjuncts. Apply:

| Role | Hindi line height | Tracking | Casing |
|---|---:|---:|---|
| display | `1.20` | `0` | unchanged source text |
| h1 | `1.25` | `0` | unchanged |
| h2 | `1.32` | `0` | unchanged |
| h3 | `1.40` | `0` | unchanged |
| body / body-lg | `1.70` | `0` | unchanged |
| body-sm | `1.65` | `0` | unchanged |
| label | `1.50` | `0` | unchanged |
| button / tab control | `1.25` | `0` | unchanged; preserve padding and minimum target so glyphs are not cropped |
| form input | `1.60` | `0` | unchanged |
| caption | `1.55` | `0` | unchanged |
| numeric/reference | role default | `0` | unchanged |

Do not vertically center Hindi by applying a negative transform, fixed line box, or cropped overflow. Controls and chips grow in block size when Hindi wraps.

## 8. Measure tokens

| Token | Value | Use |
|---|---:|---|
| `--measure-display` | `18ch` | public hero |
| `--measure-title` | `24ch` | h1 |
| `--measure-section-title` | `32ch` | h2 |
| `--measure-compact` | `48ch` | notices and task summaries |
| `--measure-lead` | `60ch` | lead copy |
| `--measure-reading` | `68ch` | standard long copy |
| `--measure-wide-reading` | `75ch` | exceptional policy/help copy |
| `--measure-label` | `38ch` | form label/help grouping |

`ch` is a cap, not a line-count guarantee, and is less predictive for Devanagari than Latin. Pair it with fluid container width and test actual Hindi content. Never clamp prose by line count.

## 9. Role application

### 9.1 Headings

- One `h1` per route-level main region.
- Use display only for the public front door; citizen task routes use h1.
- Keep semantic heading levels independent from visual roles.
- Apply `text-wrap: balance` to display, h1, and h2 where supported.
- Do not force a heading to one line or reduce its size locally.
- Limit negative Latin heading tracking to `-0.015em` for display/h1 and `0` elsewhere. Hindi always uses `0`.

### 9.2 Body and help

- Essential task instructions, safety boundaries, errors, SMS bodies, and next-action copy use body (`1rem`) or body-lg.
- Instructional and recovery prose has line-height `>= 1.45` in every language and responsive state; the normative body roles already exceed this floor.
- Body-sm is for secondary explanation that can remain fully readable and is never the only source of a requirement.
- Caption is for metadata, not instructions.
- Links in body copy are underlined and inherit the body role.

### 9.3 Labels and controls

- Persistent field labels use at least `--type-label` (`0.875rem`).
- Button and tab labels use the normative `--type-control` pair exactly in every language: `0.9375rem/1.25`. Segmented controls may share it.
- Form input, select, and textarea values use `--type-input` at exactly `1rem`; labels and helper/error text keep their semantic roles.
- Filters, summaries, and selectors use the appropriate control or input role according to whether they label an action or display an entered value.
- Chips/status badges use at least `--type-caption` (`0.75rem`) with `1.45` line height.
- Labels may wrap to multiple lines. Controls retain a 44px minimum target but may grow.
- Avoid all-caps. Short immutable codes such as “SMS” or “DBT” may remain uppercase; phrases such as “SYNTHETIC BENEFICIARIES” become sentence case.
- Letter spacing on a short Latin eyebrow is capped at `0.04em`; labels and badges use `0`.
- No viewport-specific narrow-width rule may shrink any role below these minima.

### 9.4 Component minimums

| Content | Minimum role |
|---|---|
| SMS message | body, `1rem/1.60` |
| SMS timestamp/delivery state | caption, `0.75rem/1.45` |
| phone status decoration | caption; decorative duplicate may be hidden rather than shrunk |
| field label/helper/error | label/body-sm/body respectively |
| form input/select/textarea value | input, `1rem/1.50` |
| button/tab label | control, `0.9375rem/1.25` |
| instructional/recovery prose | body/body-lg; line-height never below `1.45` |
| status badge/chip | caption |
| sidebar and bottom navigation | label |
| Coverage Explorer list label | body or label according to semantics |
| Coverage Explorer comparison value | body/numeric; value is printed next to the semantic HTML bar |
| table header | label |
| source/date metadata | caption |
| synthetic reference | code, `0.875rem` |

## 10. Wrapping and overflow

Global rules:

```css
:where(p, li, dd, label, button, a, small) {
  overflow-wrap: break-word;
}

:where(.technical-id, .reference, .url) {
  overflow-wrap: anywhere;
  word-break: normal;
}

:where(h1, h2) {
  text-wrap: balance;
}

:where(p, li, dd) {
  text-wrap: pretty;
}
```

Requirements:

1. Do not use `word-break: break-all`.
2. Do not apply `overflow-wrap: anywhere` to all prose; it can split Hindi/Latin words unnecessarily.
3. Do not use `white-space: nowrap` on chips, navigation labels, buttons, field labels, or statuses.
4. Atomic amounts, dates, and short references may use a nonbreaking wrapper only when the wrapper can fit at 320px and 400% zoom. Otherwise allow a break between semantic groups.
5. URLs and long synthetic references may wrap anywhere and use `dir="ltr"` plus `unicode-bidi: isolate`.
6. Cards, rows, and controls use auto height. No ellipsis or line clamp for consequential content.
7. Use logical properties (`margin-inline`, `padding-block`, `max-inline-size`) so later script/direction changes do not require redesign.

## 11. Numeric and technical content

### 11.1 Numerals

Apply:

```css
.numeric,
time,
data,
.reference {
  font-variant-numeric: lining-nums tabular-nums;
}
```

Rules:

- Monetary values use the rupee sign and Indian grouping: `₹2,000`, `₹1,25,000`.
- Counts use Indian grouping once four or more digits are shown.
- Do not abbreviate consequential values to `2K` or `1.25L` without also showing the full value.
- Decimal precision follows the source domain; do not add `.00` to whole-rupee benefit amounts.
- A minus sign is U+2212 when presenting a calculated negative value; IDs retain source characters.
- Align comparable table values by decimal/units where practical, never by inserting spaces.
- Use localized words around the value. Keep reference IDs, phone-like strings, UTRs, and machine statuses in Latin digits/characters when that is the source format.

### 11.2 Dates and times

- Use an unambiguous form such as `29 Aug 2026`; do not use `29/08/26`.
- Timestamps may use locale time but must not communicate stage order by time alone.
- Machine-readable `dateTime` remains ISO; visible content follows the user-facing format.
- Relative text such as “today” includes an absolute date when it affects eligibility, payment, or grievance timing.

### 11.3 References and codes

- Use `--font-mono` and `--type-code` only for synthetic references or technical detail drawers.
- Prefix synthetic values visibly where the product already does so.
- Do not letter-space references.
- Copyable values must remain text, not pseudo-element content.
- Consumer-facing screens must not expose UUIDs, run IDs, database states, or adapter names merely to demonstrate the typography role.

## 12. Migration table

| Current token/literal | Target |
|---|---|
| existing `--type-display` | new display formula and role |
| existing `--type-h1`, `--type-h2`, `--type-h3` | exact heading roles in Section 6 |
| existing `--type-body` | body role |
| existing `--type-small` | body-sm; verify that content is genuinely secondary |
| existing `--type-caption` | caption at `0.75rem` minimum |
| existing `--type-numeric` | new numeric formula |
| `0.61–0.7rem` live text | caption, label, or body-sm according to meaning |
| `750/760/780/800/820/850/900` general weights | nearest approved `600`, `700`, or numeric-only `800` |
| `-0.02em` through `-0.06em` | `-0.015em` max on Latin display/h1; otherwise `0` |
| uppercase phrase styles | sentence case; uppercase only for short immutable codes |
| component-local `max-width` for prose | measure token |

Priority selectors:

1. `.label-chip`, `.status-badge`, `.eyebrow`, brand subtitle;
2. `.phone-status`, `.phone-contact small`, `.message-bubble footer`, SMS state and simulator note;
3. sidebar section/status text and mobile bottom navigation;
4. progress status, task metadata, source dates, table headings, recovery details;
5. Coverage Explorer list and semantic comparison-bar labels/values;
6. route hero and service-page heading literals;
7. all remaining legacy style-sheet literals.

## 13. Implementation sequence

### Phase 1 — language and tokens

- Correct the root `lang` behavior for `en`, `hi`, and `hi-Latn`.
- Add font, weight, type, and measure tokens to the flat `apps/web/src/styles/tokens.css`, imported through the sole `apps/web/src/styles/index.css` entry and assigned to the logical `tokens` layer.
- Add language-specific metric selectors.

### Phase 2 — global roles

- Apply body, heading, link, label, caption, control, numeric, and code roles.
- Remove global heading/strong tracking that affects Hindi.
- Replace global broad wrapping with the scoped rules in Section 10.

### Phase 3 — shared components

- Migrate shared buttons, badges, notices, panels, progress, fields, tables, navigation, SMS, Coverage Explorer list/comparison content, and named route-owned scenes.
- Remove fixed-height text assumptions and allow wrapped controls/cards.
- Keep component APIs and content capability intact.

### Phase 4 — route composition

- Move remaining type declarations out of transitional `styles.css`, `portal.css`, and `design-system.css`; retire those files after `styles/index.css` is the only import.
- Verify that route styles only place typography and do not redefine it.
- Update design-system documentation after implementation.

## 14. Verification matrix

Test each role with:

- languages: English, हिन्दी, Hinglish;
- responsive stress: dedicated `320` CSS px reflow; immediately below/at/above viewport `48rem`, `64rem`, and `80rem`; immediately below/at/above named containers `30rem`, `42rem`, and `60rem`; 1440 CSS px max-width verification only;
- zoom: 100%, 200%, and 400%;
- user text spacing: letter `0.12em`, word `0.16em`, line height `1.5`, paragraph spacing `2em`;
- themes: light, dark, system, forced colors;
- content stress: 2× title length, 3× button label length, long village names, long synthetic references, large Indian-grouped amounts, and mixed Hindi/English abbreviations.

Pass conditions:

- no clipping, overlap, horizontal page scroll, orphaned icons, hidden labels, or inaccessible truncation;
- Devanagari matras and conjuncts are not cropped;
- heading order and DOM order stay correct;
- controls grow beyond their minimum height when labels wrap;
- every live text role meets its color contrast requirement;
- SMS, Coverage Explorer, table, status, and form text meet the minimum role table.

## 15. DO / DON'T

| DO | DON'T |
|---|---|
| Mark the real language and let fonts follow it. | Keep `lang="en"` during Hindi mode. |
| Use role tokens and approved weights. | Add one-off sizes or synthetic `850/900` weights. |
| Give Hindi more line height and zero tracking. | Reuse tightly tracked Latin display styles. |
| Keep essential copy at 1rem or larger. | Put instructions, errors, or SMS content in caption text. |
| Let labels, chips, and buttons wrap. | Use nowrap or ellipsis to preserve a row. |
| Keep button/tab labels at `0.9375rem/1.25` and form values at `1rem`. | Add a viewport-specific shrink below a role minimum. |
| Use Indian grouping and tabular numerals. | Hand-pad numbers or abbreviate consequential amounts. |
| Isolate technical references and allow safe wrapping. | Apply break-all to prose. |
| Test actual Hindi strings at narrow widths. | Assume a Latin `ch` measure predicts Hindi line length. |

## 16. Definition of done

- [ ] One exact type scale and one approved weight scale remain.
- [ ] Root and mixed-content language metadata are correct.
- [ ] No live text is below 0.75rem.
- [ ] Essential prose, form input values, recovery instructions, and SMS messages are at least `1rem`.
- [ ] Field labels are at least 0.875rem; button/tab labels are exactly `0.9375rem/1.25`; form values are exactly `1rem`.
- [ ] Instructional and recovery prose retains line-height `>= 1.45` with no narrow-width exception.
- [ ] Hindi receives the line heights in Section 7, zero tracking, and no CSS uppercase.
- [ ] No component-local font size, line height, weight, tracking, or prose measure remains.
- [ ] Numeric, date, time, and technical-reference rules are implemented consistently.
- [ ] The 320 CSS px stress case and canonical viewport/container boundary probes pass without lost content; no legacy breakpoint controls typography.
