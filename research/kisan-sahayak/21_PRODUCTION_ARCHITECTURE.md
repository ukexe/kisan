# Production Architecture

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file defines a production-grade reference architecture for Kisan Sahayak while preserving the current prototype boundary. The hackathon build uses only `SYNTHETIC` data and `MOCKED` adapters. Any real government, Aadhaar, bank, PFMS, NPCI, land-record, SMS government gateway, or grievance integration is `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` only.

## Architecture Modes

| mode | label | allowed data | allowed adapters | intended use |
|---|---|---|---|---|
| Hackathon demo | `SYNTHETIC` / `MOCKED` | Synthetic fixtures only. | Mock adapters only. | Build and demo safely. |
| Controlled pilot | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | Only data explicitly authorized for pilot. | Officially authorized adapters only. | Requires legal/security/partner approval. |
| Public production | `FUTURE / AUTHORIZED PRODUCTION INTEGRATION` | Real user data only with lawful basis, consent, retention and deletion controls. | Official integrations, no scraping. | Not supported by current research alone. |

## Reference System Diagram

```mermaid
flowchart TD
    Web[Web / Assisted UI] --> Gateway[API Gateway]
    Sms[SMS / IVR Channel] --> Gateway
    Gateway --> Auth[Auth, Consent, Disclosure]
    Auth --> Safety[Safety and Redaction Gate]
    Safety --> CaseSvc[Case Service]
    CaseSvc --> Rules[Rules and Evidence Engine]
    Rules --> TaskSvc[Task Ledger]
    Rules --> Packet[Packet Builder]
    CaseSvc --> PmkSM[PMK_LIFECYCLE Machine]
    CaseSvc --> CaseSM[KS_CASE Machine]
    Sms --> SmsSM[KS_SMS Machine]
    TaskSvc --> Notify[Notification Decision Service]
    Notify --> SmsAdapter[SMS Adapter]
    CaseSvc --> AdapterRouter[Adapter Router]
    AdapterRouter --> MockAdapters[MOCKED Adapters]
    AdapterRouter -. future only .-> FutureGov[FUTURE Authorized Official Adapters]
    CaseSvc --> EventStore[(Event / Audit Store)]
    Rules --> RulesStore[(Rules and Source Registry)]
    CaseSvc --> CaseDb[(PostgreSQL Case DB)]
    Packet --> ObjectStore[(Synthetic / Redacted Object Store)]
    Gateway --> Observability[Logs, Metrics, Traces]
```

## Core Services

| service | responsibility | prototype mode | production notes |
|---|---|---|---|
| API Gateway | Request routing, auth/session, rate limits, idempotency headers. | Local/demo gateway. | Add WAF, auth provider, tenant separation if public. |
| Consent and Disclosure Service | Records disclosure acceptance, opt-in, STOP/HELP, review-required states. | Required for all cases. | Required before any real data or external action. |
| Safety and Redaction Gate | Blocks Aadhaar/bank/OTP/phone/PM-KISAN/land/grievance identifiers before storage or AI. | Mandatory. | Must be independently tested and monitored. |
| Case Service | Owns `KS_CASE_*`, case dashboard, case/task/packet relationships. | Synthetic cases. | Real cases require privacy, retention, access controls. |
| PMK Lifecycle Machine | Owns synthetic `PMK_LIFECYCLE_*` state transitions. | Synthetic fixture events. | Future official adapter events only after authorization. |
| SMS Conversation Machine | Owns `KS_SMS_*` session state, parser, STOP/HELP/CALL, delivery ledger. | Simulator or team allowlist. | DLT/legal review, template registry, consent, provider verification. |
| Rules and Evidence Engine | Maps normalized statuses to `PMK-F###`, actors, tasks, confidence and citations. | Deterministic, source-bound rules. | Versioned rules with reviewer workflow. |
| Task Ledger | Actor-routed tasks and self-reported completion. | User-marked only. | Must never convert user self-report into official confirmation. |
| Packet Builder | Drafts grievance/query packets from safe facts. | Draft-only, not filed. | Future submission requires explicit review and official integration. |
| Adapter Router | Enforces adapter labels and no-live boundary. | Routes only to mock adapters. | Routes to authorized adapters only when configured and legally approved. |
| Event / Audit Store | Append-only workflow, safety, adapter, AI, SMS events. | Mandatory. | Tamper-evident storage and retention policy. |
| Notification Service | Template selection, reminder schedules, SMS/IVR decisions. | Simulator/allowlist. | DLT templates, suppression, DND handling, fallback. |
| AI Orchestration | Explains statuses, drafts packets, translates reviewed content. | Redacted/synthetic inputs only. | No raw sensitive IDs in prompts; human review for high-risk outputs. |

