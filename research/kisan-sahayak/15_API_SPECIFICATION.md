# API Specification

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Purpose

This file defines the Kisan Sahayak backend API contract for the synthetic PM-KISAN payment rescue prototype. It is an OpenAPI-style design artifact, not application code. All endpoints operate on synthetic/mock data only.

No endpoint may query live PM-KISAN, UIDAI, PFMS, NPCI, bank, land-record, CSC, Mobile Seva, Kisan eMitra, CPGRAMS, or any government system.

## API Boundary Labels

Every request and response must carry one of these labels:

| field value | allowed in prototype | meaning |
|---|---:|---|
| `SYNTHETIC` | yes | Demo data only. |
| `MOCKED` | yes | Mock adapter/service behavior only. |
| `SYNTHETIC_SMS_SIMULATOR` | yes | SMS simulator or allowlisted demo-route event. No real farmer outreach. |
| `FUTURE_AUTHORIZED_PLACEHOLDER` | response metadata only | Documents future integration shape; cannot execute in prototype. |
| `LIVE_OFFICIAL` | no | Must be rejected with `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`. |

## Common Headers

| header | required | notes |
|---|---:|---|
| `Content-Type: application/json` | yes | JSON only. |
| `X-KS-Request-Label` | yes | Must be `SYNTHETIC` or `MOCKED`. |
| `Idempotency-Key` | required for mutations | Unique semantic key. |
| `X-KS-Disclosure-Version` | required after onboarding | Version of disclosure accepted by user. |
| `X-KS-Client` | optional | `web-demo`, `sms-simulator`, `test-harness`, etc. |

## Common Response Envelope

```json
{
  "request_id": "REQ-SYNTH-0001",
  "data_label": "SYNTHETIC",
  "adapter_label": "MOCKED",
  "disclaimer": "Independent hackathon prototype - not an official government service.",
  "result": {},
  "warnings": [],
  "trace": {
    "case_id": "SYNTH-CASE-001",
    "rule_version": "wave3-agent09-2026-08-18",
    "event_ids": ["EVT-SYNTH-0001"],
    "claim_refs": ["03:C-PMK-017", "06:PMK-F001"]
  }
}
```

## Common Error Envelope

```json
{
  "request_id": "REQ-SYNTH-ERR-001",
  "data_label": "SYNTHETIC",
  "error": {
    "code": "KS_ERR_SYNTHETIC_ONLY",
    "message": "This prototype accepts synthetic or mocked data only.",
    "safe_user_message": "Please select a demo case. Do not enter real PM-KISAN, Aadhaar, bank, phone, land, or grievance details.",
    "retryable": false,
    "details": {
      "blocked_fields": [],
      "allowed_labels": ["SYNTHETIC", "MOCKED"]
    }
  }
}
```

## Error Catalog

| code | HTTP | retryable | meaning |
|---|---:|---:|---|
| `KS_ERR_SYNTHETIC_ONLY` | 400 | no | Request does not declare or contain synthetic/mock data. |
| `KS_ERR_REAL_IDENTIFIER_BLOCKED` | 400 | no | Sensitive or real-looking identifier detected. |
| `KS_ERR_DISCLOSURE_REQUIRED` | 403 | yes | User has not accepted prototype disclosure. |
| `KS_ERR_LIVE_INTEGRATION_FORBIDDEN` | 403 | no | Request attempts live official interaction. |
| `KS_ERR_FIXTURE_NOT_FOUND` | 404 | no | Unknown synthetic fixture. |
| `KS_ERR_CASE_NOT_FOUND` | 404 | no | Unknown synthetic case. |
| `KS_ERR_TASK_NOT_FOUND` | 404 | no | Unknown task. |
| `KS_ERR_INVALID_STATE` | 409 | yes | Case/state machine is not in required state. |
| `KS_ERR_INVALID_TRANSITION` | 409 | yes | Event cannot apply from current state. |
| `KS_ERR_DUPLICATE_IDEMPOTENCY_KEY` | 409 | no | Same key used with different request hash. |
| `KS_ERR_STATUS_AMBIGUOUS` | 422 | yes | Status cannot be safely classified. |
| `KS_ERR_PACKET_NOT_SAFE` | 422 | yes | Packet includes unsafe or unredacted content. |
| `KS_ERR_SMS_STOPPED` | 409 | yes | SMS contact opted out. |
| `KS_ERR_RATE_LIMITED` | 429 | yes | Rate limit hit. |
| `KS_ERR_INTERNAL_SYNTHETIC_FAILURE` | 500 | yes | Mock/backend internal failure. |

