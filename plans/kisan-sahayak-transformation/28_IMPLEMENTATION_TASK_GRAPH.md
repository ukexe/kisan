# 28 Implementation Task Graph

## Ordered Task List

### Phase 1: Safety And Access Baseline

#### P0-001 Rotate Database Credential

- Files: deployment secret state, `DEVELOPMENT.md`, `SUBMISSION.md`
- Dependencies: none
- Expected result: old exposed password no longer works; Hyperdrive uses new credential.
- Test: `/health` ready after rotation.
- Done: rotation recorded without exposing secret.

#### P0-002 Add Run Scope Contract

- Files: `apps/api/src/index.ts`, `apps/api/src/service.ts`, `apps/api/src/repository.ts`, `apps/web/src/context/DemoContext.tsx`, `apps/web/src/lib/api.ts`
- Dependencies: P0-001 recommended but not blocking
- Expected result: consumer reads/mutations apply only to current synthetic run.
- Test: wrong run token cannot read/mutate case.
- Done: `/app` no longer depends on global cases/dashboard.

#### P0-003 Minimize Raw Freeform Text

- Files: `apps/api/src/service.ts`, `apps/api/src/postgres-repository.ts`, `packages/safety/src/index.ts`
- Dependencies: P0-002
- Expected result: raw unsafe/unmatched text not exposed in public projections/events.
- Test: name/address/village examples absent from case API.
- Done: safety tests pass.

### Phase 2: Causal Consumer Workflow

#### P0-004 Stop Diagnosis On Session Creation

- Files: `apps/api/src/service.ts`, `apps/api/tests/service.e2e.test.ts`
- Dependencies: P0-002
- Expected result: SMS session starts without diagnosis until first problem message.
- Test: `createSmsSession` leaves diagnosis empty.
- Done: first message creates diagnosis.

#### P0-005 Add `CHECK` Recheck Semantics

- Files: `packages/sms/src/index.ts`, `apps/api/src/service.ts`, `packages/api-contract/src/index.ts`
- Dependencies: P0-004
- Expected result: `YES` self-reports only; `CHECK` applies mocked recheck.
- Test: eKYC flag unchanged after `YES`, changed after `CHECK`.
- Done: E2E sequence updated.

#### P0-006 Fix Dependency Summary

- Files: `packages/rules-engine/src/index.ts`, `apps/web/src/components/DependencyGraph.tsx`
- Dependencies: P0-005
- Expected result: active failures cannot be hidden by "clear" label.
- Test: physical/State/exclusion active failures show warning.
- Done: graph tests pass.

#### P0-007 Gate Packet Readiness

- Files: `apps/api/src/service.ts`, `apps/api/src/index.ts`, `apps/web/src/components/CaseWorkspace.tsx`
- Dependencies: P0-005
- Expected result: packet appears only for fallback/unresolved state.
- Test: `KS-42` untouched packet refused/not ready; `KS-93` works.
- Done: packet E2E updated.

### Phase 3: Consumer Frontend

#### P0-008 Redesign `/app` Entry

- Files: `apps/web/src/pages/AppHome.tsx`, `apps/web/src/components/SmsSimulator.tsx`, `apps/web/src/styles.css`
- Dependencies: P0-004/P0-005 API behavior
- Expected result: first screen is SMS/problem-first, not fixture-first.
- Test: 360px first control visible.
- Done: canonical desktop/mobile flow starts from message.

#### P0-009 Redesign Case Page

- Files: `apps/web/src/pages/CasePage.tsx`, `apps/web/src/components/CaseWorkspace.tsx`, `apps/web/src/components/Shared.tsx`, `apps/web/src/styles.css`
- Dependencies: P0-006/P0-007
- Expected result: mobile-first recovery plan with action cards and confirmation.
- Test: mobile E2E reaches action card and recheck.
- Done: no dashboard required.

#### P0-010 Hide Dashboards From Consumer Shell

- Files: `apps/web/src/App.tsx`, `apps/web/src/components/AppShell.tsx`, `apps/web/src/pages/DashboardPages.tsx`
- Dependencies: none
- Expected result: dashboards internal/reviewer only.
- Test: consumer nav lacks dashboard links.
- Done: reviewer route still has proof access.

#### P0-011 Add Reviewer Mode

- Files: `apps/web/src/App.tsx`, new or existing reviewer page, docs
- Dependencies: P0-008/P0-010
- Expected result: judge can start canonical and fallback paths without terminal.
- Test: reviewer route starts fresh scoped run.
- Done: submission docs match UI.

### Phase 4: Public Story And Docs

#### P0-012 Redesign Public Site Narrative

- Files: `apps/web/src/pages/PublicSite.tsx`, `apps/web/src/styles.css`
- Dependencies: product definition
- Expected result: PM-KISAN context, problem, magic moment, trust, try.
- Test: public site explains PM-KISAN in first viewport.
- Done: technical sections reduced/collapsed.

#### P0-013 Add Submission Materials

- Files: `SUBMISSION.md`, `ORIGINALITY.md`, `DEMO.md`, `README.md`, `HACKATHON_COMPLIANCE.md`, `docs/AI_BUILD_LOG.md`
- Dependencies: P0-011
- Expected result: reviewer instructions, source, video placeholder, limitations, validation.
- Test: doc checklist review.
- Done: no missing submission requirement.

#### P0-014 OpenAI/Codex Evidence

- Files: `docs/AI_BUILD_LOG.md`, `HACKATHON_COMPLIANCE.md`
- Dependencies: secure key availability
- Expected result: authorized live proof or honest fallback-only record.
- Test: health/UI reflects actual AI state.
- Done: no false AI claim.

### Phase 5: Quality And Deployment

#### P0-015 Update Tests

- Files: `tests/e2e/*.spec.ts`, `apps/api/tests/*.ts`, `packages/*/tests/*.ts`
- Dependencies: P0-004 through P0-011
- Expected result: tests match new workflow.
- Test: `pnpm test`, `pnpm test:e2e`.
- Done: desktop and mobile P0 pass.

#### P0-016 CI/Smoke Additions

- Files: `.github/workflows/ci.yml`, `playwright.config.ts`, `scripts/release-gate.ts`
- Dependencies: P0-015
- Expected result: mobile E2E, smoke checklist, typegen/audit gates.
- Test: CI green.
- Done: latest run recorded.

#### P0-017 Final Deploy And Rehearsal

- Files: docs only unless deployment config changes
- Dependencies: all P0
- Expected result: live URL ready, demo under three minutes.
- Test: two timed runs and one fallback.
- Done: `SUBMISSION.md` validation filled.

## Phase 6: P1 Polish

- Focused `/case/:alias/sms` route or removal.
- Focused `/case/:alias/packet` route or removal.
- Packet copy/download content validation.
- public-site performance trim.
- OpenAI live explanation if not done.
- invalid-case not-found.
- Kisan eMitra comparison snippet.

## Critical Path

```text
P0-001
  -> P0-002
  -> P0-004
  -> P0-005
  -> P0-008/P0-009
  -> P0-015
  -> P0-017
```

