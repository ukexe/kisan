# Public website redesign specification

## Decision and scope

Redesign the active `/` public website so a first-time visitor can:

1. understand PM-KISAN;
2. see what Kisan Sahayak redesigns;
3. try a safe recovery example;
4. receive concrete actor-owned actions within the first 60 seconds;
5. understand the role and limits of AI;
6. discover the broader service catalog;
7. trust the prototype’s synthetic and non-official boundaries;
8. enter the complete authenticated synthetic trial.

This is a frontend information-architecture, composition, content, and visual redesign. Keep React, the active router, `PORTAL_SERVICES`, local deterministic routing, existing login handoff, theme/language contexts, illustrations, and current API boundaries. Do not propose a stack, backend, database, authentication, model, SMS-provider, or deployment change.

## Canonical constraints

- Defect severity uses only **P0, P1, P2, and P3**: P0 blocks a safe/truthful first journey; P1 materially impairs completion or trust; P2 is a significant usability/consistency defect; P3 is minor polish.
- The global responsive bases are **48rem, 64rem, and 80rem**. Canonical containers are **30rem** narrow, **42rem** reading/workflow, and **60rem** wide. **320 px is the mandatory stress viewport.** Older pixel values below are current-state evidence only.
- Presentation titles, descriptions, CTA labels, and localization may change; beneficiary/public display copy must keep Coverage Explorer wording truthful. `PORTAL_SERVICES` IDs, category enums, paths, priorities, source/status values, and existing match phrases are frozen. Localized/search aliases may be additive without replacing canonical phrases or changing classification outputs.
- The public trial may present reviewed static copy for an existing `routeServiceLocally` result. It must not add intent, safety, sensitive-data, eligibility, or recovery classification; change phrase matching; call a new endpoint; or mutate data.
- Motion is static at rest. Only causal menu, focus, submit, result, disclosure, tab, success, or error feedback may use **130ms / 210ms / 360ms**.
- Final route-owned assets and loading rules come from `07_ILLUSTRATION_ASSET_PLAN.md`.

## Active implementation baseline

The active home route renders `PublicServiceHub`, not `PublicSite`.

Evidence:

- `apps/web/src/App.tsx:L5` imports `PublicServiceHub`.
- `apps/web/src/App.tsx:L102-L105` mounts `<PublicServiceHub />` at `/`.
- `PublicSite.tsx` is not mounted by the active router.

All implementation and acceptance work in this specification targets:

- `apps/web/src/pages/PublicServiceHub.tsx`;
- its existing shared components;
- the active global design-system layer.

Do not redesign only the dormant `PublicSite.tsx` and assume the public route changed.

## Current section order

The active page currently renders:

1. public navigation;
2. service-search hero;
3. top-task service grid;
4. PM-KISAN snapshot;
5. important updates;
6. bare-status versus redesigned-status comparison;
7. SMS story with live mirror;
8. Help links;
9. Trust section;
10. final CTA;
11. footer.

Evidence:

- hero: `apps/web/src/pages/PublicServiceHub.tsx:L165-L310`;
- top tasks: `L312-L366`;
- snapshot: `L368-L455`;
- updates: `L457-L480`;
- comparison: `L482-L550`;
- SMS: `L552-L578`;
- Help: `L580-L617`;
- Trust: `L619-L656`;
- final CTA/footer: `L658-L725`.

## Current problems, causes, evidence, and severity

### P0 — the first interaction routes to a service but does not deliver recovery

The hero takes natural text, runs `routeServiceLocally`, and shows “You said → Kisan Sahayak understands → Taking you to.” The result is a destination, not a recovery plan. To see the complete service, the visitor must go through reviewer login.

Root cause and evidence:

- local route match and delayed state: `apps/web/src/pages/PublicServiceHub.tsx:L93-L112`;
- route-only result composition: `apps/web/src/pages/PublicServiceHub.tsx:L212-L252`;
- CTA navigates to `/login`: `apps/web/src/pages/PublicServiceHub.tsx:L105-L110`.

The redesign must show concrete safe actions for the canonical missing-payment example directly in the hero, before login.

### P0 — the first concrete recovery action appears after broad discovery

The page shows the six-card service grid before the synthetic payment snapshot and its “What to do first” action.

Evidence:

- service grid precedes snapshot at `apps/web/src/pages/PublicServiceHub.tsx:L312-L368`;
- first eKYC/bank next-action summary appears at `L442-L452`.

Broad discovery is valuable and must remain, but the canonical recovery result must move into the first-screen trial so the core product is experienced within 60 seconds.

### P1 — the active page does not plainly explain PM-KISAN before showcasing a synthetic status

The active hero says the product helps with PM-KISAN tasks, then jumps to services and a synthetic ₹2,000 installment. It does not first state the scheme’s basic ₹6,000/year, three-installment structure or that eligibility/verification are official matters.

Evidence:

- active hero description: `apps/web/src/pages/PublicServiceHub.tsx:L166-L193`;
- active snapshot starts with a latest synthetic installment: `L368-L453`.
- A concise PM-KISAN explanation exists only in dormant `PublicSite.tsx:L174-L187`.

