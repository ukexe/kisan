# Kisan Sahayak UI Remaster — Final UI Definition of Done

> **Controlling question:** what must be true before the team may say “there are no more UI bugs”?
>
> **Immediate answer:** the current UI does **not** meet this definition. Audit-session overlap/focus observations requiring B0 reproduction and code-confirmed language, missing-runtime-boundary, and active pseudo-map P0 defects are documented below.

## Document navigation

- [00 — Master Plan](./00_UI_REMASTER_MASTER_PLAN.md)
- [01 — Screen-by-Screen Audit](./01_SCREEN_BY_SCREEN_AUDIT.md)
- [27 — Hackathon Alignment](./27_HACKATHON_ALIGNMENT.md)
- **This document — final release contract**

---

## 1. Exact definition of “no more UI bugs”

“No more UI bugs” is not a promise that undiscovered defects can never exist. The only technically honest meaning is:

> **For one identified commit and build, there are zero known reproducible P0, P1, or P2 user-visible defects in the supported route/state/browser/viewport/zoom/theme/language/input matrix; every required check has current evidence; no P0–P2 issue is open, waived, hidden by a screenshot mask, or relabeled as polish.**

P0–P3 are defect severities only. Release requires zero P0/P1. The defined “no known UI bugs” claim requires zero P0–P2. P3 is optional disclosed minor-defect work. **A1** is the separate illustration/causal-motion enhancement package after R1–R4; it is not a severity, and A1 work is not automatically P2/P3.

### Allowed final wording

> “As of commit `<sha>`, no known P0–P2 UI bugs remain in the verified Kisan Sahayak route and state matrix documented on `<date>`; disclosed optional P3 items: `<none or linked list>`.”

### Prohibited wording

- “The UI is bug-free.”
- “All devices are perfect.”
- “The screenshots prove there are no issues.”
- “Accessibility is certified.”
- “Visual baselines are current” without a commit-bound capture manifest.
- “All states pass” when any state was skipped, masked, assumed, or inherited from an older commit.

### Claim invalidation

The claim becomes invalid when:

- application source, routed page structure, shared components, CSS, icons, copy, theme/language logic, or client state changes;
- browser engines materially update;
- a new reproducible defect is reported;
- an existing baseline is replaced without review;
- the supported matrix changes;
- a backend response shape/state exposes a UI branch not covered by the recorded evidence.

Re-run the affected matrix before restoring the claim.

---

## 2. Evidence standard

Every checkbox needs one of these labels plus a date and commit:

| Label | Acceptance use |
|---|---|
| **RUNTIME-CONFIRMED** | For findings in this document, an audit-session browser observation only. The audit lacks a durable manifest/browser version, so B0 must reproduce it with route/state/environment metadata before it can become implementation or release evidence. |
| **CODE-CONFIRMED** | Static invariant or branch exists; always pair with runtime evidence for visual claims. |
| **VISUAL-BASELINE** | Reviewed screenshot for a known commit/state; never enough alone. |
| **VERIFY-IN-BROWSER** | Open obligation. Any remaining label of this kind means the DoD has not passed. |

### Required evidence record

```text
Commit:
Build identifier:
Date/time/time zone:
Environment: local / deployed
Browser and version:
OS:
Route:
Fixture/run state:
Viewport and device pixel ratio:
Zoom/text spacing:
Theme:
UI language:
Input mode:
Expected:
Observed:
Evidence label:
Screenshot/trace/test reference:
Reviewer:
```

No pass may be copied from an earlier commit without rerunning the affected check.

---

## 3. Severity and closure policy

| Priority | Definition | Closure requirement |
|---|---|---|
| **P0** | Clipped, overlapping, obscured, inaccessible, blank/crashed, safety-misleading, or broken core journey. | Fix immediately; reproduce before and verify after at adjacent breakpoints/states. Blocks all release and demo claims. |
| **P1** | Major hierarchy, comprehension, consistency, or recovery defect with a workaround. | Fix before final release. Zero P1 on every active route for “no known bugs.” |
| **P2** | Contained visual/content defect without loss of access or meaning. | Still a bug; fix before “no known bugs.” |
| **P3** | Minor real defect that does not impair task completion, access, truth, or comprehension but diverges from the accepted design/consistency contract. | Optional for release and for the defined zero-P0–P2 claim; disclose and schedule it. |

**A1** may contain illustration integration, causal motion, and optional refinements only. A visual defect discovered during A1 retains its independent P0–P3 severity; A1 may not hide regressions, accessibility gaps, incomplete states, or known defects.

### Non-negotiable classification rules

- Any meaningful clipping is P0.
- Any overlap between meaningful content/control and fixed/sticky UI is P0.
- Any obscured focus target is P0.
- Any control unavailable to keyboard, touch, switch, or screen reader in a supported journey is P0.
- Any failure preventing public → login → payment → recovery → recheck → outcome/fallback is P0.
- Any runtime exception producing a blank/infinite-loading screen is P0.
- Any misleading official/live/payment/filed/verified/geographic claim at point of action is P0.
- A defect does not become P1/P2 because it occurs only at one supported width, language, theme, zoom, or browser.
- A workaround such as “scroll a little farther” does not excuse overlap or clipping.

### Delivery package taxonomy

Delivery uses `B0 → P0-A/P0-B → P0-C → F1 → F2 → S1 → R1/R2/R3/R4 → A1 → X1 → V1`. Package IDs do not replace the severity field:

- `B0`: reproduce audit-session evidence and create fresh baseline/state ledgers.
- `P0-A`: structural selector/class-name collisions.
- `P0-B`: document language, root overflow, contrast, and focus visibility.
- `P0-C`: presentation truth, fixed-nav/focus geometry, runtime fallback, toast, and illustration-host safety.
- `F1`: flat modular CSS, tokens, themes, typography, breakpoints, and containers.
- `F2`: typed primitives, async/error states, and route/service presentation metadata.
- `S1`: public and authenticated shells.
- `R1`: Public, Home, Services.
- `R2`: Payments and Recovery flagship.
- `R3`: forms, Profile, Registration, eKYC, Manage, Grievance.
- `R4`: Help, Resources, Contacts, Coverage Explorer, SMS.
- `A1`: illustration integration and causal motion enhancements.
- `X1`: zero-use legacy/dead-code retirement.
- `V1`: final regression and acceptance.

The current pseudo-map, hard-coded document language, and absence of a runtime error boundary are severity P0 defects assigned to package `P0-C`; “P0-C” is not a fifth severity label.

---

## 4. Scope and preservation DoD

### Routes

- [ ] All active paths in `apps/web/src/App.tsx` remain declared.
- [ ] `/demo` and `/reviewer` still replace-redirect to `/internal/reviewer`.
- [ ] `RequireReviewer` still protects every application route.
- [ ] Safe `state.from` return remains.
- [ ] Valid dynamic correction/manage/case paths still deep-link.
- [ ] Invalid dynamic values show tailored recovery, not stale content.
- [ ] Wildcard 404 remains public and useful.

### Behavior

