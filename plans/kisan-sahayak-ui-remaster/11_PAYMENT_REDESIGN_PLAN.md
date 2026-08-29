# Payment Centre Redesign Plan

## Purpose and scope

Make `/payments` the flagship account-and-recovery experience: answer “Where is my ₹2,000 installment, what does that status mean, and what can I do?” without conflating an immutable account snapshot with a mutable synthetic recovery simulation.

The remaster must retain installment history, payment-stage education, financial-year eKYC, staged demo progression, natural-language assistance, embedded recovery, all related service routes, and every existing backend contract.

### Evidence baseline

Primary evidence:

- `apps/web/src/pages/PaymentsPage.tsx`
- `apps/web/src/components/CaseWorkspace.tsx`
- `apps/web/src/components/PortalShared.tsx`
- `apps/web/src/components/ServiceIllustration.tsx`
- `apps/web/src/context/CitizenContext.tsx`
- `apps/web/src/context/DemoContext.tsx`
- `apps/web/src/lib/citizenApi.ts`
- `apps/web/src/lib/api.ts`
- `packages/domain/src/index.ts`
- `packages/synthetic-fixtures/src/citizen.ts`
- `packages/synthetic-fixtures/fixtures/SYNTH-PMK-001.json`, `003`, `005`, and `006`
- `apps/web/src/styles.css`, `portal.css`, and `design-system.css`
- Payment, recovery, responsive, route, accessibility, service, and visual tests.

Severity labels apply only to confirmed defects, not implementation phases, test groups, or delivery order:

- **P0:** primary payment answer is wrong, contradictory, inaccessible, clipped, or overlapped; incorrect document language and any false core status are also P0.
- **P1:** major trust, comprehension, state, responsive, or recovery failure.
- **P2:** substantial friction, excessive hierarchy, or missing variant.
- **P3:** non-blocking visual/content polish.

## Route and state inventory

### Route contract

- `/payments` is an authenticated `AppShell` route (`apps/web/src/App.tsx:106-110`).
- It is linked from desktop/mobile primary navigation (`apps/web/src/components/AppShell.tsx:32-38`, `225-238`), Home (`CitizenHomePage.tsx:126-145`), Profile (`ProfilePages.tsx:119-130`), and the complete service catalog.
- Page metadata is `Payments — Kisan Sahayak` (`apps/web/src/App.tsx:234-271`).
- Natural-language `PAYMENT_STATUS` and `PAYMENT_RECOVERY` both route to `/payments` (`apps/web/src/lib/citizenApi.ts:843-847`).
- The route may receive `location.state.assistance` with `serviceId`, `query`, and `label` (`apps/web/src/pages/PaymentsPage.tsx:36-42`).
- Outbound routes are `/app`, `/services`, `/ekyc`, and the full recovery routes reached from the embedded workspace.

### Account state

The account projection exposes:

- five installment states: `ACTION_NEEDED`, `PROCESSING`, `CREDITED_SYNTHETIC`, `RETURNED_SYNTHETIC`, `NOT_STARTED`;
- four eKYC states: `DONE`, `NOT_DONE`, `PENDING`, `FAILED`;
- installment stage states: `COMPLETE`, `CURRENT`, `PENDING`, `ATTENTION`;
- six seeded ₹2,000 records in the canonical account.

Definitions are at `apps/web/src/lib/citizenApi.ts:32-92`. The current normalizer maps domain installments to credited, returned, processing, or not started and never emits `ACTION_NEEDED` (`apps/web/src/lib/citizenApi.ts:318-355`).

Canonical account order after `.reverse()` is:

1. latest `SYNTH-CYCLE-2025-C`: processing / mock bank response pending;
2. `2025-B`: returned;
3. four credited records.

Source: `packages/synthetic-fixtures/src/citizen.ts:837-866`.

### Recovery state

`PaymentsPage` consumes the global `activeCase` and these actions from `DemoContext`:

- `sendMessage`
- `advancePaymentStep`
- shared `loading`

(`PaymentsPage.tsx:32-38`).

The case contract includes:

- 20 `PMK_LIFECYCLE_*` states (`packages/domain/src/index.ts:42-64`);
- 15 `KS_CASE_*` states (`packages/domain/src/index.ts:66-83`);
- active/resolved failure IDs;
- diagnosis outputs;
- seven task statuses;
- evidence, events, packet, and AI explanation (`packages/domain/src/index.ts:595-619`).