## Data Flow: Synthetic Diagnosis

```mermaid
sequenceDiagram
    participant U as User
    participant API as API
    participant SG as Safety Gate
    participant FX as Mock Fixture
    participant RE as Rules Engine
    participant CS as Case Service
    participant TL as Task Ledger
    participant AU as Audit

    U->>API: Create synthetic case from SYNTH-PMK-001
    API->>SG: Validate synthetic label and disclosure
    SG-->>API: Pass
    API->>FX: mockPmkisanStatus.getStatus
    FX-->>API: Synthetic status
    API->>RE: Diagnose status_hash
    RE-->>CS: BLOCKER_CLASSIFIED PMK-F001 + PMK-F003
    CS->>TL: Create eKYC and bank/NPCI tasks
    CS->>AU: Append events, rule refs, idempotency keys
    API-->>U: Actor-routed action plan
```

## Data Flow: Future Authorized Integration

This flow is hypothetical. It must not be implemented in the hackathon prototype.

```mermaid
sequenceDiagram
    participant U as User
    participant API as Kisan Sahayak
    participant Consent as Consent Service
    participant Router as Adapter Router
    participant Official as Authorized Official Adapter
    participant Audit as Audit Store

    U->>Consent: Explicit consent and official-channel disclosure
    Consent-->>API: Consent token and scope
    API->>Router: Request authorized status using scope
    Router->>Official: Call approved API only
    Official-->>Router: Official response
    Router->>Audit: Store adapter call, scope, idempotency key
    Router-->>API: Normalized status with source provenance
    API-->>U: Explanation with official/future label
```

Requirements before this flow exists:

- Written authorization from relevant department/platform.
- User consent with scope, purpose, retention, revocation, and audit.
- Security review, data protection impact review, and incident response plan.
- No scraping, CAPTCHA bypass, credential sharing, or user impersonation.
- Strict idempotency for any external submission.

## Deployment Architecture

### Hackathon Deployment

| component | recommended deployment |
|---|---|
| Web/API | Single app deployment or small API service behind HTTPS. |
| Database | Managed PostgreSQL or local Docker Postgres with seed fixtures. |
| Queue | Optional lightweight queue for SMS simulator and delayed events. |
| Object store | Local/static assets or managed bucket for synthetic watermarked assets only. |
| SMS | In-app simulator; optional allowlisted provider route if compliant. |
| Observability | Structured logs, request IDs, local dashboard or managed error tracking. |

Hackathon must not require DLT, Mobile Seva, PM-KISAN, UIDAI, bank, PFMS, NPCI, or CPGRAMS access.

### Production Deployment

| layer | recommendation |
|---|---|
| Edge | CDN/WAF/TLS termination; block automated abuse. |
| API | Containerized stateless API with autoscaling. |
| Workers | Queue consumers for adapters, packets, notifications, and webhook processing. |
| Database | Managed PostgreSQL with PITR, encryption, backups, read replica if needed. |
| Cache/queue | Redis-compatible queue for idempotent jobs and webhook retries. |
| Object store | Encrypted object storage for authorized/redacted assets, lifecycle rules. |
| Secrets | Managed secret store; no secrets in repo/env dumps. |
| Observability | OpenTelemetry traces, metrics, logs, alerting, audit event export. |
| Analytics | Privacy-preserving product metrics, no raw sensitive data. |

## Data Stores

| store | data | retention posture |
|---|---|---|
| PostgreSQL | Cases, synthetic records, tasks, events, rule evaluations, SMS ledgers. | Prototype retains synthetic data; production needs retention policy. |
| Event/Audit table | Append-only workflow events and adapter calls. | Tamper-evident production storage recommended. |
| Object storage | Synthetic screenshots, redacted evidence summaries, packet artifacts. | Store synthetic only in demo; production requires encryption and deletion. |
| Cache/queue | Idempotency locks, scheduled reminders, webhook jobs. | Short TTL except job audit pointer. |
| Metrics backend | Counts, latency, failures, safety blocks. | No payloads or identifiers. |

## Authorized Adapter Architecture

Every adapter uses a common port:

```text
AdapterRequest
  adapter_id
  adapter_label: MOCKED | FUTURE_AUTHORIZED_PLACEHOLDER
  operation
  case_id
  consent_scope_id
  idempotency_key
  request_payload_hash
  redaction_status

AdapterResponse
  adapter_id
  adapter_label
  status
  normalized_payload
  source_provenance
  event_type
  retry_policy
  error_code
```

