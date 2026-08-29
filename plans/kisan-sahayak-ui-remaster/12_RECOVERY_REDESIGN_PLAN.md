# Recovery Experience Redesign Plan

## Purpose and scope

Turn every recovery entry point into one coherent, truthful experience:

`message → diagnosis → actor-owned action → citizen self-report → separate mocked recheck → next action/outcome → factual draft if unresolved`.

The full case page, payment embedding, conversation preview, focused SMS route, and focused packet route must share state semantics while preserving all existing routes, API calls, workflow states, safety controls, and backend contracts.

### Evidence baseline

Primary files inspected:

- `apps/web/src/components/CaseWorkspace.tsx`
- `apps/web/src/pages/CasePage.tsx`
- `apps/web/src/pages/AppHome.tsx`
- `apps/web/src/pages/PaymentsPage.tsx`
- `apps/web/src/components/SmsSimulator.tsx`
- `apps/web/src/components/Shared.tsx`
- `apps/web/src/components/AppShell.tsx`
- `apps/web/src/context/DemoContext.tsx`
- `apps/web/src/lib/api.ts`
- `apps/web/src/lib/recoveryPresentation.ts`
- `packages/domain/src/index.ts`
- `packages/rules-engine/src/index.ts`
- `packages/packet-builder/src/index.ts`
- `apps/api/src/service.ts`
- all six synthetic fixtures and current recovery/SMS/API/E2E tests;
- `apps/web/src/styles.css`, `portal.css`, and `design-system.css`.

Severity labels apply only to confirmed defects, not implementation phases, test groups, or delivery order:

- **P0:** can present the wrong recovery/outcome or block the canonical recovery task; any clipping, overlap, incorrect document language, or false core status is P0.
- **P1:** major state, trust, route-load, accessibility, or cross-surface inconsistency.
- **P2:** meaningful friction, information loss, or responsive hierarchy problem.
- **P3:** polish after state truth and task completion are secure.

## Route, entry-point, and state inventory

### Preserved routes

- `/recovery` → current active case or no-case state.
- `/case/:caseAlias` → full plan for an alias.
- `/case/:caseAlias/sms` → focused SMS mode.
- `/case/:caseAlias/packet` → focused packet mode.
- `/conversation` → message interpretation plus compact recovery preview.
- `/payments#embedded-recovery` → compact embedded recovery after a payment query.

Definitions: `apps/web/src/App.tsx:125-133`.

All remain authenticated `AppShell` routes. The Recovery plan navigation item appears only when `activeCase` exists (`apps/web/src/components/AppShell.tsx:39-46`). `/payments` and `/recovery` share the “Payment Centre” topbar label (`AppShell.tsx:244-275`).

### Full case data contract

`CaseDetail` is `KisanSahayakCase` plus `dependencyGraph` (`apps/web/src/lib/api.ts:68-70`). The existing case payload already contains:

- `caseId` and safe `caseAlias`;
- data/fixture labels;
- current case and PMK lifecycle states;
- language and disclosure metadata;
- active/resolved failure IDs and unresolved issue IDs;
- status flags;
- diagnosis outputs;
- tasks;
- evidence;
- SMS messages;
- workflow events;
- optional packet;
- optional AI explanation;
- fixture, created, and updated timestamps.

Exact contract: `packages/domain/src/index.ts:595-619`.

No new backend projection is required to build the planned recovery UI.

### State machines

The UI must keep these machines separate:

- **PMK lifecycle:** 20 values from not registered through closed (`packages/domain/src/index.ts:42-64`).
- **Kisan Sahayak case:** 15 values from new through closed outside prototype (`packages/domain/src/index.ts:66-83`).
- **SMS session:** 13 values from new/consent through stopped, expired, and abuse locked (`packages/domain/src/index.ts:85-100`).
- **Task:** seven values detailed below (`packages/domain/src/index.ts:334-343`).

User-facing labels may group states, but raw state values remain available only in a technical disclosure and no state may be silently treated as another.

### Exhaustive task-state contract

Every `CaseTask.status` must have a distinct presentation and allowed-action policy:

1. **`OPEN`**
   - Label: “Action needed.”
   - Meaning: citizen/offline actor can do the named action.
   - Primary action: “I did this” / self-report.
   - Show actor, where, ask, carry, safety, and expected next.
2. **`IN_PROGRESS`**
   - Label: “In progress.”
   - Meaning: action has started but is not self-reported complete.
   - Primary action: existing backend permits mark-done from this state (`apps/api/src/service.ts:712-730`).
   - Never relabel as unopened.