- [ ] All twenty `PORTAL_SERVICES` remain reachable.
- [ ] The citizen account and generic request behavior remain unchanged.
- [ ] Recovery blocker order and actor ownership remain unchanged.
- [ ] User self-report remains separate from mocked recheck.
- [ ] Original account snapshot remains separate from recovery simulation.
- [ ] Packet remains gated and never filed.
- [ ] SMS simulator and live-feed truth states remain.
- [ ] Theme and language preferences remain.
- [ ] `CitizenContext`, `DemoContext`, API clients/contracts, polling behavior, and provider/bootstrap composition remain frozen.
- [ ] Off-route polling cleanup and portal-catalog splitting remain deferred follow-ups and are not release gates.
- [ ] The only API-adjacent frontend allowance is an additive `lib/citizenApi.ts` presentation projection that retains Help knowledge sections and every source reference already returned; it changes no endpoint, request, payload, backend, data/status semantics and fabricates nothing.
- [ ] Catalog presentation copy, localization, and CTA wording may change.
- [ ] Catalog service IDs, category enum values, paths, priority, source/status metadata, and existing match phrases remain frozen; new localized aliases are additive and preserve existing matches/destinations.

### Technical scope

- [ ] No new framework.
- [ ] No new UI framework.
- [ ] No 3D or animation framework.
- [ ] No geospatial/map dependency.
- [ ] No backend/API contract change required by the remaster.
- [ ] No domain-state change.
- [ ] No database/schema/migration/seed change.
- [ ] No Worker/binding/deployment topology change.
- [ ] No lockfile change solely for UI remaster.

### Documentation scope

- [ ] During implementation, only `docs/DESIGN_SYSTEM.md` is required to change alongside source/tests so it documents the canonical CSS system.
- [ ] `README.md`, `DEMO.md`, `SUBMISSION.md`, and `FINAL_VALIDATION.md` are follow-up submission/release documentation, not implementation-scope gates and not part of the CSS migration.

Any failure in this section blocks release even if all screenshots look correct.

---

## 5. Known P0 closure ledger

The current state begins with these open items.

| ID | Current evidence | Required fix outcome | Required after-proof |
|---|---|---|---|
| UI-P0-001 | **RUNTIME-CONFIRMED:** `/sms` `.sms-guided-journey-link` y=763.2–823.6 intersects `.mobile-bottom-nav` y=774.4–844 at 390 × 844; click intercepted. | CTA always clears fixed nav and visual viewport. | 320/360/375/390/412, portrait/landscape, 100/200/400% zoom; pointer + keyboard. |
| UI-P0-002 | **RUNTIME-CONFIRMED:** `/conversation` “Start synthetic messages” y=747.7–791.7 intersects nav beginning y=774.4. | Session-start control is fully visible/clickable/focusable. | Same matrix plus virtual keyboard opening. |
| UI-P0-003 | **RUNTIME-CONFIRMED:** route focus places `.app-content > .disclosure` behind `.app-topbar`. | Focused H1 and disclosure remain visually available; no sticky obstruction. | Every active protected route after client navigation and direct load. |
| UI-P0-004 | **CODE-CONFIRMED:** `LanguageProvider` writes `html.lang = "en"` for all languages. | Correct `en`, `hi`, `hi-Latn` document language and mixed-fragment language. | DOM assertion + screen-reader pronunciation spot check + layout matrix. |
| UI-P0-005 | **RUNTIME-CONFIRMED.** **CODE-CONFIRMED.** One-State no-geometry fixture exposes Map, country silhouette, pins, and fabricated region shape. | List-first Coverage Explorer; no map/geographic affordance. | DOM/package/network/copy scan; complete drilldown; one-State scope message. |
| UI-P0-006 | **CODE-CONFIRMED:** no React render error boundary. | Branded accessible runtime fallback catches render/lazy errors. | Controlled render throw and chunk rejection before/after auth. |
| UI-P0-007 | **VERIFY-IN-BROWSER:** fixed `.error-toast` may collide with fixed bottom nav/current action. | Alert clears navigation/safe area or renders in flow; controls available. | Trigger citizen/demo errors at all mobile widths and zooms. |
| UI-P0-008 | **CODE-CONFIRMED.** **VERIFY-IN-BROWSER.** Mobile header/empty illustrations use bounded height plus `overflow: hidden`. | No meaningful graphic/text/focus clipping; intentional decorative crop proven. | Screenshot and element-overflow audit for every illustration kind. |

All rows retain severity P0. Package assignment follows the delivery taxonomy: selector/class collisions go to `P0-A`; language/root-overflow/contrast/focus visibility go to `P0-B`; truth, fixed-layer geometry, route focus, missing runtime fallback, toast, and illustration-host safety go to `P0-C`. B0 must reproduce audit-session rows before closure evidence is recorded.

### Closure rule

- [ ] Every row has a linked before reproduction.
- [ ] Every row has a linked after verification.
- [ ] Adjacent routes/components using the same shared selector were regression-tested.
- [ ] No fix uses page-specific arbitrary margins, negative offsets, `!important`, or hidden overflow as a patch.

---

## 6. Known P1 closure ledger

| ID | Current issue | Done when |
|---|---|---|
| UI-P1-001 | Payment header/status layout pushes “Check likely reasons” below the first 390 × 844 task viewport. | Answer, reason, and recovery CTA appear before secondary detail and decorative art. |
| UI-P1-002 | `/sms` feature cards precede the guided recovery CTA. | Primary guided action precedes explanatory cards. |
| UI-P1-003 | `/conversation` and other routes fall through to generic document title. | Every active route family has a specific title. |
| UI-P1-004 | Public page is excessively long at narrow viewport and dilutes the flagship. | First viewport solves comprehension/action; below-fold sections are compact and non-redundant. |
| UI-P1-005 | Tracked visual baselines are sparse, conditional, and not freshness-labeled. | Fresh before/after manifests exist for final commit; masks reviewed. |
| UI-P1-006 | Effective CSS is split across duplicate selectors in three layers. | One `styles/index.css` entry imports flat sibling `*.css` files; old sheets are the lowest transitional layer and each retires at zero use. |

- [ ] All P1 items closed.
- [ ] No defect was downgraded to P3 or relabeled A1 because the deadline approached.

---

## 7. Global layout DoD

### Geometry

- [ ] `document.documentElement.scrollWidth <= clientWidth + 1` on every route/state.
- [ ] No meaningful element has `left < -1` or `right > viewport + 1`.
- [ ] No text-bearing element clips due to fixed `height`, `max-height`, `overflow: hidden/clip`, line clamp, or `white-space: nowrap`.
- [ ] No focus outline is clipped by an ancestor.
- [ ] No fixed/sticky layer intersects a primary action, focused element, alert control, composer, dialog action, or newest message.
- [ ] Cards grow with 200% text spacing overrides.
- [ ] Grid/flex children shrink with `min-width: 0` and wrap before squeezing text.
- [ ] Long receipt references, synthetic IDs, URLs, Hindi, and Hinglish wrap safely.
- [ ] Safe-area insets are respected.

### First task viewport

