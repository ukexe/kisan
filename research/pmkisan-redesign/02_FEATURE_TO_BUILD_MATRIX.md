# Feature-to-Build Matrix

**Research/access date:** 2026-08-23 IST  
**Controlling rule:** every government-adjacent record and action is synthetic or mocked.

## Classification vocabulary

- **REBUILT** — retain the public purpose, implement an original synthetic equivalent.
- **REDESIGNED** — retain the capability but materially improve structure and interaction.
- **CONSOLIDATED** — combine fragmented official routes into one intent-led journey.
- **CONTEXTUALIZED** — explain the official concept/channel without performing it.
- **DEFERRED** — preserve in architecture but build after core journeys.
- **INTENTIONALLY EXCLUDED** — omit because it is official-only, unsafe, misleading, or low-value.

Priority is the implementation decision priority, including exclusions:

- **P0:** required for a safe, coherent core demo.
- **P1:** required for broad public-feature parity.
- **P2:** useful depth or later polish.

## Current capability decisions

Each line is `ID — capability — classification — priority — build decision`.

- **F01 — Homepage/scheme/installment information — REDESIGNED — P0:** intent-led home, 23rd-installment dated notice, compact scheme summary, current-source metadata, and safe-demo disclosure.
- **F02 — New farmer registration — REBUILT — P1:** synthetic preparation-and-walkthrough flow; mock validation and mock submission receipt only.
- **F03 — Know Your Status — REDESIGNED — P0:** flagship synthetic status workspace with payment timeline, prerequisites, explanation, next actor, and mock states.
- **F04 — Know Your Registration Number — CONTEXTUALIZED — P1:** “Don’t know this?” explanation and mock recovery branch; never accept a real identifier.
- **F05 — Self/CSC registration status — CONSOLIDATED — P0:** one “Track registration” timeline distinct from installment status.
- **F06 — Update mobile number — CONTEXTUALIZED — P1:** explain old-number/new-number branches and official verification; no update call.
- **F07 — Edit/update self registration — CONSOLIDATED — P1:** one correction router with “self-registration details” as a category.
- **F08 — Update missing beneficiary information — CONSOLIDATED — P1:** correction-router category with synthetic missing-field examples.
- **F09 — Raise/check grievance and appeal — REDESIGNED — P0:** synthetic grievance-preparation packet, mock tracker, status timeline, evidence checklist, and appeal explainer; no filing.
- **F10 — Beneficiary location hierarchy — REBUILT — P1:** fictional State→District→Sub-District→Block→Village hierarchy, original lightweight 2D overview, and list/table equivalent.
- **F11 — eKYC method information — REDESIGNED — P0:** compare OTP, biometric CSC, and face-app modes with prerequisites, privacy, accessibility, and source links.
- **F12 — Direct portal eKYC action — INTENTIONALLY EXCLUDED — P0:** no Aadhaar/OTP/biometric/face flow and no replacement for the broken `aadharekyc.aspx`.
- **F13 — State transfer/narrow address correction — CONTEXTUALIZED — P1:** accurately limit guidance to the recorded State/District ineligibility reason and cultivable-land proof.
- **F14 — Name correction route — CONTEXTUALIZED — P1:** explain name/identity mismatch as an unresolved correction category; do not reproduce the broken route.
- **F15 — Recovery form for ineligible farmer — CONSOLIDATED — P1:** include in “Refund or leave scheme” decision guide; no payment.
- **F16 — Single-window individual refund — CONSOLIDATED — P1:** distinguish voluntary refund from recovery notice in the same guide; mock confirmation only.
- **F17 — Voluntary surrender — CONTEXTUALIZED — P2:** consequence simulator and synthetic decision record; no official surrender.
- **F18 — Surrender revocation request — CONTEXTUALIZED — P2:** mock request with clear uncertainty and review ownership.
- **F19 — Revocation status — CONSOLIDATED — P2:** one synthetic surrender/revocation history instead of a separate route.
- **F20 — Point-of-contact search — CONTEXTUALIZED — P1:** synthetic role directory tied to issue/actor; no real official contact dataset in fixtures.
- **F21 — FAQ/guidelines/archive/circulars — REDESIGNED — P1:** searchable source library with topic, date, status, language, authority, summary, and supersession.
- **F22 — Press/leaflets/creatives/social/newsletter/videos — DEFERRED — P2:** first build a dated accessible resource index; rich galleries and embeds follow later.
- **F23 — Mobile app and KCC resources — CONTEXTUALIZED — P2:** explain external purpose and handoff; no app deep integration.
- **F24 — PM-KMY related resources — CONTEXTUALIZED — P2:** clearly separate “Related scheme,” preserve source links, and avoid eligibility blending.
- **F25 — Department/CSC/state external logins — INTENTIONALLY EXCLUDED — P0:** no login UI, credentials, role emulation, or official-looking operator surface.