The remaster needs a short, sourced PM-KISAN explainer on the active page.

### P1 — redesign, AI, SMS, and trust are explained too late and in fragments

The “See the difference” redesign explanation starts after services, snapshot, and updates. AI appears as one SMS bullet and one trust card rather than a clear authority model.

Evidence:

- redesign comparison: `apps/web/src/pages/PublicServiceHub.tsx:L482-L550`;
- AI SMS bullet: `L561-L569`;
- AI trust card: `L640-L644`.

The page must explain the redesign thesis and AI/rules split as dedicated, scannable sections.

### P1 — the public SMS section exposes reviewer-oriented transport diagnostics

The active page embeds the full `LiveSmsMirror`, which can show provider labels, event stages, stale-feed status, exact timestamps, and allowlist implementation details.

Evidence:

- public embed: `apps/web/src/pages/PublicServiceHub.tsx:L552-L578`;
- diagnostic mirror content: `apps/web/src/components/LiveSmsMirror.tsx:L45-L65`, `L117-L175`, and `L206-L239`.

The public page should show a compact conversation and recovery handoff, not an event console.

### P1 — the trial CTA wording describes reviewer access rather than citizen value

Most service cards and trial actions go to `/login`. The final CTA says a fresh isolated account will open, which is accurate but does not explain what the visitor will accomplish.

Evidence:

- service cards route via login state: `apps/web/src/pages/PublicServiceHub.tsx:L327-L355`;
- final CTA: `L658-L668`.

Keep reviewer access, but frame the CTA around the synthetic task and explain the login boundary adjacent to it.

### P2 — broad discovery is limited to six services while the full catalog is hidden behind a generic button

The primary list contains payment, registration, mobile update, grievance, beneficiary discovery, and Help. Manage Benefits, eKYC, name/missing details, SMS, resources, contacts, and PM-KMY are behind “View all.”

Evidence: `apps/web/src/pages/PublicServiceHub.tsx:L42-L49` and `L319-L364`.

The redesign must retain a concise top-task area and add an expandable or categorized all-services directory on the public page without turning the hero into a portal menu.

### P2 — the current page repeats similar promises without a single narrative

“Next step visible,” the comparison, recovery-style SMS, Help without dead ends, and Trust each restate clarity/action. The page is feature-rich but longer than necessary because sections do not have sharply distinct jobs.

Evidence: current section order above.

### P2 — interaction delay is decorative

The hero waits 320 ms unless reduced motion is enabled.

Evidence: `apps/web/src/pages/PublicServiceHub.tsx:L93-L102`.

Do not fake AI thinking. A deterministic public preview should respond immediately or use a brief non-blocking state tied to actual computation.

### P2 — current tests lock headings and sections rather than the 60-second outcome

The public tests assert the current hero, comparison heading, login handoff, theme persistence, visual baseline, and performance budgets. They do not assert that a visitor gets a recovery plan above the fold.

Evidence:

- public route behavior: `tests/e2e/public-site.spec.ts:L3-L58`;
- visual baseline: `tests/e2e/visual.spec.ts:L13-L38`;
- performance budgets: `tests/e2e/performance.spec.ts:L92-L97`.

## Exact target section order

The redesigned page order is fixed:

0. Global public header
1. Hero + 60-second Recovery Trial
2. PM-KISAN in plain language
3. The recovery answer: two actor-owned actions
4. Explore PM-KISAN services
5. What the redesign changes
6. How Kisan Sahayak works
7. AI understands; rules decide
8. SMS as an access channel
9. Source-dated updates and resources
10. Trust, safety, and prototype boundaries
11. Complete synthetic trial CTA
12. Public footer

Do not insert unrelated promotional sections between 1 and 4. Recovery value comes first; broad discovery follows immediately after the canonical answer is understood.

### Compact band grouping

Keep the 13 numbered concepts and their heading/anchor order, but render them in four compact visual bands:

1. **Flagship recovery band — sections 0–3:** identity, problem input, existing payment-status match, actor-owned recovery proof, and concise PM-KISAN context.
2. **Discovery and method band — sections 4–6:** service catalog, redesign comparison, and plain-language workflow.
3. **Authority and access band — sections 7–9:** AI/rules limits, SMS continuity, and source-dated resources.
4. **Trust and conversion band — sections 10–12:** boundaries, complete-trial CTA, and footer.

Band wrappers may share background and spacing, but every numbered concept keeps its own semantic heading, purpose, content, interaction, CTA, mobile, animation, and asset contract.

### Measurable density and scroll budget