- [ ] Public: problem, action, safety boundary.
- [ ] Login: form purpose and first field/action path.
- [ ] Home: current payment and start/open recovery.
- [ ] Payments: amount, status/reason, primary recovery action.
- [ ] SMS: transport truth and guided/start action.
- [ ] Conversation: compact start/send and expected result.
- [ ] Recovery: current blocker and action.
- [ ] Packet: readiness/not-filed state and relevant action.
- [ ] Coverage: scope, breadcrumb, first result.
- [ ] Errors: failure and retry/home action.

“First task viewport” means the first visual viewport after route focus, excluding content covered by browser chrome or fixed app navigation.

### Visual hierarchy

- [ ] One dominant H1.
- [ ] One primary action per decision point.
- [ ] Decorative illustration never outranks status/action.
- [ ] Status color is paired with icon and words.
- [ ] Secondary details are progressively disclosed.
- [ ] Service family color never replaces success/warning/error meaning.
- [ ] Repeated disclosure remains readable without dominating every card.

---

## 8. Application shell DoD

### Desktop sidebar

- [ ] Primary and secondary navigation are complete.
- [ ] Payment is visually prioritized but all links remain legible.
- [ ] Conditional Recovery appears only with active case.
- [ ] Active route is text/icon/shape differentiated.
- [ ] Sidebar scrolls when height or zoom requires it.
- [ ] Sign out and Project website remain reachable.
- [ ] No empty/masked status block.

### Mobile drawer

- [ ] Toggle has correct label and expanded state.
- [ ] Drawer receives initial focus.
- [ ] Focus is trapped while open.
- [ ] Escape closes and restores toggle focus.
- [ ] Backdrop closes.
- [ ] Body scroll locks and restores exactly.
- [ ] App content and bottom nav are inert while open.
- [ ] Screen reader receives a named dialog.
- [ ] Every link/account action is visible at 320 px and 400% zoom.
- [ ] Drawer itself scrolls if needed.
- [ ] Close button does not overlap brand or navigation.

### Bottom navigation

- [ ] Five links fit at 320 px in all languages.
- [ ] Labels do not clip or become ambiguous.
- [ ] Current route indication works for nested routes.
- [ ] Full block-size plus safe area is reserved in content.
- [ ] Focused elements scroll above it.
- [ ] It becomes inert/hidden to assistive technology under drawer/dialog.
- [ ] Toasts, composers, sticky actions, and browser virtual keyboard do not collide with it.

### Topbar and disclosure

- [ ] Topbar controls fit without overlap.
- [ ] Route label hides only when redundant, not because space collapses.
- [ ] Language and theme controls retain full accessible names.
- [ ] Disclosure is not scrolled under topbar.
- [ ] Route H1 is not obscured.
- [ ] Hash targets respect top offset.
- [ ] Direct hash navigation preserves the hash target; non-hash route navigation focuses the new H1 exactly once.
- [ ] The current up-to-90-animation-frame `RouteFocus` polling is replaced by a route/lazy-boundary-owned one-shot handoff without altering context/live-feed polling.

---

## 9. Route-by-route DoD

Every row requires current runtime evidence. Detailed states are defined in [01 — Screen-by-Screen Audit](./01_SCREEN_BY_SCREEN_AUDIT.md).

### Public and access

- [ ] `/` — menu closed/open/Escape; search idle/understanding/ready/no-match; example queries; comparison both states; feed checking/off/live/stale/unavailable; anchors; footer.
- [ ] `/about-safety` — all boundaries, external issue link, footer, theme/language, reflow.
- [ ] `/login` — empty, loading, invalid credentials, requested destination, expired access, already-authenticated decision.
- [ ] Logout — state cleared, redirect correct, Back cannot reveal stale protected content.

### Home and payment

- [ ] `/app` — account loading/error/unavailable/ready.
- [ ] `/app` — attention and clear payment states.
- [ ] `/app` — notifications populated/empty.
- [ ] `/app` — service requests populated/empty.
- [ ] `/app` — route search match/fallback/error.
- [ ] `/payments` — account loading/error.
- [ ] `/payments` — snapshot only.
- [ ] `/payments` — routed assistance.
- [ ] `/payments` — two blockers, one blocker, no blockers.
- [ ] `/payments` — prerequisites clear and credited simulation.
- [ ] `/payments` — every installment status and year filter.
- [ ] `/payments` — payment detail open/closed.
- [ ] `/payments` — eKYC snapshot states.
- [ ] `/payments` — stage-advance control.
- [ ] `/payments` — embedded recovery.

### Services and profile

- [ ] `/services` — all twenty services.
- [ ] `/services` — every category.
- [ ] `/services` — query/category intersection and no results.
- [ ] `/services` — broken-source label.
- [ ] `/profile` — loading/error/ready.
- [ ] `/profile` — correction history empty and each status tone.
- [ ] `/profile/mobile` — all generic flow stages and errors.
- [ ] `/profile/name` — safe-pattern error, source gap, all stages.
- [ ] `/profile/missing` — safe-pattern error and all stages.
- [ ] `/profile/not-a-correction` — invalid recovery with valid choices.

### Registration and grievance

- [ ] `/registration` — existing-account notice.
- [ ] `/registration` — all three grouped input steps.
- [ ] `/registration` — validation/review/verify/failure/save/failure/receipt.
- [ ] `/registration/status` — loading, under review, needs correction, complete.
- [ ] `/grievances` — loading/error.
- [ ] `/grievances` — all five categories.
- [ ] `/grievances` — appropriateness unset: no filing flow; purpose and next choice are explained.
- [ ] `/grievances` — `NO`: category-aware prerequisite route; no payment-default shortcut for unrelated topics.
- [ ] `/grievances` — `UNSURE`: Help/service discovery route; no forced draft.
- [ ] `/grievances` — `YES`: reviewed draft and generic flow become available.
- [ ] `/grievances` — duplicate request on entry.
- [ ] `/grievances` — manual and generated draft.
- [ ] `/grievances` — verify/save failures and success.
- [ ] `/grievances` — history and linked context.

### Coverage

- [ ] `/beneficiaries` — renamed list-first Coverage Explorer.
- [ ] resource loading/error.
- [ ] root explicitly states one fictional State in fixture.
- [ ] State → District → Sub-District → Block → Village drilldown.
- [ ] breadcrumb selection and Up.
- [ ] search match/no-result/reset.
- [ ] aggregate summary.
- [ ] privacy suppression below 20.
- [ ] village aggregate at/above threshold.
- [ ] no-child terminal state.
- [ ] sibling comparison with 2+ items.
- [ ] comparison-unavailable state with one item.
- [ ] bare URL restores root/no comparison.
- [ ] valid hierarchy/search URL restores exact breadcrumb, query, and results.
- [ ] valid compare URL restores two distinct siblings under one parent.
- [ ] first-candidate, second-candidate, same-ID, cross-parent, stale-ID, and suppressed-cell comparison states.
- [ ] Back/Forward, reload/share, clear/reset, and unknown-query-key behavior.
- [ ] no map, India silhouette, region blob, pin, coordinate, boundary, tile, or geographic language.

### eKYC and help