For the payment page, the 20 lifecycle values should be presented in these user-facing groups without discarding the exact source:

1. registration not started/in progress;
2. State/beneficiary verification;
3. land/eKYC/bank/physical prerequisites;
4. prerequisites verified;
5. FTO/sanction/PFMS processing;
6. bank response pending;
7. credited;
8. returned/reprocessing;
9. query/escalation ready;
10. confirmed exclusion/closed.

### Local state

- `initiated` prevents duplicate assistance-triggered case creation (`PaymentsPage.tsx:37`, `44-57`).
- `recoveryRef` receives focus/scroll after manual recovery starts (`38`, `109-115`).
- `historyYear` is `ALL` or one of the installment financial years (`39`, `104-107`, `228-241`).
- `assistance` is navigation state, not persisted context (`40-42`).

### Required target state axes

The redesign must independently model:

- account load: loading / ready / empty / error;
- account snapshot status: all five installment states plus absent;
- recovery linkage: none / linked / active but unrelated / loading / load error;
- recovery result: blockers / self-reported / waiting / clear / staged processing / credited / contradiction / packet ready;
- assistance: absent / starting / started / failed / already linked;
- journey: snapshot-derived versus recovery-derived;
- history: all / year-filtered / no matches / detail open;
- eKYC: all four states and original-snapshot mode;
- stage advance: hidden / ready / busy / failure / terminal;
- viewport/theme/language/accessibility preferences.

## Current composition

Current DOM order:

1. illustrated `ServicePageHeader` (`PaymentsPage.tsx:118-127`);
2. optional assistance banner (`129-138`);
3. `ServicePageLayout` with:
   - main column;
   - sticky aside containing Payment terms and prototype boundary (`140-152`);
4. shared `StatusCaseCard` with giant ₹2,000, aggregate status, reason, CTA, blocker summary, and a second payment illustration (`154-207`);
5. account/recovery journey (`209-221`);
6. six-record installment history plus year filters (`223-290`);
7. financial-year eKYC (`292-320`);
8. optional staged-payment control (`322-346`);
9. full `CaseWorkspace` embedded inside `#embedded-recovery` (`348-358`).

The source composition and tracked visual-test declaration support the risk that the amount card dominates and the term rail is detached (`tests/e2e/visual.spec.ts:54-63`). This is source/baseline evidence, not a fresh runtime screenshot measurement; exact rendered geometry must be reconfirmed during implementation.

## Confirmed defects and actual root causes

### PAY-01 — P0 — “credited” can override an unresolved credit contradiction

**User impact:** the page can show a green “SYNTHETIC CREDITED OUTCOME,” hide the recovery CTA, and describe a completed simulation even while an active blocker says the credit is not visible.

**Actual root cause:**

- `recoveryCredited` checks only `activeCase.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED"` (`PaymentsPage.tsx:76-81`).
- That boolean wins the status ternary, prevents `actionNeeded`, and forces success tone (`PaymentsPage.tsx:154-173`).
- Fixture `SYNTH-PMK-006` intentionally has lifecycle `PAYMENT_CREDITED`, `userVisibleCredit: "NOT_FOUND"`, and active failure `PMK-F012` (`packages/synthetic-fixtures/fixtures/SYNTH-PMK-006.json:7-38`).
- Service tests explicitly protect this contradiction from being hidden behind a generic credited message (`apps/api/tests/service.e2e.test.ts:318-346`).

Presentation precedence must be blocker/contradiction before lifecycle success.

### PAY-02 — P0 — the hero tone source is a boolean, not an exhaustive status map

**User impact:** `PROCESSING`, `RETURNED_SYNTHETIC`, and `NOT_STARTED` can all be rendered with a success card whenever `actionNeeded` is false.

**Actual root cause:**

- Hero tone is only `actionNeeded ? "warning" : "success"` (`PaymentsPage.tsx:154-164`).
- The status label itself is exhaustive (`installmentStatus`, `PaymentsPage.tsx:434-445`), but its tone is not.
- A separate history helper correctly distinguishes credited/success, action/warning, processing/future, returned/danger, and default/neutral (`PaymentsPage.tsx:448-461`), so two status models already disagree inside one page.
- `StatusCaseCard` supports success/warning/danger/neutral, but not the history helper’s `future`/info tone (`PortalShared.tsx:120-151`).