- After one canonical submit, the problem summary, existing payment-status match, both actor-owned actions, synthetic boundary, and full-trial CTA must end within the first **two viewport heights**: no lower than 1,136 CSS px from the top at 320×568 and no lower than 1,688 CSS px at 390×844.
- At 390×844, sections 0–11 in their default compact/collapsed state must fit within **eight viewport heights** (6,752 CSS px) before the footer; at 320×568 they must fit within **twelve viewport heights** (6,816 CSS px).
- The hero occupies at most 1.75 viewport heights after result expansion; each later numbered concept defaults to at most one viewport height. Longer evidence/detail lives in user-opened disclosures.
- Above-the-fold art cannot push the trial form or first result below the budget. In the first viewport, eagerly load only `brand-mark` and `service-guide`.
- Density is tested with English, Hindi, and Hinglish at default text size and with the 320 px stress width; the height budget never justifies clipping, fixed-height text, or inaccessible truncation.

## 0. Global public header

### PURPOSE

Provide identity, language/theme controls, direct section navigation, and one trial entry without competing with the hero.

### CONTENT

- Kisan Sahayak brand;
- “Independent prototype” descriptor;
- links: Try recovery, PM-KISAN, Services, How it works, Trust;
- language;
- theme;
- primary trial link.

### VISUAL

Compact sticky translucent surface with clear border. No government seal, flag motif, ministry lockup, or official portal mimicry.

### INTERACTION

- Desktop navigation remains visible.
- Mobile menu traps focus while open, closes on Escape, and restores focus.
- Hash navigation focuses the target heading through the existing route-focus/hash behavior.

The current menu already handles Escape and first-link focus at `apps/web/src/pages/PublicServiceHub.tsx:L76-L91`; preserve it.

### CTA

“Open full synthetic trial” → `/login`.

### MOBILE

Brand, language, theme, and menu fit at 320 px. Menu opens as a vertical panel, not a horizontal overflow rail.

### ANIMATION

Header is static at rest. A user-opened menu may use a 210ms causal fade/slide and closes in 130ms; reduced motion is immediate.

### ASSET

Final `brand-mark`, language control, theme control, and Lucide menu/close icons.

## 1. Hero + 60-second Recovery Trial

### PURPOSE

Deliver the core value before the visitor must learn the site, scroll through services, or authenticate.

Success definition: from page load, a visitor can use one example or type one short sentence and see concrete recovery actions within 60 seconds. The automated path should take one action and complete in under one second after input submission.

### CONTENT

Eyebrow:

`INDEPENDENT · SYNTHETIC PM-KISAN PROTOTYPE`

Headline:

“Tell us what happened. Get the next action.”

Supporting copy:

“Describe a PM-KISAN problem in English, हिन्दी, or Hinglish. Kisan Sahayak turns the safe, synthetic example into a clear recovery plan.”

Visible safety line:

“Do not enter Aadhaar, PAN, bank, phone, OTP, PIN, password, or real PM-KISAN details.”

Trial input label:

“What went wrong?”

Default example:

“PM Kisan ka paisa nahi aaya”

Example choices:

- Payment nahi aayi
- Mobile number change karna hai
- Naya registration

Result states:

- idle/example ready;
- understanding;
- existing payment-status match with reviewed static recovery preview;
- non-payment service destination;
- no match/guided Help;
- empty input.

### VISUAL

Two-column desktop hero:

- left: headline and trial;
- right: evolving citizen message → understanding → result scene.

When payment intent is recognized, the right side becomes two compact action cards:

1. complete/verify eKYC through the documented channel;
2. ask the bank to verify DBT/NPCI mapping.

Do not show an abstract illustration after a result is ready if the action cards are more useful.

### INTERACTION

- Use the existing deterministic local service catalog for routing.
- For the existing canonical payment phrase match, use reviewed static public-preview actions already present elsewhere in the frontend; do not change phrase matching, add classification, call private APIs, or fabricate live status.
- Submission updates an atomic polite status.
- No artificial 320 ms delay.
- Changing the text resets the result only after the user edits, not on incidental focus.
- The persistent safety warning and bounded input remain visible, but this plan does not add sensitive-data classification or a new blocked-input branch.
- The result includes “This checked a synthetic example, not your record.”

### CTA

Payment result:

- primary: “Open the complete recovery trial” → `/login` with `from: "/conversation"` or `/payments`;
- secondary: “See why these actions matter” → section 3.

Non-payment result:

- “Open [matched service] in the synthetic trial” → `/login` with existing `from` and `serviceId` state.

No match:

- “Browse guided Help” → `/login` with `from: "/help"`.

### MOBILE

- Trial input, submit, result, and first action appear before decorative media.
- Input and button stack.
- Result cards stack in action order.
- Safety text remains visible; it is not collapsed.
- Hero uses no fixed minimum height that pushes results below the fold.

### ANIMATION

- The hero is static at rest. A submitted result may use one 210ms causal replace/reveal; validation error uses 130ms and expanded detail uses 360ms.
- No fake typing dots, model-thinking animation, endless pulse, or auto-scrolling carousel.
- Under reduced motion, result replaces instantly.

### ASSET

- Final `service-guide` is the only hero scene and may load eagerly; result actions are semantic HTML/CSS cards rather than swapping service art.
- Existing Lucide Search, Sparkles, ArrowRight, ShieldCheck, and actor icons.
- CSS action cards; no new image dependency.

## 2. PM-KISAN in plain language