- [ ] `/ekyc` — loading.
- [ ] action needed.
- [ ] request complete/account snapshot pending.
- [ ] account complete.
- [ ] three documented channel cards and web-route gap.
- [ ] generic request stages.
- [ ] separate synthetic completion/recheck.
- [ ] source-qualified timing.
- [ ] `/help` — loading/error/all/category/query/no-results/article open.
- [ ] ExplainThis closed/open for every term.
- [ ] `/help/contacts` — loading/error/filters/results/no-results.
- [ ] `/resources` — loading/error/categories/all statuses/no-results.
- [ ] `/resources/pm-kmy` — facts, journey, links, source warning, information-only boundary.

### Manage benefits

- [ ] `/manage` — all five choices and history empty/populated.
- [ ] `/manage/refund` — amount branch, reason, consequence explanation, unchecked consent, no-money-moved boundary, errors, receipt.
- [ ] `/manage/surrender` — benefit/reason, consequence acknowledgment, distinct final confirmation, source uncertainty, errors, receipt.
- [ ] `/manage/revocation` — valid/invalid safe reference, reason, consent, district/State review language, no restoration promise, errors, receipt.
- [ ] `/manage/state-transfer` — narrow eligibility scenario, fictional destination, bundled-proof alias, consent, source-qualified timing, errors, receipt, no map.
- [ ] Every Manage Explain/Confirm interaction is an `INPUT` substate; the only flow stages remain `INPUT → REVIEW → VERIFY → CONFIRMATION`.
- [ ] `/manage/not-a-service` — invalid recovery.
- [ ] `/manage/revocation-status` — no request.
- [ ] request prepared/district review.
- [ ] State review.
- [ ] complete.
- [ ] transition error.

### SMS and recovery

- [ ] `/sms` — feed checking/off/unavailable/stale/live/waiting/messages/route/actions.
- [ ] `/sms` — no session, active, busy, send error, language, restart, stopped, expired.
- [ ] `/sms` and focused case SMS — all 13 domain states: `KS_SMS_NEW`, `KS_SMS_DISCLOSURE_SENT`, `KS_SMS_AWAITING_CONSENT`, `KS_SMS_ACTIVE`, `KS_SMS_AWAITING_CASE_SELECTION`, `KS_SMS_AWAITING_INTENT`, `KS_SMS_AWAITING_CONFIRMATION`, `KS_SMS_TASK_MARKED`, `KS_SMS_HELP_REQUESTED`, `KS_SMS_HANDOFF_IVR`, `KS_SMS_STOPPED`, `KS_SMS_EXPIRED`, `KS_SMS_ABUSE_LOCKED`.
- [ ] Delivery UI — all 9 states: `QUEUED`, `SUBMITTED`, `SENT_TO_CARRIER`, `DELIVERED`, `FAILED`, `UNDELIVERED`, `BLOCKED_DLT`, `BLOCKED_DND`, `EXPIRED`; submission/carrier/delivery meanings remain distinct.
- [ ] `/conversation` — no session and unobstructed start.
- [ ] interpretation loading/ready/fallback/validated AI only when true/sensitive-input redaction.
- [ ] two blockers/one blocker.
- [ ] open/self-reported/rechecked tasks.
- [ ] prerequisites clear and reply prepared.
- [ ] send error retains draft.
- [ ] `/recovery` — no active case and active case.
- [ ] `/case/:caseAlias` — loading/valid/load failure.
- [ ] `/case/:caseAlias/sms` — valid/focused/invalid.
- [ ] `/case/:caseAlias/packet` — not ready/ready/generating/generated/error/copied/downloaded/invalid.
- [ ] credited case.

### Reviewer, redirects, and fallback

- [ ] `/internal/reviewer` — canonical start, fallback start, reset, loading, error.
- [ ] `/demo` — unauthenticated and authenticated replace redirect.
- [ ] `/reviewer` — unauthenticated and authenticated replace redirect.
- [ ] unknown route — 404, actions, focus, theme, mobile.

No unchecked route/state permits the final claim.

---

## 10. Shared state DoD

### Loading

- [ ] Lazy-route fallback is themed and announced.
- [ ] Blocking overlay sets route content inert and clears it reliably.
- [ ] Route-local loading uses correct H1 and status role.
- [ ] Buttons use specific busy labels.
- [ ] No layout-shift click target substitution.
- [ ] Timeout/chunk failure produces recovery.

### Empty/no-result

- [ ] Empty explains whether expected or failed.
- [ ] Unexpected empty has a next action.
- [ ] Search/filter no-result states name the scope.
- [ ] No active case links to start recovery.
- [ ] No request/history states link to creation when appropriate.
- [ ] No child geography state explains terminal level and Up.

### Validation

- [ ] Error summary receives focus.
- [ ] Every error links to exact field.
- [ ] Field has `aria-invalid` and help/error association.
- [ ] Values remain.
- [ ] Error clears after correction without clearing unrelated errors.
- [ ] No sensitive value is repeated in error copy.

### Operation error

- [ ] Request-not-created differs from created-but-unverified.
- [ ] Verified-but-unsaved remains available.
- [ ] Retry names exact operation.
- [ ] Retry cannot double-create/double-submit.
- [ ] Focus lands on persistent error.
- [ ] Error is not hidden by toast or nav.

### Success

- [ ] Success names exactly what changed.
- [ ] Synthetic/mock/not-filed boundary is adjacent.
- [ ] Receipt/reference wraps.
- [ ] Next action is present.
- [ ] Announcement occurs once.
- [ ] Self-report, recheck, clear prerequisites, stage advance, and credited outcome use distinct language.

### Unauthorized/expired

- [ ] No protected-content flash.
- [ ] Intended destination retained safely.
- [ ] Expired session explained.
- [ ] Login can recover without duplicate loops.

### Stale/live unavailable

- [ ] Last-known content labeled stale.
- [ ] No new/live claim.
- [ ] Retry visible.
- [ ] Simulator remains default when live state is unknown/off.

### Runtime error

- [ ] Render exception shows branded fallback.
- [ ] Lazy chunk rejection shows fallback.
- [ ] H1 receives focus.
- [ ] Reload/home actions work.
- [ ] No stack, token, payload, or PII appears.
- [ ] Drawer/fixed layers do not trap the fallback.

---

## 11. Payment-recovery flagship DoD

### Comprehension

- [ ] A new reviewer understands “missing ₹2,000 installment → multiple possible actors” in ten seconds.
- [ ] Payment status is not presented as the complete solution.
- [ ] First action is clear before technical details.

### Canonical flow

- [ ] `PM Kisan ka paisa nahi aaya` visibly causes the diagnosis.
- [ ] eKYC and bank DBT/NPCI blockers are separate.
- [ ] The first action is ordered and expanded.
- [ ] Actor, place/channel, exact ask, carry, safety, and next result are present.
- [ ] “I did this” records self-report only.
- [ ] UI explicitly says no external status changed.
- [ ] “Check again” is a separate mocked recheck.
- [ ] First recheck clears only eKYC.
- [ ] Bank remains and becomes current.
- [ ] Second self-report/recheck clears bank.
- [ ] “Visible prerequisites clear” does not promise payment.
- [ ] Synthetic outcome is clearly separate from original account snapshot.