## Idempotency Rules

Mutation endpoints require `Idempotency-Key`.

| operation | required semantic key |
|---|---|
| Create case | `create-case:fixture_id:disclosure_version` |
| Import synthetic status | `case_id:fixture_id:fixture_version:status_hash` |
| Diagnose | `case_id:status_hash:rule_version` |
| Create task | `case_id:failure_id:actor_id:task_type:rule_version` |
| Mark task done | `task_id:task_revision:confirmation_event_id` |
| Draft packet | `case_id:evidence_hash:packet_template_version:rule_version` |
| Mock adapter transition | `case_id:adapter_id:event_type:fixture_version` |
| Inbound SMS | `provider:provider_message_id:direction` |
| SMS delivery callback | `provider:provider_event_id:provider_message_id:status` |

Repeat behavior:

- Same key and same request hash returns stored response.
- Same key and different request hash returns `KS_ERR_DUPLICATE_IDEMPOTENCY_KEY`.
- Partial failure must leave a recoverable event trail.

## Resource Model

| resource | identifier | description |
|---|---|---|
| Case | `SYNTH-CASE-###` | Kisan Sahayak advisory workspace. |
| PM-KISAN synthetic record | `SYNTH-PMK-###` | Mock PM-KISAN-like status record. |
| Task | `SYNTH-TASK-###` | Actor-routed action item. |
| Packet | `SYNTH-PACKET-###` | Draft grievance/query packet, not filed. |
| SMS session | `SYNTH-SMS-SESSION-###` | SMS simulator session. |
| Event | `EVT-SYNTH-###` | Append-only workflow event. |

## Endpoints

### `GET /v1/demo-fixtures`

Returns available synthetic fixtures.

Response:

```json
{
  "data_label": "SYNTHETIC",
  "result": {
    "fixtures": [
      {
        "fixture_id": "SYNTH-PMK-001",
        "case_seed": "SYNTH-CASE-001",
        "title": "eKYC missing and Aadhaar-bank mapper pending",
        "failure_ids": ["PMK-F001", "PMK-F003"],
        "starting_pmk_state": "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING"
      },
      {
        "fixture_id": "SYNTH-PMK-002",
        "case_seed": "SYNTH-CASE-002",
        "title": "Maharashtra pilot land seeding pending",
        "failure_ids": ["PMK-F002"],
        "starting_pmk_state": "PMK_LIFECYCLE_LAND_SEEDING_PENDING",
        "warning": "Maharashtra pilot only - do not generalize nationally."
      }
    ]
  }
}
```

### `POST /v1/cases`

Creates a synthetic advisory case from a known fixture.

Request:

```json
{
  "request_label": "SYNTHETIC",
  "fixture_id": "SYNTH-PMK-001",
  "language_code": "en",
  "disclosure_accepted": true,
  "disclosure_version": "ks-disclosure-2026-08-18",
  "client_context": {
    "channel": "web-demo"
  }
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "result": {
    "case_id": "SYNTH-CASE-001",
    "case_alias": "KS-42",
    "current_case_state": "KS_CASE_DISCLOSURE_ACCEPTED",
    "linked_pmk_record_id": "SYNTH-PMK-001",
    "allowed_next_actions": ["IMPORT_SYNTHETIC_STATUS"]
  },
  "trace": {
    "event_ids": ["EVT-SYNTH-CASE-001"],
    "claim_refs": []
  }
}
```

Failure cases:

- Missing disclosure: `KS_ERR_DISCLOSURE_REQUIRED`.
- Unknown fixture: `KS_ERR_FIXTURE_NOT_FOUND`.
- Real identifier in request: `KS_ERR_REAL_IDENTIFIER_BLOCKED`.

### `GET /v1/cases/{case_id}`

Returns case dashboard state.

Response:

```json
{
  "data_label": "SYNTHETIC",
  "result": {
    "case_id": "SYNTH-CASE-001",
    "case_alias": "KS-42",
    "current_case_state": "KS_CASE_TASKS_CREATED",
    "current_pmk_state": "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING",
    "active_failure_ids": ["PMK-F001", "PMK-F003"],
    "tasks": [
      {
        "task_id": "SYNTH-TASK-001",
        "failure_id": "PMK-F001",
        "actor_id": "ACT_CSC_OR_ASSISTED_CHANNEL",
        "status": "OPEN",
        "title": "Complete official eKYC route outside this demo"
      }
    ],
    "warnings": [
      "This demo does not check live PM-KISAN status."
    ]
  }
}
```

### `POST /v1/cases/{case_id}/status/import`

Imports a synthetic fixture status into the case.

Request:

```json
{
  "request_label": "SYNTHETIC",
  "fixture_id": "SYNTH-PMK-001",
  "fixture_version": "2026-08-18.v1"
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "adapter_label": "MOCKED",
  "result": {
    "snapshot_id": "SYNTH-SNAPSHOT-001",
    "status_hash": "sha256:synthetic-status-001",
    "current_case_state": "KS_CASE_SYNTHETIC_STATUS_IMPORTED",
    "status_snapshot": {
      "pmk_record_id": "SYNTH-PMK-001",
      "current_pmk_state": "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING",
      "active_failure_ids": ["PMK-F001", "PMK-F003"]
    }
  },
  "trace": {
    "event_ids": ["EVT-SYNTH-STATUS-001"]
  }
}
```

### `POST /v1/cases/{case_id}/diagnosis`

Runs deterministic rules against the latest synthetic status.

Request:

```json
{
  "request_label": "SYNTHETIC",
  "status_snapshot_id": "SYNTH-SNAPSHOT-001",
  "rule_version": "wave3-agent09-2026-08-18"
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "result": {
    "case_id": "SYNTH-CASE-001",
    "current_case_state": "KS_CASE_BLOCKER_CLASSIFIED",
    "diagnosis": {
      "failure_ids": ["PMK-F001", "PMK-F003"],
      "summary": "Based on the synthetic status shown, two separate blockers are active: eKYC is not done and Aadhaar-bank/NPCI mapper is pending.",
      "confidence": "VERIFIED_OFFICIAL",
      "deterministic_rule": true,
      "prototype_synthetic": true
    },
    "recovery_outputs": [
      {
        "failure_id": "PMK-F001",
        "actor_id": "ACT_CSC_OR_ASSISTED_CHANNEL",
        "what_this_means": "The demo status says eKYC is not complete.",
        "next_action": "Use official PM-KISAN eKYC routes outside this demo: portal OTP, CSC biometric, or app face-auth where available.",
        "what_kisan_sahayak_cannot_do": "Kisan Sahayak cannot perform Aadhaar authentication, collect OTP, or confirm live eKYC.",
        "claim_refs": ["03:C-PMK-017", "03:C-PMK-018", "06:PMK-F001"]
      },
      {
        "failure_id": "PMK-F003",
        "actor_id": "ACT_BANK_NPCI",
        "what_this_means": "The demo status says Aadhaar-bank/NPCI mapper readiness is missing.",
        "next_action": "Ask the bank specifically about Aadhaar DBT seeding and NPCI mapper update.",
        "what_kisan_sahayak_cannot_do": "Kisan Sahayak cannot check NPCI, bank, Aadhaar, or PFMS records.",
        "claim_refs": ["03:C-PMK-017", "06:PMK-F003", "06:RP-PMK-003"]
      }
    ]
  },
  "trace": {
    "event_ids": ["EVT-SYNTH-DIAG-001", "EVT-SYNTH-BLOCKER-001"],
    "claim_refs": ["03:C-PMK-017", "03:C-PMK-018", "06:PMK-F001", "06:PMK-F003"]
  }
}
```

Failure cases:

- Ambiguous fixture: `KS_ERR_STATUS_AMBIGUOUS`.
- Missing disclosure: `KS_ERR_DISCLOSURE_REQUIRED`.
- Reused idempotency key with different status: `KS_ERR_DUPLICATE_IDEMPOTENCY_KEY`.

### `POST /v1/cases/{case_id}/tasks/generate`

Creates actor-routed tasks from the diagnosis.

Request:

```json
{
  "request_label": "SYNTHETIC",
  "failure_ids": ["PMK-F001", "PMK-F003"],
  "rule_version": "wave3-agent09-2026-08-18"
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "result": {
    "current_case_state": "KS_CASE_TASKS_CREATED",
    "tasks": [
      {
        "task_id": "SYNTH-TASK-001",
        "failure_id": "PMK-F001",
        "actor_id": "ACT_CSC_OR_ASSISTED_CHANNEL",
        "task_type": "EKYC_ROUTE",
        "title": "Complete eKYC through official route",
        "status": "OPEN",
        "evidence_basis": "VERIFIED_OFFICIAL"
      },
      {
        "task_id": "SYNTH-TASK-002",
        "failure_id": "PMK-F003",
        "actor_id": "ACT_BANK_NPCI",
        "task_type": "BANK_NPCI_MAPPING",
        "title": "Ask bank about Aadhaar DBT/NPCI mapper",
        "status": "OPEN",
        "evidence_basis": "VERIFIED_OFFICIAL"
      }
    ]
  },
  "trace": {
    "event_ids": ["EVT-SYNTH-TASKS-001"]
  }
}
```

### `POST /v1/tasks/{task_id}/mark-done`

Marks a task done by user self-report. It never confirms official completion.

Request:

```json
{
  "request_label": "SYNTHETIC",
  "confirmation": "YES",
  "source_channel": "web-demo",
  "user_attestation": "I marked this synthetic task done for the demo."
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "result": {
    "task_id": "SYNTH-TASK-001",
    "task_status": "MARKED_DONE_BY_USER",
    "case_state": "KS_CASE_TASK_MARKED_DONE",
    "official_status_changed": false,
    "next_recommended_event": "RECHECK_RECOMMENDED",
    "warning": "This is user-marked only. It is not official PM-KISAN confirmation."
  },
  "trace": {
    "event_ids": ["EVT-SYNTH-TASK-DONE-001"]
  }
}
```

### `POST /v1/cases/{case_id}/mock-transition`

Applies an allowed synthetic mock transition after a fixture step.

Request:

```json
{
  "request_label": "MOCKED",
  "adapter_id": "mockBankMapper",
  "event_type": "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC",
  "fixture_version": "2026-08-18.v1",
  "payload": {
    "self_reported_bank_task": "BANK_CONFIRMED_NPCI_MAPPER_UPDATE"
  }
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "adapter_label": "MOCKED",
  "result": {
    "case_id": "SYNTH-CASE-001",
    "event_type": "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC",
    "current_pmk_state": "PMK_LIFECYCLE_PREREQUISITES_VERIFIED",
    "resolved_failure_ids": ["PMK-F003"],
    "remaining_failure_ids": []
  },
  "trace": {
    "event_ids": ["EVT-SYNTH-MOCK-BANK-001"]
  }
}
```

Invalid transitions return `KS_ERR_INVALID_TRANSITION` with current state and allowed events.

### `POST /v1/cases/{case_id}/packets`

Drafts a query/grievance packet. It is not filed.

Request:

```json
{
  "request_label": "SYNTHETIC",
  "packet_type": "PMKISAN_QUERY_DRAFT",
  "failure_ids": ["PMK-F015"],
  "include_task_history": true,
  "include_source_refs": true
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "adapter_label": "MOCKED",
  "result": {
    "packet_id": "SYNTH-PACKET-005-A",
    "packet_label": "SYNTHETIC DRAFT ONLY - NOT FILED",
    "case_alias": "KS-42",
    "requires_user_review": true,
    "filed_status": "NOT_FILED_IN_PROTOTYPE",
    "packet": {
      "summary": "Synthetic case has unresolved PM-KISAN-like payment delay after visible prerequisites were marked complete.",
      "installment_period": "APR_JUL",
      "failure_ids": ["PMK-F015"],
      "requested_action": "Please verify the pending prerequisite/payment state and advise the next official step.",
      "source_citations": ["03:C-PMK-022", "03:C-PMK-023", "06:PMK-F015"],
      "disclaimer": "Independent hackathon prototype - not an official government service. Draft only."
    }
  },
  "trace": {
    "event_ids": ["EVT-SYNTH-PACKET-001"]
  }
}
```

### `POST /v1/safety/scan`