### PURPOSE

Give enough scheme context to understand the problem Kisan Sahayak addresses.

### CONTENT

Explain:

- PM-KISAN is income support for eligible farmer families under official rules;
- the commonly described support is ₹6,000 per year in three ₹2,000 installments;
- official eligibility, exclusions, State/UT verification, eKYC, payment processing, and bank handling are outside this prototype;
- a missing installment can involve different responsible actors.

Show source date and external source link. State that Kisan Sahayak does not decide real eligibility.

### VISUAL

One concise explainer band:

- ₹6,000/year;
- 3 installments;
- ₹2,000 each;
- a simple five-stage path: record → verify → order → bank → credit.

Use text labels and numbers; do not make a dashboard of unsupported statistics.

### INTERACTION

Optional “What can hold a payment?” disclosure explains eKYC, bank mapping, State verification, and processing without opening another route.

### CTA

“View source-dated PM-KISAN guidance” → `/login` with `from: "/help"` or external official source through a clearly external link.

### MOBILE

Numbers become a vertical definition list. The five-stage path becomes a labelled list, not a horizontally scrolling diagram.

### ANIMATION

Static at rest. No count-up or entry animation; a user-opened payment-hold disclosure may use 210ms and is immediate under reduced motion.

### ASSET

Semantic HTML/CSS numbers and stage markers only; no additional scene is assigned to this public explainer. No currency photography or official emblems.

## 3. The recovery answer: two actor-owned actions

### PURPOSE

Show that the product is not merely a status finder; it tells the citizen who can act, where to go, what to ask, what to carry, and what happens next.

### CONTENT

Action 1:

- title: “Complete or verify eKYC”
- responsible: citizen + documented CSC/official route
- where: documented official channel
- ask: “Please help me verify the PM-KISAN eKYC step.”
- do not share in this prototype: identity numbers, OTP, PIN, password
- next: return and run a separate synthetic recheck.

Action 2:

- title: “Ask the bank to verify DBT/NPCI mapping”
- responsible: bank
- where: the citizen’s bank outside the prototype
- ask: “Please verify the DBT seeding and NPCI mapper status.”
- carry: only bank-requested documents outside the prototype
- next: return and run a separate synthetic recheck.

Persistent note:

“Completing a real-world action and reporting it here are separate. A self-report does not change an official status.”

### VISUAL

Two ordered recovery cards with actor badges and a visible connector. The first card is “Start here”; the second is “Then.”

### INTERACTION

Each card has an accessible “Show details” disclosure for carry/safety/after. Do not let the public page mark tasks done.

### CTA

“Try these steps in the synthetic workflow” → `/login` with `from: "/conversation"`.

### MOBILE

Cards stack in order. The connector becomes a vertical line. “Start here” remains visible before the title.

### ANIMATION

Cards are static at rest. The submit-caused result group may appear in one 210ms transition; detail disclosures use 210ms. No sequential, repeated, bounce, or progress animation.

### ASSET

Final deferred `recovery-route` scene plus only the required `actor-spots`; Lucide status/arrow icons remain allowed. No bank or CSC logos.

## 4. Explore PM-KISAN services

### PURPOSE

Retain broad service discovery after the core recovery value is clear.

### CONTENT

Top tasks remain:

- payment/status and recovery;
- registration;
- update mobile/details;
- eKYC;
- grievance;
- beneficiary coverage/Help.

Add a categorized “All services” disclosure with:

- Payments
- Registration
- Profile and corrections
- Manage benefits
- Grievance
- Coverage discovery
- Help, contacts, resources, PM-KMY
- SMS access

Every service shows title, one-line purpose, and whether it is guided action, status, or information.

### VISUAL

Six top-task cards, followed by a compact categorized link list. Keep existing service-family color accents but reduce illustration height so discovery is scannable.

### INTERACTION

- Cards are ordinary links to `/login` carrying `from` and `serviceId`.
- “All services” uses a disclosure, not a modal.
- No search duplication; the hero trial remains the natural-language entry.

### CTA

“View all services in the synthetic trial” → `/login` with `from: "/services"`.

### MOBILE

Top tasks are one-column compact cards. The all-services category list is vertical and fully keyboard reachable.

### ANIMATION

Causal hover/focus feedback uses 130ms with no translation under reduced motion. No card carousel or entry animation.

### ASSET

Lucide service icons and semantic compact directory cards only. Do not load per-card legacy scenes, route-unassigned scenes, or new raster assets.

## 5. What the redesign changes

### PURPOSE

Explain the design intervention: status becomes a recovery path.

### CONTENT

Compare:

- bare result: “Failed — bank mapping mismatch”;
- redesigned result:
  - what it means;
  - responsible actor;
  - where to go;
  - what to ask;
  - what happens next;
  - safety boundary.

State the principle:

“Status → why → who → action → recheck.”

### VISUAL

One before/after comparison with equal content width. Default to the redesigned view but keep both labels visible.

### INTERACTION

Use a two-option segmented control with `aria-pressed`. Switching updates one polite result region.

