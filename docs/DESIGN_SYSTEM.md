# Kisan Sahayak design system

Kisan Sahayak is a warm, citizen-first public-service experience. It reduces cognitive work with color, illustration, concise language, visible status, and practical next actions.

## Source of truth

`apps/web/src/design-system.css` owns semantic tokens and shared visual rules. Components consume role tokens; they must not add local hex colors or bypass the service/status grammar.

## Color

- Surfaces: `--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-surface-muted`
- Actions: `--color-primary`, `--color-primary-strong`, `--color-primary-soft`, `--color-primary-fill`
- Support: `--color-secondary`, `--color-secondary-soft`, `--color-accent-warm`, `--color-accent-cool`
- Text: `--color-text`, `--color-text-muted`, `--color-text-subtle`, `--color-text-inverse`
- Status: `--color-success`, `--color-warning`, `--color-error`, `--color-info` plus soft/fill roles
- Structure: `--color-border`, `--color-border-strong`, `--color-focus`, `--color-focus-halo`

Service context is stable: payments amber, registration blue, profile purple, grievance coral, discovery teal, help indigo. Service color never replaces semantic status color. Every state uses icon + label + color.

Light mode is primary. Dark mode has independently tuned surfaces, text, borders, and action fills. Body text targets WCAG 4.5:1; large text and UI graphics target 3:1.

## Component grammar

- Service card: meaningful illustration, family label, task name, one-line explanation, explicit action.
- Status: icon, label, plain meaning, action, and “what happens next”.
- Recovery: what, why, who, where, what to ask, what to bring, safety, next result, optional technical detail.
- AI interpretation: “You said” → concise intent → destination. Never expose chain-of-thought.
- Forms: label, helper, validation, error summary, review, confirmation, next step.
- Selectors: custom language listbox and Light/System/Dark segmented control.
- Map: visual exploration always has a keyboard-operable list equivalent.

## Illustration and motion

Use `ServiceIllustration.tsx` for the original 2D editorial family. Scenes communicate the activity rather than decorating it. Decorative art has no accessible name; meaningful art receives a concise title.

Motion communicates cause → action → result. Prefer transform/opacity, short or finite movement, and honor `prefers-reduced-motion`. No scroll-jacking, particles, autoplay video, or perpetual decorative loops.

## Regression rules

Verify 360, 375, 390, 412, 768, 1024, 1280, and 1440px. Preserve:

1. No horizontal scrolling, clipping, overlap, or fixed-height text truncation.
2. Visible focus in light, dark, accent, and forced-color modes.
3. Keyboard access, Escape, focus return, and modal focus containment.
4. Contrast and non-color state cues.
5. Light/dark/system persistence and reduced motion.
6. Map/list equivalence.
7. Clear disabled, selected, active, success, warning, and error states.
8. Synthetic-data and no-government-filing disclosures.

Do not use `!important`, arbitrary negative margins, opacity-based important text, or local overrides as layout fixes.