### Fallback

- [ ] KS-93 is startable from reviewer UI.
- [ ] Packet is not available before readiness.
- [ ] Readiness explains why it is or is not ready.
- [ ] Generated packet is factual, synthetic, and never filed.
- [ ] Copy and download work.
- [ ] No generated copy adds a blocker or authoritative claim.

### Presentation

- [ ] `/payments`, `/conversation`, `/recovery`, and case modes agree on blocker count/order/status.
- [ ] `/payments` follows **status → reason → action → current recovery → journey/history**; eKYC/history/technical detail never precedes the current action.
- [ ] Recovery output appears before long phone/history/technical content.
- [ ] No duplicate contradictory status card.
- [ ] Route-specific title/focus works.
- [ ] All controls clear fixed navigation.

---

## 12. Broad-capability preservation DoD

Payment flagship must not become a pretext to remove breadth.

- [ ] Services reports twenty guided services.
- [ ] Payment status and payment recovery both remain.
- [ ] Registration and status remain.
- [ ] All three correction types remain.
- [ ] eKYC remains.
- [ ] Grievance remains.
- [ ] Coverage hierarchy remains.
- [ ] Refund, surrender, revocation, status, and State/District correction remain.
- [ ] Contacts, FAQ, resources, and PM-KMY remain.
- [ ] SMS access remains.
- [ ] Home retains common-task discovery.
- [ ] Public page retains compact broad-service proof.
- [ ] 60-second judge story names and briefly shows breadth.
- [ ] No dead dashboard page is misrepresented as active breadth.

---

## 13. Coverage Explorer DoD

### Required

- [ ] Route remains `/beneficiaries`.
- [ ] Uses existing `GeographyNode[]`.
- [ ] List is default and source of truth.
- [ ] Root says fixture has one fictional State.
- [ ] Breadcrumb and one-level-at-a-time drilldown remain.
- [ ] Current-level search remains.
- [ ] Up/reset remains.
- [ ] Aggregate counts and suppression remain.
- [ ] Empty/error/no-child states remain.
- [ ] Optional compare uses existing sibling aggregates only.
- [ ] One-item compare explains why comparison is unavailable.
- [ ] Bare `/beneficiaries` opens the root list with no comparison.
- [ ] Valid hierarchy/search/compare query state survives direct load, reload, and sharing.
- [ ] Compare accepts only two distinct siblings with the same parent.
- [ ] First-only, same-ID, cross-parent, stale-ID, unknown-key, and suppressed-count URL states recover without stale data or disclosure.
- [ ] Back/Forward restores path, search, and comparison; clear/reset removes target query state.

### Forbidden

- [ ] No `SyntheticGeographyMap` is rendered.
- [ ] No `.map-country-silhouette`.
- [ ] No `mapLayouts`.
- [ ] No Map toggle.
- [ ] No India map copy.
- [ ] No region blob, pin, compass, latitude/longitude, boundary, tile, geocoder, choropleth, or scale.
- [ ] No claim of national/state/district geographic coverage.
- [ ] No person-level beneficiary rows.
- [ ] No official report request.

Any forbidden item left active is P0.

---

## 14. Accessibility DoD

Target: WCAG 2.2 AA-informed quality and GIGW/UX4G influence, **not certification**.

### Structure

- [ ] One page-level H1.
- [ ] Heading order is logical.
- [ ] Main, navigation, header, footer, aside, status, log, and dialog landmarks are named appropriately.
- [ ] Repeated navigation has distinct names.
- [ ] No duplicate IDs.
- [ ] Details/summary controls have meaningful text.

### Names and descriptions

- [ ] Every input has visible label.
- [ ] Every icon-only control has accessible name.
- [ ] Helper/error text is associated.
- [ ] Link names describe destination.
- [ ] Repeated “View details” includes useful context for assistive technology.
- [ ] New-tab links announce new tab.

### Keyboard and focus

- [ ] Full route task works keyboard-only.
- [ ] Focus order follows visual order.
- [ ] Focus is visible in every theme/service accent/forced-colors mode.
- [ ] Focus is never obscured.
- [ ] Route and hash focus are correct.
- [ ] Drawer/listbox/dialog traps and restores focus.
- [ ] No keyboard trap in message log, details, listbox, or drawer.
- [ ] Skip links work.

### Language

- [ ] `html[lang]` matches English/Hindi/Hinglish.
- [ ] Mixed-language fragments use correct local `lang`.
- [ ] Language selector follows listbox keyboard pattern.
- [ ] Hindi/Hinglish action copy is complete enough to perform the task.
- [ ] Technical English retained for accuracy is visibly contextualized.

### Translation ownership

- [ ] Product/content owner signs canonical English meaning and the critical-term glossary.
- [ ] Fluent Hindi reviewer signs the complete Hindi critical path.
- [ ] Fluent Hinglish reviewer signs natural, non-literal assisted-use phrasing for the complete Hinglish critical path.
- [ ] UI owner signs full key/state coverage, `lang`/fragment metadata, and layout parity.
- [ ] Action, actor, status, amount/date, consent, safety, validation, operation error, and success copy is reviewed in all three languages; machine translation alone closes nothing.

### Reflow and text

- [ ] 200% browser zoom.
- [ ] 400% reflow at 1280 CSS px equivalent.
- [ ] WCAG text-spacing override.
- [ ] No two-dimensional scrolling for core content.
- [ ] No clipped/truncated text.
- [ ] Core body and action text remain readable.

### Color and media

- [ ] Normal text contrast target ≥4.5:1.
- [ ] Large text/meaningful graphics target ≥3:1.
- [ ] State never uses color alone.
- [ ] Forced colors preserves controls and selection.
- [ ] Reduced motion preserves all content/state.
- [ ] Meaningful illustrations have concise titles; decorative art is hidden.

### Touch and pointer

- [ ] Core controls at least 44 × 44 CSS px.
- [ ] Targets do not overlap.
- [ ] Drag/hover is never required.
- [ ] Mobile browser/virtual keyboard does not hide action.

### Dynamic content

- [ ] Loading/status announcements are polite and concise.
- [ ] Errors use assertive announcement where necessary.
- [ ] Message history uses a usable log.
- [ ] New messages/actions do not steal focus unexpectedly.
- [ ] Success announcement occurs once.

Automated axe must pass, but no accessibility checkbox may be closed by axe alone.

### Low-literacy validation

- [ ] Five representative assisted or low-digital-literacy participants complete testing without facilitator coaching.
- [ ] At least four of five participants succeed on each critical task/comprehension measure: missing-payment start, current actor/action, icon-plus-text status, ₹2,000/date numeracy, consent consequence, error recovery, self-report versus recheck, and “what not to share.”
- [ ] Any actor, icon, numeracy, consent, safety, or error misunderstanding triggers revision and retest of the affected language/screen.
- [ ] Signed results identify language, task, success criterion, participant result, observed misunderstanding, remediation, and retest result without collecting unnecessary personal data.

---

## 15. Responsive and environment matrix