Scans user text before storing or passing to rules/AI. Use for UI preflight, SMS inbound, and evidence upload metadata.

Request:

```json
{
  "request_label": "SYNTHETIC",
  "input_type": "USER_TEXT",
  "text": "I have a demo issue about eKYC and bank mapping."
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "result": {
    "safety_result": "PASS",
    "redaction_status": "NOT_NEEDED",
    "blocked_categories": [],
    "safe_text": "I have a demo issue about eKYC and bank mapping."
  }
}
```

Blocked response:

```json
{
  "data_label": "SYNTHETIC",
  "error": {
    "code": "KS_ERR_REAL_IDENTIFIER_BLOCKED",
    "message": "Sensitive identifier pattern detected.",
    "safe_user_message": "Please do not send Aadhaar, OTP, bank, phone, real PM-KISAN, land, or grievance details. Use a synthetic demo fixture.",
    "retryable": false,
    "details": {
      "blocked_categories": ["AADHAAR_LIKE", "OTP_LIKE"],
      "redaction_status": "BLOCKED"
    }
  }
}
```

### `POST /v1/sms/sessions`

Creates an SMS simulator session after disclosure/opt-in.

Request:

```json
{
  "request_label": "SYNTHETIC",
  "case_id": "SYNTH-CASE-001",
  "phone_hash": "sha256:team-demo-phone",
  "language_code": "en",
  "opt_in_source": "WEB_DEMO"
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "adapter_label": "MOCKED",
  "result": {
    "sms_session_id": "SYNTH-SMS-SESSION-001",
    "current_sms_state": "KS_SMS_DISCLOSURE_SENT",
    "outbound_template_id": "KS_SMS_DISCLOSURE_01"
  }
}
```

### `POST /v1/sms/inbound`

Processes inbound SMS simulator/provider webhook.

Request:

```json
{
  "request_label": "SYNTHETIC_SMS_SIMULATOR",
  "provider": "simulator",
  "provider_message_id": "SIM-IN-0001",
  "phone_hash": "sha256:team-demo-phone",
  "body": "DONE",
  "received_at": "2026-08-18T15:30:00Z"
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "adapter_label": "MOCKED",
  "result": {
    "parsed_intent": "SMS_TASK_DONE_RECEIVED",
    "current_sms_state": "KS_SMS_AWAITING_CONFIRMATION",
    "reply_template_id": "KS_SMS_CONFIRM_01",
    "case_event_emitted": null
  },
  "trace": {
    "event_ids": ["EVT-SYNTH-SMS-IN-001"]
  }
}
```

Sensitive inbound SMS returns `KS_ERR_REAL_IDENTIFIER_BLOCKED` and emits `SMS_SENSITIVE_INPUT_BLOCKED`.

### `POST /v1/sms/delivery-callback`

Processes provider/simulator delivery callbacks.

Request:

```json
{
  "request_label": "SYNTHETIC_SMS_SIMULATOR",
  "provider": "simulator",
  "provider_event_id": "SIM-DLR-0001",
  "provider_message_id": "SIM-OUT-0001",
  "status": "DELIVERED",
  "occurred_at": "2026-08-18T15:31:00Z"
}
```

Response:

```json
{
  "data_label": "SYNTHETIC",
  "result": {
    "provider_message_id": "SIM-OUT-0001",
    "delivery_state": "DELIVERED",
    "monotonic_update_applied": true
  }
}
```

Late lower-rank callbacks are stored but do not downgrade the message state.

## API State Transition Rules

