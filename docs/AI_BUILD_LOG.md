# AI Build Log

This log records actual AI contribution. It does not claim an operation that was
not executed.

## Build environment

- AI coding environment: Cursor
- Coding agent: OpenAI-based GPT-5.6 Sol
- Repository starting state: research artifacts only; no application code
- Standalone Codex CLI: installed, but not authenticated
- Application OpenAI key: not supplied

## Contributions

### Research synthesis

- Read the build-ready specification and controlling state, failure, SMS,
  workflow, mock, database, API, fixture, test and demo artifacts.
- Reconciled the canonical `PMK-F001`–`PMK-F015` catalog.
- Preserved official/supported/synthetic/unresolved confidence distinctions.
- Chose the safe fallback for unresolved integration, timing and provider details.

### Architecture

- Designed the TypeScript package boundaries.
- Kept SMS, case and PM-KISAN-like state machines separate.
- Defined adapter ports before mock implementations.
- Chose one Worker, one React SPA and PostgreSQL through Hyperdrive.
- Added current-state projections alongside relational audit tables.

### Implementation

- Generated canonical domain constants and types.
- Implemented six deterministic fixtures.
- Implemented safety scans and config gates.
- Implemented dependency rules and actor tasks.
- Implemented mock status, eKYC, land, bank, PFMS and grievance adapters.
- Implemented template SMS parsing, session transitions and providers.
- Implemented OpenAI Responses structured-output contracts and fallback.
- Implemented Hono API, PostgreSQL and in-memory repositories.
- Built the public launch site, simulator, case workspace and dashboard.
- Added browser-run case/SMS isolation and server-secret global administration.
- Added atomic database-backed idempotency reservation and request scoping.

### Test generation

- Canonical SMS end-to-end recovery.
- All fixture and failure families.
- sensitive input and live-request blocking;
- command, Hinglish and delivery tests;
- invalid model output retry/fallback;
- adapter and API boundaries;
- PostgreSQL persistence;
- Playwright desktop/mobile launch, accessibility, recovery and packet flows.

### Debugging and improvement

- Repaired a missing Rolldown native optional binding.
- Fixed task IDs so multi-blocker re-evaluation cannot collide.
- Shortened task titles after browser review found truncated SMS copy.
- Prepared cases before packet generation after browser review found an empty
  unresolved-blocker count.
- Added public-route loading behavior after mobile review found an unnecessary
  full-screen overlay.
- Batched PostgreSQL writes after latency measurement.
- Added Hyperdrive local and deployment configuration.
- Fixed resolved-case resurrection, invalid payment finalization, SMS expiry and
  opted-out restart behavior after adversarial review.
- Removed public SMS-session enumeration and bounded request streams.

### UX review

- Validated public and application routes with accessibility snapshots.
- Added axe checks with no serious violations on desktop, Pixel 5 and 360 px.
- Tested 360 px/mobile and desktop layouts.
- Verified no horizontal overflow.
- Ran the complete synthetic payment flow through the UI.
- Verified draft packet view/copy/download controls and unfiled label.
- Verified the deployed canonical SMS flow and packet fallback end to end.

### Security and release review

- Added synthetic-only source/config gate.
- Scanned active source for live government URLs and credentials.
- Added content security and browser hardening headers.
- Ran production dependency audit and license inventory.
- Verified `.env` remains ignored and model/database secrets remain server-side.
- Protected global reset/seed with a Cloudflare secret and left the hosted
  database at six pristine fixtures with zero SMS sessions.
- Deployed and smoke-tested
  `https://kisan-sahayak.ukexe06.workers.dev`.

### Documentation

- README
- architecture
- demo runbook
- security model
- mock integration map
- development guide
- hackathon compliance

## Standalone Codex CLI status

Command attempted:

```bash
codex -q "Perform a read-only release review ..."
```

Observed result:

```text
Missing OpenAI API key.
```

No review output was generated and no file was changed by the CLI.

To complete a rubric that specifically requires standalone Codex:

1. provide an authorized `OPENAI_API_KEY` through the secure environment;
2. rerun the read-only release review;
3. record the date, model, prompt, findings and resulting fixes here;
4. do not send any real citizen or government data.

## Application model path

The application supports `OPENAI_API_KEY` server-side. In the no-key build:

- deterministic parsing handles canonical intent;
- deterministic explanation handles status copy;
- deterministic field extraction handles synthetic text evidence;
- tests inject schema-valid and schema-invalid fake Responses API payloads.