### CTA

“Open a redesigned payment example” → `/login` with `from: "/payments"`.

### MOBILE

Control remains two equal buttons. Comparison stacks; no horizontal before/after slider or drag.

### ANIMATION

The comparison is static at rest. A user-selected view may replace in 210ms; no sliding wipe, and reduced motion is immediate.

### ASSET

Final deferred `recovery-route` scene where space permits, plus semantic HTML/CSS result cards.

## 6. How Kisan Sahayak works

### PURPOSE

Explain the product sequence without implementation jargon.

### CONTENT

Four steps:

1. Describe the problem.
2. Understand the intent and language.
3. Check the canonical synthetic case with deterministic rules.
4. Follow actions, self-report, and recheck.

Add a fifth boundary statement:

5. External official processing remains outside the prototype.

### VISUAL

Numbered horizontal sequence on desktop, semantic ordered list on all viewports.

### INTERACTION

No required interaction. Each step may link to the relevant deeper section by heading.

### CTA

“Start with a synthetic message” → `/login` with `from: "/conversation"`.

### MOBILE

Vertical ordered list with concise copy. No timeline connector behind text.

### ANIMATION

Static at rest. No entry or sequential reveal; a user-opened detail disclosure may use 210ms.

### ASSET

Lucide message, language/sparkles, rules/branch, checklist, and external-boundary icons.

## 7. AI understands; rules decide

### PURPOSE

Explain AI value without overstating authority or hiding deterministic behavior.

### CONTENT

Two columns:

**AI/language layer may:**

- interpret English, Hindi, and Hinglish;
- produce a concise safe summary;
- map an indirect request to an allowlisted service when configured.

**Deterministic rules/workflow always:**

- classify canonical synthetic blockers;
- choose responsible actors;
- create tasks;
- require explicit self-report and recheck;
- control escalation readiness.

**AI may never:**

- decide real eligibility;
- confirm payment;
- authenticate identity;
- change official records;
- claim an office/bank completed work;
- file a grievance.

State that the public trial uses deterministic routing and labels it honestly.

### VISUAL

Two bounded cards feeding one outcome card. Use solid arrows and plain labels, not a “magic brain.”

### INTERACTION

“See an example interpretation” disclosure shows the canonical message and safe intent, not hidden chain-of-thought.

### CTA

“Read safety and authority boundaries” → `/about-safety`.

### MOBILE

Cards stack AI first, rules second, boundary third. The reading order must not imply AI controls rules.

### ANIMATION

Static at rest with no neural-network or moving-path animation. A user-triggered explanation may highlight one step for 360ms; reduced motion is immediate.

### ASSET

Lucide Sparkles, GitBranch/ListTree, and ShieldCheck; CSS connectors.

## 8. SMS as an access channel

### PURPOSE

Show that SMS is another way into the same service/recovery context, not a separate chatbot or provider demo.

### CONTENT

Compact conversation:

- citizen: “PM Kisan ka paisa nahi aaya”
- Kisan Sahayak: safe understanding and two-action summary
- next valid reply guidance;
- English/Hindi/Hinglish support;
- consent, STOP, safety, self-report, and separate recheck boundary.

Plain channel label:

- “Simulator available”
- optionally “Live hackathon SMS available” only when truthful.

### VISUAL

Small phone/conversation card plus one recovery handoff card. Do not embed the full diagnostic `LiveSmsMirror`.

### INTERACTION

- Public preview is static or redacted/read-only.
- Optional “See another language” tabs switch reviewed copy.
- No provider refresh, stage ledger, copy-number action, or raw delivery state on the public page.

### CTA

“Try SMS in the synthetic demo” → `/login` with `from: "/sms"`.

### MOBILE

Conversation is full width with a subtle device frame. Handoff appears immediately after the service reply.

### ANIMATION

Static at rest. A user-opened SMS detail may reveal in 210ms; no fake incoming notification, sound, vibration, typing, or entry animation.

### ASSET

Final deferred `sms-bridge` scene and Lucide smartphone/message/shield icons. No carrier logo or realistic phone number.

## 9. Source-dated updates and resources

### PURPOSE

Demonstrate that guidance is dated and sourced, not generated without provenance.

### CONTENT

Show at most three items:

- one current PM-KISAN source;
- one eKYC/actionable guide;
- one known route gap or historical-source example.

Each item includes:

- title;
- why it matters;
- source/publisher;
- checked date;
- current/historical/route-gap status;
- related action.

Do not hardcode a current installment announcement without a visible source and date.

### VISUAL

Compact editorial cards, lower emphasis than recovery/services.

### INTERACTION

- Internal related action routes through `/login`.
- External source opens separately and announces that behavior.
- No auto-rotating news carousel.

### CTA

“Browse source-dated resources” → `/login` with `from: "/resources"`.

### MOBILE

One card per row. Source metadata stays visible before CTA.

### ANIMATION

Static at rest; causal focus/hover feedback uses 130ms.

### ASSET

Document/book/external-link icons only; no route-unassigned scene, copied article thumbnail, or PDF screenshot.