### Future PM-KISAN Adapter

Label: `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`

Potential functions:

- Retrieve authorized status.
- Retrieve authorized payment/status events.
- Submit authorized query only after user review.

Requirements:

- Department-approved channel.
- No portal scraping or screen automation.
- No user credential collection.
- Full audit trail and idempotency.
- Clear official/non-official user copy based on partnership terms.

### Future UIDAI/eKYC Adapter

Label: `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`

Potential functions:

- Redirect or initiate authorized eKYC flow only within UIDAI-regulated ecosystem.
- Receive status callback if formally authorized.

Requirements:

- AUA/KUA/ASA ecosystem onboarding as applicable.
- Explicit consent and alternatives.
- No raw Aadhaar in prompts/logs.
- Authentication logs per regulation.
- Device and biometric/face handling only through compliant channels.

Prototype position: no eKYC adapter exists beyond `mockEkyc`.

### Future Bank/NPCI/PFMS Adapter

Label: `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`

Potential functions:

- Confirm DBT readiness/status through authorized bank/scheme rails.
- Receive payment failure/reprocessing status if scheme-authorized.

Requirements:

- Bank/scheme/PFMS authorization.
- Consent and lawful purpose.
- No direct NPCI mapper edit by Kisan Sahayak.
- No claim that PFMS updates NPCI mapper.
- Reconciliation and dispute controls.

### Future Land-Record Adapter

Label: `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`

Potential functions:

- Confirm land-seeding status through official state API.
- Retrieve allowed land-verification status.

Requirements:

- State/UT-specific agreement.
- Jurisdiction-specific data minimization.
- No legal eligibility decision by Kisan Sahayak.
- State-specific workflow labels and translations.

### Future Grievance Adapter

Label: `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`

Potential functions:

- Submit PM-KISAN query or CPGRAMS grievance after user review.
- Receive official receipt and status callbacks.

Requirements:

- Official API authorization.
- Explicit submit confirmation.
- Idempotency key per external submission.
- Receipt storage and appeal/closure handling.
- No automatic filing from AI output.

### Future SMS/Mobile Seva Adapter

Label: `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`

Potential functions:

- Send service reminders/checklists using approved templates.
- Process inbound replies or IVR choices.

Requirements:

- Legal message classification.
- DLT entity/header/template setup or official Mobile Seva authorization.
- STOP/START/HELP, suppression, rate limits.
- Template-only outbound messages.
- Shared-phone privacy controls.

## Queues And Async Jobs

| queue | jobs | idempotency |
|---|---|---|
| `workflow-events` | Apply state transitions and side effects. | `event_id` and semantic idempotency key. |
| `adapter-calls` | Mock/future adapter requests. | `adapter_id + operation + case_id + idempotency_key`. |
| `notifications` | SMS/IVR reminders and delivery callbacks. | `case_id + phone_hash + template_id + action_id + date_bucket`. |
| `packet-generation` | Draft packet creation. | `case_id + evidence_hash + packet_template_version + rule_version`. |
| `redaction-review` | Optional review of blocked/redacted input. | `payload_hash`. |

Dead-letter queues:

- Required for adapter failures.
- Required for SMS provider callback parsing.
- Required for packet generation errors.
- Never retry live official submissions without idempotency and explicit policy.

## Observability

### Metrics

| metric | labels | purpose |
|---|---|---|
| `ks_api_requests_total` | `endpoint`, `status`, `error_code` | API health. |
| `ks_api_latency_ms` | `endpoint` | Performance. |
| `ks_safety_blocks_total` | `category`, `channel` | Privacy and misuse monitoring. |
| `ks_rule_evaluations_total` | `rule_id`, `result`, `confidence` | Rule coverage and ambiguity. |
| `ks_case_state_transitions_total` | `from_state`, `to_state`, `event_type` | Workflow correctness. |
| `ks_failure_classifications_total` | `failure_id`, `actor_id` | Scenario/failure distribution. |
| `ks_mock_adapter_calls_total` | `adapter_id`, `result` | Adapter health. |
| `ks_idempotency_replays_total` | `operation` | Duplicate control. |
| `ks_packet_drafts_total` | `failure_id` | Packet generation. |
| `ks_sms_messages_total` | `direction`, `delivery_state`, `template_id` | SMS behavior. |
| `ks_sms_sensitive_blocks_total` | `category` | SMS safety. |

### Logs

Structured logs must include:

- request ID,
- case ID,
- endpoint,
- event type,
- state machine,
- actor ID,
- failure IDs,
- adapter ID,
- data label,
- redaction status,
- idempotency key hash,
- error code.

