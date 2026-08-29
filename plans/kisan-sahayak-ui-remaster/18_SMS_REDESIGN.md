# SMS experience redesign specification

## Decision and scope

Make SMS feel like a familiar, safe conversation—not a transport console.

The citizen experience remains phone-centered but gains enough context to explain:

- what Kisan Sahayak understood;
- what the current synthetic case needs;
- what reply is valid now;
- what changed after the last reply;
- what did **not** happen in any government, bank, identity, land, or payment system.

The presentation of provider configuration, polling state, intent source, event stages, exact transport diagnostics, and reviewer controls moves out of the citizen/public composition into the existing internal reviewer route. Their ownership, context, provider placement, refresh behavior, and cadence do not move.

This is a frontend redesign using the current `SmsSession`, state machine, message list, templates, `DemoContext`, `LiveSmsContext`, service-route bridge, and reviewer route. Do not change the stack, SMS providers, backend state machine, API, webhook, database, template engine, or delivery semantics.

## Canonical constraints

- Defect severity uses only **P0, P1, P2, and P3**: P0 blocks a safe/truthful journey; P1 materially impairs completion or trust; P2 is a significant usability/consistency defect; P3 is minor polish.
- The global responsive bases are **48rem, 64rem, and 80rem**. Canonical containers are **30rem** narrow, **42rem** reading/workflow, and **60rem** wide. **320 px is the mandatory stress viewport.** Older pixel values below are evidence only.
- The reusable citizen component is named **`SmsConversation`**.
- `DemoContext`, `LiveSmsContext`, `useLiveSmsFeed`, and `LiveSmsRouteBridge` responsibilities are frozen. `LiveSmsProvider` stays in its current provider position in `main.tsx`; the existing visible-tab polling behavior and **1,500ms cadence** stay unchanged. Diagnostics presentation may move, but provider placement and cadence may not.
- Domain SMS states, delivery states, provider values, templates, and backend transitions are frozen. Presentation titles, descriptions, CTA labels, and localization may change; catalog IDs, category enums, paths, priorities, source/status values, and existing match phrases remain frozen, while localized/search aliases may be additive.
- Motion is static at rest. Only causal send, reply, focus, disclosure, success, delivery-failure, or retry feedback may use **130ms / 210ms / 360ms**.
- Final route-owned assets come from `07_ILLUSTRATION_ASSET_PLAN.md`.

## Active routes and surfaces

The active authenticated surfaces are:

- `/sms` — SMS access landing/simulator/live-channel surface;
- `/conversation` — guided message-to-recovery experience;
- `/case/:caseAlias/sms` — focused case conversation;
- `/case/:caseAlias` and `/recovery` — recovery plan with an SMS aside;
- `/internal/reviewer` — existing reviewer-only judged-journey launcher.

Evidence: `apps/web/src/App.tsx:L75-L85` lazy-loads SMS/reviewer components and `apps/web/src/App.tsx:L125-L133` mounts the routes.

SMS also appears on the public `/` page through `LiveSmsMirror` at `apps/web/src/pages/PublicServiceHub.tsx:L552-L578`. That public use must become a citizen-safe static/live preview without provider diagnostics.

## Complete state inventory

The domain defines all SMS conversation states at `packages/domain/src/index.ts:L85-L100`:

- `KS_SMS_NEW`
- `KS_SMS_DISCLOSURE_SENT`
- `KS_SMS_AWAITING_CONSENT`
- `KS_SMS_ACTIVE`
- `KS_SMS_AWAITING_CASE_SELECTION`
- `KS_SMS_AWAITING_INTENT`
- `KS_SMS_AWAITING_CONFIRMATION`
- `KS_SMS_TASK_MARKED`
- `KS_SMS_HELP_REQUESTED`
- `KS_SMS_HANDOFF_IVR`
- `KS_SMS_STOPPED`
- `KS_SMS_EXPIRED`
- `KS_SMS_ABUSE_LOCKED`