## 10. Trust, safety, and prototype boundaries

### PURPOSE

Resolve the visitor’s core trust questions before asking them to enter the trial.

### CONTENT

Four explicit groups:

**Real in the prototype**

- web application;
- rules/workflow;
- synthetic state changes;
- request receipts/audit;
- configured AI path;
- SMS adapters when provisioned.

**Always synthetic or mocked**

- beneficiary;
- identity;
- land;
- bank state;
- government status;
- payment outcome.

**Never claimed**

- government endorsement;
- official login;
- live PM-KISAN/bank access;
- eligibility decision;
- official grievance filing.

**Never enter**

- Aadhaar, PAN, bank details, OTP, PIN, passwords, card details, or real identifiers.

### VISUAL

Four clear cards and a strong safety banner. Use labels and icons, not red/green alone.

### INTERACTION

One disclosure for technical detail, plus link to the full safety page.

### CTA

“Read full trust and safety details” → `/about-safety`.

### MOBILE

Cards stack. “Never enter” remains expanded and appears before technical detail.

### ANIMATION

None.

### ASSET

Final deferred `safety-boundary` scene plus shield/check/user icons. No certification badge.

## 11. Complete synthetic trial CTA

### PURPOSE

Convert an informed visitor into the judged synthetic experience.

### CONTENT

Heading:

“Try the complete recovery journey.”

Copy:

“Open a fresh isolated reviewer run, send the canonical synthetic message, follow the action cards, self-report, and recheck. No government credentials or real personal data are used.”

Show a three-item expectation list:

1. open fresh synthetic run;
2. send safe example;
3. complete action → confirmation → recheck.

### VISUAL

High-contrast band with one dominant CTA and one trust link.

### INTERACTION

Primary link carries `from: "/conversation"` so login returns to the canonical trial. Secondary opens `/about-safety`.

### CTA

- Primary: “Open the complete synthetic trial”
- Secondary: “Review safety first”

### MOBILE

Both actions are full width; primary first.

### ANIMATION

No animated gradient or pulsing CTA.

### ASSET

No illustration; keep the CTA compact and inside the mobile density budget.

## 12. Public footer

### PURPOSE

Provide durable navigation, disclosure, source link, and project identity.

### CONTENT

Groups:

- Services
- Help and resources
- Trust and project

Persistent disclosure:

“Independent hackathon prototype · not an official government service · no real PM-KISAN, bank, identity, land, payment, or beneficiary data.”

### VISUAL

Simple dark footer with strong text contrast and no promotional clutter.

### INTERACTION

Internal trial links preserve intended destination. External source-code link announces new-tab behavior.

### CTA

Footer-level “Open synthetic trial,” visually secondary to section 11.

### MOBILE

One column with section headings and 44 px links.

### ANIMATION

None.

### ASSET

Final `brand-mark` with accessible HTML brand text.

## Recovery within the first 60 seconds

The first-60-seconds requirement is behavioral, not marketing copy.

### Required path

1. Visitor lands at `/`.
2. Hero trial input is visible without scrolling at 1280×720, 390×844, and the 320 px stress width.
3. A safe canonical example is prefilled or available as the first one-tap example.
4. Visitor submits once.
5. Within one second, the page shows:
   - “Payment not received”;
   - synthetic/not-real status;
   - eKYC action;
   - bank DBT/NPCI action;
   - actor for each;
   - CTA to full trial.
6. Keyboard focus or screen-reader announcement reaches the result.
7. The complete flagship problem/action/recovery proof remains inside the two-viewport density budget defined above.

### Guardrails

- No login before the public result.
- No live API dependency.
- No fake personal/payment lookup.
- No auto-submission on page load.
- No requirement to understand menus or scroll to section 3.
- Non-payment inputs still return a useful service destination.

## Public trial interaction states

### Idle

Example and safety hint visible. Submit disabled only when input is empty.

### Empty

Inline error: “Describe one PM-KISAN task or problem.” Focus remains in the input.

### Understanding

Only while actual synchronous work runs; do not enforce decorative delay.

### Payment recovery

Show the two action cards and synthetic boundary.

### Other matched service

Show match, one-sentence purpose, and trial CTA.

### No match

Show “I need a little more context,” examples, guided Help CTA, and service discovery anchor.

### Interaction error

Because routing is local, errors should be exceptional. Show a safe fallback to service discovery rather than a network retry.

## Responsive system

- The canonical responsive bases are **48rem, 64rem, and 80rem**; use **30rem**, **42rem**, and **60rem** containers for narrow, reading/workflow, and wide compositions.
- Above 80rem, use the 60rem public container and bounded two-column hero.
- Below 64rem, the hero becomes one column. The current 900/1100 px rules at `apps/web/src/design-system.css:L155` and `L4887-L4894` are implementation evidence only.
- Below 48rem, input/submit stack, service cards become one column, progress paths become lists, header tools compact, and footer becomes one column. Current 540/760 px values are evidence only.
- At the **320 px stress viewport**, typography may step down without hiding safety, actions, source status, or full CTA labels.
- No horizontal carousel is required anywhere.
- No content depends on hover.
- The two-viewport flagship proof and total-page scroll budgets are hard acceptance measurements, not suggestions.