There must be one exhaustive presentation function used by hero, journey, history, and Home.

### PAY-03 — P0 — arbitrary `activeCase` state is merged into the citizen account

**User impact:** a reviewer-selected alternate fixture can change the payment hero, journey, eKYC framing, and embedded recovery shown for the canonical citizen account.

**Actual root cause:**

- `blockers`, `recoveryCredited`, and recovery journey all use `activeCase` merely because it exists (`PaymentsPage.tsx:76-103`).
- The assistance effect refuses to initialize payment recovery when **any** active case exists (`PaymentsPage.tsx:44-57`).
- The account has an explicit `linkedCaseId` (`citizenApi.ts:69-92`, populated at `318-402`), but `PaymentsPage` never compares it with `activeCase.caseId`.
- `DemoContext` allows selecting any case/fixture into the same global `activeCase` slot (`DemoContext.tsx:178-199`).

An active case is not automatically the account’s recovery case.

### PAY-04 — P1 — account snapshot and recovery simulation are fused into one card

**User impact:** citizens must parse caveat prose to understand that ₹2,000/history comes from the account projection while blockers/outcome come from a separately mutated case.

**Actual root cause:**

- `StatusCaseCard` receives the account amount but case-derived status and reason in one component (`PaymentsPage.tsx:154-207`).
- The shared card hard-codes “YOUR PM-KISAN STATUS” and has no source/provenance slot (`PortalShared.tsx:136-149`).
- The first explicit “original snapshot” marker appears much later in the eKYC panel (`PaymentsPage.tsx:292-319`).

Source separation must be structural, not buried in “why” text.

### PAY-05 — P1 — embedded recovery is the full recovery page, not a compact embedding

**User impact:** starting recovery appends another hero, AI explanation, every full action card, “what happens next,” escalation, and boundary note to an already long payment page.

**Actual root cause:**

- Payment mounts `<CaseWorkspace embedded />` (`PaymentsPage.tsx:348-357`).
- `embedded` changes only empty-state heading level, heading text, and a class name (`CaseWorkspace.tsx:21-33`, `85-90`).
- All later sections render unconditionally in both modes (`CaseWorkspace.tsx:110-388`).
- There is no CSS rule for `.case-workspace--embedded`; the class appears only in JSX.

The embedded variant needs an explicit content contract, not just a modifier class.

### PAY-06 — P0 — recovery journey is a lossy, sometimes false five-step projection

**User impact:** uncommon but supported lifecycle states can be described as “Eligibility record complete” or “Available” when the case is not registered, pending verification, excluded, returned, or closed.

**Actual root cause:**

- `recoveryPaymentSteps` accepts `state: string`, not the lifecycle union (`PaymentsPage.tsx:364`).
- It recognizes only credited, bank pending, and whether the string includes FTO/SANCTION/PFMS (`364-415`).
- It unconditionally marks “Eligibility record” complete (`373-379`).
- It derives “Required checks” only from blocker count, with no explicit mapping for all 20 lifecycle states (`381-387`).

### PAY-07 — P1 — manual recovery failure can produce an unhandled rejection

**User impact:** the global toast may appear, but the local CTA has no stable failed state and the rejected promise can escape the click path.

**Actual root cause:**

- `startRecovery` calls `void sendMessage(...).then(...)` without `.catch` (`PaymentsPage.tsx:109-115`).
- `DemoContext.sendMessage` records an error and then rethrows (`DemoContext.tsx:201-243`).

### PAY-08 — P2 — the giant ₹2,000 treatment overstates amount and understates action

**User impact:** a constant installment amount dominates the first content card, while the reason and next action are visually secondary.

**Actual root cause:**

- `StatusCaseCard` renders amount as the header’s main `strong` (`PortalShared.tsx:136-143`).
- `.status-case-card > header strong` uses `--type-numeric` (`design-system.css:2386-2390`).
- `--type-numeric` is `clamp(2.6rem, 5vw, 4.3rem)` (`design-system.css:103-115`).
- The payment page also adds a 10–15rem illustration beside the blocker summary (`design-system.css:2976-2987`).

The amount is important evidence, but the user’s status and next action are the answer.

