# Kisan Sahayak UI Remaster — Hackathon Alignment

> **Purpose:** judge the current product and define the UI evidence needed to score well on **Problem**, **Working Build**, **Usability**, **Product Thinking**, **End-to-End Thinking**, and **Honesty**.
>
> **Position:** payment recovery is the flagship story; the broad PM-KISAN service capability set remains visible and working.

## Document navigation

- [00 — Master Plan](./00_UI_REMASTER_MASTER_PLAN.md)
- [01 — Screen-by-Screen Audit](./01_SCREEN_BY_SCREEN_AUDIT.md)
- **This document — hackathon alignment**
- [29 — Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md)

---

## 1. Evidence discipline

| Label | Meaning here |
|---|---|
| **RUNTIME-CONFIRMED** | Audit-session browser observation only. Because that session has no durable manifest/browser version, B0 must reproduce it before it can support a final-build or release claim. |
| **CODE-CONFIRMED** | Present in the active route/component/context code. |
| **VISUAL-BASELINE** | Present in a tracked screenshot whose freshness is not asserted. |
| **VERIFY-IN-BROWSER** | Must be re-run against the final commit before submission. |

The repository contains prior validation claims in `SUBMISSION.md`, `README.md`, and `FINAL_VALIDATION.md`. Those are useful context, but this plan does not silently transfer an old pass—or the audit-session runtime observations—to a future remaster commit. Final judging claims must be commit-bound and rerun.

P0–P3 are defect severities only. Release requires zero P0/P1; the operational “no known UI bugs” gate requires zero P0–P2. P3 is the optional disclosed minor-defect tier. Illustration and causal-motion enhancement work belongs to delivery package A1 and is not automatically P2/P3; a discovered visual defect retains its assessed severity.

Delivery follows `B0 → P0-A/P0-B → P0-C → F1 → F2 → S1 → R1/R2/R3/R4 → A1 → X1 → V1`. These are package IDs, not alternative severity labels.

---

## 2. Executive verdict

Kisan Sahayak has a defensible problem, a substantial working synthetic implementation, broad PM-KISAN capability coverage, and unusually explicit safety boundaries. Its strongest differentiator is not “AI for farmers” and not “a new PM-KISAN portal.” It is:

> **A recovery layer that turns a missing installment into ordered, actor-owned actions, then keeps user self-report separate from a mocked recheck and a never-filed escalation draft.**

The current UI is not yet safe to call judge-ready:

- **RUNTIME-CONFIRMED P0:** mobile bottom navigation overlaps the main SMS guided-journey CTA.
- **RUNTIME-CONFIRMED P0:** mobile bottom navigation overlaps the conversation session-start action.
- **RUNTIME-CONFIRMED P0:** route focus can scroll the persistent disclosure under the sticky app topbar.
- **CODE-CONFIRMED P0:** Hindi/Hinglish selection leaves the document language hard-coded to English.
- **CODE-CONFIRMED P0:** no render error boundary protects the routed app.
- **RUNTIME-CONFIRMED.** **CODE-CONFIRMED.** P0 product-honesty issue: a one-State, no-geometry fixture is offered as a map with a country silhouette and fabricated region shape.

These are not polish details. Under this plan’s priority rules, any clipped, overlapping, inaccessible, truth-misleading, runtime-blank, or core-journey failure blocks submission. The `RUNTIME-CONFIRMED` rows describe the audit session and must first be reproduced at B0.

### Provisional criterion judgment