The domain also defines all delivery states at `packages/domain/src/index.ts:L102-L113`:

- `QUEUED`
- `SUBMITTED`
- `SENT_TO_CARRIER`
- `DELIVERED`
- `FAILED`
- `UNDELIVERED`
- `BLOCKED_DLT`
- `BLOCKED_DND`
- `EXPIRED`

Live-channel UI states:

- initial check;
- simulator default/live off;
- live configured and available;
- live configured but stale;
- live endpoint unavailable with no previous success;
- last-known redacted feed;
- waiting for first allowlisted message;
- messages present;
- service route found;
- recovery actions found;
- delivery problem;
- retrying refresh.

Case/context states:

- no session;
- session started but consent pending;
- no interpreted issue;
- understood non-payment service route;
- payment issue with one or more recovery actions;
- awaiting a self-report confirmation;
- task self-reported but not rechecked;
- synthetic recheck complete;
- prerequisites clear;
- packet/reviewer follow-up available;
- stopped or expired session.

## Current problems, causes, evidence, and severity

### P0 — the UI describes only four of thirteen conversation states

The simulator footer has custom labels for awaiting confirmation, task marked, stopped, and expired. Every other domain state is shown as “Ready for a message.”

Root cause and evidence:

- incomplete conditional mapping: `apps/web/src/components/SmsSimulator.tsx:L172-L184`;
- complete state catalog: `packages/domain/src/index.ts:L85-L100`.

This makes consent, help, IVR handoff, case selection, disclosure, and abuse lock appear identical even though the valid reply differs.

### P0 — suggested replies are static instead of state-aware

The quick actions always offer:

- “PM Kisan ka paisa nahi aaya”
- “Payment nahi mila”
- “bank wala kar diya”
- “check karo”

Evidence: `apps/web/src/components/SmsSimulator.tsx:L7-L12` and `L158-L169`.

Those replies can be invalid or misleading while consent is pending, confirmation awaits YES/NO, a session is stopped, or a recheck is not ready.

### P1 — citizen and reviewer diagnostics are mixed

`LiveSmsMirror` exposes provider name, stale-feed language, exact stage timestamps, transport configuration, feed polling/retry, allowlisted-phone details, and action extraction. The citizen page status also places provider mode in the page header.

Evidence:

- provider/status string construction: `apps/web/src/pages/SmsAccessPage.tsx:L9-L32`;
- provider and feed status UI: `apps/web/src/components/LiveSmsMirror.tsx:L15-L65`;
- exact event stage ledger: `apps/web/src/components/LiveSmsMirror.tsx:L117-L175`;
- transport implementation explanation: `apps/web/src/components/LiveSmsMirror.tsx:L206-L239`.

These details are valuable to a judge/reviewer, but they compete with the citizen conversation and read like a console.

### P1 — `/sms` makes the citizen pass explanatory cards before the conversation

The route renders three feature cards and a guided-journey link before the simulator, then renders a second large live mirror panel.

Evidence: `apps/web/src/pages/SmsAccessPage.tsx:L34-L94`.

The target must put the conversation and safety disclosure first, with short context around it.

### P1 — `/conversation` still displays an implementation trace

The expanded conversation surface shows “Validated AI interpretation” versus “Deterministic language fallback” and a five-stage trace ending in “SMS reply prepared.”

Evidence: `apps/web/src/pages/AppHome.tsx:L256-L336`.

Citizens need “I understood this as…” and the next action. Model source and pipeline stages belong in reviewer diagnostics.

### P1 — live mirror and simulator duplicate the same conversation with different visual models

`/sms` displays both `SmsSimulator` and `LiveSmsMirror`, while `/conversation`, case SMS mode, and case plan render another `SmsSimulator`.

Evidence:

