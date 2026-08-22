# 14 Database Change Plan

## Decision

Do not rewrite the database before the hackathon deadline. The 22-table PostgreSQL schema is overbuilt but deployed, migrated, and working. The P0 transformation should avoid schema migration unless run scoping or privacy minimization cannot be achieved through existing projections and safe metadata.

## Current Database

Implemented logical tables:

- synthetic personas;
- synthetic PM-KISAN records;
- rule versions;
- cases;
- installments;
- status snapshots;
- failure catalog;
- case failures;
- tasks;
- workflow events;
- task history;
- mock adapter calls;
- evidence items;
- query packets;
- AI explanations;
- SMS contacts;
- SMS sessions;
- SMS messages;
- SMS webhook events;
- source claim refs;
- rule evaluations;
- API idempotency keys.

Actual read source:

- `kisan_sahayak_cases.case_projection`;
- `sms_sessions.session_projection`.

## Keep

- Existing migrations.
- Existing Postgres/Hyperdrive connection.
- Existing seed flow for deterministic fixtures.
- `query_packets.filed_status = NOT_FILED_IN_PROTOTYPE` invariant.
- synthetic data label checks.
- workflow event rows.
- API idempotency table.

## Avoid Before Deadline

- Replacing JSON projections with fully normalized reads.
- Full event-sourcing rewrite.
- Rebuilding historical task/SMS tables.
- Adding object storage.
- Adding queue/scheduler tables.
- Adding production user/account tables.
- Introducing real PII/tokenization schema.

## P0 Data Changes Without Migration

### Run Scope

Preferred no-migration approach:

- Store `demoRunId` and/or run capability hash inside `case_projection`.
- Store same scope in `session_projection`.
- Keep API enforcement in repository/service layer.
- Do not expose run capability in dashboard lists.

If the current projection approach is insufficient, add a minimal migration:

```text
kisan_sahayak_cases.demo_run_id text
kisan_sahayak_cases.demo_run_scope_hash text
sms_sessions.demo_run_scope_hash text
indexes on run scope
```

Migration should be optional and only if necessary.

### Raw Text Minimization

Preferred no-migration approach:

- Replace public projection message body with redacted display body or safe summary.
- Keep relational `rendered_body_hash` only for SMS rows.
- Do not add raw-body columns.

### Capacity Cleanup

Preferred no-migration approach:

- During new run creation, delete or retire old run-scoped cases past TTL only if safe and not canonical seeds.
- If deletion is too risky, hide old cases from consumer and increase cap only with operator reset.

## Data Invariants

P0 invariants:

- Canonical six seed fixtures remain restorable.
- Public visitor cannot mutate another visitor's run.
- Packet filing remains impossible.
- No real identifiers are introduced.
- OpenAI responses do not determine state.
- Self-report event and mocked recheck event are separate.

P1 invariants:

- Task history becomes truly append-only.
- SMS delivery callback history is retained.
- Rule/source registry is complete.
- case projections and relational tables cannot diverge.

## Migration Risk

A schema migration before deadline is allowed only if:

- run-scope cannot be enforced safely otherwise; or
- privacy minimization cannot be achieved through projections; or
- tests prove current schema blocks P0.

If a migration is added:

- include backfill for existing cases;
- test migration on fresh and populated database;
- update Drizzle snapshots;
- update seed script;
- verify Cloudflare/Hyperdrive live database after deploy.

## Seed Data Plan

Public judge path:

- canonical: `SYNTH-PMK-001` / `KS-42`;
- fallback: `SYNTH-PMK-005` / `KS-93`.

Internal/regression:

- keep all six fixtures.

Do not overwhelm the judge with all six fixtures by default.

## Demo Reset

- Browser "fresh run" should create a new scoped run without touching others.
- Global seed/reset remains admin-secret only.
- Submission docs should tell reviewers no terminal or database reset is required.

## Tests

P0:

- canonical seed exists.
- scoped run cases are not globally mutable through consumer API.
- packet filed status cannot change.
- previous exposed database credential rotation verified by `/health`.
- no public projection includes unsafe freeform text.

P1:

- migration upgrade from populated DB.
- append-only history preservation.
- idempotency response mismatch on different payload.
- stale run cleanup.

