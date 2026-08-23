# Final Product Architecture

**Research/access date:** 2026-08-23 IST  
**Product type:** independent synthetic PM-KISAN public-service redesign demonstrator.

## Product proposition

The product helps a user understand PM-KISAN service concepts through a coherent, source-grounded, accessible mock experience. It demonstrates how registration, status, prerequisites, corrections, grievance, beneficiary-list hierarchy, and high-impact exit/refund services could be organized.

It is not:

- official;
- connected to PM-KISAN;
- a real status/eligibility checker;
- an Aadhaar/eKYC service;
- a grievance/refund/surrender/correction submission system;
- a beneficiary database;
- a government login.

## Primary users

- Farmer learning a process through synthetic scenarios
- Family/trusted helper supporting a farmer
- Assisted-service worker viewing public preparation guidance
- Designer/developer/reviewer evaluating a service redesign
- Content steward reviewing source/freshness behavior

No role receives access to real citizen or government data.

## Top-level information architecture

### `/`

- current dated scheme/installment context;
- four primary intents;
- popular help topics;
- transparent synthetic boundary;
- no giant carousel or media-heavy hero.

### `/status`

- synthetic case picker;
- installment answer;
- prerequisite gates;
- payment timeline;
- actor/action guidance;
- safe evidence trace.

### `/registration`

- preparation;
- synthetic application walkthrough;
- mock review;
- separate track-registration timeline.

### `/corrections`

- intent-led correction router;
- self-registration, missing information, mobile, name, land/location, bank/payment, unknown branches.

### `/ekyc`

- OTP, biometric CSC, and face-app method comparison;
- 12-language official note links;
- no eKYC action.

### `/grievance`

- help/query/grievance/appeal explanation;
- synthetic packet;
- mock lifecycle;
- no live filing.

### `/beneficiary-information`

- fictional State→District→Sub-District→Block→Village hierarchy;
- aggregate-only output;
- 2D and list/table views.

### `/refund-surrender`

- recovery vs voluntary refund vs surrender vs revocation decision guide;
- consequence preview;
- mock history.

### `/help`

- task/topic answers;
- glossary;
- actor finder;
- deterministic search;
- escalation guidance.

### `/sources`

- approved source library;
- filters, evidence class, dates, status, jurisdiction, limitations.

### `/about`

- research method;
- synthetic/mock boundary;
- privacy/accessibility;
- known gaps;
- no-official-endorsement statement.

## Navigation

Primary:

- Home
- Check status
- Registration
- Fix details
- Get help

Secondary “All services” menu:

- eKYC
- Grievance
- Beneficiary information
- Refund/surrender
- Sources
- About

On mobile, use a compact header and visible menu; do not hide safety/about access behind multiple levels.

## Frontend layers

### Application shell

- route/layout;
- prototype disclosure;
- navigation, breadcrumbs, language;
- error boundary;
- offline/mock status.

### Design system

Tokens and components from [15_DESIGN_SYSTEM_RECOMMENDATION.md](15_DESIGN_SYSTEM_RECOMMENDATION.md).

### Feature modules

- home/service discovery
- status/payment
- registration/tracking
- corrections
- eKYC guide
- grievance/packet
- hierarchy
- refund/surrender
- help/sources
- safe AI explanation

### State ownership

Server/mock backend owns:

- case and fixture state;
- deterministic rules;
- mock transitions;
- packet versions;
- source registry;
- audit events.

Client owns:

- open/closed presentation state;
- selected view (diagram/list);
- language/view preferences;
- unsaved synthetic form values before validation.

## Backend layers

### API boundary

Product-owned `/demo` and `/sources` routes only.

### Safety gate

- request-label enforcement;
- real-data pattern block;
- live-action intent block;
- no arbitrary upload;
- disclosure acknowledgement where relevant.

### Fixture repository

- immutable fixture definitions;
- versioned seed/reset;
- clearly fictional labels;
- no realistic identifiers.

### Rules engine

- deterministic normalized states;
- correction routing;
- actor ownership;
- wait/act logic;
- allowed mock transitions;
- source and limitation references.

### Mock adapters

Defined in [19_MOCK_BACKEND_REQUIREMENTS.md](19_MOCK_BACKEND_REQUIREMENTS.md); none have live clients.

