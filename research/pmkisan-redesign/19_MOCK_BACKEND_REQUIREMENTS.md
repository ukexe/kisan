# Mock Backend Requirements

**Research/access date:** 2026-08-23 IST  
**Mode:** synthetic local/demo system only.

## Non-negotiable boundary

The backend must never:

- call, scrape, poll, submit to, or authenticate with PM-KISAN or any government site;
- request CAPTCHA or OTP;
- integrate UIDAI, CSC, PFMS, NPCI, banks, State land systems, CPGRAMS, SMS gateways, map providers, app stores, or external logins;
- accept real Aadhaar, mobile, bank, UTR, registration, grievance, land, address, name, document, biometric, or face data;
- generate realistic official IDs, receipts, status pages, or messages;
- expose beneficiary rows.

Network/config tests should reject active references to official service hosts. Source URLs may exist only in read-only content metadata and must never be adapter targets.

## Runtime labels

Every response includes:

- `environment: "synthetic-demo"`
- `data_label: "SYNTHETIC"`
- `action_label: "MOCKED"` for mutations
- `official_system_contacted: false`
- `disclosure_version`
- `fixture_version`

## Core domain objects

### SyntheticCase

- non-real case alias;
- journey type;
- language preference;
- access/assistance scenario;
- current synthetic status;
- blockers;
- tasks;
- event history;
- evidence/source references;
- explicit limitations.

### SyntheticApplication

- channel: self or assisted;
- mock sections and completion flags;
- mock review state;
- mock correction requests;
- no identity/document values.

### SyntheticInstallment

- fictional period;
- fictional amount;
- mock payment state;
- optional fixture-supplied return category;
- no bank account or real UTR.

### SyntheticTask

- actor;
- action;
- preparation checklist;
- user self-report state;
- separate mock-adapter confirmation state.

### SourceRecord

Fields from [11_HELP_FAQ_GUIDELINES_AUDIT.md](11_HELP_FAQ_GUIDELINES_AUDIT.md), including evidence class, authority, dates, language, status, and limitations.

### MockPacket

- structured issue/category;
- synthetic facts;
- timeline;
- requested-action enum;
- source IDs;
- draft-only label;
- review state;
- `filed: false`.

## Deterministic state machines

### Status/payment

`STATUS_SELECTED → BLOCKERS_EXPLAINED → TASKS_READY → WAIT_OR_MOCK_ACTION → MOCK_RECHECK → MOCK_RESOLVED | MOCK_RETURNED | MOCK_REVIEW_PENDING | PACKET_READY`

### Registration

`PREPARATION → MOCK_FORM → MOCK_REVIEW → MOCK_SUBMITTED → MOCK_STATE_REVIEW → MOCK_NEEDS_CORRECTION | MOCK_APPROVED`

### Correction

`CATEGORY_SELECTED → ROUTE_EXPLAINED → PREPARATION_READY → MOCK_CHANGE_SUBMITTED → MOCK_REVIEW_PENDING → MOCK_ACCEPTED | MOCK_MORE_INFO | OFFICIAL_ROUTE_UNKNOWN`

### Grievance

`DRAFT → READY_FOR_REVIEW → SUBMITTED_IN_DEMO → ACKNOWLEDGED_IN_DEMO → UNDER_REVIEW_IN_DEMO → RESOLVED_IN_DEMO | APPEAL_AVAILABLE_IN_DEMO`

### Surrender/revocation

`CONSEQUENCE_REVIEW → MOCK_SURRENDER_REQUESTED → MOCK_SURRENDERED → MOCK_REVOCATION_REQUESTED → MOCK_REVOCATION_REVIEW → MOCK_RESTORED | MOCK_NOT_RESTORED`

These are product-owned names. Public UI must append “in this demo” where ambiguity is possible.

## Required fixtures

### STATUS-A — eKYC and bank route pending

- two independent blockers;
- separate CSC/official eKYC and bank/official tasks;
- demonstrates multi-blocker ordering.

### STATUS-B — land link pending

- generic State/UT/local actor;
- no State-specific office or document beyond generic preparation.

### STATUS-C — payment processing

- prerequisites ready;
- bank response pending;
- deterministic wait/recheck, no date promise.

### STATUS-D — payment returned, reason supplied

- fictional return category supplied by fixture;
- correction task followed by mock reprocessing.

### STATUS-E — physical verification

- temporary official-review concept;
- no eligibility decision or eKYC/bank shortcut.

### STATUS-F — credited

- includes fictional mode, bank label, non-real transaction alias, credited date, eKYC history, and message;
- demonstrates all observed result-shell concepts safely.

### REG-A — new application

- preparation, mock form, mock State review, mock approval.

### REG-B — correction requested

- registration review asks for a synthetic missing section;
- returns to mock correction and resubmission.

### GRIEVANCE-A — unresolved status

- creates a draft packet;
- mock acknowledgement/review/resolution;
- appeal branch available.

### HIERARCHY-A — beneficiary-list concept

- five fictional levels and aggregates;
- no person rows.

### EXIT-A — refund/recovery decision