| Criterion | Current provisional judgment | Why | Remaster condition for a strong judgment |
|---|---|---|---|
| Problem | **Strong** | Missing-payment recovery across eKYC, bank DBT/NPCI, State/land, and processing actors is specific and understandable. | State the problem in ten seconds, before architecture or catalog breadth. |
| Working Build | **Strong foundation; UI-gated** | Active React routes, synthetic account, requests, recovery, SMS, packet, and broad services exist. | Close all P0 UI blockers and rerun canonical/fallback journeys on final commit. |
| Usability | **Not submission-ready** | Good task primitives exist, but core mobile controls are currently covered and flagship action hierarchy is weak. | Zero P0/P1 on flagship and shell; full responsive/zoom/input evidence. |
| Product Thinking | **Strong if recovery remains the wedge** | Honest positioning against official portals/Kisan eMitra; breadth supports rather than defines the wedge. | Make recovery primary while visibly retaining all twenty services. |
| End-to-End Thinking | **Strong** | Input → routing → diagnosis → tasks → self-report → recheck → outcome/packet is modeled. | Show causal transitions in UI without exposing internal complexity first. |
| Honesty | **Strong, with one conceptual contradiction** | Synthetic/mock/not-filed boundaries are pervasive. | Remove geographic-map implication; keep live/AI/payment claims exact in every state. |

---

## 3. What the product is — and is not

### Product definition

Kisan Sahayak is an independent synthetic PM-KISAN citizen-service prototype with:

- a public task-first service hub;
- an isolated reviewer-run citizen account;
- payment status and six-installment history;
- deterministic payment blocker diagnosis;
- actor-owned recovery tasks;
- self-report followed by a separate mocked recheck;
- a synthetic payment-stage demonstration;
- a gated, never-filed query packet;
- registration and registration status;
- profile/mobile/name/missing-information corrections;
- grievance appropriateness, drafting, demo submission, and history;
- eKYC explanation and synthetic request flow;
- aggregate beneficiary coverage hierarchy;
- help, contacts, source-dated resources, and PM-KMY information;
- refund, surrender, revocation, revocation status, and narrow State/District correction;
- SMS simulator and conditional live-SMS mirror.

### What it is not

- Not an official government service.
- Not a PM-KISAN replacement.
- Not the first PM-KISAN chatbot.
- Not a live status checker.
- Not an eligibility engine.
- Not a real payment-recovery system.
- Not an Aadhaar/eKYC client.
- Not a grievance filing service.
- No valid product capability is a geographic beneficiary map; the current active pseudo-map is a P0 truth defect that must be removed.
- Not a production SMS service.
- Not a dashboard product.

### Defensible wedge

Official digital surfaces and Kisan eMitra already cover substantial PM-KISAN information and assistance. Kisan Sahayak should acknowledge that directly.

The defensible difference is the working recovery case:

```text
citizen problem
  → safe interpretation
  → deterministic blocker split
  → responsible actor
  → exact ask and checklist
  → user self-report
  → separate synthetic recheck
  → next task
  → synthetic outcome or never-filed draft
```

Do not pitch generic multilingual chat, payment status, registration, or grievance as novel on their own.

---

## 4. Criterion 1 — Problem

### Explicit judgment

**Strong and competition-relevant.** The product addresses a real public-service comprehension and coordination problem: an expected installment can be stopped by dependencies owned by different actors, while a citizen sees status fragments rather than an ordered recovery path.

### What the judge must understand

Within ten seconds:

1. PM-KISAN provides eligible farmer families recurring ₹2,000 installments.
2. When one does not arrive, the blocker may belong to eKYC, bank DBT/NPCI mapping, State/land review, or payment processing.
3. The citizen should not have to decode those systems or visit the wrong actor.
4. Kisan Sahayak converts the status into the next safe action.

### Current supporting evidence

- **CODE-CONFIRMED:** `PublicServiceHub` uses a missing-payment example and a status → action comparison.
- **CODE-CONFIRMED:** `PaymentsPage` exposes status, reason, journey, current blocker, and embedded recovery.
- **CODE-CONFIRMED:** `CaseWorkspace` gives responsible actor, where to go, exact ask, what to bring, what not to share, and expected next result.
- **CODE-CONFIRMED:** `portalCatalog.ts` distinguishes `PAYMENT_STATUS` and `PAYMENT_RECOVERY`.
- **VISUAL-BASELINE:** public and recovery screenshots show the before/after and two recovery cards; freshness unknown.

### Current weakness

The public page is long and broad. **RUNTIME-CONFIRMED:** at a 624 × 414 viewport, the page measured 10,045 px tall and the complete task control was not contained in the first viewport. The problem can be diluted by catalog, illustration, updates, SMS architecture, help, trust, and footer sections.