- `/sms`: `apps/web/src/pages/SmsAccessPage.tsx:L57-L94`;
- `/conversation`: `apps/web/src/pages/AppHome.tsx:L79-L95`;
- case surfaces: `apps/web/src/pages/CasePage.tsx:L45-L73`.

There should be one reusable citizen conversation composition with route-specific context, not multiple mental models.

### P1 — the current phone is not fully theme-aware

The phone shell, message area, bubbles, composer, and contact header use fixed light colors even in dark mode.

Evidence: `apps/web/src/design-system.css:L4489-L4568`.

A phone can remain a visually distinct device, but text/background contrast and surrounding context must adapt intentionally to theme rather than accidentally staying light.

### P2 — the whole message log is a live region

The scrollable log uses `role="log"` and `aria-live="polite"` while all messages remain in the region. New message insertion can cause verbose or repeated announcements depending on assistive technology.

Evidence: `apps/web/src/components/SmsSimulator.tsx:L92-L100`.

Keep the semantic log, but announce only the newest service reply through a separate concise live region.

### P2 — state and delivery terminology is too technical

Outbound bubbles print lowercased raw delivery enum text, such as `sent to carrier` or `blocked dlt`.

Evidence: `apps/web/src/components/SmsSimulator.tsx:L110-L130`.

Citizens need plain states such as “Sending,” “Delivered,” and “Could not deliver,” with technical details available only to reviewers.

### P2 — the current compact layout still reserves a fixed-height conversation

At 760 px and below, the message log is forced to 20 rem, while the app also has a fixed bottom navigation. This can produce a cramped viewport and push the composer/context apart.

Evidence: `apps/web/src/design-system.css:L5327-L5334`; mobile bottom navigation is fixed at `apps/web/src/design-system.css:L4947-L4962`.

### P2 — UI tests cover the canonical path but not the state matrix

The canonical browser test proves message → DONE → YES → CHECK, while route tests cover 390 px and shared polling. They do not render every SMS state or every delivery failure.

Evidence:

- canonical path: `tests/e2e/canonical-demo.spec.ts:L4-L82`;
- shared feed polling: `tests/e2e/route-matrix.spec.ts:L77-L91`;
- backend state safety is broader: `apps/api/tests/service.e2e.test.ts:L25-L289`.

## Target citizen information hierarchy

Use this hierarchy on `/sms`, `/conversation`, and focused case SMS:

1. Compact page title and channel boundary.
2. Safety/consent state.
3. Phone conversation.
4. “What is happening now” context card.
5. State-valid quick replies.
6. Recovery/service handoff.
7. Secondary explanation about simulator/live transport.

Do not put provider or event diagnostics above the conversation.

## `/sms` target composition

### Header

- Eyebrow: “SMS access”
- Title: “Message Kisan Sahayak”
- Description: “Use a normal SMS-style conversation to find a service or continue a synthetic recovery task.”
- Citizen status:
  - “Simulator ready”
  - “Live demo SMS ready”
  - “Live demo SMS temporarily unavailable”
- Persistent boundary: `SYNTHETIC CASE · NOT A GOVERNMENT SMS SERVICE`

Do not include provider brand in the main status.

### Safety strip

Show before the phone:

“Never send Aadhaar, PAN, bank account, OTP, PIN, password, card, or real PM-KISAN details.”

Include:

- what is safe: a short problem statement;
- what happens to blocked content: it is rejected before normal processing;
- `STOP` behavior;
- disclosure/consent status.

### Phone-centered stage

Desktop:

- centered phone, maximum 24–25 rem;
- adjacent context column, maximum 28 rem;
- total line length remains compact.

Mobile:

- phone first;
- context immediately below;
- composer remains visible above the app bottom navigation;
- no nested horizontal scrolling.

The phone contains only:

1. contact header;
2. conversation log;
3. state cue;
4. composer;
5. state-valid reply suggestions.

Language switch, restart, transport explanation, and recovery links live outside the device in the context column/stack.