## Theme, accessibility, and language

- Preserve the semantic light/dark roles evidenced at `apps/web/src/design-system.css:L7-L223`, with final values owned only by `apps/web/src/styles/tokens.css`.
- Preserve the visible focus style evidenced at `apps/web/src/design-system.css:L302-L306` when migrating its final state to `apps/web/src/styles/primitives.css`.
- Keep the skip link and focusable `<main>` currently present at `apps/web/src/pages/PublicServiceHub.tsx:L114-L165`.
- Every section has one heading and a unique ID matching navigation.
- Hash navigation moves focus to the heading.
- Trial input has a persistent visible label and safety description via `aria-describedby`.
- Trial result uses one atomic polite live region; errors use `role="alert"`.
- Service/action cards are ordinary links or buttons with accurate names.
- Actor and status meaning never depends only on icon/color.
- External links announce new-tab behavior.
- All bands and assets are static at rest. Causal feedback uses only 130/210/360ms; reduced motion removes movement, smooth scroll, and attention effects. Preserve behavior evidenced at `apps/web/src/design-system.css:L5604-L5625` through owning primitive states.
- Forced-colors borders, selected controls, and focus remain in final primitive states; `apps/web/src/design-system.css:L5628-L5650` is migration evidence only.
- Full public content—not only the hero—must be available in English, Hindi, and Hinglish.
- Correct language metadata in frontend implementation: current `LanguageProvider` always sets `document.documentElement.lang = "en"` at `apps/web/src/context/LanguageContext.tsx:L239-L242`.
- Preserve public metadata/indexing behavior from `apps/web/src/App.tsx:L234-L280`.

## Components, CSS, content, interactions, and assets

### Components

- Recompose the active `PublicServiceHub`.
- Add frontend-only sections/components such as `PublicRecoveryTrial`, `PmkisanExplainer`, `PublicRecoveryActions`, `ServiceDirectory`, `RedesignComparison`, `AuthorityModel`, `PublicSmsPreview`, `SourceHighlights`, and `TrustBoundary`.
- Reuse `PORTAL_SERVICES`, `routeServiceLocally`, `localized`, and existing login route-state handoff without changing catalog entries, phrase classification, or result IDs.
- Reuse `Brand`, `DisclosureBanner`, `LabelChip`, `SectionHeading`, `PrimaryLink`, `ThemeToggle`, and `LanguageToggle`; use only final route-owned illustrations from plan 07.
- Do not use the full `LiveSmsMirror` on the public page.
- Do not make dormant `PublicSite.tsx` the implementation target.

### CSS

- Migrate the existing `.portal-*` public selector families out of legacy `design-system.css`.
- Add semantic styles for the hero result, action cards, PM-KISAN explainer, authority model, service directory, source cards, and public SMS preview.
- Use the canonical 48/64/80rem responsive bases and 30/42/60rem containers; older selector thresholds remain evidence until remediated.
- Remove decorative minimum heights when they obstruct first-screen recovery.
- Put public hero, trial/results, primer, service directory, comparison, SMS preview, trust, CTA, and footer composition in `apps/web/src/styles/public.css`.
- Put shared recovery cards/embedded recovery proof in `apps/web/src/styles/recovery.css`; reusable action/card/disclosure/focus/feedback contracts in `apps/web/src/styles/primitives.css`; semantic public/service/status values only in `apps/web/src/styles/tokens.css`.
- Do not add final rules to `design-system.css`, `portal.css`, or `styles.css`; those files are legacy migration inputs, not owning modules.

### Content

Core message:

“Kisan Sahayak turns a PM-KISAN problem into an understandable, actor-owned recovery plan.”

Preferred language:

- “synthetic example,” “what this means,” “who can act,” “what to ask,” “self-report,” “recheck,” “source checked,” and “not official.”

Avoid:

- “check your real status,” “AI decides,” “instant resolution,” “guaranteed payment,” “official portal,” “government chatbot,” “live beneficiary,” and “complaint filed.”

### Interactions

- Hero trial returns public value before authentication.
- Trial outcomes are display mappings from existing `routeServiceLocally` results only; no new classification, phrase, intent, safety, eligibility, or backend behavior is introduced.
- Every authenticated CTA preserves the intended route through existing login state.
- Hash links restore focus.
- Theme and language preference persist.
- Mobile menu closes on link, backdrop, and Escape.
- No autoplay, carousel, drag interaction, or artificial processing delay.

### Asset plan

Allowed:

- final public-route assets from `07_ILLUSTRATION_ASSET_PLAN.md`: `brand-mark`, `service-guide`, deferred `recovery-route`, deferred `sms-bridge`, deferred `safety-boundary`, and only the required `actor-spots`;
- Lucide icons already in the project;
- CSS diagrams, connectors, status markers, and bars.

Not allowed:

