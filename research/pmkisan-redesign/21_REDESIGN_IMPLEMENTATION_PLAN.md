# Redesign Implementation Plan

**Research/access date:** 2026-08-23 IST  
**Scope of this file:** future implementation sequence; no application code is included in this research delivery.

## Phase 0 — Safety and repository baseline

1. Add the independent-prototype disclosure.
2. Define `SYNTHETIC`, `MOCKED`, evidence-class, and gap labels.
3. Add config that denies live government/map/identity/payment integrations.
4. Add prohibited-data and prohibited-host checks.
5. Add fixture reset and a visible demo-mode banner.
6. Add a build check for official logos/emblems/copied screenshots.

Exit gate:

- no path can accept real identifiers or call an official host;
- no government login or upload exists.

## Phase 1 — Foundations and design system

1. Implement tokens for color, type, spacing, radius, motion, focus, and semantic labels.
2. Build disclosure, header, navigation, language selector, breadcrumbs, footer.
3. Build form, error, review, source, evidence, and empty-state patterns.
4. Document keyboard, screen-reader, responsive, and reduced-motion behavior.
5. Establish English canonical copy and pseudo-locale tests.

Exit gate:

- core components pass contrast, keyboard, 360px, 200% zoom, and automated accessibility checks.

## Phase 2 — Source and content registry

1. Encode sources from [24_RESEARCH_SOURCES.md](24_RESEARCH_SOURCES.md).
2. Add evidence class, date, status, jurisdiction, language, and limitations.
3. Implement source filters and deterministic search.
4. Add current/historical/superseded/unknown states.
5. Add conflict flags for observed installment/source inconsistencies.

Exit gate:

- every displayed official fact resolves to an allowlisted source record;
- gaps cannot be rendered as facts.

## Phase 3 — Mock backend and fixtures

1. Implement domain enums and state machines.
2. Seed fixtures from [19_MOCK_BACKEND_REQUIREMENTS.md](19_MOCK_BACKEND_REQUIREMENTS.md).
3. Implement safety gate, rules engine, mock adapters, idempotency, and audit ledger.
4. Add no-outbound-network tests.
5. Add deterministic reset and replay.

Exit gate:

- all fixture transitions are valid, reproducible, and visibly mock;
- unsafe/live requests are blocked before persistence.

## Phase 4 — P0 home and service discovery

1. Build intent-led home.
2. Add directly observed 23rd-installment research snapshot with date/source.
3. Add service catalog and “what this demo can/cannot do.”
4. Add actor and topic discovery.
5. Ensure home works text-only and without JavaScript enhancements where feasible.

Exit gate:

- a new user can choose the right primary journey without knowing an official route name.

## Phase 5 — P0 status workspace

1. Implement fixture picker.
2. Build answer, installment timeline, prerequisite gates, payment path, next action, and evidence trace.
3. Support multi-blocker, processing, returned, physical-verification, exclusion, unknown, and credited fixtures.
4. Add mock task self-report and separate mock system event.
5. Add draft-packet entry.

Exit gate:

- all status audit acceptance criteria pass;
- no payment/eligibility promise appears.

## Phase 6 — P0 registration tracking and eKYC guide

1. Build registration preparation and mock flow shell.
2. Build distinct track-registration timeline.
3. Build eKYC method chooser and 12-language source index.
4. Model FarmerID as a contextual dependency, not an invented official requirement beyond observed copy.
5. Add assisted-access and no-mobile-choice content.

Exit gate:

- registration status and payment status cannot be confused;
- no Aadhaar/OTP/biometric/face interaction exists.

## Phase 7 — P0 correction and grievance

1. Build correction taxonomy/router.
2. Add narrow State/District correction guard and broken Name Correction warning.
3. Build grievance preparation packet and mock status/appeal timeline.
4. Add evidence checklist using bundled synthetic records only.
5. Add actor/POC contextual guidance.

Exit gate:

- correction route never overgeneralizes;
- packet cannot be filed or contain unsafe data.

## Phase 8 — P1 broad parity

1. Build fictional beneficiary hierarchy with list/table and optional 2D view.
2. Build refund/recovery/surrender/revocation decision guide.
3. Finish synthetic registration form/review/correction states.
4. Add source-library document/resource coverage.
5. Add contextual mobile-app, KCC, PM-KMY, and external-resource cards.

Exit gate:

- every F01–F25 parity decision is represented;
- no real map, row, payment, surrender, or official action exists.

## Phase 9 — Optional source-grounded AI

1. Implement allowlisted retrieval.
2. Add structured explanation, clarification, summary, and packet-draft contracts.
3. Validate source IDs, evidence labels, limitations, and forbidden claims.
4. Add deterministic fallback and `AI_DISABLED` tests.
5. Add safe audit metadata, not chain-of-thought.

Exit gate:

- AI cannot mutate, choose an unapproved source, or request real data;
- every P0 flow passes with AI unavailable.

## Phase 10 — P2 resources and polish

1. Add accessible media/resource cards.
2. Add transcripts/alt metadata fields and explicit empty states.
3. Add restrained 2D motion and reduced-motion parity.
4. Add secondary surrender/revocation and related-scheme depth.
5. Add editorial review workflow and link-health reporting.

Exit gate:

- no 3D, autoplay, social embed, or heavy media blocks core content.

## Phase 11 — Verification

### Functional

- fixture journey tests;
- state-transition and idempotency tests;
- source search/filter;
- mock reset/replay;
- unsafe input/refusal;
- no-live-host scan.

### Accessibility

- automated axe-equivalent checks;
- keyboard-only journeys;
- screen-reader spot checks;
- visible/unobscured focus;
- zoom/reflow;
- reduced motion;
- high contrast;
- long language/pseudo-locale;
- list equivalents.

### Content

- evidence/source/gap trace;
- broken/stale conflict tests;
- prohibited promise/official-impersonation scan;
- translation review state;
- date/number consistency checks.

### Performance

- constrained mobile/network profile;
- text-first render;
- no large hero/3D/map bundle;
- lazy nonessential media;
- layout-shift review.

## Release checklist

- `official_system_contacted` is always false.
- No government credentials, adapter, undocumented API, or scraper.
- No real or realistic identifier fixture.
- No official logo/emblem/screenshot/copied style.
- No beneficiary rows.
- No map or 3D dependency.
- No packet can be filed.
- No mock event is described as official.
- Every P0/P1 feature links to a research decision.
- Key gaps remain visible.

## Recommended build order rationale

Safety, sources, deterministic fixtures, and accessibility come before visual polish and AI. Otherwise the redesign could become a convincing interface that lacks traceability or accidentally implies official capability.