## Conversation presentation

### Contact header

- “Kisan Sahayak”
- “Independent synthetic demo”
- channel status icon with text;
- no fake signal strength, carrier, or current clock needed.

The existing decorative 09:41 status bar at `apps/web/src/components/SmsSimulator.tsx:L75-L83` should be removed or marked purely decorative; it adds phone chrome but no product value.

### Message bubbles

- Citizen and service bubbles have clear labels available to screen readers.
- Timestamp is secondary.
- Delivery is shown only on outbound service messages.
- Blocked sensitive content is never echoed; show “Sensitive details were blocked” as the citizen-safe retained event.
- Long Unicode/Hindi text wraps.
- Links are not auto-created from arbitrary message content.
- No typing indicator that suggests a real person is present.

### Composer

- Visible label: “Write a short message.”
- Persistent hint changes by state.
- Character count appears after 120 characters and warns before 500.
- Send is disabled when the current state permits only a fixed action such as restart.
- Enter sends; Shift+Enter is not relevant for the single-line SMS field.
- Failure preserves text and gives a concise retry.

### Announcement model

- Keep `role="log"` on history with `aria-live="off"`.
- Add a separate `role="status" aria-live="polite" aria-atomic="true"` for the newest Kisan Sahayak reply and state cue.
- Do not announce timestamps or delivery diagnostics with every reply.

## State-aware reply model

Use a single frontend descriptor keyed by `KsSmsState`. It provides:

- citizen heading;
- one-sentence explanation;
- valid suggested replies/actions;
- composer enabled/disabled;
- recovery link;
- tone;
- reviewer diagnostic label.

### `KS_SMS_NEW`

- Heading: “Start safely”
- Explain that a disclosure comes first.
- Primary action: “Start synthetic conversation.”
- Composer disabled until the session exists.

### `KS_SMS_DISCLOSURE_SENT`

- Heading: “Read the demo boundary”
- Valid replies: `YES`, `NO`.
- Explain that no issue will be processed before consent.

### `KS_SMS_AWAITING_CONSENT`

- Heading: “Reply YES to continue or NO to stop”
- Suggestions: `YES`, `NO`.
- Do not suggest payment or task commands.

### `KS_SMS_ACTIVE`

- Heading: “Conversation active”
- Suggest a short problem statement, `HELP`, or `STOP`.
- If backend normally advances immediately to awaiting intent, this remains a safe display fallback.

### `KS_SMS_AWAITING_CASE_SELECTION`

- Heading: “Choose a synthetic case”
- Render only safe synthetic case aliases supplied by current context.
- Do not accept a real registration or phone identifier.
- If no selection UI is available, route to the reviewer-created canonical case and explain why.

### `KS_SMS_AWAITING_INTENT`

- Heading: “Tell us what happened”
- Contextual examples:
  - payment not received;
  - mobile/name correction;
  - registration;
  - beneficiary coverage;
  - eKYC;
  - grievance;
  - refund/surrender/location correction;
  - help/resources.
- Also offer `HELP`, `STATUS`, and `STOP`.

### `KS_SMS_AWAITING_CONFIRMATION`

- Heading: “Confirm your self-report”
- Show the exact pending synthetic task.
- Suggestions: `YES`, `NO`.
- Explain: “YES records your statement only. It does not update an official status.”
- Disable unrelated quick replies.

### `KS_SMS_TASK_MARKED`

- Heading: “Self-report recorded; recheck separately”
- Primary suggestion: `CHECK`.
- Secondary: `STATUS`, `STOP`.
- Explain that the official/synthetic external status has not changed until the explicit mock recheck.

### `KS_SMS_HELP_REQUESTED`

- Heading: “Choose an example or ask in your own words”
- Show compact service categories and `CALL`, `MENU`, `STOP`.
- Keep the conversation; do not replace it with a menu console.