The UI truthfully reports `DETERMINISTIC FALLBACK` unless a validated live model
response was used.

## Consumer-first transformation — 2026-08-22

An OpenAI-based coding agent in Cursor:

- audited the existing repository and research/planning dossier;
- implemented signed synthetic reviewer sessions and server-side run isolation;
- changed diagnosis so the first citizen message causes the synthetic workflow;
- separated `YES` self-report from `CHECK` mocked recheck;
- connected accepted AI intent classifications to bounded deterministic routing;
- prevented OpenAI calls for control commands;
- reduced persisted freeform SMS input to safe summaries;
- gated escalation packets and entered the synthetic grievance-ready lifecycle;
- redesigned the public site and mobile consumer recovery journey;
- added desktop, Pixel-class, 360px, 375px, 390px and 412px browser coverage;
- debugged accessibility contrast, mobile navigation and canonical workflow tests.

No `OPENAI_API_KEY` was available in the local or deployed environment during
this transformation. The application model path remains implemented and tested
with structured test doubles. The final live deployment therefore uses the
reviewed deterministic fallback unless an authorized key is added and verified.

The standalone Codex CLI is installed. A successful authenticated Codex review
must not be claimed unless a later entry records the command and findings.

## Consumer + live-transport second pass — 2026-08-23

The Cursor coding agent:

- re-audited backend, frontend, tests, deployment and prior transformation plans;
- researched current Sinch, Twilio, Exotel, MSG91, Plivo, Infobip, Gupshup and
  TRAI/DLT evidence;
- corrected the recommendation to Sinch's India Extended Short Code rather than
  an inbound-only long number;
- removed hardcoded/prefilled frontend login credentials and browser session
  restoration;
- made natural-language intent visible without exposing chain-of-thought;
- added Hindi-script and contextual task-completion handling;
- kept self-report and deterministic recheck separate;
- added a selected Sinch provider adapter, raw-body HMAC verification,
  timestamp/nonce replay checks, one-phone allowlisting, idempotency and delivery
  callbacks;
- added a redacted polling feed and live recovery projection;
- replaced the duplicate static landing page and legacy global CSS with one
  responsive React public-service experience and semantic light/dark themes;
- removed citizen-facing audit/internal IDs and simplified recovery cards;
- expanded unit/API/browser/accessibility/performance coverage.

No real SMS number/account or OpenAI key was supplied. Therefore neither live
telecom nor live model execution is claimed by this entry.

## PM-KISAN citizen-experience transformation — 2026-08-23

Cursor agents completed a public, read-only PM-KISAN capability audit and created the
26 artifacts in `research/pmkisan-redesign/`. No form was submitted, CAPTCHA solved,
OTP requested, beneficiary report retrieved, authenticated government area accessed,
or undocumented API inspected.

The implementation:

- repositioned Kisan Sahayak as “PM-KISAN, redesigned around the citizen”;
- added a task-first public hub and authenticated Home, Payments, Services, Help and
  Profile navigation;
- added a run-scoped synthetic citizen projection, six installments, notifications,
  service catalog, knowledge, resources, fictional geography and contacts;
- added one audited generic request workflow for registration, corrections, grievance,
  eKYC, refund, surrender, revocation and narrow location correction;
- preserved `NOT_FILED_IN_PROTOTYPE`, synthetic-only validation and reviewer-run
  ownership in PostgreSQL migration `0004`;
- embedded the existing deterministic recovery engine in Payment Centre;
- added one-stage-at-a-time mock payment progression while retaining the canonical
  compatibility completion path;
- expanded SMS parsing and fixed templates to registration, mobile/name correction,
  beneficiary discovery, refund, surrender, location correction, POC, PM-KMY and
  resources;
- added optional bounded AI routing only after reviewed phrases and deterministic
  catalog search fail;
- short-circuited reviewed high-confidence phrases and fully deterministic status
  explanations to reduce latency and avoid unnecessary model calls;
- added a redacted live-SMS service-route projection and authenticated browser bridge;
- rejected decorative 3D and used a lazy, keyboard-operable schematic 2D map with a
  list/table equivalent;
- expanded unit, API, browser, accessibility, mobile, language, theme and performance
  validation.

AI remains non-authoritative. It can select an allowlisted service, explain structured
synthetic state, or assist bounded drafting; it cannot decide eligibility, payment,
entitlement, official action or government status. Live government integration and
live SMS remain disabled.