3. **`MARKED_DONE_BY_USER`**
   - Label: “You marked this done — recheck pending.”
   - Meaning: self-report only; external status is unchanged.
   - Primary action: separate “Run synthetic recheck” when a mapped adapter exists.
   - Show `userMarkedAt`.
4. **`WAITING_OFFICIAL_PROCESSING`**
   - Label: “Waiting on the named channel.”
   - Meaning: no citizen mark-done is currently appropriate.
   - Show wait reason, actor, next check/escalation condition, and packet readiness.
   - No red “Action needed” chip.
5. **`BLOCKED`**
   - Label: “Cannot continue yet.”
   - Meaning: another prerequisite or safe-path limitation blocks this task.
   - Show blocking reason/next safe route; no invalid mutation control.
6. **`SUPERSEDED`**
   - Label: “Replaced by a newer step.”
   - Meaning: historical task, not current work.
   - Keep in history/collapsed completed-and-replaced section; no action.
7. **`CLOSED`**
   - Label: “Synthetic recheck completed.”
   - Meaning: closed in the demo workflow; not official confirmation.
   - Show `adapterAppliedAt` when available and retain the task in history.

The presentation model must be exhaustive at compile time; adding a future status should fail a `never` assertion and its unit test.

### Diagnosis/action content contract

Each active action must answer, in this order:

1. **What:** task title/instruction.
2. **Why:** `task.why` and, when useful, `RecoveryOutput.whatThisMeans`.
3. **Who acts:** actor badge and label.
4. **Where:** friendly channel/office text from `recoveryActor`.
5. **What to ask:** exact quoted `whatToAsk`.
6. **What to carry:** list, not dot-separated prose.
7. **Safety:** what never to share.
8. **What happens next:** `expectedNext`.
9. **Proof:** evidence basis/source limitations under disclosure.

Existing fields are defined at `packages/domain/src/index.ts:416-456`; actor presentation is at `apps/web/src/lib/recoveryPresentation.ts:17-63`.

### Route alias/load states

The route boundary must explicitly support:

1. `/recovery` with an active case;
2. `/recovery` without an active case;
3. alias already loaded;
4. alias loading with no active case;
5. alias loading while a different case is active;
6. alias loaded successfully;
7. alias not found;
8. authenticated network/service failure;
9. stale/replayed browser navigation;
10. packet mode awaiting target section;
11. SMS mode awaiting case/session;
12. route alias and returned case alias mismatch, which must be rejected.

Do not show a previous case under a newly requested alias.

## Current composition by surface

### Full plan: `/recovery` and `/case/:caseAlias`

`CaseWorkspace` currently renders:

1. case hero;
2. optional AI/fallback explanation;
3. task list;
4. generic three-step “What happens next”;
5. optional payment advance;
6. escalation/packet panel;
7. prototype boundary note.

Source: `apps/web/src/components/CaseWorkspace.tsx:85-388`.

`CasePage` appends an SMS simulator in plan mode (`apps/web/src/pages/CasePage.tsx:66-74`).

### Focused SMS: `/case/:caseAlias/sms`

Current output is a page intro plus full `SmsSimulator`, with a link back to the recovery plan (`CasePage.tsx:45-63`). It has no current-task summary.

### Focused packet: `/case/:caseAlias/packet`

Current output is still the full workspace. An effect focuses and scrolls `#packet-panel` after matching case load (`CasePage.tsx:20-31`, `66-74`).

### Conversation: `/conversation`

`AppHome` renders:

1. message-first hero;
2. `SmsSimulator`;
3. interpretation panel and five-step trace;
4. a second, independently implemented recovery preview;
5. a link to the full plan;
6. demo boundary strip.

Source: `apps/web/src/pages/AppHome.tsx:61-252`.

### Embedded: `/payments`

Payment mounts the entire `CaseWorkspace` with `embedded` true (`PaymentsPage.tsx:348-357`).

## Confirmed defects and actual root causes

### REC-01 — P0 — credited lifecycle hides an active contradiction

**User impact:** fixture KS-11 can display “SYNTHETIC OUTCOME,” “Recovery actions completed,” and success tone while `PMK-F012` remains active because the citizen cannot see the credit.

**Actual root cause:**