### `KS_SMS_HANDOFF_IVR`

- Heading: “Voice-help handoff requested”
- Explain whether voice is only a demo surface.
- Actions: “Open voice-help information,” `MENU`, `STOP`.
- Never imply a call has started unless it has.

### `KS_SMS_STOPPED`

- Heading: “Messages stopped”
- Composer disabled.
- Primary action: “Restart SMS help.”
- Explain that restart requires consent again.
- This matches the existing backend behavior verified at `apps/api/tests/service.e2e.test.ts:L261-L275`.

### `KS_SMS_EXPIRED`

- Heading: “Session expired for safety”
- Composer disabled except for explicit restart/menu flow.
- Primary action: “Restart safely.”
- Explain that previous history remains visible and consent is required.

### `KS_SMS_ABUSE_LOCKED`

- Heading: “Messaging is temporarily unavailable”
- Composer and quick replies disabled.
- Show safe reason category without echoing abusive/sensitive content.
- Offer a non-SMS Help route and `STOP` status.
- Do not expose thresholds, internal rules, or bypass guidance.

## Intent and contextual reply behavior

State determines the available action; parsed intent determines the content.

- Payment issue: summarize active synthetic blockers and link to recovery.
- Non-payment service intent: show the matched service title and “Open this service.”
- Ambiguous: ask for one issue at a time and show 3–4 examples.
- Unknown first/second time: offer rephrasing examples.
- Third unknown/paused: explain pause and offer restart/help.
- Sensitive input: do not echo it; show safety guidance.
- Live-government request: state the authority boundary and offer the synthetic demo.
- Duplicate provider message: say no duplicate change was made.

The existing parser supports controls and service intents at `packages/sms/src/index.ts:L178-L214`, with deterministic matching at `packages/sms/src/index.ts:L225-L448`. Reuse that behavior; do not create a second frontend parser for authenticated conversation state.

## Recovery context card

Place beside/below the phone.

It shows only citizen-relevant information:

- “I understood: [intent]”
- language;
- current synthetic case status;
- current task;
- why it matters;
- next valid reply;
- service/recovery link;
- last change from the citizen’s self-report or synthetic recheck.

Move these out of citizen view:

- `OPENAI_STRUCTURED` versus deterministic source;
- confidence score;
- provider ID/name;
- webhook stage;
- polling freshness;
- event IDs;
- raw failure IDs;
- exact internal state enum.

Those details go to reviewer diagnostics.

## Citizen/reviewer diagnostic separation

### Citizen/public surfaces

May show:

- simulator or live demo;
- available/unavailable;
- sending/delivered/could-not-deliver;
- message and safe interpretation;
- next action;
- synthetic/not-official boundary.

Must not show:

- provider brand as the central status;
- allowlist internals;
- webhook authentication;
- polling cadence;
- stage timestamps;
- raw delivery enum;
- model source/confidence;
- transport event IDs.

### `/internal/reviewer`

Add a clearly separated “SMS diagnostics” section to the existing reviewer route, using data already exposed by contexts.

Show:

- mode and provider;
- configured/live/stale/unavailable;
- last successful feed time;
- exact conversation state;
- exact delivery state;
- parsed intent;
- language;
- interpretation source/confidence when present;
- stage ledger;
- service route;
- action extraction;
- refresh control;
- canonical and fallback journey launchers.

Keep all controls labelled `REVIEWER DIAGNOSTIC · SYNTHETIC`. Do not create a new public route or backend endpoint.

This is presentation recomposition only. Keep `LiveSmsProvider` where it currently wraps `DemoProvider`/`CitizenProvider` in `apps/web/src/main.tsx:L24-L30`; keep `LiveSmsContext` refresh ownership, visible-tab refresh behavior, and `POLL_INTERVAL_MS = 1_500` at `apps/web/src/context/LiveSmsContext.tsx:L12` and `L79-L93`.

### Public website