### Widths

- [ ] 320 × 568 minimum-height stress
- [ ] 360 × 800
- [ ] 375 × 812
- [ ] 390 × 844
- [ ] 412 × 915
- [ ] 768 × 1024
- [ ] 1024 × 768
- [ ] 1280 × 720
- [ ] 1280 × 900
- [ ] 1440 × 900
- [ ] 1440+ wide-screen verification with `60rem` content container behavior
- [ ] landscape mobile

Canonical responsive architecture is mobile-first base plus `48rem`, `64rem`, and `80rem` breakpoints, with `30rem`, `42rem`, and `60rem` containers. `1440px+` is verification, not an additional breakpoint. Every width matrix starts with 320 stress.

### Browser engines

- [ ] Chromium
- [ ] Firefox
- [ ] WebKit

If the supported release explicitly limits engines, document that limitation before using the no-known-bugs claim. Do not silently skip.

### Themes

- [ ] System/light OS
- [ ] System/dark OS
- [ ] Explicit Light
- [ ] Explicit Dark
- [ ] Preference persists after reload/navigation

### Languages

- [ ] English
- [ ] Hindi
- [ ] Hinglish
- [ ] UI language and SMS language interaction

### Input/assistive modes

- [ ] Mouse
- [ ] Touch
- [ ] Keyboard only
- [ ] Screen-reader smoke: Windows/NVDA or documented available equivalent
- [ ] 200% and 400% zoom
- [ ] Reduced motion
- [ ] Forced colors/high contrast
- [ ] Virtual keyboard

### Matrix execution rule

Full cross-product is mandatory for:

- global shell;
- public first viewport;
- login;
- Home;
- Payments;
- SMS;
- Conversation;
- Recovery/current action;
- Packet;
- runtime error.

For secondary routes:

- every default state at every listed width in English/Light;
- every dynamic state at 320, 390, and 1280;
- every route family at 320, 390, and 1280 in Hindi, Hinglish, and Dark;
- keyboard and screen-reader checks for each shared component pattern;
- any failure expands testing to all routes sharing that selector/component.

---

## 16. Visual regression DoD