- `credited` checks lifecycle only (`CaseWorkspace.tsx:37-42`).
- Credited wins hero copy/tone before `activeFailureIds` (`CaseWorkspace.tsx:91-107`).
- Credited also wins task-section completion copy even when tasks are not closed (`CaseWorkspace.tsx:128-144`).
- KS-11 has `PAYMENT_CREDITED`, `userVisibleCredit: NOT_FOUND`, and active `PMK-F012` (`packages/synthetic-fixtures/fixtures/SYNTH-PMK-006.json:7-38`).

Outcome requires zero active failures and no contradiction; lifecycle alone is insufficient.

### REC-02 — P0 — seven task statuses are collapsed into three, with invalid labels/actions

**User impact:** waiting, blocked, superseded, and in-progress tasks all appear as red “Action needed” cards but may offer no valid action. Citizens cannot tell whether to act, wait, recheck, or ignore history.

**Actual root cause:**

- UI derives only `selfReported` and `complete` booleans (`CaseWorkspace.tsx:147-160`).
- Every other state falls through to “ACTION NEEDED” and danger tone (`CaseWorkspace.tsx:162-183`).
- Buttons exist only for `OPEN`, `MARKED_DONE_BY_USER` with adapter, and `CLOSED` (`CaseWorkspace.tsx:254-280`).
- Rules intentionally create `WAITING_OFFICIAL_PROCESSING` tasks for PMK-F009/F011 (`packages/rules-engine/src/index.ts:621-624`).
- Backend reconciliation can create `SUPERSEDED` (`apps/api/src/service.ts:1628-1640`), and the domain/API also support `IN_PROGRESS` and `BLOCKED`.

### REC-03 — P0 — alias navigation can render a stale active case under the requested URL

**User impact:** while `/case/NEW-ALIAS` is loading, the previous active case remains visible, creating a serious case-identity/trust error.

**Actual root cause:**

- `CasePage` starts `selectCase` in an effect but does not hold a route-load state (`CasePage.tsx:7-18`).
- It renders `CaseWorkspace` or SMS mode unconditionally while the request is pending (`CasePage.tsx:45-74`).
- `DemoContext.selectCase` leaves the previous `activeCase` in place until the request succeeds, clearing it only on failure (`DemoContext.tsx:178-197`).
- The case alias is not displayed in the workspace hero, so a citizen cannot visually detect the mismatch (`CaseWorkspace.tsx:87-107`).

### REC-04 — P1 — evidence and workflow events exist but are not rendered

**User impact:** citizens see recommendations without the factual evidence summary or a trustworthy event sequence; self-report and mocked recheck cannot be audited visually.

**Actual root cause:**

- `KisanSahayakCase` carries `evidence` and `events` (`packages/domain/src/index.ts:595-619`).
- Evidence includes title, summary, redaction, extraction mode, usefulness, watermark, and timestamps (`packages/domain/src/index.ts:485-501`).
- Events include actor, state machine, states, summary, redaction, evidence refs, confidence, and time (`packages/domain/src/index.ts:458-483`).
- `CaseWorkspace` never reads `activeCase.evidence` or `activeCase.events`; the only web use is an unused upload action in `DemoContext` (`DemoContext.tsx:316-327`).

### REC-05 — P1 — self-report/recheck truth exists in actions but not as durable visible history

**User impact:** after state changes, citizens cannot review “I said I did it” separately from “the synthetic adapter rechecked it,” especially once a task closes.

**Actual root cause:**

- Buttons and helper copy correctly distinguish self-report from recheck (`CaseWorkspace.tsx:254-280`).
- Backend also records separate `USER_MARKED_TASK_DONE` and mocked status events (`apps/api/src/service.ts:712-855`).
- The UI shows neither event timeline nor `userMarkedAt`/`adapterAppliedAt`.
- `AppHome` uses a transient `recentlyMarked` state for a status sentence (`AppHome.tsx:20-24`, `56-59`, `196-217`), so the explanation is not a durable case-history view.

### REC-06 — P1 — full and embedded workspaces have the same content contract

**User impact:** Payment Centre becomes extremely long and repeats headings, boundaries, “what next,” and escalation content; the current-action signal is diluted.

**Actual root cause:**

- `embedded` changes only empty heading level, root class, and h1/h2 copy (`CaseWorkspace.tsx:21-33`, `85-90`).
- All full sections remain mounted (`CaseWorkspace.tsx:110-388`).
- `.case-workspace--embedded` has no CSS definition anywhere in web source.

### REC-07 — P1 — conversation and full plan duplicate recovery state logic

**User impact:** the same case can be described differently depending on entry point.

