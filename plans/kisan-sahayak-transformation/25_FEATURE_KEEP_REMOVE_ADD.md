# 25 Feature Keep Remove Add

## Comprehensive Matrix

| Feature | Current Implementation | Research Support | Hackathon Value | Consumer Value | Demo Value | Complexity | Recommendation |
|---|---|---:|---:|---:|---:|---:|---|
| Public site | Implemented, long | Medium | High | Medium | High | Medium | Redesign |
| Safety page | Implemented | High | Medium | Medium | Medium | Low | Keep |
| SMS simulator | Implemented | High | High | High | High | Medium | Keep/redesign |
| Fixture picker | Six public fixtures | Medium | Medium | Low | Medium | Low | Hide/simplify |
| Canonical `KS-42` | Implemented | High | Critical | Critical | Critical | Medium | Keep/fix |
| `KS-93` packet fallback | Implemented | High | High | Medium | High | Medium | Keep/gate |
| Other fixtures | Implemented | Medium | Medium | Low | Low | Medium | Hide |
| Deterministic rules | Implemented | High | Critical | High | High | Medium | Keep |
| AI explanation | Implemented, off live | High | High | Medium | High | Medium | Keep/prove |
| AI evidence reading | Implemented | Medium | Low | Low | Medium | Medium | Hide/defer |
| Case workspace | Implemented | High | High | High | High | High | Redesign |
| Dependency graph | Implemented partial | Medium | Medium | Medium | Medium | Low | Simplify/fix |
| Task cards | Implemented | High | Critical | Critical | Critical | Medium | Keep/redesign |
| Self-report | Implemented | High | Critical | High | High | Medium | Fix |
| Mocked recheck | Implemented | High | Critical | Medium | High | Medium | Make explicit |
| Synthetic payment cycle | Implemented | Medium | High | Medium | High | Medium | Keep carefully |
| Packet generation | Implemented | High | High | Medium | High | Medium | Gate |
| Evidence upload | Implemented | Medium | Low | Low | Medium | Medium | Hide |
| Timeline/audit | Implemented | Medium | Medium | Low | Medium | Medium | Collapse |
| Dashboard overview | Implemented | Low | Low | None | Medium | Medium | Hide |
| Case queue | Implemented | Low | Low | None | Low | Medium | Hide |
| Workflow dashboard | Partial | Low | Low | None | Low | Medium | Hide |
| Integration dashboard | Static | Low | Low | None | Medium | Low | Hide |
| Audit dashboard | Partial | Low | Low | None | Medium | Medium | Hide |
| Health dashboard | Partial | Low | Low | None | Low | Low | Hide |
| Demo controls | Implemented | Medium | Medium | None | High | Low | Move reviewer |
| Real SMS | Not implemented | Low for POC | Low | Medium later | Low | High | Cut |
| Real gov adapters | Refused | Forbidden | None | None | None | High | Cut |
| Accounts/login | Not implemented | Unclear | Medium if required | Low | Medium | Medium | Avoid unless required |
| Run scoping | Missing | High | High | Medium | High | Medium | Add |
| Submission docs | Missing | High | Critical | None | Critical | Low | Add |

## New Feature Candidates

| Idea | User Benefit | Novelty | Effort | Demo Impact | Risk | Alignment |
|---|---:|---:|---:|---:|---:|---:|
| SMS-to-action-card transformation | Immediate clarity | High | Medium | High | Low | High |
| Explicit `CHECK` mocked recheck | Honest state separation | Medium | Medium | High | Low | High |
| Mobile recovery page | Handles rich guidance | Medium | Medium | High | Low | High |
| "What not to share" warnings | Privacy protection | Medium | Low | High | Low | High |
| Reviewer mode | Easier judging | Low | Low | High | Low | High |
| Voice playback/IVR preview | Accessibility | Medium | Medium | Medium | Medium | Medium |
| Evidence upload polish | Packet context | Medium | Medium | Medium | Medium | Medium |
| Printable visit script | Practical offline use | High | Low | High | Low | High |
| Kisan eMitra comparison card | Judge clarity | Low | Low | Medium | Medium | Medium |
| Real SMS allowlist | Channel credibility | Low | High | Medium | High | Low |
| All-fixture gallery | Breadth | Low | Medium | Low | Medium | Low |
| Animated dependency graph | Visual proof | Medium | Medium | Medium | Medium | Medium |

## Selected 2-4 Improvements

1. SMS-to-action-card transformation.
2. Explicit self-report then mocked recheck.
3. Mobile recovery page with "what to ask / what not to share."
4. Reviewer mode with canonical and fallback paths.

## Feature Priority

### P0

- consumer SMS entry;
- first-message diagnosis;
- two recovery cards;
- self-report/recheck split;
- run scoping;
- packet fallback;
- mobile canonical E2E;
- disclosure/reviewer access;
- database credential rotation;
- submission docs.

### P1

- live OpenAI proof;
- focused packet route;
- public-site narrative redesign;
- mobile accessibility polish;
- deployed smoke workflow;
- safety tests for unmatched PII-risk text;
- copy/download human-readable packet.

### P2

- evidence upload polish;
- internal proof drawer;
- `KS-64` no-eligibility counterexample;
- real OpenAPI generation;
- browser matrix beyond Chromium.

### P3

- voice playback;
- all-fixture reviewer gallery;
- detailed technical dashboards;
- performance automation.

### CUT

- real SMS provider;
- government integrations;
- production SMS placeholder in main story;
- public operator dashboard;
- decorative 3D/particles;
- all-15-failure demo;
- full auth/RBAC;
- event-sourcing rewrite.