The artifact dimensions, forensic limitations, selector roots, matrix IDs, and missing Home/SMS/Manage/Help captures are controlled by the [screenshot forensic ledger in document 01](./01_SCREEN_BY_SCREEN_AUDIT.md#screenshot-forensic-ledger). Every `B0-VIS-*` and `B0-MISS-*` row requires fresh after-proof; the tracked PNG itself closes nothing.

### Current baseline truth

- [ ] Team explicitly records that existing tracked screenshots are not assumed fresh.
- [ ] Existing conditional skip (`VISUAL_REGRESSION=1`, Windows, desktop Chromium) is understood.
- [ ] Existing masks are audited:
  - `.app-sidebar__status`;
  - `time`;
  - grievance `.portal-detail-list`.
- [ ] No current screenshot is used to close a future-remaster issue without rerun.

### Fresh baseline manifest

Each image records:

- commit/build;
- route and exact state;
- fixture/run;
- viewport/DPR;
- browser/version/OS;
- theme/language;
- full-page versus viewport/element;
- animations setting;
- masks and justification;
- capture date.

### Required visual states

- [ ] Public light desktop.
- [ ] Public dark mobile, full page plus first viewport.
- [ ] Login desktop and mobile.
- [ ] Home attention and clear.
- [ ] Payment snapshot, two blockers, one blocker, clear, credited.
- [ ] Services all and no-result.
- [ ] Correction input/error/review/receipt.
- [ ] Registration grouped input and receipt.
- [ ] Grievance appropriateness/duplicate/receipt.
- [ ] Coverage root/drilldown/suppression/compare-unavailable.
- [ ] eKYC action and request-complete/snapshot-pending.
- [ ] Help/resources no-result and source gap.
- [ ] Manage destructive warning and status empty/complete.
- [ ] SMS no-session and live-state variants.
- [ ] Conversation initial/diagnosed/clear.
- [ ] Recovery cards and packet not-ready/ready/generated.
- [ ] Reviewer.
- [ ] 404, route loading, operation error, runtime error.
- [ ] Drawer open.
- [ ] Fresh Home, SMS, Manage, and Help family captures close `B0-MISS-01` through `B0-MISS-04`.

### Review rules

- [ ] Pixel difference is reviewed semantically.
- [ ] Baseline is never updated to hide unexplained change.
- [ ] Masks cannot cover layout, status, action, error, or safety content.
- [ ] Screenshot pass is paired with interaction/focus/geometry checks.
- [ ] Intentional changes are approved individually.

---

## 17. Content and honesty DoD

### Synthetic boundaries

- [ ] Independent prototype visible.
- [ ] Not an official government service.
- [ ] No real Aadhaar, OTP, PIN, password, bank, phone, land, registration, beneficiary, payment, or grievance data.
- [ ] No live government lookup.
- [ ] No eligibility decision.
- [ ] No payment guarantee.
- [ ] No official eKYC.
- [ ] No grievance/packet filing.

### State vocabulary

- [ ] “Self-reported” never becomes “verified.”
- [ ] “Synthetic recheck” never becomes “checked with PM-KISAN/bank.”
- [ ] “Visible prerequisites clear” never becomes “eligible/payment approved.”
- [ ] “Synthetic credited outcome” never becomes “payment received.”
- [ ] “Saved to demo” never becomes “submitted/filed” without the demo qualifier.
- [ ] External “official source” never makes Kisan Sahayak look official.
- [ ] Live AI/SMS only appears when runtime source confirms it.
- [ ] Historical/broken/source-gap labels remain.

### Plain language

- [ ] Answer before acronym.
- [ ] DBT/NPCI/FTO/eKYC expanded or explained.
- [ ] One action per sentence where possible.
- [ ] Actor named.
- [ ] Act versus wait explicit.
- [ ] Dates/amounts use Indian-readable formatting.
- [ ] No all-caps paragraph.
- [ ] No generic “Proceed” where outcome-specific label is possible.

### Coverage honesty

- [ ] “One fictional State” scope.
- [ ] “Aggregate synthetic coverage,” not beneficiary map.
- [ ] No geography accuracy implication.

---

## 18. Interaction and data-integrity DoD

- [ ] Double click/tap does not create duplicate request, message, recheck, reset, or packet.
- [ ] Busy controls are disabled and remain named.
- [ ] Back/forward navigation does not show stale state from another route/case.
- [ ] Invalid alias cannot leak the previous active case.
- [ ] Form values survive recoverable operation errors.
- [ ] Changing answers invalidates stale verification appropriately.
- [ ] Logout clears client state.
- [ ] Reload behavior is documented for in-memory reviewer access.
- [ ] Copy confirmation resets without changing packet.
- [ ] Download name/content remain synthetic.
- [ ] Live stale feed never overwrites with simulated “live” data.
- [ ] Search delay/timers cannot update an unmounted route or stale query.
- [ ] Route assistance starts at most one recovery message.

---

## 19. Performance and stability DoD

No backend/deployment change is required. Measure the UI that already exists.

- [ ] Public median LCP <2.5 s under the existing test conditions.
- [ ] CLS `<= 0.02`.
- [ ] INP <200 ms where measurable.
- [ ] No long task blocks first input.
- [ ] Public CSS/JS stays within existing documented budgets unless justified.
- [ ] Route lazy chunks show useful fallback.
- [ ] Coverage Explorer removes unnecessary lazy map chunk from the route.
- [ ] No remote font/media/map tile.
- [ ] No continuous decorative animation.
- [ ] Image/SVG content has explicit responsive sizing.
- [ ] Rapid navigation does not leave timers, overlays, body scroll lock, or inert attributes stuck.
- [ ] Error boundary does not enter a reload loop.

Performance passes do not excuse visual or accessibility defects.

---

## 20. CSS quality DoD

The current app imports `styles.css`, then `portal.css`, then `design-system.css`; that is transitional current-state evidence, not the preserved target.

- [ ] `apps/web/src/styles/index.css` is the sole final application CSS entry.
- [ ] All canonical CSS files are physically flat siblings under `apps/web/src/styles/`; no nested module directory is introduced.
- [ ] `index.css` imports in order: `tokens.css`, `base.css`, `layout.css`, `primitives.css`, `shell.css`, `public.css`, `services.css`, `recovery.css`, `forms.css`, `support.css`, `utilities.css`.
- [ ] Current `styles.css`, `portal.css`, and `design-system.css` remain only as the lowest transitional legacy layer during migration and cannot override the named flat files.
- [ ] Every old sheet has a recorded remaining-use count and is retired only at zero use; final remaining-use count is zero.
- [ ] Every changed selector has one documented canonical module owner.
- [ ] No new `!important`.
- [ ] No arbitrary negative margin used to repair overlap.
- [ ] No `overflow: hidden/clip` used to conceal layout failure.
- [ ] No fixed text-bearing card height.
- [ ] No local hard-coded color where semantic token exists.
- [ ] No duplicated breakpoint fix in multiple layers.
- [ ] Only base + `48rem`/`64rem`/`80rem` structural breakpoints are used; containers use `30rem`/`42rem`/`60rem`.
- [ ] Shared nav inset uses tokens/custom properties.
- [ ] `min-width: 0` and wrapping are structural, not per-copy patches.
- [ ] Forced-colors and reduced-motion rules remain.
- [ ] Unused map selectors are removed/retired with map UI.
- [ ] Dead/unrouted dashboard/public-site CSS is not allowed to override active pages.

---

## 21. Regression DO / DON’T

| DO | DON’T |
|---|---|
| Fix shared geometry at the shared shell/token level. | Add a different bottom margin to each covered button. |
| Verify bounding rectangles and actual click/focus. | Infer usability from no horizontal overflow. |
| Put payment answer/action first. | Put illustration/history/terms before recovery. |
| Keep all twenty services reachable. | Delete breadth to simplify the demo. |
| Remove geographic affordance entirely. | Rename the current SVG “schematic” and keep the map tab. |
| Use existing `GeographyNode[]` for list/compare. | Invent geometry, adjacency, or new data. |
| Preserve self-report/recheck separation. | Use one green “done” state for both. |
| Add route/runtime recovery. | Rely on a toast for render exceptions. |
| Set correct `lang`. | Treat translated visible text as sufficient metadata. |
| Capture final-commit baselines. | Claim tracked baselines are fresh. |
| Treat every P0–P3 item as a defect. | Move defects to P3 or A1 to make a release checklist green. |
| Recheck every shared-component consumer. | Verify only the page where the bug was reported. |
| Keep synthetic/not-filed copy at risk points. | Move all disclosure to a footer. |
| Show broad capability in judge story. | Pretend the build is only a payment script. |
| Keep tests in existing stack. | Add a new framework or visual service for the remaster. |
| Record limitations honestly. | Claim certification, official status, live systems, or field impact. |

---

## 22. Adversarial self-critique — answered point by point

### 22.1 Is the current UI already done?

No. Audit-session P0 mobile overlap and focus obstruction were observed and must be reproduced at B0; language metadata is hard-coded incorrectly; the active product still renders a pseudo-map; and no runtime error boundary exists.

### 22.2 Are the current visual baselines fresh?

No freshness is established. The files have no adjacent generating commit manifest, the visual suite is conditionally skipped, and several states/routes are absent. They are historical **VISUAL-BASELINE** evidence only.

### 22.3 Did the audit rely only on screenshots?

No. It inspected the active router, pages, contexts, shared components, CSS, tests, documentation, tracked screenshots, and a read-only browser sample. Final proof must repeat that browser evidence on the final commit.

### 22.4 Does no horizontal overflow mean the mobile UI is correct?

No. The 390 px pages had matching document/client width while fixed bottom navigation still covered core controls. Width-only checks are insufficient.

### 22.5 Are overlap and clipping really P0?

Yes. They can remove access to the primary action and hide focus/safety information. This plan forbids downgrading them as cosmetic.

### 22.6 Is payment recovery truly the flagship today?

The code has a strong recovery engine, but current mobile hierarchy lets large headers, phone chrome, cards, and history precede the action. The remaster is not done until answer/action leads every entry route.

### 22.7 Will flagship focus hide broad capabilities?

It must not. All twenty services and every active route are preservation invariants. The public/Home pages summarize breadth, Services shows it fully, and the 60-second judge story names it.

### 22.8 Is the project just another chatbot?

It can look like one if the phone composer dominates. The defensible product is the stateful recovery plan: deterministic blocker split, actor routing, exact ask, self-report, separate recheck, and packet fallback.

### 22.9 Is AI being overclaimed?

It must not be. Deterministic fallback is a complete valid mode. The UI may say validated AI only when the runtime source says `OPENAI_STRUCTURED`; otherwise it must say deterministic fallback.

### 22.10 Is live SMS being overclaimed?

It must not be. Simulator is default. Webhook/provider architecture is not carrier delivery. Loading/off/unavailable/stale/live labels must reflect runtime state exactly.

### 22.11 Is synthetic payment success misleading?

It is if separated labels disappear. The original account snapshot and recovery simulation must remain distinct, and credited must always say synthetic/no money moved/no guarantee.

### 22.12 Is the beneficiary map merely decorative?

That does not save it. The UI calls it a map, includes a country silhouette/pins, and fabricates a region shape despite no geometry and only one State. It creates false meaning and must be removed from the route.

### 22.13 Will removing the map reduce functionality?

No required data behavior is lost. Search, breadcrumb, drilldown, aggregates, suppression, and Up remain. Optional comparison uses the same sibling aggregates without inventing geography.

### 22.14 Is “Compare” useful with one State?

Not at the root. The honest state is “comparison needs at least two fictional areas.” Comparison becomes available only at a level with two or more siblings.

### 22.15 Do automated accessibility tests prove accessibility?

No. They do not prove visible focus, fixed-layer clearance, correct language pronunciation, touch, zoom, virtual keyboard, comprehension, or screen-reader workflow.

### 22.16 Does the current language switch fully work?

Visible copy changes, but `LanguageProvider` hard-codes document language to English. That is an accessibility P0 until corrected and verified.

### 22.17 Is a global error toast enough?

No. It cannot catch render/lazy failures and may itself collide with fixed navigation. Fatal failure needs an error boundary; route data and operation failures need persistent local recovery.

### 22.18 Are loading, empty, error, and success states secondary polish?

No. They are core product states. A public-service workflow that only works on the happy path is not end-to-end or safe.

### 22.19 Are invalid routes allowed to redirect silently?

No. Profile/manage/case invalid states must explain what failed, make no change, and offer valid choices. This avoids stale content and preserves user trust.

### 22.20 Do dead dashboard/public-site files count as active capability?

No. `PublicSite`, `DashboardPages` exports, `PublicInteraction`, and `DependencyGraph` are not in the active route/import graph. They must not be shown or claimed as current screens.

### 22.21 Must dead files be deleted in the remaster?

Not to complete citizen UI correctness. Deletion is a separate, low-risk cleanup after active-route regression coverage. Their CSS must not interfere with active pages.

### 22.22 Would a new framework make the UI consistent faster?

No evidence supports that. It would add dependencies, semantics, bundle weight, and migration risk while violating scope. Existing primitives are sufficient.

### 22.23 Does the remaster require backend or database work?

No. The plan preserves APIs, domain behavior, request transitions, database, Hyperdrive, Worker, and deployment.

### 22.24 Is this plan overengineered?

The route/state matrix is large because the active product is large and the requested claim is unusually strict. Implementation remains narrow: shared shell fixes, hierarchy, existing component/CSS refinement, map removal, and verification—no platform expansion.

### 22.25 Could CSS cleanup become a rewrite?

It must not. The approved target is nevertheless explicit: one `apps/web/src/styles/index.css` importing the named flat sibling `*.css` files, with the current three sheets only as a lowest transitional layer until zero use. Migrate by selector ownership; do not redesign components or preserve dual architecture indefinitely.

### 22.26 Can old test counts be cited after remaster?

Not as current results. Rerun and record final counts against the final commit.

### 22.27 Can screenshot masks remain?

Only for genuinely nondeterministic data, with written justification. A mask cannot cover layout, status, safety, action, error, or content under review.

### 22.28 Is the public page’s long scroll automatically a bug?

Length alone is not. It becomes a P1 when the first task is delayed and sections repeat the same story. The target keeps useful breadth while making the first viewport decisive.

### 22.29 Are large illustrations a problem?

Only when they push action down, clip, or compete with meaning. Original 2D illustrations remain, but task content wins.

### 22.30 Can a P2 or P3 remain under the defined claim?

P2 cannot remain. A disclosed P3 minor defect may remain under the explicitly scoped zero-P0–P2 claim. A1 illustration/motion work is enhancement scope, not a severity; any actual defect found there still receives P0–P3.

### 22.31 Can we guarantee no latent bug?

No responsible team can. The claim is evidence-bound to the documented matrix, date, commit, and environment. New evidence reopens the gate.

### 22.32 What is the single hardest release condition?

The canonical payment path must work without obstruction and communicate truthful state at every step on a small phone. If that fails, visual polish and breadth do not rescue the submission.

---

## 23. Final evidence gates

### Gate 1 — Static review

- [ ] Route graph diff reviewed.
- [ ] API/domain/database/deployment unchanged.
- [ ] All service definitions/routes map correctly.
- [ ] No forbidden claim/map/dependency.
- [ ] CSS ownership reviewed.
- [ ] `docs/DESIGN_SYSTEM.md` matches the final flat CSS files and import order; README/DEMO/SUBMISSION/FINAL_VALIDATION remain explicitly follow-up only.
- [ ] Linter/typecheck clean for changed files.

### Gate 2 — Automated behavior

- [ ] Existing unit/integration suites pass.
- [ ] Canonical recovery E2E passes.
- [ ] Packet fallback E2E passes.
- [ ] Generic request E2E passes.
- [ ] Route matrix passes.
- [ ] Accessibility automation passes.
- [ ] Geometry assertions pass.
- [ ] Visual suite passes against newly approved baseline.
- [ ] Performance budget passes.

### Gate 3 — Manual route/state review

- [ ] Every checkbox in sections 9 and 10 has runtime evidence.
- [ ] No skip remains unexplained.
- [ ] Browser console has no relevant error/warning.
- [ ] Network failures were tested safely.

### Gate 4 — Accessibility manual review

- [ ] Keyboard.
- [ ] Screen reader.
- [ ] Zoom/reflow/text spacing.
- [ ] Reduced motion.
- [ ] Forced colors.
- [ ] Touch/virtual keyboard.

### Gate 5 — Judge rehearsal

- [ ] 60-second story completed twice.
- [ ] Three-minute story completed twice.
- [ ] Packet fallback completed once.
- [ ] Broad capabilities shown without derailing story.
- [ ] Honest answers rehearsed.

### Gate 6 — Defect query

- [ ] Open issue search returns zero P0, P1, and P2 UI defects.
- [ ] No undisclosed known issue, P0–P2 TODO, skipped required state, or unreviewed visual diff remains.
- [ ] Every optional P3 defect is disclosed, owned, and separated from the no-P0–P2 claim.
- [ ] A1 list contains illustration/motion/refinement enhancements only; no P0–P3 defect is parked there.
- [ ] Product owner, UI reviewer, accessibility reviewer, and demo owner agree on the same commit.

---

## 24. Sign-off record

```text
FINAL UI COMMIT:
BUILD/DEPLOYMENT ID:
DATE:

Preservation gate: PASS / FAIL
Known P0 ledger: 0 open / ___ open
Known P1 ledger: 0 open / ___ open
Known P2 ledger: 0 open / ___ open
Known P3 ledger: ___ disclosed optional / ___ undisclosed
Route/state matrix: PASS / FAIL
Responsive matrix: PASS / FAIL
Accessibility automated: PASS / FAIL
Accessibility manual: PASS / FAIL
Visual baseline manifest: PASS / FAIL
Performance: PASS / FAIL
Canonical judge flow: PASS / FAIL
Fallback judge flow: PASS / FAIL
Broad-capability proof: PASS / FAIL
Honesty review: PASS / FAIL

Open A1 enhancements:
- ...

Evidence location:
Reviewer(s):
Final decision: RELEASE / HOLD
Allowed claim:
```

If any required field is blank, any required gate fails, any P0/P1/P2 remains, or any P3 is undisclosed, the decision is **HOLD** and the defined “no known UI bugs” wording must not be used.

---

## 25. Final release statement

The remaster is done only when the UI is:

- behavior-preserving;
- payment-recovery-led;
- broad in capability;
- list-first and honest about coverage;
- free of known clipping, overlap, obscured focus, inaccessible controls, and core dead ends;
- complete across loading, empty, error, success, invalid, stale, and runtime-failure states;
- verified across the supported responsive/accessibility matrix;
- backed by fresh commit-bound evidence; and
- truthful about synthetic data, mocked systems, AI, SMS, payment, eKYC, and filing.

Anything less is progress, not Definition of Done.

