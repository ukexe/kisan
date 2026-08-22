# 17 Design System Plan

## Design Direction

The product should feel:

- trustworthy;
- calm;
- civic;
- human;
- accessible;
- serious;
- mobile-first;
- not official government;
- not corporate banking;
- not generic AI startup.

## Visual Identity

### Name

Keep: Kisan Sahayak.

### Tagline

Preferred:

> From missing PM-KISAN installment to next action.

Avoid:

- "Payment Rescue Desk" as the primary tagline.
- "AI assistant" language in hero.
- "Recovery guaranteed."

### Colors

Keep an earthy civic palette:

- deep green for trust;
- warm cream/paper background;
- muted gold for attention;
- coral only for blockers;
- blue sparingly for system information.

Status colors:

| State | Color Language |
|---|---|
| Clear | Green plus check and text. |
| Needs action | Coral/gold plus icon and text. |
| Waiting | Blue/gold plus clock text. |
| Synthetic/mock | Neutral chip plus explicit label. |
| Dangerous/blocked | Red/coral plus refusal copy. |

Never rely on color alone.

### Typography

Use system fonts. Do not add remote fonts before deadline.

Minimums:

- core body: 16px equivalent;
- SMS text: 15-16px;
- labels/chips: no smaller than 12px;
- line-height: 1.45+ for prose;
- avoid all-caps long labels.

### Spacing

- 16px mobile page padding.
- 12-16px card gap.
- 44px minimum tap targets.
- Sticky current-action area only if it does not obstruct content.

## Component Language

### Primary Action Card

Required fields:

- title;
- who helps;
- why it matters;
- what to ask;
- what to carry;
- what not to share;
- what happens next;
- self-report button;
- recheck button after self-report.

### Disclosure

Persistent but not overwhelming:

```text
Independent hackathon prototype. Synthetic data only. Not an official PM-KISAN service.
```

### Labels

Use user-facing labels first:

| Internal | Display |
|---|---|
| `PMK-F001` | eKYC needs action |
| `PMK-F003` | Bank DBT mapping needs action |
| `PMK_LIFECYCLE_*` | Synthetic payment step |
| `KS_CASE_*` | Demo case state |
| `MOCKED` | Mocked demo system |
| `DETERMINISTIC_FALLBACK` | Reviewed fallback explanation |

Technical IDs belong in "Why this recommendation?" drawers.

## Icons

Use simple 2D icons:

- message;
- person/helper;
- bank;
- checklist;
- shield;
- clock;
- document;
- check.

Avoid:

- government emblem;
- official-looking seals;
- excessive sparkle/AI icons;
- decorative 3D/particles.

## Animation

Keep:

- message-to-card transition;
- subtle status change;
- loading spinner;
- reduced-motion support.

Remove/defer:

- orbit loops;
- floating technical cards;
- long scroll reveals;
- decorative background motion.

## Accessibility

- Respect `prefers-reduced-motion`.
- Add `lang="hi-Latn"` for Roman Hindi content.
- Add forced-colors review.
- Focus visible on every interactive element.
- Modal focus trap.
- Success/error live regions.
- Route heading focus after async content loads.
- No core copy below readable size.

## High-Value Visual Moments

1. SMS complaint transforms into two recovery cards.
2. Self-report becomes "recorded by you" while official state remains unchanged.
3. Mocked recheck visibly clears one blocker while the other remains.

These clarify the product. Do not add visual moments that do not reduce confusion.