### PAY-09 — P2 — terms become a postscript on tablet/mobile

**User impact:** UTR, DBT, and FTO explanations are separated from the exact history/journey labels they explain; below 1100 px the aside falls after the entire main column.

**Actual root cause:**

- All three terms live only in the aside (`PaymentsPage.tsx:140-150`).
- The aside is sticky desktop (`design-system.css:2244-2259`).
- At 1100 px it becomes a static grid after the main column (`design-system.css:4798-4821`).
- The journey and history do not link their technical terms to these disclosures.

### PAY-10 — P2 — current tests cover one happy fixture, not presentation precedence

**User impact:** a canonical blocked case can pass while returned, waiting, unrelated-case, and credit-contradiction presentations regress.

**Actual root cause:**

- Citizen E2E asserts the canonical two-action recovery only (`tests/e2e/citizen-portal.spec.ts:4-24`).
- The payment visual test captures the default account only (`tests/e2e/visual.spec.ts:40-63`).
- Route tests assert only heading presence and no horizontal overflow (`tests/e2e/route-matrix.spec.ts:23-65`).

### PAY-11 — P0 — localized Payment Centre retains an incorrect HTML language

**User impact:** Hindi and Hinglish status, reason, recovery, eKYC, history, and help text can be pronounced using English language rules by assistive technology.

**Actual root cause:** `LanguageProvider` assigns `document.documentElement.lang = "en"` for every selected language while changing only `data-language` (`apps/web/src/context/LanguageContext.tsx:239-242`). Payment Centre inherits that document-level error.

## Target status and tone model

Create one pure `derivePaymentPresentation(accountSnapshot, linkedRecoveryCase)` function. It returns separate `account` and `recovery` objects; it never rewrites either source.

### Account snapshot precedence

1. no installment → neutral / “No installment record available”;
2. `RETURNED_SYNTHETIC` → danger / “Returned by the synthetic bank response”;
3. `ACTION_NEEDED` → warning / “Action needed”;
4. `PROCESSING` → info / “Processing”;
5. `NOT_STARTED` → neutral / “Not started”;
6. `CREDITED_SYNTHETIC` → success / “Credited in this synthetic account snapshot.”

### Recovery precedence

1. active failure or `userVisibleCredit === NOT_FOUND` contradiction → danger/warning, even if lifecycle says credited;
2. actionable tasks → warning;
3. self-reported tasks awaiting mocked recheck → info/warning;
4. waiting-only tasks/bank response pending → info;
5. packet ready → info with escalation action;
6. prerequisites clear but payment not credited → neutral/info;
7. synthetic processing → info;
8. credited with zero active failures and no contradiction → success;
9. confirmed exclusion/closed → danger/neutral with precise non-eligibility caveat; never promise a decision.

Every status object must contain `label`, `tone`, `icon`, `summary`, `source`, `nextAction`, and `technicalValue`.

## Target information hierarchy

1. **Status / period / amount:** exact latest account-snapshot status first, then installment period/year and supportive ₹2,000 amount with provenance.
2. **Act / wait / outcome:** one explicit decision label that tells the citizen whether to act, wait, or review an outcome.
3. **Reason:** plain-language explanation sourced to the account snapshot, never silently replaced by recovery state.
4. **Primary action:** one next action appropriate to the snapshot and assistance state.
5. **Current embedded recovery summary/action:** linked case alias, independent recovery status, current task or wait reason, one relevant action, and “Open full recovery plan.”
6. **Journey / eKYC:** truthful typed journey followed by the financial-year eKYC prerequisite and route.
7. **Current financial year / older history:** current-FY records first; older history follows or expands separately with year filtering preserved.
8. **Details / help:** technical installment details, contextual UTR/DBT/FTO explanations, compact glossary, and prototype boundary.

## Responsive composition

Follow [05 Layout and Responsive Plan](./05_LAYOUT_RESPONSIVE_PLAN.md): mobile-first global base plus only `48rem`, `64rem`, and `80rem` `min-width` enhancements. Use named `page-region` and `flow-region` containers at only `30rem`, `42rem`, and `60rem`; do not replace the old rules with new `760`, `900`, or `1100` px route queries.

### Global base, below `48rem`