### UI requirement

First task viewport order:

1. “Expected ₹2,000 but it did not arrive?”
2. “The reason may belong to a different actor.”
3. “Tell us what happened” or “See the recovery path.”
4. Independent/synthetic/no-real-data disclosure.
5. Secondary “Explore all services.”

### Judge attack and answer

**Attack:** “PM-KISAN already has a portal, app, status, and chatbot.”

**Answer:** “Yes. Kisan Sahayak is not another front door. It is the recovery layer after a status becomes confusing: it orders blockers, assigns the right actor, gives the exact ask, tracks self-report separately from recheck, and prepares a factual draft only when unresolved.”

### Acceptance

- [ ] A person unfamiliar with PM-KISAN explains the problem back correctly after the first viewport.
- [ ] No architecture, AI, database, or telecom explanation precedes the citizen problem.
- [ ] No measured time/cost/visit reduction is claimed without field evidence.
- [ ] Payment recovery is specific; broad capabilities appear as supporting breadth.

---

## 5. Criterion 2 — Working Build

### Explicit judgment

**The implementation is substantially working, but the final build cannot be called judge-ready while core mobile controls are overlapped.**

### Working surfaces

**CODE-CONFIRMED**

- `App.tsx` actively routes the full citizen surface.
- `CitizenContext` loads account, service requests, knowledge, geography, contacts, and resources.
- `DemoContext` initializes/selects a case, sends messages, records self-report, runs mock rechecks, advances payment, generates packet, switches language, resets, logs in, and logs out.
- `SyntheticServiceFlow` implements details → review → mock verification → demo receipt with recoverable operation failures.
- `PaymentsPage` embeds the deterministic recovery workspace.
- `ReviewerPage` starts canonical and fallback runs without a terminal.
- `SmsSimulator` exposes actual stateful messages and commands.
- `LiveSmsMirror` truthfully branches across checking/off/live/stale/unavailable.

**RUNTIME-CONFIRMED**

- Deployed protected `/payments`, `/services`, `/beneficiaries`, `/sms`, and `/conversation` rendered in an existing reviewer session.
- The mobile drawer opened with focus containment/inert background behavior.
- The Services accessible tree exposed all twenty services.
- Beneficiary root data exposed one fictional State.

### What still blocks a “working” claim

1. A visible but click-intercepted CTA is not working.
2. A session-start button under fixed navigation is not working reliably.
3. A render exception with no error boundary can blank the application.
4. Old visual snapshots do not prove the remastered commit.
5. Read-only route rendering does not prove every mutation, retry, and fallback state.

### Required proof sequence

#### Canonical recovery

1. Open isolated reviewer run.
2. Send `PM Kisan ka paisa nahi aaya`.
3. See eKYC and bank DBT/NPCI actions separately.
4. Self-report eKYC.
5. Confirm no official state changed.
6. Run synthetic recheck.
7. See only eKYC clear.
8. Self-report/recheck bank.
9. See visible prerequisites clear.
10. Advance to a clearly synthetic outcome.

#### Packet fallback

1. Start KS-93 from `/internal/reviewer`.
2. Send `STATUS`.
3. See unresolved action.
4. Open recovery.
5. Generate packet only when ready.
6. Show copy/download and `NOT FILED`.

#### Broad working capability

Complete at least one generic service flow:

- mobile correction or registration;
- review;
- mock verification;
- save to demo;
- receipt and timeline;
- no official filing.

Then show representative read-only breadth:

- registration status;
- grievance appropriateness/history;
- eKYC channels;
- list-first Coverage Explorer;
- help/resources;
- manage benefits;
- SMS.

### Judge attack and answer

**Attack:** “The government systems are mocked, so what is actually working?”

**Answer:** “The citizen workflow is working: routing, deterministic diagnosis, task ordering, state separation, request review, idempotent demo transitions, SMS conversation, recheck logic, packet gating, receipts, and audit history. Government, bank, identity, and land systems are intentionally mocked because this independent prototype is not authorized to touch them.”

### Acceptance

