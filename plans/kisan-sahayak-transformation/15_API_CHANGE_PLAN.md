# 15 API Change Plan

## API Strategy

Keep the existing Hono API. Add consumer-safe orchestration endpoints and run scoping. Hide or restrict global dashboard endpoints from the normal app. Do not expose government-like future APIs beyond explicit refusal.

## Current API Problems

- Separate `status/import`, `diagnosis`, and `tasks/generate` all call the same `prepareCase`.
- `createSmsSession` can diagnose before first message.
- `/v1/cases` exposes all cases and run-scoped aliases.
- Mutations do not require case/run ownership.
- OpenAPI is a summary, not contract-complete.
- Packet generation is ungated.
- Mock transition route is too broad for public consumer use.
- Raw safe-looking text can return in public projections.

## Target Consumer API

### `GET /v1/demo-fixtures`

Keep, but consumer app should show only canonical and fallback cases unless reviewer mode enabled.

### `POST /v1/runs`

New or repurposed flow.

Purpose:

- create an opaque synthetic browser/reviewer run;
- require disclosure acceptance;
- return run token/capability.

Response:

```json
{
  "runId": "SYNTH-RUN-...",
  "runToken": "opaque",
  "canonicalFixtureId": "SYNTH-PMK-001"
}
```

Can be implemented using existing local run ID plus server-side validation metadata.

### `POST /v1/runs/{runId}/messages`

Preferred consumer orchestration endpoint.

Request:

```json
{
  "requestLabel": "SYNTHETIC_SMS_SIMULATOR",
  "runToken": "opaque",
  "body": "PM Kisan ka paisa nahi aaya",
  "languageCode": "hi-Latn"
}
```

Behavior:

- safety scan;
- parse/AI classify if needed;
- create/select scoped case;
- import synthetic status;
- diagnose;
- create tasks;
- send SMS template;
- return consumer case projection.

### `GET /v1/runs/{runId}/case`

Returns only current scoped case projection.

Projection should include:

- alias;
- current plain state;
- blockers;
- current task;
- SMS messages or safe summaries;
- packet readiness;
- safety disclosure;
- technical proof summary.

Do not return:

- all cases;
- raw user text;
- global dashboard metrics;
- idempotency internals;
- full event payloads.

### `POST /v1/tasks/{taskId}/mark-done`

Keep with added run token/capability.

Behavior:

- confirms self-report only;
- returns `officialStatusChanged:false`;
- sets task to `MARKED_DONE_BY_USER`;
- creates `USER_MARKED_TASK_DONE`.

### `POST /v1/tasks/{taskId}/mock-recheck`

New named endpoint or constrained use of existing mock transition.

Behavior:

- allowed only after matching task is self-reported;
- applies correct adapter for the task;
- re-evaluates dependencies;
- returns updated consumer projection.

Avoid generic public `mock-transition`.

### `POST /v1/cases/{caseId}/advance-payment`

Keep internal/reviewer only.

Guards:

- run token;
- active failures empty;
- current PMK state prerequisites verified;
- payment not already credited with unresolved contradiction.

### `POST /v1/cases/{caseId}/packets`

Keep with readiness guard.

Allow when:

- fallback case selected; or
- case unresolved after recheck/wait; or
- reviewer explicitly chooses packet fallback.

Return:

- packet;
- `filedStatus:"NOT_FILED_IN_PROTOTYPE"`;
- review checklist.

## Endpoints To Hide Or Restrict

| Endpoint | Action |
|---|---|
| `GET /v1/cases` | Internal/reviewer only, not consumer bootstrap. |
| `GET /v1/dashboard` | Internal only. |
| `GET /v1/cases/:id/audit` | Internal/proof drawer only with run token. |
| `POST /v1/cases/:id/status/import` | Remove from public UI or make internal. |
| `POST /v1/cases/:id/diagnosis` | Remove from public UI or make internal. |
| `POST /v1/cases/:id/tasks/generate` | Remove from public UI or make internal. |
| `POST /v1/cases/:id/mock-transition` | Replace with named `mock-recheck` for consumer. |
| `POST /v1/demo/seed` | Remove or admin-only with warning; reset is enough. |

## Response Projection Contract

Consumer projection:

```ts
type ConsumerCase = {
  caseAlias: string;
  dataLabel: "SYNTHETIC";
  headline: string;
  summary: string;
  blockers: ConsumerBlocker[];
  currentTask?: ConsumerTask;
  nextTask?: ConsumerTask;
  sms: SafeSmsView;
  packetReadiness: "NOT_READY" | "READY" | "GENERATED";
  technicalProof: {
    rulesDecide: true;
    governmentAdapters: "MOCKED";
    aiSource: "OPENAI_VALIDATED" | "DETERMINISTIC_FALLBACK";
  };
};
```

This should be derived from existing case state and not require a new table.

## API Tests

P0:

- consumer bootstrap does not call global `/v1/cases` or `/v1/dashboard`;
- run token required for case mutation;
- wrong run token cannot read/mutate case;
- message endpoint diagnoses only after message;
- mark-done leaves PMK flags unchanged;
- recheck endpoint changes only matching synthetic flag;
- packet endpoint refuses untouched canonical case;
- future endpoints still refuse;
- unsafe input returns safe refusal and does not persist raw body.

P1:

- generated OpenAPI or contract snapshot.
- dashboard internal route behavior.
- admin reset success/failure.