- Preserve the canonical hierarchy exactly: status/period/amount → act/wait/outcome → reason → primary action → current embedded recovery summary/action → journey/eKYC → current FY/older history → details/help.
- Journey is vertical; history rows show period/year, amount, status, and a 44 px details summary.
- Actions are full width below a `30rem` owner. Chips wrap without obscuring period or amount.
- No duplicate hero illustration and no giant amount card.

### Global enhancements

- At `48rem`, increase spacing and allow short fact/action pairs only when their container also reaches `30rem`.
- At `64rem`, enable the desktop shell and eligible sticky behavior only when `page-region >= 60rem` and viewport height is not short.
- At `80rem`, increase bounded whitespace, not amount scale or reading measure.

### Named-container composition

- `flow-region >= 30rem`: snapshot facts or two short controls may share a row.
- `flow-region >= 42rem`: journey may become horizontal only when all translated labels pass the zoom fit test; snapshot and compact recovery may split without reordering the canonical hierarchy.
- `page-region >= 60rem`: use an 8/4 main/aside composition. Main retains snapshot, decision, journey/eKYC, and history; the rail keeps current recovery action and contextual help visible without moving recovery below history.

### 320 CSS px stress state

- Full-width primary then secondary actions; readable wrapped labels and no hidden status/period/amount.
- UTR and synthetic references use controlled `overflow-wrap: anywhere` only inside technical details.
- No clipping, overlap, document scroll, or content under bottom navigation.

## Component and API changes

### Components

1. Add `PaymentSnapshotCard`.
   - Props: normalized snapshot presentation, period, year, amount, bank display, source timestamp.
   - Never accepts recovery status.
2. Add `PaymentRecoverySummary`.
   - Props: linked case presentation, current task, compact/full link, start/retry handlers.
3. Replace ad hoc hero and history mappings with shared `paymentStatusPresentation`.
4. Refactor `ProgressSteps` or add `PaymentJourney` with an exhaustive lifecycle adapter typed as `PmkLifecycleState`.
5. Add inline `ExplainThis` triggers next to UTR, DBT, and FTO occurrences while retaining the glossary.
6. Give `CaseWorkspace` an explicit variant contract such as `variant="full" | "embedded"`.
   - Embedded: summary, current/next task, self-report/recheck action, and full-plan link only.
   - Full behavior is specified in [12 Recovery Redesign Plan](./12_RECOVERY_REDESIGN_PLAN.md).
7. Extend `StatusCaseCard` only if backwards-compatible; otherwise stop using it for the flagship payment answer.

### Context and API

- No backend response or mutation contract changes.
- Freeze `CitizenContext`, `DemoContext`, API normalization/payloads, domain unions, mutation semantics, and polling ownership/behavior; derive presentation without changing them.
- Validate case linkage before use:
  - exact `activeCase.caseId === account.linkedCaseId`; or
  - a client-side selected linked case loaded through existing `ksApi.case`.
- Do not overwrite an unrelated `activeCase` without an explicit user transition; a client view model may instead show “Open linked recovery.”
- Preserve `sendMessage`, `markTaskDone`, `applyMockTask`, `advancePaymentStep`, packet, and evidence APIs.
- Keep `location.state.assistance` compatible.
- Add local operation state/catch handling around `startRecovery`.
- If a presentation-ready field is desired from the API later, make it additive and optional; the first implementation should derive from existing typed fields.

## CSS change plan

1. Replace the route’s use of `.status-case-card > header strong`/`--type-numeric` for the flagship amount; do not globally shrink numeric type for unrelated components.
2. Introduce route-scoped selectors:
   - `.payment-snapshot-card`
   - `.payment-recovery-summary`
   - `.payment-status-source`
   - `.payment-next-action`
   - `.payment-glossary`
3. Retain service payment tokens defined at `design-system.css:58-70`, `158-223`, and route scope at `1939-1945`.
4. Replace `.payment-hero-visual`’s illustration-heavy 2-column grid (`design-system.css:2976-2987`) with a content-first layout.
5. Keep the responsive vertical journey behavior at `design-system.css:5209-5234`, but feed it truthful statuses and reduce fixed desktop `min-height: 7.6rem` where text wraps (`3005-3051`).
6. Keep history timeline affordance but ensure the decorative spine does not imply all records are sequentially “complete” (`3081-3157`).
7. Add actual `.case-workspace--embedded` rules; compact mode must not inherit full-page section spacing.
8. Preserve 44 px controls, focus rings, reduced motion, forced colors, dark tokens, and print output.
9. Author base layout first, then only the canonical global `48rem`/`64rem`/`80rem` and named-container `30rem`/`42rem`/`60rem` thresholds.