Replace the full `LiveSmsMirror` diagnostic presentation with:

- a static or current redacted two-message conversation;
- one plain “Simulator” / “Live demo available” label;
- one recovery action preview;
- CTA to `/login` with `from: "/sms"`.

No provider/stage console belongs on `/`.

## Delivery-state presentation

Map the nine exact states to four citizen groups while preserving the raw state for reviewers.

### Sending

- `QUEUED` — “Queued”
- `SUBMITTED` — “Sending”
- `SENT_TO_CARRIER` — “Sent”

### Delivered

- `DELIVERED` — “Delivered”

### Could not deliver

- `FAILED` — “Could not send”
- `UNDELIVERED` — “Not delivered”
- `EXPIRED` — “Delivery expired”

### Delivery restricted

- `BLOCKED_DLT` — “Delivery blocked by messaging registration”
- `BLOCKED_DND` — “Delivery blocked by recipient preferences”

For every non-delivery state:

- do not fabricate success;
- keep the prepared reply visible;
- show “Try again” only when safe/idempotent;
- offer the web recovery route;
- place raw state and provider response only in reviewer diagnostics.

The backend already treats delivered state monotonically at `packages/sms/src/index.ts:L503-L523`, and provider-failure tests require failed delivery rather than fake success at `apps/api/tests/service.e2e.test.ts:L349-L359`.

## Live-channel states

### Initial check

Citizen: “Checking whether live demo SMS is available. The simulator is ready.”

### Live off

Citizen: “Use the simulator. No real SMS will be sent.”

### Live ready

Citizen: show the configured public number, copy action, allowed demo-phone boundary, and one example message.

### Live stale

Citizen: “Live updates are temporarily unavailable. Showing the last redacted conversation from [time].”

### Live unavailable with no cache

Citizen: “Live demo SMS is unavailable. Continue in the simulator.”

### Waiting

Citizen: “Waiting for the first allowlisted demo message.”

The exact provider label and refresh diagnostics remain reviewer-only.

## Safety behavior

- Disclosure and consent are visible in the conversation and context card.
- `STOP` is always accepted where backend policy permits, including rate-limit handling; this is tested at `apps/api/tests/service.e2e.test.ts:L246-L259`.
- Sensitive input is blocked before normal interpretation. The UI must never echo the original blocked body.
- Display the safe retained summary used by `DemoContext`, which substitutes “Sensitive details blocked before processing” at `apps/web/src/context/DemoContext.tsx:L220-L234`.
- Never request Aadhaar, PAN, bank account, phone, OTP, PIN, password, card, land record number, or official registration number.
- Never claim a self-report changed PM-KISAN. The current templates correctly distinguish confirmation from recheck at `packages/sms/src/index.ts:L121-L141`.
- Never claim live delivery when the feed is stale or unavailable.
- Restart requires renewed consent after stop/expiry.

## Compact responsive layout

### Wide, 80rem and above

- phone + context, centered in the **60rem** container;
- phone width 22–25 rem;
- context width 24–28 rem;
- diagnostics absent from citizen view.

### Mid-width, 48rem–79.99rem

- phone remains first and centered;
- context may sit beside it only when both retain readable width;
- otherwise stack;
- recovery CTA stays within the first screen after the latest reply.
- reading/context content stays within **42rem**.

### Narrow, below 48rem

- compact header;
- safety strip;
- conversation uses the **30rem** container with a 0.75rem minimum page gutter;
- device frame reduced to a subtle 1–2 px border rather than a bulky mock phone;
- message log uses `min-height: 14rem` and `max-height: min(46dvh, 24rem)`;
- composer and state replies remain above the fixed app bottom navigation;
- quick replies wrap vertically or in two columns; no horizontal carousel;
- context sections use disclosures after the current-state summary;
- no nested page/log scroll trap.