**Actual root cause:**

- `AppHome` builds its own `diagnosed`, `journeyStarted`, and `prerequisitesClear` flags (`AppHome.tsx:20-28`).
- It maps `diagnosis` rather than the exhaustive task list (`AppHome.tsx:140-221`).
- `CaseWorkspace` uses different completion and credited logic (`CaseWorkspace.tsx:37-52`, `128-160`).
- A credited case with closed tasks and zero failures is described by AppHome as “Your self-reported steps passed the synthetic recheck,” not as a distinct payment outcome (`AppHome.tsx:122-133`).

### REC-08 — P1 — packet preview omits most of the packet’s reviewable content

**User impact:** the citizen can copy/download a packet without reviewing case alias, event timeline, completed actions, evidence list, source references, or the required-user-review flag on screen.

**Actual root cause:**

- Packet contract includes all those fields (`packages/domain/src/index.ts:503-523`).
- `CaseWorkspace` preview renders only issue summary and requested action before copy/download (`CaseWorkspace.tsx:363-378`).
- Copy text includes unresolved blockers and disclaimer but still omits much of the packet (`CaseWorkspace.tsx:54-62`).
- The backend correctly enforces `SYNTHETIC DRAFT ONLY - NOT FILED`, `requiresUserReview`, and filing boundary (`apps/api/src/service.ts:1102-1174`); the screen underrepresents that truth.

### REC-09 — P1 — packet readiness logic is duplicated across frontend and backend

**User impact:** a future backend readiness change can leave the UI offering “Prepare draft” too early or hiding it when available.

**Actual root cause:**

- Frontend hard-codes failure IDs and task predicates (`CaseWorkspace.tsx:46-52`).
- Backend independently hard-codes the same policy (`apps/api/src/service.ts:1824-1836`).

Backend semantics must remain unchanged; add contract tests that keep the client presentation synchronized or expose readiness only as a future additive field.

### REC-10 — P2 — desktop full plan does not actually use an SMS side rail

**User impact:** the full workspace is followed by a narrow SMS panel rather than keeping conversation/current task context available beside the plan.

**Actual root cause:**

- `.case-page` is always one column (`apps/web/src/styles.css:2688-2693`).
- `.case-page__sms` only has `max-width: 460px` (`styles.css:2695-2697`) plus a top margin override (`design-system.css:3458-3460`).

### REC-11 — P2 — focused packet mode is focus-only, not information-focused

**User impact:** `/case/:caseAlias/packet` scrolls past the same complete workspace and leaves unrelated sections in the route.

**Actual root cause:** packet mode changes the root class and focus effect but still mounts `<CaseWorkspace />` unchanged (`CasePage.tsx:20-31`, `66-74`).

### REC-12 — P2 — route metadata omits two primary recovery routes

**User impact:** `/recovery` and `/conversation` receive the generic PM-KISAN page title rather than Payment recovery/Kisan Sahayak conversation context.

**Actual root cause:** the title map includes `/payments` and matches `/case/*`, but contains no `/recovery` or `/conversation` entry (`apps/web/src/App.tsx:234-271`).

### REC-13 — P2 — tests do not exercise alias mismatch or the exhaustive task matrix

**User impact:** canonical OPEN → MARKED → CLOSED behavior can pass while waiting, blocked, superseded, stale alias, evidence, packet review, or contradiction states regress.

**Actual root cause:**

- Canonical browser flow covers the two normal tasks (`tests/e2e/canonical-demo.spec.ts:4-82`).
- Packet browser flow covers only KS-93 draft creation/download visibility (`tests/e2e/packet-fallback.spec.ts:4-32`).
- Axe covers one diagnosed recovery state (`tests/e2e/accessibility.spec.ts:24-36`).
- Route matrix uses `/recovery`, not valid/invalid `/case/:caseAlias` load transitions (`tests/e2e/route-matrix.spec.ts:23-65`).

### REC-14 — P0 — localized recovery routes retain an incorrect HTML language

**User impact:** Hindi and Hinglish recovery instructions, safety guidance, actor directions, and mutation results can be pronounced with English language rules by assistive technology.

**Actual root cause:** `LanguageProvider` assigns `document.documentElement.lang = "en"` for every selected language while changing only `data-language` (`apps/web/src/context/LanguageContext.tsx:239-242`). Recovery routes inherit that document-level error.

## Target information hierarchy

### Full recovery plan

