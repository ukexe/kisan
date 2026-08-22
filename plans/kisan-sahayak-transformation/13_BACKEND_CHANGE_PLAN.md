# 13 Backend Change Plan

## Backend Strategy

Preserve the existing Hono Worker, `KisanSahayakService`, repository interface, mock adapters, and PostgreSQL schema. Apply targeted P0 changes to correctness, privacy, run scoping, and consumer projections. Do not rewrite the backend as event sourcing before the deadline.

## File-By-File Plan

| File | Current Purpose | Change | Why | Risks | Tests |
|---|---|---|---|---|---|
| `apps/api/src/index.ts` | Hono routes/middleware/static serving | Add run/reviewer scope check to case/session reads and mutations. Hide or restrict aggregate endpoints from consumer flow. Enforce disclosure header/version. Add strict schemas for loose routes. | Public users can enumerate/mutate synthetic runs; staged endpoints are misleading. | Breaking frontend calls. | API run-scope tests, cross-run mutation denial, disclosure tests. |
| `apps/api/src/service.ts` | Core orchestration | Stop diagnosing on `createSmsSession`; diagnose on first problem message. Separate `YES` self-report from `CHECK` mocked update. Gate packet readiness. Minimize raw text. Fix `KS-42` sequence and `KS-93` fallback. | Core product causality and safety. | High: primary flow regression. | Service E2E for message, YES, CHECK, packet. |
| `apps/api/src/repository.ts` | Persistence interface | Add run-scope lookup helpers and optional cleanup APIs if needed. | Keep public run boundaries server-side. | Interface churn. | In-memory and Postgres parity tests. |
| `apps/api/src/postgres-repository.ts` | Postgres persistence | Store run scope/capability metadata in case projection or existing safe field; avoid schema migration unless necessary. Stop returning raw freeform SMS bodies in public projections. | P0 privacy/isolation without schema rewrite. | Projection compatibility. | Postgres projection/privacy tests. |
| `packages/api-contract/src/index.ts` | Zod request schemas | Add `CHECK`/recheck request schema if API route exposed; add run capability fields; align response schemas for consumer projections. | Contract truth. | Client/server drift. | API contract unit tests. |
| `packages/rules-engine/src/index.ts` | Diagnosis and graph | Make dependency projection include or summarize physical/State/exclusion blockers. Do not output "clear" if active failures remain. | Prevent misleading consumer state. | UI expectations change. | Graph consistency tests. |
| `packages/sms/src/index.ts` | Parser/templates/state resolver | Add `CHECK`; separate main menu from task context; ensure `YES` confirms only pending self-report. | Truthful SMS flow. | Template/test churn. | SMS parser/resolver tests. |
| `packages/safety/src/index.ts` | PII/live/copy gates | Add unmatched PII-risk tests and broader generated-copy phrase checks. | Reduce unsafe storage/copy. | False positives. | Safety tests. |
| `packages/ai-orchestration/src/index.ts` | OpenAI integration | Skip model for deterministic commands; map AI intent to bounded command; delimit untrusted text. | Meaningful AI without overreach. | Prompt/output regressions. | AI tests. |
| `packages/mock-adapters/src/index.ts` | Mock transition adapters | Keep, but ensure explicit recheck path and labels. Do not expose generic mock controls to consumer. | Consumer trust. | Low. | Adapter + service tests. |
| `packages/observability/src/index.ts` | Logs/events/metrics | Remove or hide in-memory metrics from judging surface; ensure raw text not logged. | Avoid misleading health/metrics. | Low. | Redaction tests. |
| `scripts/release-gate.ts` | Safety scanner | Add checks for disclosure config, live gov URLs, source credential patterns, and raw public dashboard exposure if feasible. | Release confidence. | False positives. | Script tests if added. |

## API Behavior Changes

### Start Case

Existing:

- `createCase` plus `createSmsSession` can diagnose before the first message.

Target:

- create scoped run/session with disclosure;
- no diagnosis until citizen message or explicit reviewer start.

### Inbound SMS

Existing:

- `YES` can mark task and immediately apply mock update.

Target:

- `YES` marks self-report only.
- `CHECK` applies mocked status recheck.

### Packet

Existing:

- generate anytime.

Target:

- generate when case is unresolved/ready, or internal reviewer explicitly opens fallback case.
- primary UI explains "not ready" state.

### Aggregates

Existing:

- `/v1/cases`, dashboard expose global synthetic runs.

Target:

- consumer path uses scoped current run only.
- internal routes may still read aggregates, hidden from default and labelled internal.

## Run Scope Design

Do not add full authentication.

Implement lightweight synthetic run scope:

- Browser receives opaque run ID/capability.
- Case creation stores run scope in projection or existing metadata.
- Reads/mutations require matching run capability or reviewer/internal mode.
- Reviewer reset only affects current run unless admin secret is supplied.
- Global dashboard remains internal and not linked from consumer shell.

Security note: this is not real-data auth. It is demo isolation to protect reliability and avoid cross-run mutation.

## Raw Input Minimization

For freeform SMS/in-app text:

- run safety scan;
- if blocked, store category only;
- if passed, store intent and redacted summary;
- avoid public projection of raw body;
- preserve body only in local UI state if needed, not server API response.

If raw body must remain for simulator fidelity, explicitly label it synthetic-only and add a test proving common name/address/village examples are redacted or omitted.

## Backend P0 Test List

- `createSmsSession` does not diagnose.
- first payment message diagnoses `F001 + F003`.
- `DONE` enters confirmation.
- `YES` sets task `MARKED_DONE_BY_USER` and PMK flags unchanged.
- `CHECK` applies mock update.
- user cannot mutate another run's case.
- `/v1/cases` is not used by consumer boot or requires internal/reviewer mode.
- packet not ready for untouched `KS-42`.
- `KS-93` creates unfiled packet.
- dependency summary never says clear when active failure exists.
- raw unmatched name/address/village text is not returned through public API.
- OpenAI unavailable fallback returns deterministic explanation.