At the **320 px stress viewport**, language and restart controls are full-width rows outside the phone. Abbreviate only secondary metadata, never reply/action labels, safety language, or delivery state.

## Theme, accessibility, and language

- Use semantic surface tokens for phone shell, header, message area, bubbles, and composer in both themes.
- Preserve clear citizen/service bubble distinction with labels in addition to alignment/color.
- Keep at least 4.5:1 contrast for body text and 3:1 for focus/large status text.
- Maintain 44 px controls through `--control-target-min` owned by `tokens.css` and enforced by `primitives.css`; `apps/web/src/design-system.css:L142` is migration evidence.
- Focus moves to the newest state heading after a submitted message only when it will not disrupt typing; screen-reader announcement occurs through the separate status region.
- Error/retry focus moves to the error summary.
- Every quick reply has an accessible name that includes its consequence when needed.
- Do not rely on phone spatial layout for reading order; DOM order is chronological.
- Conversation and route art are static at rest. Causal send/delivery/disclosure feedback uses only 130/210/360ms; reduced motion disables smooth scrolling and bubble movement.
- Forced colors preserves bubble borders, state labels, selected language, and disabled composer.
- Translate state headings, state guidance, quick replies, safety copy, delivery copy, and recovery context into English, Hindi, and Hinglish.
- Message bodies retain their detected language with a `lang` attribute.
- Correct document language metadata during frontend implementation; current language provider writes `lang="en"` for every mode at `apps/web/src/context/LanguageContext.tsx:L239-L242`.

## Components, CSS, content, interactions, and assets

### Components

- Evolve `SmsSimulator` into one reusable **`SmsConversation`**.
- Add a `smsStatePresentation` descriptor covering all thirteen states.
- Add `SmsContextCard`, `SmsSafetyStrip`, `SmsDeliveryLabel`, and `ReviewerSmsDiagnostics`.
- Reuse `DemoContext` for authenticated simulator state and `LiveSmsContext` for feed state without changing either context contract.
- Keep `LiveSmsRouteBridge` ownership and placement; simplify only its citizen-facing copy and ensure stale state remains explicit.
- Recompose `SmsAccessPage`, `AppHome`, and case SMS mode around the shared conversation.
- Add reviewer diagnostics to the existing `ReviewerPage`; do not add a route or API.

### CSS

- Replace fixed phone colors with semantic light/dark device tokens.
- Make `.sms-access-simulator` phone-first rather than a phone plus console grid.
- Add state cue, valid-reply, compact device, delivery-problem, and reviewer-diagnostic styles.
- Separate `.reviewer-sms-diagnostics` from citizen selectors.
- Remove public-site overrides that make the full live mirror look like a consumer feature.
- Put SMS/live/reviewer-diagnostic route composition in `apps/web/src/styles/support.css`.
- Put composer, quick-reply, validation, and send-state form rules in `apps/web/src/styles/forms.css`.
- Put reusable device-card, action, badge, disclosure, feedback, focus, and delivery-state contracts in `apps/web/src/styles/primitives.css`; semantic device/status values belong only in `apps/web/src/styles/tokens.css`.
- Public preview composition belongs in `apps/web/src/styles/public.css`; shared recovery handoff composition belongs in `apps/web/src/styles/recovery.css`.
- Do not add final rules to legacy `design-system.css`; its current selectors remain migration evidence only.

### Content

Preferred:

- “You said,” “I understood,” “reply,” “self-reported,” “synthetic recheck,” “simulator,” “live demo,” and “no official change.”

Avoid:

- “AI pipeline,” “webhook stage,” “provider event,” “case mutation,” “official check,” “payment confirmed,” “task verified,” and “government SMS.”

### Interactions

- Suggested replies update immediately after every session state change.
- Invalid-state suggestions are never offered.
- Send failure preserves typed text.
- A duplicate message does not repeat a case mutation.
- STOP remains easy to find but not visually confused with deleting history.
- Restart preserves history and starts renewed consent.
- Service-route handoff carries only non-sensitive intent/route context.