1. **Case identity and trust:** case alias, synthetic label, last updated, plain-language overall state.
2. **What is happening:** blocker count/contradiction/wait/outcome, source, and uncertainty.
3. **Do this now:** one current task with full actor/where/ask/carry/safety/next information.
4. **Your remaining plan:** subsequent actionable/waiting tasks; closed/superseded history below.
5. **Self-report and recheck:** visibly separate controls, receipts, and timestamps.
6. **Evidence used:** concise watermarked evidence cards and relevance.
7. **Case timeline:** citizen-language events; technical state-machine detail collapsed.
8. **Payment continuation/outcome:** only when current case state permits the existing action.
9. **Escalation packet:** not ready / ready / generating / generated / review / copy/download.
10. **Technical proof and boundary:** AI source, deterministic rules, claim/source limitations, no live systems.

### Focused SMS route

1. case alias/current task summary;
2. SMS session state;
3. conversation and composer;
4. command guidance appropriate to current state;
5. link to full plan.

### Focused packet route

1. case alias and “draft only, not filed” boundary;
2. readiness reason;
3. review checklist;
4. complete human-readable packet preview;
5. copy/download;
6. link to full plan.

## Responsive composition

Follow [05 Layout and Responsive Plan](./05_LAYOUT_RESPONSIVE_PLAN.md): one-column global base plus only `48rem`, `64rem`, and `80rem` `min-width` enhancements. Component fit uses named `page-region`, `flow-region`, and `sms-region` containers at only `30rem`, `42rem`, and `60rem`; do not retain or recreate `760`, `900`, or `1100` px route breakpoints.

### Global base, below `48rem`

Order remains: alias/status → current blocker/action → self-report/recheck → actor/where/ask → carry/safety/next → remaining tasks → evidence → timeline → outcome/escalation → technical proof/boundary.

- Use full-width 44 px controls below a `30rem` owner.
- SMS follows the current task in source order; packet mode is a bounded reading document.
- Embedded mode remains a compact summary/action within Payment Centre.

### Global enhancements

- At `48rem`, increase spacing and allow short paired facts only when their named container also reaches `30rem`.
- At `64rem`, enable the desktop shell; sticky SMS/current-case context requires `page-region >= 60rem` and a non-short viewport.
- At `80rem`, add bounded whitespace without widening task reading measure.

### Named-container composition

- `flow-region >= 30rem`: task marker/title and actions may split; two short detail cards may share a row.
- `flow-region >= 42rem`: an optional third task action column and paired evidence/timeline panels are allowed only when translated content fits.
- `page-region >= 60rem`: full recovery uses an 8/4 main/SMS rail; current action stays before evidence/history in DOM and visual order.
- `sms-region >= 42rem`: simulator and supporting actions may split without imposing a fixed phone minimum.

### 320 CSS px stress state

- No multi-column header. Long aliases and synthetic tokens stay in technical disclosure and wrap anywhere.
- Primary action copy remains descriptive; SMS bubbles and task guidance remain readable without zoom.
- No clipping, overlap, document scroll, obscured focus, or content hidden by bottom navigation.

## Component and API changes

### Shared presentation architecture

Extract pure functions:

- `deriveRecoveryCasePresentation(caseDetail)`
- `taskStatusPresentation(task)`
- `deriveCurrentTask(tasks)`
- `deriveRecoveryOutcome(caseDetail)`
- `derivePacketReadiness(caseDetail)` matching the current backend contract
- `toCitizenTimeline(events)`
- `evidencePresentation(evidence)`

All switches over domain unions are exhaustive.

### Components

Split the monolith into:

- `RecoveryRouteBoundary`
- `RecoveryHeader`
- `RecoverySummary`
- `RecoveryTaskQueue`
- `RecoveryTaskCard`
- `ActorActionGuide`
- `SelfReportAndRecheck`
- `RecoveryEvidence`
- `RecoveryTimeline`
- `PaymentContinuation`
- `RecoveryEscalation`
- `RecoveryTechnicalDisclosure`
- `RecoveryPreview`

`CaseWorkspace` becomes an orchestrator with explicit `variant`:

- `full`
- `embedded`
- optionally `conversation-preview`

The current boolean prop can be retained temporarily for compatibility, mapping `embedded` to the new variant.

### Context and API