## Cross-cutting capability decisions

- **X01 — Real beneficiary rows or search — INTENTIONALLY EXCLUDED — P0:** use fictional aggregate counts only.
- **X02 — Real government form submission — INTENTIONALLY EXCLUDED — P0:** mock adapters cannot call official routes.
- **X03 — CAPTCHA solving or OTP request — INTENTIONALLY EXCLUDED — P0:** represent as an external official step only.
- **X04 — Aadhaar, bank, mobile, UTR, registration, grievance, or land identifiers — INTENTIONALLY EXCLUDED — P0:** fixtures use obviously synthetic aliases, never realistic masked values.
- **X05 — Deterministic journey/routing engine — REBUILT — P0:** authoritative state transitions and next actions come from fixture rules.
- **X06 — Contextual, source-grounded AI — CONTEXTUALIZED — P1:** AI explains, translates, summarizes, and drafts from allowed sources; it cannot decide or mutate.
- **X07 — Original 2D service hierarchy — REBUILT — P1:** CSS/SVG nodes and connectors, semantic list/table equivalent, reduced-motion support.
- **X08 — Real map tiles or political-boundary assets — INTENTIONALLY EXCLUDED — P0:** no geospatial service, boundary file, or location tracking.
- **X09 — 3D scene/animation — INTENTIONALLY EXCLUDED — P0:** no WebGL, model assets, parallax landscape, or camera motion.
- **X10 — Lightweight interface motion — REDESIGNED — P1:** short state-change, progress, and hierarchy transitions with no-motion equivalent.
- **X11 — Multilingual-ready content model — REBUILT — P0:** externalized strings, language metadata, long-text layouts; ship only reviewed copy.
- **X12 — Accessibility and low-bandwidth mode — REBUILT — P0:** WCAG 2.2 AA target, semantic forms, keyboard use, text-first rendering, list alternatives, no color-only state.
- **X13 — Source/confidence trace — REBUILT — P0:** every official fact, inference, and gap can expose its evidence label and source.
- **X14 — Editorial governance — REBUILT — P1:** content owner, publication/review dates, supersession, broken-link checks, and empty-state policy.

## P0 release slice

The minimum coherent redesign is:

1. Intent-led home and service catalog.
2. Synthetic Know Your Status workspace.
3. Separate synthetic registration tracker.
4. eKYC method guide.
5. Consolidated correction router shell.
6. Grievance preparation and mock status timeline.
7. Safety gate, source trace, accessibility, language-ready content, and deterministic mock backend.
8. Explicit blocks for all real identifiers, live calls, OTP/CAPTCHA, logins, beneficiary rows, maps, and 3D.

P1 adds broad feature parity; P2 adds editorial depth and secondary journeys. See [22_SCOPE_AND_PRIORITY.md](22_SCOPE_AND_PRIORITY.md) for acceptance gates and [18_FEATURE_PARITY_MATRIX.md](18_FEATURE_PARITY_MATRIX.md) for user-visible parity.