### Source registry

- canonical metadata;
- approved summaries;
- authority/freshness/conflict information;
- read-only retrieval.

### Optional AI adapter

- downstream of rules and retrieval;
- structured outputs;
- no mutation tools;
- validator and deterministic fallback.

### Audit ledger

- append-only mock events;
- source/rule/model versions;
- safety blocks;
- hashes, not raw unsafe content.

## Request flow

### Status example

`select fixture → safety/disclosure → load normalized status → deterministic rules → render answer/tasks → optional AI explanation → user self-report → separate mock event → render audit history`

### Grievance example

`select synthetic issue → deterministic route → packet schema → optional AI draft → validator → user review → mock grievance event → mock status/appeal timeline`

### Source answer example

`search/filter → approved source retrieval → deterministic result → optional summary → citation/limitation display`

## Data model boundaries

Allowed:

- fixture/case/task/packet/source/rule/event aliases;
- status enums;
- broad fictional scenario metadata;
- reviewed content and translations;
- payload hashes.

Prohibited:

- personal identity/contact/location;
- Aadhaar/authentication;
- bank/payment identifiers;
- government credentials;
- beneficiary rows;
- real documents/images;
- official request/response payloads.

## Content architecture

Three layers:

1. **Canonical meaning:** source-backed English meaning record.
2. **Reviewed presentation:** plain language and approved translations.
3. **Source evidence:** link, publisher, dates, class, status, limitation.

Product copy cannot be generated solely at runtime. High-impact instructions require reviewed content.

## AI architecture

Use cases and controls are defined in [13_AI_OPPORTUNITY.md](13_AI_OPPORTUNITY.md). The decisive rule is:

> Rules decide; AI explains.

The product must support an `AI_DISABLED` mode with identical workflows and deterministic copy.

## Visual architecture

- original semantic HTML;
- small CSS/SVG 2D diagrams;
- list/table equivalence;
- no map tiles/boundaries;
- no 3D;
- restrained motion;
- reduced-motion support;
- no copied official assets.

## Accessibility architecture

- WCAG 2.2 AA target;
- GIGW/UX4G-informed patterns;
- automated and manual test suite;
- semantic forms/headings/landmarks;
- focus management and error summary;
- text alternatives and transcripts;
- 320/360px reflow;
- 200% zoom;
- language metadata;
- no CAPTCHA/OTP simulation.

## Security and privacy architecture

- default deny outbound network;
- strict allowlist for static/source links versus runtime adapter targets;
- CSP and safe external-link handling;
- no secrets or government credentials;
- rate limit even mock mutations;
- input size limits;
- no arbitrary HTML/Markdown rendering;
- no raw free-text analytics;
- source content treated as untrusted data;
- build scan for official branding and prohibited strings/config.

## Deployment modes

### Local/static demo

Recommended for first build:

- bundled fixtures and source metadata;
- local/mock API or in-process service;
- no external dependencies except optional AI provider behind a disabled-by-default adapter;
- reset on demand.

### Hosted demo

If deployed:

- same synthetic-only behavior;
- no persistence of user-entered data;
- AI optional and redacted;
- outbound host policy;
- visible environment banner;
- audit/health page contains no secrets.

There is no “production official integration” mode in this architecture.

## Nonfunctional priorities

- first content fast on constrained mobile;
- deterministic behavior and fixture reproducibility;
- keyboard/screen-reader completeness;
- source traceability;
- no official-call possibility;
- graceful AI/media failure;
- editorial freshness and broken-link visibility;
- simple testable modules over platform complexity.

## Architecture decisions

- No real database is required for P0; deterministic fixture store is sufficient.
- No map or geospatial system.
- No 3D runtime.
- No real SMS/voice; accessible text patterns are primary.
- No authentication because all data is public/synthetic.
- No operator role that resembles government access.
- No upload in P0.
- No browser automation against official pages in the app.

## Definition of done

- P0 journeys run end to end with fixtures.
- P1 capability awareness is represented.
- Every official-adjacent action is visibly mock/context only.
- Network tests prove no live government access.
- AI-off, list-only, reduced-motion, keyboard-only, and 360px modes pass.
- Sources and gaps are inspectable from every recommendation.