Logs must not include raw identifiers, raw SMS bodies, raw uploaded document text, OTPs, bank details, or official status screenshots.

### Traces

Trace spans:

- `api.request`,
- `safety.scan`,
- `fixture.load`,
- `rules.evaluate`,
- `case.transition`,
- `task.create`,
- `adapter.mock_call`,
- `packet.draft`,
- `sms.parse`,
- `sms.delivery_callback`.

## Alerts

| alert | threshold idea | action |
|---|---|---|
| Safety blocks spike | Sudden increase in `KS_ERR_REAL_IDENTIFIER_BLOCKED`. | Review UX prompts; users may be entering real data. |
| Live integration attempt | Any `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`. | Confirm no hidden integration path exists. |
| Unknown rule spike | High `KS_ERR_STATUS_AMBIGUOUS`. | Add synthetic fixture coverage or clarify UX. |
| Duplicate idempotency mismatch | Any repeated key with different hash. | Investigate client bug or replay issue. |
| SMS STOP spike | Elevated STOP rate. | Review template clarity and consent. |
| Packet unsafe block | Any `KS_ERR_PACKET_NOT_SAFE`. | Audit packet builder and redaction. |
| Adapter future path called | Any call to future placeholder in prototype. | Block release. |

## Security Architecture

Minimum controls:

- TLS everywhere.
- Strict content security policy for web app.
- Least-privilege service accounts.
- Secret manager for credentials.
- Row-level access controls if multi-user.
- Field-level encryption for any future authorized sensitive fields.
- No raw sensitive IDs in logs, prompts, analytics, or traces.
- Security tests for Aadhaar-like, bank-like, phone-like, OTP-like, and PM-KISAN-like input blocking.
- Human review path for low-confidence, legal/eligibility-sensitive, or grievance-submission-adjacent flows.

## AI Safety Architecture

Allowed AI tasks:

- Explain synthetic status in plain language.
- Summarize source-grounded rule meaning.
- Draft user-reviewed grievance/query packet from synthetic facts.
- Translate reviewed templates or explanations in non-production contexts.

Not allowed:

- Decide eligibility.
- Infer hidden official status not in synthetic fixture.
- Generate live SMS outside approved templates.
- Ask for or process raw Aadhaar, OTP, bank, phone, land, or PM-KISAN identifiers.
- File grievances or submit official actions.

AI prompt inputs:

- Redacted synthetic status.
- Failure IDs.
- Claim refs.
- Allowed copy snippets.
- Disallowed copy snippets.

AI prompt inputs must not include raw sensitive data.

## Reliability And SLOs

Prototype targets:

- Case creation: p95 under 1 second.
- Diagnosis: p95 under 2 seconds.
- Packet draft: p95 under 5 seconds.
- SMS simulator inbound parse: p95 under 1 second.

Production target examples:

- API availability: 99.9%.
- Webhook processing acknowledgement: under provider timeout, usually under 5 seconds.
- Queue job retry with exponential backoff.
- Database point-in-time recovery.
- RPO under 15 minutes for production data, if authorized.
- RTO under 4 hours for production service, if public.

## Disaster Recovery

Prototype:

- Seed fixtures reproducible from repository.
- Database can be reset and reseeded.
- No real user data to preserve.

Production:

- Managed database backups and PITR.
- Object storage versioning/lifecycle.
- Infrastructure as code.
- Runbooks for adapter outage, SMS outage, safety-filter failure, and packet-generation failure.
- Manual disable switch for every external adapter.

## Deployment Gates

No release should pass unless:

- `SYNTHETIC` and `MOCKED` labels appear on every demo surface.
- Live integration code paths are disabled or absent.
- Safety tests block prohibited identifiers.
- Idempotency tests pass for diagnosis, tasks, packets, SMS inbound, and adapter calls.
- SMS STOP/HELP and session expiry tests pass.
- Packet builder cannot mark a packet as filed.
- Maharashtra pilot warning appears on all `MH` land fixtures.
- Observability emits safety block and live-integration-forbidden events.

## Open Production Questions

- What official PM-KISAN integration, if any, could be authorized for third-party recovery workflows?
- Whether production should partner with official PM-KISAN/Kisan eMitra rather than operate independently.
- Which state-specific land workflow should be first after Maharashtra synthetic pilot.
- What legal basis applies to production SMS reminders about PM-KISAN-related tasks.
- Whether CPGRAMS/PM-KISAN query submission should remain user-manual even after authorization.
- What data retention period is acceptable for real support cases.
- Who reviews multilingual public-service copy before production.