- Keep all existing endpoints and methods in `ksApi`.
- Keep `DemoContext` public methods and mutation semantics.
- Freeze contexts, API/domain types and payload normalization, mutation semantics, and existing polling ownership/behavior.
- Add route-local requested-alias/load/error state in `CasePage`; do not require a backend contract change.
- Validate returned `caseAlias` against route alias before rendering.
- Reuse `activeCase.evidence` and `activeCase.events`; do not issue duplicate audit fetches unless pagination is later needed.
- Preserve `uploadEvidence`, even if the first remaster only displays bundled/safely uploaded evidence.
- Keep `markTaskDone` and `applyMockTask` separate.
- Never derive success from `currentPmkState` without checking active failures and visible-credit contradiction.

## Full versus embedded contract

### Full

Includes every hierarchy section, all tasks/states, evidence, timeline, payment continuation, packet, technical proof, and optional SMS rail.

### Embedded

Includes only:

- case alias/source;
- overall blocker/wait/outcome label;
- current task title and why;
- actor + where;
- relevant primary action:
  - self-report,
  - mocked recheck,
  - wait guidance,
  - packet review,
  - or view outcome;
- count/status of remaining tasks;
- “Open full recovery plan.”

It excludes:

- duplicate full hero;
- full AI explanation;
- all expanded task details;
- generic three-step explainer;
- evidence/event timeline;
- full packet preview;
- repeated prototype boundary.

### Conversation preview

Uses the same `RecoveryPreview` presentation and task status model as embedded Payment Centre; it may show two task headlines but only one active action.

## Evidence and event timeline design

### Evidence

For each `EvidenceItem`, show:

- title and summary;
- “Synthetic evidence” watermark;
- relevance: relevant / possibly relevant / not relevant;
- redaction state;
- created date;
- which current action/blocker it supports, in friendly language.

Hide by default:

- content hash;
- raw extracted field names;
- evidence IDs;
- failure IDs.

Technical disclosure may expose safe IDs and extraction mode. Blocked evidence must never show blocked content.

### Citizen timeline

Curate existing `WorkflowEvent`s into understandable milestones:

- case started/disclosure accepted;
- message received safely;
- synthetic status checked;
- blocker(s) found;
- tasks created;
- citizen self-report recorded;
- mocked recheck run;
- blocker cleared/remains;
- payment stage advanced;
- bank response/outcome;
- packet requested/generated.

Each item shows summary, actor label, and formatted time. State machine, raw from/to enums, idempotency key, payload, hashes, and claim refs remain in technical proof only.

Critically, `USER_MARKED_TASK_DONE` and the later mocked adapter/status event are separate timeline entries.

## Self-report versus recheck interaction

1. `OPEN`/`IN_PROGRESS`: activate “I completed this offline step.”
2. Show an inline confirmation directly in the task card: name the exact task being self-reported, then require a second explicit “Confirm self-report” action beside “Go back.”
3. Confirmation copy: “This records only what you told Kisan Sahayak.”
4. Only the second confirmation invokes the existing `markTaskDone` action. This confirmation is transient UI state, not a new domain task status, workflow event type, API call, or backend stage.
5. On success, card becomes `MARKED_DONE_BY_USER`; announce timestamp and unchanged external status.
6. Separate button: “Run synthetic recheck.”
7. Recheck may:
   - close this task and leave other blockers;
   - close/supersede tasks and clear prerequisites;
   - leave task/blocker active;
   - move to waiting;
   - make packet ready;
   - fail without changing the current presentation.
8. Show before/after blocker counts and append a timeline event.

Never auto-run recheck after self-report. Never call a self-report “verified.”

## Escalation and packet states

Render:

1. **Not ready:** explain which current action/wait condition comes first.
2. **Ready:** explain why current contract permits a draft.
3. **Generating:** preserve plan and disable only packet mutation.
4. **Generation error:** no packet implied; retry.
5. **Generated:** show watermark, case alias, issue, period, timeline, completed tasks, evidence, unresolved blockers, requested action, sources, review requirement, and filed status.
6. **Reviewed for copy/download:** copy and download remain local browser actions.
7. **Copy success/failure:** announce through live region; do not rely on button text timeout alone.

Packet is always a factual draft, requires user review, and is never filed by Kisan Sahayak.

## CSS change plan

1. Replace the mixed legacy/new recovery rules spanning:
   - `styles.css:2686-3010`
   - `design-system.css:3204-3460`
   with one route-scoped component layer after shared primitives.
2. Add actual modifiers:
   - `.case-workspace--full`
   - `.case-workspace--embedded`
   - `.case-page--sms`
   - `.case-page--packet`
