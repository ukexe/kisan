# Kisan Sahayak design system

Kisan Sahayak is a warm, citizen-first public-service experience. It reduces cognitive work with color, original illustration, concise language, visible status, and practical next actions.

## Source of truth

`apps/web/src/design-system.css` owns semantic tokens and consumer component rules. `styles.css` and `portal.css` provide structural compatibility for the existing product; new visual work belongs in the design system and must use its role tokens.

Shared React primitives live in:

- `components/Shared.tsx`: buttons, badges, disclosures, empty/loading/error states.
- `components/PortalShared.tsx`: service introductions, panels, status cards, progress, task rows, explanations.
- `components/ServiceIllustration.tsx`: the original editorial illustration family.
- `components/SyntheticServiceFlow.tsx`: details → review → verification → receipt.

## Color

Use semantic roles, never component-specific hex values:

- Surfaces: `--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-surface-muted`, `--color-surface-strong`.
- Actions: `--color-primary`, `--color-primary-strong`, `--color-primary-soft`, `--color-primary-fill`.
- Supporting accents: `--color-secondary`, `--color-secondary-soft`, `--color-accent-warm`, `--color-accent-cool`.
- Text: `--color-text`, `--color-text-muted`, `--color-text-subtle`, `--color-text-inverse`.
- Status: `--color-success`, `--color-warning`, `--color-error`, `--color-info`, with paired `-soft` and `-fill` roles.
- Structure: `--color-border`, `--color-border-strong`, `--color-focus`, `--color-focus-halo`.

Service identities are stable:

- Payments: amber.
- Registration: blue.
- Profile and corrections: purple.
- Grievance: coral.
- Beneficiary discovery: teal.
- Help and resources: indigo.

Service color supplies context through illustration, top borders, tints, and active navigation. It never replaces semantic status color. Every status combines an icon, visible label, and color.

Light mode is the primary experience. Dark mode has independently tuned surfaces, controls, borders, service colors, status fills, and illustrations. Normal text targets at least 4.5:1 contrast; large text and meaningful graphics target at least 3:1.

## Type and spacing

- Font stack: Segoe UI Variable, Noto Sans Devanagari/Nirmala UI, then system sans-serif.
- Display type uses `--type-display`; page and section headings use `--type-h1`, `--type-h2`, and `--type-h3`.
- Important payment values use `--type-numeric`.
- Long copy should remain near 60–75 characters per line.
- Spacing uses `--space-1` through `--space-20`.
- Controls have a minimum 44px target.
- Radius, shadow, content width, motion, and layer values must use shared tokens.

Avoid giant headings as a substitute for visual hierarchy. Prefer one dominant visual focus, one primary action, supporting information, and progressive details.

## Component grammar

- Service card: meaningful scene, service family, task name, one-line explanation, explicit action.
- Status card: amount or subject, icon + status, plain-language reason, primary action, and what happens next.
- Recovery card: what, why, responsible actor, where, what to ask, what to bring, safety, expected next result, and a separate recheck.
- AI interpretation: “You said” → concise intent → destination. Never expose chain-of-thought.
- Form: step progress, one coherent question group, label, helper, inline validation, error summary, review, confirmation, and next step.
- Resource: document visual, category/status, title, explanation, format, source date, and clear action.
- Empty state: original illustration, useful message, and next action where one exists.
- Selector: custom keyboard-operable language listbox and Light/System/Dark segmented theme control.
- Map: colorful visual exploration with keyboard-operable links and a complete list equivalent.

Button labels describe the outcome: “Check my payment”, “Save this correction”, or “Recheck synthetic case”. Avoid generic “Submit” or “Proceed” when a specific label is possible.

## Illustration

Use `ServiceIllustration` kinds consistently:

- `welcome`: citizen using the service.
- `payment`: farmer, payment phone, receipt, and rupee movement.
- `registration`: farmer with reviewed document.
- `profile`: profile card and correction pencil.
- `grievance`: citizen presenting an issue.
- `location`: field map and selected location.
- `help`: citizen-to-helper conversation.
- `sms`: mobile message exchange.
- `success`: confirmation and growth.
- `documents`: source, evidence, and review.

The style is 2D editorial, agricultural, softly shaped, and slightly hand-drawn. Do not introduce stock office photography, generic corporate 3D people, neon AI imagery, or unrelated clip art.

Decorative illustrations have no accessible name. Meaningful illustrations receive a concise title that does not repeat adjacent text word for word.

## Motion

Motion communicates cause → action → result. Use transform and opacity, short easing, and finite loops:

- A submitted sentence reveals its interpretation and destination.
- An expanded recovery card reveals its action guide.
- A completion changes the action marker and progress.
- Payment, pin, message, and document details may move briefly, then stop.

Honor `prefers-reduced-motion` with instant state changes. Never use scroll-jacking, particles, autoplay video, perpetual bouncing, or decorative motion that competes with the task.

## Responsive behavior

Design deliberately for 360, 375, 390, 412, 768, 1024, 1280, and 1440px.

- Desktop uses a compact service-oriented sidebar and bounded content width.
- At 900px and below, use a drawer plus five-item bottom navigation.
- Service grids move from three columns to two, then one.
- Payment and form progress become vertical or two-column before labels become cramped.
- Illustrations shrink above the task; they must not push the primary action far below the fold.
- Cards and controls use `minmax(0, 1fr)`, auto height, and wrapping labels.

## Accessibility and regression rules

Every UI change must preserve:

1. No horizontal scrolling, clipping, overlap, hidden labels, or fixed-height text truncation.
2. Visible focus in light, dark, every accent, and forced-color modes.
3. Keyboard access, Escape behavior, focus return, route focus, and drawer containment.
4. Non-color state cues and readable disabled states.
5. Light/dark/system persistence and reduced motion.
6. Complete map/list equivalence.
7. Clear selected, active, success, warning, waiting, processing, and error states.
8. Synthetic-data, safety, source-date, and no-government-filing disclosures.
9. No consumer exposure of run IDs, UUIDs, adapter names, database state, or workflow codes.

Do not use `!important`, arbitrary negative margins, opacity for important text, fixed card heights, or local color overrides as layout fixes.