- [ ] Final commit passes canonical, fallback, and one generic-request flow.
- [ ] No terminal, database editor, API client, or devtools is required.
- [ ] Every demonstrated button changes the visible state it promises.
- [ ] Failure/retry is demonstrated for one safe flow.
- [ ] All fixed-layer P0s are closed.
- [ ] Final runtime evidence is recorded; old screenshots are not substituted.

---

## 6. Criterion 3 — Usability

### Explicit judgment

**Current UI has strong primitives and copy, but is not submission-ready because confirmed mobile overlaps block core actions.**

### Strengths

- **CODE-CONFIRMED:** visible labels, error summaries, native inputs, progress steps, skip links, route focus, drawer focus trap, reduced-motion CSS, forced-colors rules, theme/language selectors, and non-color statuses exist.
- **CODE-CONFIRMED:** recovery cards answer actor, location/channel, ask, carry, safety, and next outcome.
- **CODE-CONFIRMED:** generic flows preserve answers across review and operation failure.
- **RUNTIME-CONFIRMED:** 390 px documents had no horizontal overflow on sampled pages.

### Why that is insufficient

No horizontal overflow did not prevent:

- `/sms` CTA intersection with bottom navigation;
- `/conversation` session-start intersection with bottom navigation;
- disclosure obstruction under sticky topbar.

Automated accessibility also does not prove:

- visible focus;
- correct document language;
- zoom/reflow;
- fixed-layer geometry;
- touch target separation;
- virtual-keyboard behavior;
- understandable status hierarchy.

### Required usability hierarchy

Every screen:

1. task;
2. answer/status;
3. act or wait;
4. primary action;
5. supporting details;
6. source/prototype boundary.

Every recovery action:

1. what;
2. why;
3. who;
4. where;
5. exact ask;
6. what to bring;
7. what not to share;
8. self-report;
9. separate recheck;
10. what happens next.

### Key remaster changes

- Compact service headers so art does not push action below the fold.
- Enforce payment order: status → reason → action → current recovery → journey/history.
- Reserve fixed-nav space globally.
- Move recovery output above phone chrome after message interpretation.
- Correct document language.
- Replace map with list-first Coverage Explorer.
- Add runtime error recovery.
- Normalize loading/empty/error/success/invalid states.
- Migrate styling to one `apps/web/src/styles/index.css` entry importing flat sibling `*.css` files for tokens/base/layout/primitives/shell/public/services/recovery/forms/support/utilities; keep the three current sheets only as the lowest transitional layer until each reaches zero use.
- Use mobile-first base plus `48rem`, `64rem`, and `80rem` breakpoints, `30rem`/`42rem`/`60rem` containers, and 320 stress through 1440+ verification.

### Judge attack and answer

**Attack:** “Would a farmer really use this long app?”

**Answer:** “The flagship interaction is short: one sentence, one current action, one exact ask, and one recheck. The broader app exists for family helpers, assisted use, and the rest of PM-KISAN tasks, but it never needs to be traversed to solve the missing-payment story.”

### Acceptance

- [ ] No P0/P1 in global shell or flagship routes.
- [ ] Zero P0/P1 for release; zero P0–P2 in the supported matrix before the defined “no known UI bugs” claim; any P3 is disclosed as optional minor-defect work.
- [ ] 320 stress plus 360/375/390/412/768/1024/1280/1440+ px, 200%/400% zoom, keyboard, touch, screen reader, reduced motion, forced colors, themes, and languages pass.
- [ ] Primary action is in the first task viewport.
- [ ] All state changes announce the result and next action.

### Low-literacy usability proof

Test five representative assisted or low-digital-literacy participants, without facilitator coaching, on the missing-payment start, current actor/action, icon-plus-text status, ₹2,000/date understanding, consent consequence, one validation/operation error, and self-report versus recheck. Each critical comprehension/task measure requires at least four of five successes. Any actor, icon, numeracy, consent, safety, or error misunderstanding fails the gate and requires revision plus retest.

The product/content owner owns canonical English meaning and glossary. Fluent Hindi and Hinglish reviewers own their respective language quality; the UI owner owns complete state coverage and language metadata. The full critical path—including action, consent, error, and success copy—must be reviewed in English, Hindi, and Hinglish; machine translation is not approval.