- distinguishes recovery notice and voluntary refund;
- mock receipt is visibly non-official.

### EXIT-B — surrender/revocation

- consequence review and reversible mock timeline.

## Mock adapters

- `mockStatusAdapter` — returns normalized synthetic status and mock transitions.
- `mockRegistrationAdapter` — validates fixture fields and advances mock review.
- `mockCorrectionAdapter` — routes categories and records mock requests.
- `mockEkycTaskAdapter` — records self-report and separate fixture confirmation; no authentication.
- `mockPaymentAdapter` — emits processing/credited/returned/reprocessed events.
- `mockGrievanceAdapter` — creates packets and mock lifecycle events; always `filed: false`.
- `mockHierarchyAdapter` — serves fictional hierarchy/aggregate records.
- `mockExitAdapter` — models refund/surrender/revocation consequences without money/state outside the fixture.
- `sourceRegistry` — read-only allowlisted source metadata and summaries.
- `rulesEngine` — authoritative routing and transitions.
- `aiExplanationAdapter` — optional; read-only outputs validated against rules/source registry.
- `auditLedger` — append-only synthetic events and safety blocks.

## API surface

Suggested product-owned routes:

- `GET /demo/fixtures`
- `POST /demo/cases`
- `GET /demo/cases/{alias}`
- `POST /demo/cases/{alias}/explain`
- `POST /demo/cases/{alias}/tasks`
- `POST /demo/tasks/{taskAlias}/self-report`
- `POST /demo/cases/{alias}/mock-events`
- `POST /demo/applications`
- `POST /demo/applications/{alias}/mock-review`
- `POST /demo/corrections/route`
- `POST /demo/corrections/{alias}/mock-submit`
- `POST /demo/packets`
- `POST /demo/grievances/{alias}/mock-event`
- `GET /demo/hierarchy/{path}`
- `POST /demo/exit/preview`
- `GET /sources`
- `GET /sources/{sourceId}`
- `POST /safety/check`

Do not create `/live`, `/official`, `/sync`, `/verify`, `/otp`, `/aadhaar`, `/beneficiary`, or `/submit-government` endpoints.

## Mutation rules

- Every mutation requires an idempotency key.
- Same key and same payload returns the previous result.
- Same key and different payload is rejected.
- User self-report never changes an official-like prerequisite without a separate mock event.
- Mock events validate allowed from/to states.
- Fixture reset is explicit and audit logged.
- Packet `filed` is immutable `false`.
- Destructive mock states are reversible only through reset or an allowed mock revocation event.

## Safety validation

Reject before storage/logging/AI:

- identifier-like numeric sequences;
- OTP/password language;
- bank/account/IFSC combinations;
- real phone/email/address patterns;
- PM-KISAN/grievance/payment IDs;
- free-text claims of a real case;
- arbitrary files/images;
- requests to check, submit, authenticate, scrape, or contact.

Store the safety category and payload hash, not the raw value.

## Source and rule trace

Each rule output includes:

- rule ID/version;
- matched synthetic facts;
- blocker;
- actor;
- next action;
- evidence class;
- source IDs;
- limitation IDs;
- whether AI was used;
- validator result.

No hidden chain-of-thought is stored or displayed.

## Persistence

P0 may use a local/in-memory store with deterministic seed/reset if deployment is single-user. If persistent storage is used:

- schema contains no prohibited identifier columns;
- fixtures are versioned;
- audit events are append-only;
- raw free text is avoided;
- retention can be reset from the UI;
- analytics record event names/fixture aliases only.

## Error contract

Required errors:

- `SYNTHETIC_ONLY`
- `REAL_DATA_BLOCKED`
- `LIVE_ACTION_FORBIDDEN`
- `FIXTURE_NOT_FOUND`
- `INVALID_MOCK_TRANSITION`
- `DUPLICATE_IDEMPOTENCY_CONFLICT`
- `AMBIGUOUS_SYNTHETIC_STATUS`
- `SOURCE_NOT_ALLOWLISTED`
- `PACKET_UNSAFE`
- `AI_FALLBACK_USED`
- `MOCK_SERVICE_UNAVAILABLE`

Errors say that no official system was contacted and offer a safe fixture path.

## Observability

Log only:

- request/event ID;
- route;
- fixture/case alias;
- rule/source/version;
- state before/after;
- safety category;
- hash;
- latency/result.

Never log raw body text, source document content beyond IDs, or user-entered identifiers.

## Required tests

- no outbound government/map/bank/identity calls;
- no prohibited schema fields;
- all fixtures reset deterministically;
- state transitions and idempotency;
- multi-blocker status;
- self-report separation;
- unknown return reason fallback;
- physical-verification guard;
- confirmed-exclusion guard;
- packet never filed;
- hierarchy has no person rows;
- AI-off mode;
- source allowlist and evidence-label preservation;
- unsafe input blocked before persistence/model call.

## Definition of done

The backend can run every P0/P1 synthetic journey, prove every transition in an audit ledger, and pass a network/config scan showing that no government or other live service is contacted.