## Content transformations

- Replace “YOUR PM-KISAN STATUS” with source-specific labels:
  - “Latest installment — account snapshot”
  - “Recovery case — synthetic simulation”
- Pair ₹2,000 with its period/year; do not let the amount stand alone.
- Replace “Why” with a sentence that names the source and next action.
- Use:
  - “Credited in account snapshot”
  - “Credited in recovery simulation”
  - “Status says credited, but credit is not visible”
  as distinct labels.
- Never call a self-report a recheck or a mocked recheck an official confirmation.
- History technical labels remain Payment status, Bank name, UTR, Payment mode, Account credited, Credited on.
- Friendly-display aliases may hide run tokens in normal view, but exact synthetic tokens remain available under “Demo technical details.”
- Keep FTO/PFMS/NPCI terms source-qualified and plain-language.

## Interactions and motion

- Starting recovery:
  - show local busy state;
  - catch failure;
  - keep the CTA and account snapshot;
  - focus the compact recovery heading only after it mounts;
  - respect reduced motion for scrolling.
- Assistance navigation:
  - start only when no linked case is loaded;
  - unrelated active case must not suppress linked recovery initialization;
  - announce result through a stable status region.
- Journey stage advance:
  - one explicit stage per action;
  - disable while pending;
  - announce old and new synthetic stages;
  - never auto-advance.
- History:
  - preserve `aria-pressed` filters;
  - details are independent;
  - do not collapse an open row merely because another opens.
- Motion is limited to state-entry, connector progression, and disclosure expansion; no continuous payment/coin animation.
- The page and illustration are static at rest. Use exactly `130ms` for press/selection feedback, `210ms` for local disclosure/result replacement, and `360ms` for route or major workflow/progress arrival; immediate updates remain valid.

## Illustration assets

- The final route-owned status asset is `payment-status`; blocker-to-action recovery contexts use `recovery-route`, both from [07 Illustration Asset Plan](./07_ILLUSTRATION_ASSET_PLAN.md).
- `ServiceIllustration kind="payment"` is a transitional adapter only and must not remain the final route asset contract.
- Render only one prominent `payment-status` illustration when the container permits; the current header plus status-card duplication is unnecessary (`PortalShared.tsx:46-48`; `PaymentsPage.tsx:202-205`).
- Mobile uses an icon or tightly cropped SVG, not the full 320 × 230 scene.
- Illustration alt text must not claim a checked/credited status when the live presentation is warning, returned, or contradictory.
- Add no bank logo, government emblem, currency-photo asset, or remote media.

## Light, dark, and accessibility states

- Test every status/tone pair in both theme token sets (`design-system.css:7-223`).
- Add an info/processing visual treatment that remains distinct from success and neutral.
- Status is always text + icon + source, never color alone.
- One `h1`; snapshot/recovery/journey/history/eKYC/glossary are `h2`; row details are `h3` or correctly labelled disclosures.
- Keep `aria-current="step"` for exactly one current journey stage where applicable.
- Use a live region for recovery start, recheck, and stage advance; avoid announcing the whole page.
- Focus after asynchronous insertion must land on a heading, not a non-descriptive container.
- Correct HTML `lang` and local `lang` behavior is a cross-plan dependency.
- At 200% zoom, the sticky rail becomes normal flow before overlap.
- Forced colors retain status boundaries, journey connectors or equivalent text, history details, and buttons.

## Empty, loading, error, and success variants

### Loading

- Account loading: payment-specific skeleton/status and retry-safe shell.
- Linked-case loading: keep account snapshot visible; show a compact recovery skeleton.
- Mutation loading: disable only the active operation plus conflicting recovery mutations.

### Empty

- No installments: no fabricated ₹2,000 card; explain absence and link to Help/Services.
- No history matches: show “No installments for this financial year” and reset filter.
- No recovery case: “Payment missing?” start action.
- No blockers: distinguish processing, waiting, and genuinely clear prerequisites.

### Error