---

## 7. Criterion 4 — Product Thinking

### Explicit judgment

**Strong, provided the UI makes recovery the wedge and breadth the proof—not the other way around.**

### Product choices worth defending

1. **Narrow flagship:** missing installment, not “all farmer problems.”
2. **Broad practical shell:** preserve real PM-KISAN task families so the flagship sits in a credible citizen product.
3. **Rules own outcomes:** AI may interpret/explain but cannot decide entitlement or state.
4. **Self-report is not verification:** explicit separate recheck.
5. **Escalation is gated:** packet only when unresolved, never filed.
6. **No unauthorized integration:** synthetic and mocked by design.
7. **Alternate SMS channel:** same service context, not a separate chatbot.
8. **List-first coverage:** representation follows the actual data instead of adding a decorative map.

### Breadth without dilution

The judge must see—briefly and explicitly—that the build includes:

- Payments and recovery.
- Registration and status.
- Profile/mobile/name/missing-information corrections.
- Grievance guidance and demo request history.
- Beneficiary aggregate coverage hierarchy.
- eKYC guidance.
- Help, contacts, resources, and PM-KMY.
- Refund, surrender, revocation, status, and narrow location correction.
- SMS access.

The remaster must not remove these routes, hide them behind an undocumented menu, or speak as if recovery is the only implemented feature.

### Coverage Explorer decision as product thinking

Current data has one fictional State and no geometry, while the active product still renders a pseudo-map until remaster. That geographic affordance:

- adds an affordance with no geographic truth;
- suggests national coverage the fixture does not have;
- creates visual novelty without decision value;
- conflicts with research recommending an administrative hierarchy.

The product-thinking answer is a list-first Coverage Explorer with explicit fixture scope and optional non-geographic sibling comparison.

### Judge attack and answer

**Attack:** “Why build twenty services if payment recovery is the point?”

**Answer:** “The broad routes prove this is a coherent PM-KISAN citizen-service redesign, not a single scripted card. Payment recovery is the flagship because it best demonstrates the unique recovery layer. The other services reuse the same safe account, request, receipt, status, help, and source patterns.”

### Acceptance

- [ ] Services visibly shows all twenty capabilities.
- [ ] Public/Home surfaces summarize breadth without competing with the flagship CTA.
- [ ] No feature exists solely to look technically impressive.
- [ ] No new framework, 3D, map, backend, database, or deployment work enters remaster scope.
- [ ] Every product claim maps to active code or is labeled future.
- [ ] `CitizenContext`, `DemoContext`, API/polling contracts, and provider/bootstrap composition remain frozen; off-route polling and catalog splitting remain deferred, non-gating follow-ups.
- [ ] Help may additively project already-returned knowledge sections/source references in the frontend, but endpoint/payload/backend/data semantics remain unchanged and no content is fabricated.
- [ ] Catalog copy/localization/CTA may change; IDs, category enums, paths, priority, source/status, and existing match phrases remain frozen, with localized aliases additive only.

---

## 8. Criterion 5 — End-to-End Thinking

### Explicit judgment

**Strong. The core model already spans entry, state, action, recheck, and escalation. The UI must make that chain legible.**

### End-to-end chain and active owners

| Stage | UI | Existing owner | Judge-visible proof |
|---|---|---|---|
| Discover | Public/Home search | `routeServiceLocally`, citizen route API | You said → understood → destination |
| Authenticate demo | Login | `RequireReviewer`, `DemoContext.login` | Isolated synthetic run |
| Load account | Home/Payments | `CitizenContext.refreshCitizen` | Account, installments, requests |
| Start recovery | Payments/Conversation | `DemoContext.sendMessage` | Missing-payment intent |
| Diagnose | Recovery engine | deterministic rules via API | Two blockers |
| Assign | Recovery cards | `recoveryActor`, task records | Who/where/ask |
| Self-report | Card/SMS | `markTaskDone` | “Recorded from your confirmation” |
| Recheck | Card/SMS | `applyMockTask` / `CHECK` | Only applicable blocker clears |
| Progress | Payments | `advancePaymentStep` / `advancePayment` | Synthetic stages |
| Escalate | Case packet | `packetReady`, `generatePacket` | Gated draft, copy/download |
| Broader service action | Generic flow | citizen service request API | Review, verify, receipt, timeline |

