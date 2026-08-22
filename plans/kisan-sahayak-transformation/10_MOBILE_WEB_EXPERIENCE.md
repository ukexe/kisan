# 10 Mobile Web Experience

## Product Decision

The strongest consumer product is:

```text
SMS entry
  -> optional mobile recovery page
  -> task confirmation and mocked recheck
  -> packet fallback if unresolved
```

The mobile page is not a dashboard. It is the recovery plan the citizen can read, save, show to a helper, and return to after offline action.

## Mobile Route Contract

Primary:

- `/case/:caseAlias`

Optional focused routes:

- `/case/:caseAlias/sms`
- `/case/:caseAlias/packet`

If focused routes are retained, they must scroll/focus to their intended content and not render as identical aliases.

## First Screen

At 360px, the first screen should show:

```text
Case KS-42 - Synthetic demo
2 blockers found

Do this first:
Complete/check eKYC through official route.

[View steps]
[Mark done]
```

Do not show first:

- rule IDs;
- PMK lifecycle enum;
- dashboard chrome;
- evidence upload;
- full timeline;
- integration health.

## Sections

### 1. Summary

- case alias;
- synthetic label;
- current plain-language state;
- one-line PM-KISAN context.

### 2. Blockers

- eKYC action card;
- bank DBT/NPCI card;
- "why these are separate."

### 3. Current Task

- current actor;
- exact ask;
- what to carry;
- what not to share;
- what happens next.

### 4. Self-Report And Recheck

- confirmation modal;
- self-report receipt;
- explicit mocked recheck button/command;
- re-evaluated result.

### 5. Timeline

Consumer timeline only:

- message received;
- blocker found;
- task self-reported;
- mocked recheck;
- synthetic outcome.

Hide event IDs, payload hashes, and state-machine names.

### 6. Escalation

- visible only if packet ready or unresolved.
- draft only, not filed.
- human-readable copy/download.

### 7. Why This Recommendation?

Collapsible technical proof:

- deterministic rules;
- synthetic status;
- mocked systems;
- AI source/fallback;
- no live government call.

## Mobile Performance Budget

- Primary control ready within 2 seconds on deployed Worker.
- Compressed first-load assets should not exceed current approximate 110-125 KB baseline without a documented reason.
- `/app` should not fetch global cases or dashboard data.
- `/case/:alias` should fetch only current case/session.
- Use route-level splitting for dashboards.
- Avoid continuous decorative animations.
- Keep LCP below 2.5s, CLS below 0.1, INP below 200ms target.

## Low-Bandwidth Strategy

- Text-first cards.
- System fonts only.
- SVG/icons lightweight.
- No remote media.
- No large illustrations on app routes.
- Packet download as text/HTML/JSON after review; no generated PDFs required for MVP.
- Optional "copy summary" instead of heavy export.

## Accessibility Requirements

- 44px minimum touch targets.
- Core text at readable size.
- Focus moved after async case load.
- Skip links on public and app pages.
- `lang` attributes for Roman Hindi.
- No status conveyed by color alone.
- Reduced motion support preserved.
- Sticky current action is keyboard reachable and not obstructive.
- Dialogs trap focus and restore it.
- Announce success and errors through live regions.

## Mobile E2E Tests

Add tests for:

1. `/app` 360px: no horizontal overflow, first input/control visible.
2. canonical journey at 360px: message -> blockers -> task -> self-report -> recheck.
3. `/case/:alias`: current blocker and first action visible above technical trace.
4. `/case/:alias/packet`: focused packet route or correct removal.
5. mobile nav: dashboard links absent from consumer shell.
6. reduced motion does not hide content.