3. Use base one-column `.case-page--plan`; enable its 8/4 split only at named `page-region >= 60rem`, with sticky behavior gated by global `64rem` and non-short height.
4. Add classes for all seven task states; do not infer state styling from only `.is-waiting` and `.is-complete`.
5. Preserve color-independent icon/text labels.
6. Keep task detail controls at `--control-target-min`; avoid tiny all-caps long labels.
7. Timeline/evidence cards use text-first layout and no fixed heights.
8. Preserve dark tokens, focus ring, reduced motion, forced colors, and print. In print, include full plan/packet and hide simulator/navigation.
9. Do not use global `overflow-x: clip` as proof that long tokens fit.

## Content transformations

- Show “Case KS-…” in every case surface.
- Replace “2 clear actions” with state-aware copy:
  - “2 actions to take”
  - “1 action, 1 waiting step”
  - “You marked 1 step done; recheck next”
  - “No citizen action right now”
  - “2 actions completed in the synthetic case”
- Replace generic “Responsible” with “Who can help” while retaining actor badge.
- Keep exact “Where to go,” “What to ask,” “What to carry,” “Never share,” and “What happens next.”
- Use “synthetic recheck,” never “check official status.”
- Treat AI explanation as optional explanatory copy; deterministic rules own task/outcome.
- Do not expose raw failure/state identifiers in primary content.
- Do not call physical verification a rejection or a credited lifecycle proof of visible credit.

## Interactions and motion

- Alias load:
  - render route skeleton/heading for requested alias;
  - suppress stale case;
  - focus full-plan heading after confirmed load;
  - focus packet/SMS heading in focused modes.
- Task disclosures use native semantics or buttons with `aria-expanded`/`aria-controls`; preserve open state across unrelated updates when task still exists.
- Self-report, recheck, payment advance, packet generation, copy, and download each have operation-specific busy/error/success states.
- The interface, route-owned art, actor spots, and open cards are static at rest.
- Use exactly `130ms` for press/selection feedback, `210ms` for disclosure/local result replacement, and `360ms` for route or major workflow/outcome arrival; immediate updates are valid and no other duration is introduced.
- Reduced motion disables smooth scrolling, pulse, and expanded-panel animation.
- Do not automatically scroll desktop users away from their current context; mobile interpretation-to-plan scroll remains conditional and focus-safe.

## Illustration assets

- The final route-owned principal asset is `recovery-route`; responsibility cues use only the currently needed `actor-spots`, as named in [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md).
- Recovery remains text/action-first; use Lucide route, evidence, timeline, safety, and packet icons for semantic UI.
- `ServiceIllustration` is permitted only as a transitional adapter while `recovery-route` is introduced; it is not the final asset API.
- A small `recovery-route` crop may appear in an empty/no-case state or desktop summary only.
- Do not repeat the full payment illustration in embedded and full contexts.
- No remote media, official logos, bank logos, seals, or generated document imagery.
- Evidence visuals are iconographic and watermarked, never realistic identity/bank documents.

## Light, dark, and accessibility states

- Verify all seven task-state tones in light and dark.
- Waiting/info must remain distinct from warning/action and success/closed.
- Correct the HTML `lang` attribute and local Hindi/Hinglish language metadata.
- Full route has one `h1`; embedded preview begins at `h2` under Payment Centre.
- Alias, overall status, current task, and operation results are announced without duplicating entire sections.
- `aria-busy` is operation-scoped.
- Focus returns to the initiating control after closing a disclosure/dialog and moves to result heading after route load.
- Copy confirmation uses `role="status"`; mutation failures use focused `role="alert"`.
- Timeline order is chronological in DOM.
- At 200%/400% zoom, content remains source-ordered and controls do not overlap sticky/bottom navigation.
- Forced colors preserve task state labels, evidence boundaries, timeline markers, and packet watermark.

## Empty, loading, error, and success variants

### No active case

- `/recovery`: “Start with a payment message,” with links to `/payments` and `/conversation`.
- Embedded: do not mount a large empty workspace.

### Alias loading

- Requested alias visible in heading.
- No stale active-case details.
- Skeleton/status has a single announcement.

### Alias not found

- Preserve current safe recovery: explain no synthetic case was found and link to Payment Centre.
- Distinguish not-found from temporary service error where the client error permits it.

### Case loaded before diagnosis

- Explain “Case opened; send/check status to create a plan.”
- Do not show “No citizen action” as success.

### No tasks with active failures

- Show safe “No recovery task is available yet”/clarification or escalation state; never claim clear.

