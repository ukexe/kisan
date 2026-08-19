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