### UI obligation

The judge should not need to infer that these pieces connect. The interface must show:

- causal input;
- interpretation source;
- synthetic case checked;
- ordered actions;
- self-report receipt;
- explicit recheck;
- changed remaining blocker count;
- next action;
- honest terminal state.

### Failure paths are part of end-to-end

Must show or verify:

- invalid credentials;
- account/resource load failure;
- safe input blocked;
- send failure with draft retained;
- verification failure before/after request creation;
- save failure after mock verification;
- invalid case alias;
- packet not ready;
- live feed unavailable/stale;
- render error;
- session stopped/expired.

### Judge attack and answer

**Attack:** “This works only on the happy path.”

**Answer:** “The UI distinguishes loading, validation, operation failure, stale live feed, invalid route, unresolved packet, self-report, recheck, and synthetic completion. Retries preserve state and never convert uncertainty into a success claim.”

### Acceptance

- [ ] Canonical flow shows each causal transition.
- [ ] KS-93 shows a different valid terminal path.
- [ ] One generic request shows review/verify/receipt.
- [ ] One operation failure shows safe recovery.
- [ ] Runtime exception shows an accessible fallback, not a blank screen.
- [ ] UI labels agree with persisted domain state.

---

## 9. Criterion 6 — Honesty

### Explicit judgment

**Generally strong. The map affordance and any stale evidence claim must be corrected before final submission.**

### Reality map

| Category | Honest claim |
|---|---|
| **Real in the build** | React UI, route graph, Hono API, request/recovery workflows, deterministic rules, state separation, PostgreSQL/Hyperdrive path, SMS simulator, provider boundary, packet builder, tests. |
| **Synthetic** | Citizen identity, PM-KISAN-like account, installment/payment, service requests, contacts, geography labels, evidence, messages, case outcomes. |
| **Mocked** | PM-KISAN status, eKYC reflection, bank/NPCI, State/land, PFMS/payment processing, grievance transport, generic service verification/review. |
| **Conditional** | Live SMS only when configured and runtime-confirmed for allowlisted test phones. |
| **Unavailable in current live story unless separately proven** | Live OpenAI inference; deterministic fallback remains valid. |
| **Future only** | Authorized government APIs, regulated identity, real beneficiary use, official filing, production telecom, payment integration. |

### Required point-of-risk honesty

| Risky action/state | Required adjacent copy |
|---|---|
| Login | Synthetic reviewer account, not government credentials. |
| Natural-language input | Do not enter real identifiers. |
| eKYC | No OTP, biometric, face scan, Aadhaar, or official check. |
| Self-report | Records what the user said only. |
| Recheck | Checks the synthetic fixture only. |
| Credited state | Synthetic outcome; no payment moved or guaranteed. |
| Grievance/request receipt | Saved to demo; not filed. |
| Packet | Synthetic draft; review; not filed. |
| Live SMS off/unavailable | No carrier delivery claim. |
| Resource link | External official source; Kisan Sahayak remains independent. |
| Coverage | Fictional aggregates; one-State fixture; no map/national coverage. |

### Evidence honesty

- Never call tracked screenshots fresh without a generating commit.
- Never cite old test counts as a final-remaster pass.
- Never call an untested state accessible because nearby states pass.
- Never claim live AI because an adapter exists.
- Never claim live SMS because a signed webhook architecture exists.

### Judge attack and answer

**Attack:** “If it cannot check a real account, is it misleading?”

**Answer:** “The prototype is intentionally synthetic and says so at every risky action. It demonstrates the recovery product and safety model without collecting real Aadhaar, bank, land, or payment data. A production version would require authorized integrations, consent, telecom compliance, and governance.”

### Acceptance