### Waiting-only

- Emphasize who/what is pending and when the draft is available; no mark-done CTA.

### Self-reported

- Receipt/timestamp and separate recheck CTA.

### Recheck error

- Preserve self-report and current blocker; say no synthetic status changed.

### Credited

- Success only with no active contradiction; keep synthetic/no-payment-moved label.

### Packet success

- Full reviewable draft, explicit not-filed status, copy/download announcements.

## Preservation invariants

- All six recovery-related routes/entry points remain.
- Route aliases remain safe, synthetic, authenticated, and run-scoped.
- All 20 lifecycle, 15 case, 13 SMS, and seven task states remain backend-owned.
- Deterministic rules decide blockers/tasks; AI only explains.
- Existing actor, ask, carry, expected-next, source limitation, evidence, event, packet, and SMS data are not discarded.
- “I did this” never changes official status.
- Mocked recheck remains a separate explicit mutation.
- One recheck may clear one blocker while others remain.
- Payment advancement remains explicit and backend-gated.
- Packet remains review-required, draft-only, and not filed.
- Safety blocks real identifiers and live-system requests.
- Contexts, API/domain contracts, payload normalization, mutations, and polling behavior remain frozen.
- No real government/bank/identity/land/grievance integration or official endorsement is introduced.

## Implementation sequence

1. Add pure presentation tests for outcomes and all seven task states.
2. Add alias-boundary tests and implement route-local loading/mismatch handling.
3. Extract shared recovery presentation helpers and components.
4. Replace AppHome’s duplicate preview with shared `RecoveryPreview`.
5. Implement explicit full and embedded contracts.
6. Add evidence summary and curated event timeline from existing case payload.
7. Add durable self-report/recheck receipts and operation states.
8. Expand packet review without changing packet generation.
9. Implement desktop rail, tablet stack, and mobile action-first CSS.
10. Correct route metadata, language semantics, focus, reduced motion, forced colors, print, and visual baselines.

## Acceptance tests

### Core truth, task, and route tests

- Every task status renders its exact expected label, tone, allowed controls, and no invalid mutation.
- KS-11/PMK-F012 never renders completed/success solely because lifecycle is credited.
- Navigating from case A to `/case/B` never shows A’s alias, tasks, evidence, or packet under B’s URL.
- Canonical flow preserves: message → two tasks → self-report first task → mocked recheck clears only first blocker → second task → recheck → prerequisites clear → explicit synthetic payment outcome.
- Self-report and recheck are separate timeline entries and separate user actions.

### Evidence, packet, and cross-surface tests

- Waiting-only KS-93 shows waiting guidance and packet readiness without red citizen-action styling.
- Evidence summary renders title, synthetic watermark, relevance, and safe summary; blocked content is never exposed.
- Full packet preview includes every review-relevant contract field and “not filed.”
- AppHome, Payment embedding, and full case use the same status/task labels.
- Embedded recovery omits full-only sections and links to the full route.
- Valid alias, invalid alias, network error, before-diagnosis, no-task-active-failure, packet, and SMS route states are covered.

### Responsive and regression tests

- Desktop full plan keeps current task and SMS context in an 8/4 composition; mobile follows the specified action-first order.
- The 320 stress state and 360, 375, 390, 412, 768, 1024, 1280, and 1440 px checks have no clipping, overflow, overlap, or obscured controls.
- Keyboard-only users can expand task detail, self-report, recheck, review evidence/timeline, prepare, copy, and download packet.
- Axe has no serious/critical violations for no-case, loading, open, in-progress, self-reported, waiting, blocked, superseded, closed, contradiction, and packet states.
- Light/dark/forced-color and reduced-motion tests cover dynamic states.
- Visual baselines cover full desktop, compact embedded, mobile current action, waiting, contradiction, and packet review.

## Dependencies and delivery order

- Payment status precedence and compact embedding must align with [11 Payment Redesign Plan](./11_PAYMENT_REDESIGN_PLAN.md).
- Home recovery CTA must consume the same linked-case/outcome presentation: [10 Home Redesign Plan](./10_HOME_REDESIGN_PLAN.md).
- Friendly alias/date/status formatting should be shared with [13 Profile Redesign Plan](./13_PROFILE_REDESIGN_PLAN.md).
- Presentation helpers and tests precede component extraction.
- Alias boundary precedes route-specific focus work.
- Full/embedded contract precedes Payment Centre CSS and screenshots.
- No database migration or breaking API release is required.