- government logos/emblems;
- copied PM-KISAN screenshots;
- stock farmer photography;
- political maps;
- bank/carrier logos;
- realistic identity/payment documents;
- Lottie/video dependencies;
- “AI brain” imagery.

Every illustration is decorative unless it adds unique information. Dynamic labels, amounts, status, actions, and sources remain semantic HTML. The first viewport eagerly loads only `brand-mark` and `service-guide`; all named below-fold route assets defer and missing art never blocks the task.

## Translation and low-literacy ownership

- The product-content owner approves the flagship problem/action/recovery narrative, PM-KISAN explanation, authority boundaries, and source wording.
- The Hindi/Hinglish localization owner maintains complete band/section parity, density-budget fixtures, and correct page/inline language metadata.
- A low-literacy reviewer verifies that the first two mobile viewports communicate “what happened,” “who acts,” “what to ask,” “what happens next,” and “not your real record” without requiring service jargon.
- Catalog owners may approve presentation title, description, CTA, localization, and additive localized/search aliases while preserving truthful Coverage Explorer copy. IDs, category enums, paths, priorities, source/status values, and existing match phrases remain unchanged.
- These owners sign off before visual and performance QA.

## Performance requirements

Retain or improve current public budgets:

- median LCP < 2.5 s;
- CLS < 0.02;
- median INP < 200 ms;
- median TTFB < 800 ms;
- decoded CSS < 180 KB;
- decoded JS < 600 KB.

Evidence: `tests/e2e/performance.spec.ts:L76-L97`.

Additional:

- public recovery result appears within 1 s after submit;
- no new runtime animation, chart, map, image, or model dependency;
- illustration SVG remains inline/lazy only where already appropriate;
- no layout shift when trial result appears—reserve a sensible result region or use content flow below the input.

## Implementation order

1. Freeze the exact section order and public content vocabulary.
2. Build the hero public recovery trial and empty/no-match states as display mappings over unchanged local deterministic routing.
3. Move canonical eKYC/bank recovery actions into the hero result and section 3.
4. Add the sourced PM-KISAN explainer.
5. Recompose broad top tasks plus categorized all-services discovery.
6. Rebuild the redesign comparison and plain-language product sequence.
7. Add the dedicated AI/rules authority model.
8. Replace the public live diagnostic mirror with a compact citizen SMS preview.
9. Recompose source highlights and trust boundaries.
10. Rewrite trial CTA/footer route-state handoffs.
11. Add complete English/Hindi/Hinglish copy and correct language metadata.
12. Add responsive, dark, reduced-motion, forced-colors, performance, keyboard, and screen-reader treatment.
13. Update public behavior and visual tests to verify the new narrative and 60-second outcome.

## Acceptance criteria

- `/` renders `PublicServiceHub` with the exact section order in this specification.
- The 13 numbered concepts are grouped into the four compact bands without changing semantic heading/anchor order.
- The hero explains the product and exposes a safe public recovery trial without login.
- One canonical submission shows “Payment not received,” eKYC action, bank DBT/NPCI action, responsible actors, synthetic boundary, and full-trial CTA within one second.
- The flagship problem summary, existing payment-status match, two actor-owned actions, synthetic boundary, and full-trial CTA end within two viewport heights at 320×568 and 390×844 after submission.
- At 390×844, sections 0–11 fit within 6,752 CSS px before the footer in default compact state; at 320×568 they fit within 6,816 CSS px.
- No fake live record, eligibility, payment, identity, bank, land, or government lookup is implied.
- PM-KISAN is explained in plain language with ₹6,000/year, three ₹2,000 installments, source date, and authority boundary.
- The redesign principle “Status → why → who → action → recheck” is explicitly demonstrated.
- Broad service discovery remains public and covers every active catalog family.
- AI and deterministic rules have a dedicated authority section with explicit allowed/prohibited roles.
- SMS is shown as the same contextual access channel, not as a provider/event console.
- Source highlights include publisher/date/status and do not overclaim current official availability.
- Trust distinguishes real, conditional, synthetic, and never-claimed capabilities.
- Authenticated CTAs retain their intended destination through existing login route state.
- The active component, not dormant `PublicSite.tsx`, receives implementation and tests.
- All sections/interactions work in English, Hindi, and Hinglish with correct language metadata and recorded content/localization/low-literacy approval.
- Skip link, heading hierarchy, hash focus, menu focus restoration, trial announcements, external-link labels, and visible focus pass keyboard/screen-reader review.
- Light, dark, reduced-motion, and forced-colors modes preserve content and meaning.
- The page uses 30/42/60rem containers, switches composition at 48/64/80rem, and has no horizontal overflow at the 320 px stress viewport.
- Existing or tighter LCP, CLS, INP, TTFB, CSS, and JS budgets pass.
- `PORTAL_SERVICES`, `routeServiceLocally` phrases/results, and all catalog IDs/paths/categories/priorities/sources/statuses are unchanged; the public trial adds no classifier or backend behavior.
- No stack, backend, database, auth, model, SMS-provider, API, or deployment change is proposed or required.