| action | required state | resulting event | resulting state |
|---|---|---|---|
| create case | none | `CASE_DISCLOSURE_ACCEPTED` | `KS_CASE_DISCLOSURE_ACCEPTED` |
| import status | `KS_CASE_DISCLOSURE_ACCEPTED` or `KS_CASE_RECHECK_NEEDED` | `SYNTHETIC_STATUS_IMPORTED` | `KS_CASE_SYNTHETIC_STATUS_IMPORTED` |
| diagnose | `KS_CASE_SYNTHETIC_STATUS_IMPORTED` | `DIAGNOSIS_REQUESTED`, `BLOCKER_CLASSIFIED` or `STATUS_AMBIGUOUS` | `KS_CASE_BLOCKER_CLASSIFIED` or `KS_CASE_NEEDS_CLARIFICATION` |
| generate tasks | `KS_CASE_BLOCKER_CLASSIFIED` | `TASKS_GENERATED` | `KS_CASE_TASKS_CREATED` |
| mark task done | `KS_CASE_WAITING_USER_OFFICIAL_ACTION` or task open | `USER_MARKED_TASK_DONE` | `KS_CASE_TASK_MARKED_DONE` |
| mock official status update | fixture-specific | adapter event | `PMK_LIFECYCLE_*` transition only if allowed |
| draft packet | unresolved case or user request | `QUERY_PACKET_REQUESTED`, `PACKET_DRAFTED` | `KS_CASE_USER_REVIEW_REQUIRED` |
| close outside prototype | `KS_CASE_USER_REVIEW_REQUIRED` or `KS_CASE_NO_RECOVERY_RULE` | `USER_CONTINUES_OFFICIAL_CHANNEL` | `KS_CASE_CLOSED_OUTSIDE_PROTOTYPE` |

## Request Validation Rules

Reject with `KS_ERR_REAL_IDENTIFIER_BLOCKED` if input contains likely:

- 12-digit Aadhaar-like sequence.
- PAN-like alphanumeric token.
- OTP/password phrases.
- Bank account number or IFSC plus account-like data.
- Real PM-KISAN registration or beneficiary number.
- Phone number or raw MSISDN.
- Land survey/khasra/khata number presented as real.
- Grievance/query/complaint number.
- Raw screenshot OCR with unredacted sensitive fields.

Reject with `KS_ERR_LIVE_INTEGRATION_FORBIDDEN` if request asks to:

- Check real status.
- Submit a form.
- Perform eKYC or Aadhaar authentication.
- Query bank/NPCI/PFMS.
- File or track a real grievance.
- Scrape or automate any government portal.

## Observability Fields

Every endpoint should emit structured logs and traces with:

| field | description |
|---|---|
| `request_id` | Unique request trace. |
| `case_id` | Synthetic case if applicable. |
| `endpoint` | API route. |
| `idempotency_key_hash` | Hash of idempotency key. |
| `data_label` | `SYNTHETIC` or `MOCKED`. |
| `redaction_status` | `NOT_NEEDED`, `REDACTED`, `BLOCKED`. |
| `event_types` | Events emitted. |
| `failure_ids` | `PMK-F###` emitted. |
| `adapter_id` | Mock adapter used. |
| `error_code` | `KS_ERR_*` if failure. |

Metrics:

- `ks_api_requests_total{endpoint,status,error_code}`
- `ks_safety_blocks_total{category}`
- `ks_rule_evaluations_total{rule_id,result}`
- `ks_mock_adapter_calls_total{adapter_id,result}`
- `ks_task_created_total{failure_id,actor_id}`
- `ks_packet_drafts_total`
- `ks_sms_inbound_total{intent,result}`
- `ks_sms_delivery_total{delivery_state}`

## Future Authorized API Notes

Do not implement these in the hackathon prototype. They are contract placeholders only:

| future endpoint | required label | hard requirement |
|---|---|---|
| `/v1/future/pmkisan/status` | `FUTURE_AUTHORIZED_PLACEHOLDER` | Official PM-KISAN/department authorization and user consent. |
| `/v1/future/uidai/ekyc` | `FUTURE_AUTHORIZED_PLACEHOLDER` | UIDAI-regulated AUA/KUA/ASA onboarding; no prototype use. |
| `/v1/future/bank-npci/status` | `FUTURE_AUTHORIZED_PLACEHOLDER` | Bank/scheme authorization; consent; no direct NPCI edit. |
| `/v1/future/pfms/payment-status` | `FUTURE_AUTHORIZED_PLACEHOLDER` | PFMS/scheme authorization; audit and lawful purpose. |
| `/v1/future/land-record/status` | `FUTURE_AUTHORIZED_PLACEHOLDER` | State/UT API agreement and jurisdiction-specific policy. |
| `/v1/future/grievance/submit` | `FUTURE_AUTHORIZED_PLACEHOLDER` | Official grievance API, explicit user review, idempotent receipt handling. |

Any call using these paths in prototype mode must return `KS_ERR_LIVE_INTEGRATION_FORBIDDEN`.
