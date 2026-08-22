# 16 Frontend Change Plan

## Frontend Strategy

Preserve React/Vite/React Router. Redesign route hierarchy and components around the consumer journey. Keep dashboards as internal/reviewer proof but remove them from default navigation.

## Route Plan

| Route | Current | Target |
|---|---|---|
| `/` | Technical public story | Short public explainer with PM-KISAN context and Try CTA. |
| `/about-safety` | Safety page | Keep, simplify language, link from app. |
| `/app` | Fixture picker + SMS + preview | SMS-first consumer entry for canonical case. |
| `/demo` | Duplicate `/app` | Remove or convert to reviewer script route. |
| `/case/:caseAlias` | Full technical workspace | Mobile recovery page. |
| `/case/:caseAlias/sms` | Duplicate case page | Implement focused SMS or remove. |
| `/case/:caseAlias/packet` | Duplicate case page | Implement focused packet or remove. |
| `/dashboard/*` | Public internal UI | Move behind `/internal/*` or reviewer-only link. |
| `/reviewer` | Missing | Add scripted judge/presenter path. |
| `*` | Redirects home | Add not-found page. |

## File-By-File Changes

| File | Change |
|---|---|
| `apps/web/src/App.tsx` | Split consumer/reviewer/internal routes; remove identical aliases or implement focused route behavior; add not-found. |
| `apps/web/src/components/AppShell.tsx` | Consumer nav only: Recovery, SMS, Safety. Hide dashboards. Add reviewer/internal entry from footer or query mode. |
| `apps/web/src/pages/PublicSite.tsx` | Shorten to problem, PM-KISAN context, magic moment, trust, try. Remove deep technical sections from primary page. |
| `apps/web/src/pages/AppHome.tsx` | Replace fixture rail with complaint-first entry. Add explicit disclosure acceptance and language choice. |
| `apps/web/src/pages/CasePage.tsx` | Handle invalid/stale case state; focus route target after async load; support SMS/packet focused modes if retained. |
| `apps/web/src/components/CaseWorkspace.tsx` | Split monolith; prioritize current blocker/action; hide technical trace; add confirmation and packet readiness states. |
| `apps/web/src/components/SmsSimulator.tsx` | Add `CHECK`; show SMS session state; larger text/buttons; preserve failed draft; distinguish fill vs send quick actions. |
| `apps/web/src/components/DependencyGraph.tsx` | Rename to consumer-friendly progress; include non-graph blockers in summary; avoid "clear" if active failures remain. |
| `apps/web/src/components/Shared.tsx` | Add confirmation modal, inline field error, success live announcement, not-found state. |
| `apps/web/src/context/DemoContext.tsx` | Stop fetching global cases/dashboard in consumer path. Store scoped run token. Update actions for message, self-report, recheck. |
| `apps/web/src/lib/api.ts` | Align with scoped consumer projection; remove unused broken health helper or handle raw health. |
| `apps/web/src/styles.css` | Reduce public animations; improve core font sizes and touch targets; route-scope sections if feasible. |

## AppHome Target Layout

```text
[Disclosure banner]
PM-KISAN payment not received?
Send one synthetic demo message:
[ PM Kisan ka paisa nahi aaya           ][Send]

Language: English | Roman Hindi
This demo uses case KS-42.

After send:
2 issues found
[Open recovery plan]
```

Reviewer-only:

- change fixture;
- start fresh run;
- open internal proof.

## Case Page Target Layout

Desktop:

```text
Left: Recovery plan
Right: SMS / current task
Bottom: optional proof drawer
```

Mobile:

```text
Summary
Current blocker
Current action card
SMS/self-report
Recheck
Second task
Outcome/escalation
Why/proof
```

## Internal Dashboard Treatment

Keep dashboards only if:

- they are not in consumer nav;
- they are labelled "Internal synthetic proof";
- global aggregate data is not confused with citizen data;
- mutation controls require reviewer/internal mode.

Otherwise, defer dashboards from submission.

## Frontend Tests

P0:

- public site explains PM-KISAN in first viewport;
- `/app` first control visible at 360px;
- disclosure must be accepted before case creation;
- primary message diagnoses blockers;
- dashboard links absent from consumer shell;
- mobile canonical journey works;
- task confirmation appears before self-report;
- `CHECK` recheck updates mock state separately;
- packet route/section shows not-ready or draft-only correctly;
- invalid case shows recovery action, not stale case.

P1:

- evidence states;
- internal dashboards;
- copy/download packet content;
- reduced motion/high contrast;
- Firefox/WebKit.