- Account error: retry `refreshCitizen`.
- Recovery start error: retain query/context and retry locally.
- Linked-case load error: do not substitute an unrelated active case.
- Stage advance error: preserve current stage and explain no state changed.

### Success

- Account credited success is tied to that installment record.
- Recovery credited success requires zero active failures and no visible-credit contradiction.
- Preserve the original snapshot even after recovery reaches a synthetic outcome.
- Never imply actual money movement.

## Preservation invariants

- `/payments` and every incoming/outgoing route remain unchanged.
- The natural-language assistance state remains accepted.
- All six installment records, year filtering, details, UTR rules, eKYC section, stage progression, recovery tasks, packet path, and service links remain functional.
- The account snapshot is never mutated to mirror recovery simulation.
- `YES`/“I did this” remains self-report only; mocked recheck remains separate.
- Backend types, endpoints, idempotency, run scoping, safety filters, and packet filing boundary remain unchanged.
- `CitizenContext`, `DemoContext`, API/domain contracts, normalization, mutations, and polling behavior remain frozen.
- All 20 lifecycle states and seven task states remain representable; the UI may group them but cannot invent a transition.
- Payment recovery is flagship, but registration, corrections, grievance, discovery, manage-benefit, SMS, help, and resources remain available.
- No live PM-KISAN, PFMS, NPCI, UIDAI, bank, land, or grievance request is added.

## Implementation sequence

1. Add fixture-level presentation tests for processing, returned, waiting, contradiction, unrelated active case, and credited-without-blockers.
2. Build the typed, exhaustive payment presentation helper and linkage guard.
3. Separate snapshot and recovery components without changing data fetching.
4. Implement compact `CaseWorkspace` embedding in coordination with Recovery.
5. Replace the giant amount hero and duplicate illustration.
6. Map all lifecycle states into truthful journey groups.
7. Move term help into context while retaining a compact glossary.
8. Add local recovery/stage loading and error handling.
9. Implement responsive compositions and route-scoped CSS.
10. Validate themes, language, keyboard, zoom, reduced motion, forced colors, print, and visual baselines.

## Acceptance tests

### Core truth and linkage tests

- `SYNTH-PMK-006` shows “status says credited, credit not visible” (or equivalent), warning/danger tone, and a recovery/escalation action; it never renders an unqualified green credited outcome.
- Returned, processing, not-started, action-needed, and credited snapshots each map to distinct expected labels and tones.
- An unrelated `activeCase` cannot change the account snapshot, journey source, eKYC source, or embedded recovery.
- Snapshot and recovery provenance are simultaneously visible when both exist.
- Canonical search-to-payment still creates/shows two independent recovery actions.

### Recovery, lifecycle, and responsive tests

- Embedded recovery contains only summary, current/next task, relevant action, and full-plan link; it excludes the full hero, duplicate boundary, full timeline, and full packet panel.
- All 20 lifecycle values produce a valid, non-false journey presentation.
- Manual recovery failure is caught, announced, and retryable without an unhandled rejection.
- At the 320 stress state and 360, 375, 390, 412, 768, 1024, 1280, and 1440 px checks, status/next action precedes history and no content clips, overlaps, overflows, or sits behind mobile navigation.
- Terms are reachable from the labels they explain by pointer and keyboard.

### Variant and regression tests

- No-installment and no-filter-match variants render without a fake amount.
- History details preserve exact synthetic references and friendly visible labels.
- Light/dark/forced-color snapshots cover blocked, processing, returned, and credited states.
- Reduced motion removes smooth scrolling and decorative payment motion.
- Axe reports no serious/critical violations in default, recovery, contradiction, expanded-history, loading, and error variants.
- Visual baselines exist for desktop default, desktop recovery, mobile default, and mobile contradiction.

## Dependencies and delivery order

- Home must consume the same payment presentation helper: [10 Home Redesign Plan](./10_HOME_REDESIGN_PLAN.md).
- Compact/full recovery contracts and state semantics come from [12 Recovery Redesign Plan](./12_RECOVERY_REDESIGN_PLAN.md).
- Friendly synthetic alias and status formatters are shared with [13 Profile Redesign Plan](./13_PROFILE_REDESIGN_PLAN.md).
- Linkage guard and view-model tests precede visual/CSS changes.
- Recovery component extraction precedes payment embedded styling.
- No database, API schema, or backend release dependency is required.
