# Executive Decision

## 1. What Are We Building Now?

We are transforming Kisan Sahayak into a consumer-first, SMS-entry PM-KISAN recovery companion. The main journey starts with one missing-payment message, shows two actor-owned recovery cards, tracks self-reported progress, runs an explicit mocked recheck, and ends in a synthetic outcome or draft packet.

## 2. What Are We Stopping?

- Public dashboard-first presentation.
- Fixture-first `/app` onboarding.
- SMS confirmation that silently applies mocked official-state update.
- Ungated packet generation as a primary action.
- Real SMS, live government integration, and production infrastructure expansion.
- All-fixture public demo complexity.

## 3. What Are We Changing?

- First message must cause diagnosis.
- `YES` marks self-report only.
- `CHECK` or explicit recheck applies mocked update.
- Consumer shell hides dashboards.
- Mobile recovery page leads with the next action.
- Public site explains PM-KISAN quickly.
- Run scope prevents cross-visitor mutation.
- Raw freeform text is minimized.
- Submission docs and reviewer path are added.

## 4. Strongest Consumer Experience

User sends:

```text
PM Kisan ka paisa nahi aaya
```

Kisan Sahayak replies with:

- 2 blockers found;
- first actor: CSC/official eKYC route;
- second actor: bank DBT/NPCI mapper;
- exact ask;
- what to carry;
- what not to share;
- what happens next.

## 5. Magic Moment

One frustrated sentence becomes two office-ready recovery cards.

## 6. What Makes This Different?

It is not ChatGPT plus FAQ. It is a synthetic recovery case with deterministic blocker diagnosis, actor routing, task state, SMS self-report, explicit mocked recheck, and packet fallback.

## 7. MVP

P0 MVP:

- `KS-42` canonical journey;
- `KS-93` packet fallback;
- SMS simulator;
- mobile recovery page;
- self-report/recheck split;
- run scope;
- no real data;
- deterministic fallback;
- optional live OpenAI proof.

## 8. Explicitly Out Of Scope

- Live PM-KISAN.
- Aadhaar/eKYC.
- Bank/NPCI/PFMS.
- land-record integration.
- grievance filing.
- real SMS provider.
- full auth/RBAC.
- event-sourcing rewrite.
- all 15 failures in public demo.
- production dashboards.
- 3D/visual gimmicks.

## 9. What Will The Judge See?

- Public site explaining PM-KISAN and the idea.
- Try flow.
- One message.
- Two blocker/action cards.
- Self-report.
- Mocked recheck.
- Synthetic outcome or draft packet.
- Trust boundary.

## 10. What Will The Judge Not See By Default?

- dashboards;
- database schema;
- raw event logs;
- idempotency keys;
- mock adapter internals;
- all fixtures;
- OpenAPI;
- terminal commands.

## 11. Final Architecture

```text
Consumer
  -> SMS/in-app channel
  -> Cloudflare Worker API
  -> safety/disclosure gate
  -> bounded AI explanation
  -> deterministic rules
  -> case/SMS/mock workflow
  -> mocked government-like adapters
  -> PostgreSQL via Hyperdrive
```

## 12. Implementation Order

1. Rotate database credential and verify Hyperdrive.
2. Add run scoping.
3. Minimize raw text.
4. Fix first-message diagnosis.
5. Add `CHECK` and self-report/recheck split.
6. Fix dependency/packet readiness.
7. Redesign `/app` and case page.
8. Hide dashboards and add reviewer mode.
9. Update public site.
10. Add submission docs.
11. Update tests and CI.
12. Deploy, smoke test, rehearse, record video.

## 13. Top Five Risks

1. Public run isolation/privacy remains weak.
2. Demo still looks like a chatbot or dashboard.
3. Live OpenAI/Codex proof remains incomplete.
4. Synthetic payment overclaims recovery.
5. Deadline consumed by non-P0 infrastructure.

## 14. Single Most Important Thing

Get the magic moment right:

> The citizen's complaint must visibly become a simple, trustworthy, actor-owned recovery plan.

If that works, the backend depth supports the idea. If it does not, the project becomes another technical demo.

## Self-Critique Incorporated

### Are We Still Overengineering?

The plan deliberately keeps the deployed backend but removes backend complexity from the judge path. It rejects queues, object storage, real SMS, all-fixture demos, full auth, and event-sourcing rewrites before submission.

### Could This Be Mistaken For An SMS Chatbot?

Yes, if the UI continues to lead with a phone composer. The plan fixes this by making the visible output recovery cards, actor routing, self-report, mocked recheck, and packet fallback.

### Could A Judge Understand PM-KISAN Without Research?

Only if the public site adds the 15-20 second PM-KISAN explanation. This is P0.

### Are We Building Things Judges Do Not Care About?

The current dashboards are useful proof but not the product. The plan hides them from the default flow.

### Is The Demo Memorable?

It becomes memorable if one sentence visibly turns into two office-ready cards. The previous architecture-first demo is less memorable.

### Can This Be Completed Before Submission?

Yes, if the coding agent executes the P0 graph only and does not expand into secondary fixtures, real SMS, dashboards, or infrastructure.

### Are We Adding Useful Features Or Interesting Features?

Selected features reduce citizen confusion: action cards, `CHECK` recheck, mobile page, reviewer mode. Interesting but low-value features are cut or hidden.

### Could The Product Be Simpler?

Yes. The simplest judge path is one canonical synthetic case and one fallback packet case. That is the planned default.