- [ ] No authoritative or official-looking claim.
- [ ] No map/national coverage implication.
- [ ] Every synthetic/mock/future state is labeled accurately.
- [ ] No real identifier requested or echoed.
- [ ] Baseline/test/runtime claims are commit-bound.

---

## 10. The 60-second judge story

### Setup

Use an already authenticated, fresh synthetic reviewer run so the timed story demonstrates product value rather than credential typing. Keep `/login` ready as separate access proof. Use the canonical fixture `SYNTH-PMK-001` / KS-42. Do not pre-resolve its blockers.

Tracked screenshots are forensic context only. The eight-artifact ledger and explicit missing Home/SMS/Manage/Help rows are in [01 — Screen-by-Screen Audit](./01_SCREEN_BY_SCREEN_AUDIT.md#screenshot-forensic-ledger); B0 must reproduce current evidence before judge claims.

### Script

| Time | Screen/action | Narration | What it proves |
|---:|---|---|---|
| 0–8s | Public hero or `/payments` compact entry. Show “Expected ₹2,000 but it did not arrive?” | “PM-KISAN payments can stop across eKYC, bank DBT mapping, State records, or processing. A farmer should not have to guess which office owns the next step.” | **Problem** |
| 8–17s | Enter/send `PM Kisan ka paisa nahi aaya`. | “One safe Hinglish sentence opens the same recovery service on web or SMS. AI may understand the words; rules own the decision.” | **Working Build** |
| 17–31s | Show the two ordered recovery cards. Keep first expanded. | “The build finds two separate synthetic blockers: first eKYC through an authorized channel, then bank DBT/NPCI mapping. It gives the actor, exact ask, checklist, and what never to share.” | **Usability + differentiation** |
| 31–42s | Tap “I did this,” then show “self-reported”; tap “Check again.” | “Self-report does not pretend the government confirmed anything. A separate synthetic recheck clears only that blocker.” | **End-to-End + Honesty** |
| 42–51s | Open Services for a fast full-grid/family view. | “This recovery engine sits inside a broader working PM-KISAN experience: registration and status, corrections, grievance, eKYC, aggregate coverage, resources, manage-benefit actions, and SMS—twenty guided services remain available.” | **Breadth + Product Thinking** |
| 51–60s | Return to payment/recovery boundary or show packet-not-ready/never-filed label. | “The application workflow is real; citizens, payments, and government systems are synthetic or mocked. Nothing is filed, no real payment is promised, and production would require authorization.” | **Honesty + close** |

### Visual requirements for the 60-second story

- The two blocker cards appear without a long scroll.
- The current action is fully visible at 320, 360, and 390 px.
- The self-report and recheck buttons cannot be mistaken for the same action.
- Services visibly states the total count and family breadth.
- The final boundary is readable, not a tiny footer.
- No map is shown as proof of breadth; say “aggregate Coverage Explorer.”

### What not to hide

Name the broad families in one sentence and show Services briefly. Do not imply the project only built one payment script.

### What not to lead with

- database;
- Cloudflare;
- state-machine enum names;
- AI model/vendor;
- SMS provider;
- internal reviewer run ID;
- packet JSON;
- all six fixtures;
- dead dashboards;
- map;
- visual design system.

Those are supporting answers after the idea is clear.

---

## 11. Extended three-minute proof

If judges allow more than 60 seconds:

1. **0:00–0:20 — Problem:** first-viewport story.
2. **0:20–0:45 — Discover:** natural-language route to Payment Centre.
3. **0:45–1:20 — Diagnose:** two actor-owned actions.
4. **1:20–1:55 — Act/recheck:** self-report then separate check.
5. **1:55–2:15 — Closure:** second blocker/clear/synthetic outcome.
6. **2:15–2:35 — Breadth:** twenty-service catalog and one generic receipt.
7. **2:35–2:50 — Fallback:** KS-93 gated packet, not filed.
8. **2:50–3:00 — Honesty:** real/synthetic/mocked/future.

Do not spend the extended time clicking every service. Breadth is proved by the active catalog plus one representative generic flow.

---

## 12. Judge question matrix

| Likely question | Direct answer | Screen/evidence |
|---|---|---|
| “Is this an official PM-KISAN service?” | No. Independent synthetic prototype. | Persistent disclosure, Safety page |
| “Can it recover real money?” | No. It organizes the next official action and synthetic recheck; no guarantee. | Payment/Recovery boundary |
| “Why not use Kisan eMitra?” | Kisan eMitra is official AI assistance; this prototype’s wedge is recovery case orchestration and stateful action/recheck. | Two cards + task states |
| “Why is AI needed?” | Optional safe interpretation and explanation; deterministic rules own blockers and transitions. | Interpretation source chip |
| “What works if AI is off?” | The canonical route, diagnosis, workflow, and reviewed copy. | Deterministic fallback label |
| “Are government APIs live?” | No; not authorized. Mocked by design. | Safety/Prototype boundary |
| “Is SMS live?” | Simulator by default. Live only if runtime explicitly says active for allowlisted phones. | SMS status/mirror |
| “Why so many services?” | Breadth proves a coherent PM-KISAN citizen layer; payment recovery remains the flagship differentiator. | Services count/families |
| “Why remove the map?” | One fictional State and no geometry cannot support a truthful geographic view. | Coverage Explorer scope |
| “Can a farmer use this on a small phone?” | That is a release gate, not an assumption; show final 320/360/390 evidence and keyboard/touch flow. | Final validation |
| “Was it tested for assisted or low-literacy use?” | Five representative participants; each critical actor/icon/numeracy/consent/error and task measure required at least 4/5 success in the reviewed language paths. | Signed comprehension protocol |
| “What happens on failure?” | In the final build, values/request state must remain, retry must be specific, and the newly implemented runtime boundary must replace today’s possible blank root. | Controlled failure demo after `P0-C` |
| “Was a grievance filed?” | No. Demo receipt/packet only; filing is impossible here. | Receipt/packet label |
| “Are screenshots current?” | Only the final commit-bound captures are current. Historical baselines are labeled as such. | Evidence manifest |

---

## 13. Demo DO / DON’T

| DO | DON’T |
|---|---|
| Say “synthetic blocker” and “mocked recheck.” | Say “we checked PM-KISAN” or “your payment is fixed.” |
| Show the first current action. | Scroll through six installments before explaining what to do. |
| Show Services for breadth. | Hide broad features or claim the project is only KS-42. |
| Acknowledge Kisan eMitra. | Claim first AI PM-KISAN assistant. |
| Explain that rules decide. | Let AI branding become the product. |
| Show self-report then recheck. | Collapse both into one success tap. |
| Show packet gating/not-filed. | Suggest grievance submission. |
| Use Coverage Explorer language. | Call a fabricated shape an India map. |
| Use fresh final-commit evidence. | Cite old screenshots/test counts as current. |
| Stop and use the fallback script if a live dependency fails. | Improvise a fake live-SMS or AI claim. |

---

## 14. Submission-readiness scorecard

Do not assign a numeric score without the organizer’s exact weighting. Use evidence-backed pass/hold.

| Criterion | Pass evidence required | Automatic hold |
|---|---|---|
| Problem | First-viewport comprehension test; no prior PM-KISAN knowledge required. | Judge cannot explain blocker/actor problem. |
| Working Build | Canonical + fallback + generic request on final commit. | Any demonstrated control fails or needs devtools. |
| Usability | Final DoD matrix; zero P0/P1 for release and zero P0–P2 for the defined no-known-bugs claim; disclosed P3; small-phone path; `>=4/5` low-literacy results. | Clip, overlap, inaccessible control, obscured focus, core dead end, or failed comprehension gate. |
| Product Thinking | Recovery wedge + visible twenty-service breadth + map rejection. | Looks like generic chatbot/catalog/map gimmick. |
| End-to-End | Causal input through recheck/closure plus failure path. | Prebaked output with no visible state change. |
| Honesty | Real/synthetic/mocked/future boundary and fresh evidence manifest. | Official/live/payment/filed/verified overclaim. |

Final status may be set to **submission-ready** only after [29 — Final UI Definition of Done](./29_FINAL_UI_DEFINITION_OF_DONE.md) passes in full.