### Assets

- Reuse Lucide smartphone, message, shield, send, check, warning, and refresh icons.
- Use the final route-owned `sms-bridge` scene outside the phone; message content, transport status, and conversation state remain semantic HTML.
- Do not add carrier logos, DLT marks, government logos, realistic phone numbers, stock photography, or animated typing avatars.

## Translation and low-literacy ownership

- The product-content owner approves all thirteen state descriptions, nine delivery mappings, consent/safety boundaries, and handoff wording.
- The Hindi/Hinglish localization owner maintains state-valid quick replies, message `lang` metadata, and parity across simulator/live/stale/error states.
- A low-literacy reviewer verifies that every state answers “what happened,” “what can I reply,” and “what did not change” without reading provider or enum terminology.
- These owners sign off before visual QA.

## Implementation order

1. Build the complete thirteen-state frontend presentation descriptor and nine-state delivery mapping.
2. Extract one reusable `SmsConversation` component from `SmsSimulator`.
3. Make quick replies, composer guidance, and enabled state depend on the session state.
4. Add the concise live-announcement model and safety strip.
5. Recompose `/sms`, `/conversation`, and case SMS surfaces around phone + context.
6. Move only provider/model-source/stage/polling/raw-state diagnostics presentation to `/internal/reviewer`; keep provider placement, context ownership, refresh behavior, and 1,500ms cadence unchanged.
7. Replace the public full mirror with a citizen-safe preview.
8. Add live-off, live-ready, stale, unavailable, waiting, delivery-failure, and retry states.
9. Add compact mobile layout and semantic dark-theme device tokens.
10. Add full English/Hindi/Hinglish state copy and correct language metadata.
11. Add state-matrix, delivery-matrix, keyboard, screen-reader, responsive, visual, reduced-motion, and forced-colors tests.

## Acceptance criteria

- The phone conversation is the first primary interaction on `/sms`.
- Citizen surfaces look and read like a conversation, not a provider/event console.
- All thirteen `KS_SMS_*` states have distinct citizen copy, valid actions, composer behavior, and tests.
- Suggested replies are state-aware; consent only offers YES/NO, confirmation only offers YES/NO, and task-marked prioritizes CHECK.
- All nine delivery states map to honest citizen labels while raw states remain available to reviewers.
- Provider brand, stage ledger, polling freshness, raw state, model source, and confidence are removed from public/citizen primary UI and available on `/internal/reviewer`.
- Sensitive input is never echoed and safety guidance is immediate.
- Self-report and synthetic recheck remain visibly separate.
- STOP, restart/re-consent, expiry, ambiguity, unknown, duplicate, rate-limit, IVR handoff, and abuse-lock states are represented safely.
- Simulator/live/stale/unavailable/waiting states never fabricate carrier delivery.
- `/sms`, `/conversation`, and case SMS mode use the shared `SmsConversation` composition.
- `LiveSmsProvider` placement, `DemoContext`/`LiveSmsContext` contracts, `LiveSmsRouteBridge` ownership, visible-tab polling behavior, and 1,500ms cadence are unchanged.
- The public website uses a compact citizen-safe SMS preview, not the full diagnostic mirror.
- The message log announces only the newest service reply without replaying the full history.
- Send failure preserves text and offers a safe retry.
- Full English, Hindi, and Hinglish copy is present with correct language metadata on messages/page and recorded content/localization/low-literacy approval.
- Light, dark, reduced-motion, and forced-colors modes preserve contrast, state, focus, and disabled behavior.
- The route uses 30/42/60rem containers, switches composition at 48/64/80rem, and at the 320 px stress viewport keeps the composer, newest reply, current state, and valid next action visible without horizontal overflow or collision with mobile navigation.
- No stack, backend state machine, provider, webhook, API, database, or template-engine change is proposed or required.
