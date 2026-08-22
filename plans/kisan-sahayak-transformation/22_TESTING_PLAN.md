# 22 Testing Plan

## Test Philosophy

Test the primary consumer journey first. Do not expand dashboard or secondary-fixture test coverage until the canonical SMS-to-recovery path is honest, private, mobile, and deployed.

## P0 Test Gate

### Unit

- Rules emit `PMK-F001` and `PMK-F003` from `SYNTH-PMK-001`.
- Dependency projection never says clear when active failures exist.
- SMS parser recognizes `CHECK`.
- Safety blocks known identifier patterns and live-system requests.
- Safety/minimization covers unmatched name/address/village examples.
- AI bypasses OpenAI for deterministic control commands.
- AI fallback works on timeout/invalid JSON.

### Service/Workflow

- `createSmsSession` does not diagnose.
- First payment message diagnoses.
- `DONE` enters confirmation.
- `YES` marks self-report only.
- `CHECK` applies mocked recheck.
- Mock eKYC clears only eKYC.
- Mock bank clears bank only.
- Packet not ready before unresolved state.
- `KS-93` can generate unfiled packet.
- Wrong run token cannot read/mutate case.
- Duplicate messages are idempotent.

### API

- Consumer app no longer depends on global `/v1/cases` or `/v1/dashboard`.
- Run capability required for consumer mutations.
- Future endpoints refuse.
- `/health` and `/ready` remain raw and documented.
- Evidence/packet responses contain no unsafe raw text.
- Admin reset remains secret-only.

### E2E

Desktop:

- public site -> try -> message -> blockers -> self-report -> recheck -> outcome.
- `KS-93` fallback packet.

Mobile 360px:

- `/app` first control visible.
- canonical journey completes without dashboard.
- no horizontal overflow.
- current action readable.

Accessibility:

- axe serious/critical on public, app, case recovery state.
- keyboard path for message, confirmation, recheck.
- focus after async case load.
- reduced motion.

Performance:

- app primary control ready under two seconds target.
- initial compressed asset budget not worse than current baseline without justification.
- no global dashboard/case bootstrap in consumer route.

Security/Compliance:

- no live government URL in active source/config.
- no official branding.
- no packet filing.
- no exposed database URL or secret.
- database credential rotation smoke passes.

## P1 Test Gate

- Copy/download packet content.
- STOP/START/HELP/CALL states.
- Rate limit and expired session.
- OpenAI live validated explanation with test secret.
- Public-site mobile menu focus/Escape.
- invalid case not-found state.
- dashboard/internal routes hidden from consumer shell.
- fixture `KS-64` physical verification no-eligibility copy.
- CI `wrangler types --check`.
- dependency audit/license record.

## P2 Test Gate

- all six fixtures full regression.
- evidence upload states.
- Firefox/WebKit browser coverage.
- high contrast/forced colors.
- append-only relational history hardening.
- migration upgrade from populated DB.
- generated OpenAPI equivalence.

## Current Test Changes Required

| Current Test | Change |
|---|---|
| `tests/e2e/canonical-demo.spec.ts` | Update sequence to include `CHECK` and assert no recheck on `YES`. Add mobile version. |
| `apps/api/tests/service.e2e.test.ts` | Rewrite expectations so `YES` leaves PMK flags unchanged. |
| `tests/e2e/packet-fallback.spec.ts` | Assert packet readiness and draft-only content; add mobile or route-focused test. |
| `tests/e2e/public-site.spec.ts` | Assert PM-KISAN context in first viewport and dashboard links absent from consumer app. |
| `tests/e2e/accessibility.spec.ts` | Include `/case/:alias` after diagnosis. |
| `packages/sms/tests/sms.test.ts` | Add `CHECK`, stopped/expired/context behavior. |
| `packages/ai-orchestration/tests/ai.test.ts` | Add explanation firewall and control-command bypass. |
| `packages/safety/tests/safety.test.ts` | Add generated-copy and unmatched PII-risk tests. |
| `apps/api/tests/api.test.ts` | Add run-scope and packet-readiness tests. |

## CI Plan

Fast job:

- install;
- release gate;
- lint;
- typecheck;
- unit/service tests.

Browser job:

- build;
- start Worker;
- Playwright desktop + mobile 360.

Optional deployed smoke job:

- only on main/manual;
- run against live URL;
- no destructive global reset.

Add:

- minimal GitHub permissions;
- concurrency cancellation;
- job timeout;
- coverage summary;
- test artifacts on failure;
- `wrangler types --check`.

