# 08 Consumer UX Redesign

## Current UX Problem

The current product is technically functional but role-confused:

- `/app` starts with fixture selection.
- SMS simulator appears beside a recovery preview rather than driving the journey.
- Dashboard routes are visible in the main shell.
- Full case page exposes technical IDs and trace details.
- `/case/:alias/sms` and `/case/:alias/packet` are not focused routes.
- Mobile layout is responsive but not action-prioritized.

## Target Information Architecture

### Public Website

Purpose: understand Kisan Sahayak.

Routes:

- `/`
- `/about-safety`

Sections:

1. Hero: missing installment -> recovery plan.
2. What PM-KISAN is in 15 seconds.
3. Why status is not enough.
4. SMS-to-recovery magic moment.
5. Recovery cards.
6. Trust boundary: real/synthetic/mocked/future.
7. Try it.

Hide or collapse:

- technical accordion;
- production architecture map;
- long evidence story;
- extended security grid;
- dashboard language.

### Application

Purpose: use Kisan Sahayak.

Routes:

- `/app`: consumer SMS/recovery entry.
- `/case/:caseAlias`: mobile recovery page.
- `/case/:caseAlias/sms`: focused SMS conversation if retained.
- `/case/:caseAlias/packet`: focused packet review if retained.
- `/reviewer`: optional scripted demo/reviewer route.
- `/internal/*`: optional dashboard/developer proof routes.

Default navigation:

- Home/recovery.
- SMS.
- Plan.
- Packet if ready.
- Safety.

Do not show dashboard links by default.

## Screen Redesign Plan

### `/app`

Current purpose: fixture picker and simulator.

New purpose: start the citizen journey.

New first screen:

```text
PM-KISAN payment not received?
Send one demo message.

[PM Kisan ka paisa nahi aaya]
[Start synthetic demo]
```

Below:

- disclosure checkbox/acceptance;
- language toggle;
- "Use canonical demo case KS-42" small label;
- no six-fixture rail in consumer mode.

Reviewer mode can expose fixture selection after a "Change demo case" button.

### `/case/:caseAlias`

Current purpose: full workspace.

New purpose: recovery plan.

Mobile order:

1. Case summary and synthetic label.
2. "What is blocking this?"
3. "Do this first" card.
4. SMS/self-report controls.
5. Recheck control.
6. Second action card.
7. What happens next.
8. Escalation packet if ready.
9. Optional "Why?" trace.

Hide by default:

- rule IDs;
- claim refs;
- event machine names;
- raw PMK lifecycle enum;
- all dashboard-level details.

### `/case/:alias/sms`

If retained:

- show only SMS conversation;
- show current task summary;
- show command chips;
- preserve draft on error;
- show state: active, awaiting confirmation, stopped, expired, rate-limited.

If not implemented:

- remove route and links.

### `/case/:alias/packet`

If retained:

- show packet readiness first;
- if not ready, say why;
- if ready, show review checklist, packet preview, copy/download, "Filed: NO."

If not implemented:

- remove route and show packet section inside case page.

### `/reviewer`

Purpose: no-terminal judging path.

Content:

- Start canonical `KS-42`.
- Reset current browser run.
- Start unresolved `KS-93`.
- View "How this works" proof drawer.
- Link back to consumer path.

### `/internal/*`

Purpose: under-the-hood proof.

Keep available only from footer/reviewer mode:

- cases;
- workflows;
- integrations;
- audit;
- health;
- demo controls.

## Component Changes

| Component | Change |
|---|---|
| `AppShell` | Split consumer shell from internal shell. Remove dashboard links from default. |
| `AppHome` | Replace fixture rail with SMS-first entry and canonical scenario. |
| `SmsSimulator` | Add visible state, confirmation, rate-limit, STOP/START/HELP/CALL states, and larger text/touch targets. |
| `CaseWorkspace` | Split into `RecoverySummary`, `ActionCard`, `RecheckPanel`, `EscalationPanel`, `TechnicalTraceDrawer`. |
| `DependencyGraph` | Simplify and ensure no hidden blockers are ignored. |
| `PublicSite` | Shorten narrative and make Try CTA dominant. |
| `DashboardPages` | Move to internal/reviewer route and stop bootstrapping for consumer app. |
| `Shared` | Add confirmation modal, inline field error, success announcement, and focused not-found state. |

## Mobile Behavior

- First actionable control ready within two seconds.
- 360px no horizontal overflow.
- Minimum 44px touch target.
- Body text at least 16px equivalent for core actions.
- SMS bubbles readable without zoom.
- Sticky bottom action for current task on case page.
- No large fixture rail before SMS.
- No dashboard data fetched on consumer boot.

## Accessibility Requirements

- Focus target after async case load.
- `lang="hi-Latn"` for Roman Hindi content.
- Escape/focus restoration for public mobile nav.
- Live announcements for copied, uploaded, generated, task marked, and recheck complete.
- Confirmation modal with focus trap.
- Hash links focus target section.
- High contrast and forced-colors review.

