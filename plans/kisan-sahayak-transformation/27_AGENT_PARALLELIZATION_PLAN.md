# 27 Agent Parallelization Plan

## Goal

Allow future coding agents to execute the transformation without reinterpreting product strategy or creating merge conflicts.

## Agent Ownership

### Agent A: Consumer Frontend

Files:

- `apps/web/src/App.tsx`
- `apps/web/src/components/AppShell.tsx`
- `apps/web/src/pages/AppHome.tsx`
- `apps/web/src/pages/CasePage.tsx`
- `apps/web/src/components/CaseWorkspace.tsx`
- `apps/web/src/components/SmsSimulator.tsx`
- `apps/web/src/components/DependencyGraph.tsx`
- `apps/web/src/components/Shared.tsx`
- `apps/web/src/styles.css`
- `tests/e2e/*.spec.ts`

Responsibilities:

- SMS-first `/app`;
- mobile recovery page;
- hide dashboards from consumer shell;
- disclosure acceptance;
- confirmation/recheck UI;
- mobile E2E.

Avoid:

- API schema changes except agreed client calls.

### Agent B: Backend Workflow/API

Files:

- `apps/api/src/index.ts`
- `apps/api/src/service.ts`
- `apps/api/src/repository.ts`
- `apps/api/src/postgres-repository.ts`
- `packages/api-contract/src/index.ts`
- `apps/api/tests/*.test.ts`

Responsibilities:

- run scope;
- first-message diagnosis;
- `YES`/`CHECK` split;
- packet readiness;
- raw input minimization;
- consumer projection.

Avoid:

- frontend layout changes.
- database migration unless approved.

### Agent C: SMS/Rules/AI/Safety

Files:

- `packages/sms/src/index.ts`
- `packages/sms/tests/sms.test.ts`
- `packages/rules-engine/src/index.ts`
- `packages/rules-engine/tests/rules.test.ts`
- `packages/ai-orchestration/src/index.ts`
- `packages/ai-orchestration/tests/ai.test.ts`
- `packages/safety/src/index.ts`
- `packages/safety/tests/safety.test.ts`

Responsibilities:

- `CHECK` command;
- no AI for control commands;
- AI intent to bounded command;
- dependency graph truthfulness;
- forbidden-copy expansion;
- safety tests.

Avoid:

- API route changes unless coordinated with Agent B.

### Agent D: Public Site And Documentation

Files:

- `apps/web/src/pages/PublicSite.tsx`
- `apps/web/src/pages/AboutSafety.tsx`
- `README.md`
- `DEMO.md`
- `SECURITY.md`
- `MOCK_INTEGRATIONS.md`
- `HACKATHON_COMPLIANCE.md`
- `docs/AI_BUILD_LOG.md`
- new `SUBMISSION.md`
- new `ORIGINALITY.md`
- possible `HACKATHON_BRIEF.md`, `HACKATHON_FAQ.md`

Responsibilities:

- public narrative;
- submission materials;
- reviewer instructions;
- limitations;
- demo script;
- OpenAI/Codex evidence.

Avoid:

- touching backend logic.

### Agent E: Delivery/QA/Cloudflare

Files:

- `.github/workflows/ci.yml`
- `playwright.config.ts`
- `vitest.config.ts`
- `scripts/release-gate.ts`
- `wrangler.jsonc`
- deployment docs

Responsibilities:

- CI gates;
- mobile and deployed smoke tests;
- typegen check;
- database credential rotation checklist;
- smoke/rollback docs.

Avoid:

- changing app product behavior unless test-driven.

## Sequential Dependencies

1. Backend run scope and consumer projection.
2. SMS `CHECK` and service semantics.
3. Frontend consumer flow.
4. Tests updated for new flow.
5. Public site/documentation updated.
6. Deployment smoke and rehearsal.

## Merge Conflict Avoidance

- Only Agent A edits `styles.css`.
- Only Agent B edits `service.ts` and API routes.
- Only Agent C edits packages unless API contracts require coordination.
- Only Agent D edits docs/public narrative.
- Only Agent E edits CI/config.
- Use short branches/PRs per P0 task group.

## Parallelizable Work

Can run in parallel after API contract is frozen:

- public site redesign;
- docs/submission;
- design-system component prep;
- safety/AI tests;
- CI smoke additions;
- reviewer route copy.

Must be sequential:

- service semantics before E2E tests;
- run scope before frontend relies on it;
- packet readiness before packet route;
- credential rotation before final deployment proof.

