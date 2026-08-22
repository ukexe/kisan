# 00 Master Plan

## Executive Direction

Kisan Sahayak should be transformed from a technically impressive synthetic PM-KISAN recovery prototype into a judge-ready, consumer-first recovery experience. The existing React/Hono/Cloudflare Worker/PostgreSQL/Hyperdrive foundation should be retained. The transformation should not re-platform the app, rewrite the schema, add real SMS, add government integrations, or expand infrastructure. The work is a focused product correction: make the citizen journey causal, mobile-first, simple, honest, and memorable.

The final product should be:

> An SMS-first PM-KISAN recovery companion that turns a missing installment complaint into the correct next actor, action, checklist, recheck, and escalation path using synthetic data and mocked government systems.

## Non-Negotiable Decisions

- The project remains an independent hackathon prototype, not an official PM-KISAN service.
- The main demo remains a working proof of concept, not a Figma or storyboard-only submission.
- The consumer experience is primary. Dashboards, adapters, events, state machines, and metrics support the demo but do not lead it.
- The current TypeScript monorepo, Worker, static assets, Hyperdrive, PostgreSQL, fixtures, rules, SMS simulator, packet builder, and safety gates should be retained.
- Live PM-KISAN, UIDAI, PFMS, NPCI, bank, land-record, grievance, Mobile Seva, Kisan eMitra, scraping, browser automation, and real SMS integrations remain out of scope.
- The current database was claimed, but the previously exposed database credential must be rotated before public release.
- OpenAI is implemented but not configured in the live Worker. The final submission must either show one validated live OpenAI path or clearly submit the deterministic fallback as the working demo while documenting the unavailable key.

## Primary Problem

A PM-KISAN beneficiary expected a Rs. 2,000 installment, did not receive it, and cannot quickly tell whether the next step belongs to a CSC/eKYC channel, bank/NPCI mapper, State/local office, payment workflow, or grievance channel.

## Winning Product Shape

```text
Citizen message
  -> synthetic consent/disclosure
  -> two-blocker diagnosis
  -> office-ready recovery cards
  -> user self-report
  -> explicit mocked recheck
  -> synthetic payment outcome or draft escalation
```

## Magic Moment

The user enters: `PM Kisan ka paisa nahi aaya`.

The product responds:

```text
You do not need to decode PM-KISAN status.
I found 2 separate demo blockers:
1. eKYC needs action.
2. Bank DBT mapping needs action.

First: go to CSC/official eKYC route.
Then: ask the bank for Aadhaar DBT/NPCI mapper update.
Do not share Aadhaar, OTP, or bank details here.
```

This is the memorable interaction. It is not a chatbot answer; it is a status-to-action transformation.

## P0 Transformation Work

1. Make the first message causally trigger diagnosis.
2. Separate SMS `YES` self-report from mocked official-state recheck.
3. Add server-side run/reviewer scoping so public users cannot enumerate and mutate each other's synthetic runs.
4. Stop exposing global dashboards in the default consumer shell.
5. Redesign `/app` into a focused SMS-to-recovery journey, not a fixture/operator workspace.
6. Add explicit disclosure acceptance and reviewer access instructions.
7. Make `KS-42` the primary path and `KS-93` the secondary fallback; hide other fixtures from the judge path.
8. Gate packet generation behind an unresolved/waiting state in the user journey.
9. Fix dependency graph language so physical/State/exclusion blockers cannot be hidden by "visible prerequisites clear."
10. Minimize raw freeform text persistence and add tests for unmatched name/address/village text.
11. Rotate exposed database credential and verify Hyperdrive readiness.
12. Add mobile 360px E2E for the primary journey.
13. Add deployed smoke test checklist.
14. Produce missing submission documents and demo video checklist.

## Explicit Non-Goals

- No rewrite to Next.js, Pages, D1, KV, R2, Queues, Durable Objects, or Neon Functions.
- No full event-sourcing rewrite before the deadline.
- No full auth provider or production RBAC.
- No all-15-failure public demo.
- No live SMS provider or DLT setup.
- No government-style branding or official sender.
- No real status parsing.
- No real document upload/OCR.
- No new animation framework, 3D, decorative Three.js, analytics vendor, or observability vendor.

## Artifact Index

- `01_CURRENT_STATE_AUDIT.md`: implemented, partial, broken, unnecessary, and missing inventory.
- `02_HACKATHON_ALIGNMENT_AUDIT.md`: rule-by-rule compliance gaps.
- `03_PRODUCT_REDEFINITION.md`: final problem, positioning, product definition, and scoring.
- `04_PRIMARY_USER_AND_PERSONA.md`: one primary persona and secondary actors.
- `05_CONSUMER_JOURNEY.md`: end-to-end citizen flow and what each layer does.
- `06_MAGIC_MOMENT.md`: memorable interaction and implementation requirements.
- `07_NOVELTY_ANALYSIS.md`: competitive difference and chatbot/government-site objections.
- `08_CONSUMER_UX_REDESIGN.md`: route and screen redesign plan.
- `09_SMS_EXPERIENCE_PLAN.md`: SMS entry, command, fallback, and safety.
- `10_MOBILE_WEB_EXPERIENCE.md`: optional recovery page and mobile behavior.
- `11_AI_REDESIGN_PLAN.md`: bounded AI contracts and fallbacks.
- `12_WORKFLOW_REDESIGN.md`: simplified workflow/state model.
- `13_BACKEND_CHANGE_PLAN.md`: service and repository changes.
- `14_DATABASE_CHANGE_PLAN.md`: what to keep, avoid, and optionally migrate.
- `15_API_CHANGE_PLAN.md`: endpoint contracts and removals.
- `16_FRONTEND_CHANGE_PLAN.md`: exact route/component work.
- `17_DESIGN_SYSTEM_PLAN.md`: visual identity and component language.
- `18_PUBLIC_WEBSITE_PLAN.md`: explanation-site narrative.
- `19_DEMO_STRATEGY.md`: three-minute run of show.
- `20_REVIEWER_ACCESS_PLAN.md`: access, reset, demo account/no-login policy.
- `21_CLOUDFLARE_DEPLOYMENT_PLAN.md`: deployment, secrets, smoke, rollback.
- `22_TESTING_PLAN.md`: P0 through P3 test gate.
- `23_SECURITY_PLAN.md`: synthetic privacy, run scoping, and release gates.
- `24_DOCUMENTATION_PLAN.md`: required docs and submission materials.
- `25_FEATURE_KEEP_REMOVE_ADD.md`: feature matrix.
- `26_SCOPE_CUT_PLAN.md`: explicit things not to build.
- `27_AGENT_PARALLELIZATION_PLAN.md`: future coding-agent ownership.
- `28_IMPLEMENTATION_TASK_GRAPH.md`: exact task list and dependencies.
- `29_FINAL_ARCHITECTURE.md`: current prototype and future production diagrams.
- `30_FINAL_DEFINITION_OF_DONE.md`: acceptance checklist.
- `EXECUTIVE_DECISION.md`: final decision memo.

