# 01 Current State Audit

## Summary

The repository is a working, deployed hackathon prototype with a strong synthetic recovery engine. It is not unfinished scaffolding. The main issue is product shape: the implementation exposes internal dashboards, technical state, and mock-adapter mechanics more prominently than the consumer recovery journey.

Current live state:

- Worker: `kisan-sahayak`
- URL: `https://kisan-sahayak.ukexe06.workers.dev`
- Database path: PostgreSQL through Cloudflare Hyperdrive `kisan-sahayak-postgres`
- Live health: ready, prototype mode, simulator SMS, live government adapters disabled, packet filing disabled
- OpenAI: not configured in the live Worker; deterministic fallback is active
- Database ownership: claimed, but old credential was exposed and must be rotated

## Implementation Inventory

| Feature | Current State | Quality | Rule Alignment | Keep / Change / Remove | Reason |
|---|---|---:|---:|---|---|
| Public explanation site `/` | Implemented | High polish, too long | Partial | Redesign | Explains safety and architecture but over-indexes on technical proof. |
| App shell | Implemented | Functional | Weak consumer alignment | Change | Exposes dashboards beside SMS workspace. |
| SMS simulator | Implemented | Strong technical behavior | Good | Keep and redesign | Must become the consumer entry, not one panel in a demo workspace. |
| First-message diagnosis | Partially implemented | Misleading | Weak | Change | Case is prepared before the first message through session creation. |
| Consent/disclosure | Visually present | Incomplete | Medium | Change | API sends accepted disclosure automatically; no explicit acknowledgment path. |
| Deterministic rules | Implemented | Strong | Strong | Keep | Core differentiator; rules classify blockers and actors. |
| AI explanation | Implemented, live key absent | Safe fallback | Medium | Keep and prove | Need one live validated path or honest fallback-only submission. |
| OpenAI/Codex proof | Build log only | Incomplete | Weak | Add | Standalone Codex review failed; live inference absent. |
| `KS-42` primary flow | Implemented | Working | Strong except causality/recheck | Keep and fix | Best demo path. |
| SMS `DONE -> YES` | Implemented | Works but over-coupled | Weak | Change | `YES` self-report immediately applies mocked state update. |
| Web task completion | Implemented | One-click | Weak | Change | Needs confirmation and clearer self-report/recheck split. |
| Mock adapter recheck | Implemented | Useful | Medium | Keep, make explicit | Must be visibly separate from user self-report. |
| Synthetic payment cycle | Implemented | Good demo closure | Risky overclaim | Keep with labels | Use as mocked outcome, not success promise. |
| Packet fallback | Implemented | Safe but ungated | Medium | Change | Should be an escalation path after unresolved/waiting state. |
| Dependency graph | Implemented | Partial | Weak for secondary cases | Change | Can say clear while physical/State/exclusion blocker remains. |
| Evidence upload | Implemented for text/JSON/MD | Secondary | Medium | Hide/simplify | Not needed in primary judge path. |
| Dashboard overview | Implemented | Demo/operator only | Low consumer value | Hide | Do not force judges through it. |
| Dashboard cases | Implemented | Public global list | Risk | Hide/change | Exposes all synthetic runs. |
| Dashboard workflows | Partial | SMS state not highlighted | Low | Hide | Technical proof only. |
| Dashboard integrations | Static | Misleading health | Low | Hide/change | Health is hardcoded. |
| Dashboard audit | Partial | Useful internally | Medium | Hide | Not consumer-critical. |
| Dashboard health | Partial | Developer route | Medium | Hide | Useful for smoke, not public flow. |
| Demo controls | Implemented | Useful | Medium | Keep internal | Reviewer/presenter route only. |
| Run isolation | Naming only | Risk | Weak | Change | Server does not enforce ownership/scope. |
| Raw freeform input | Stored when unblocked | Risk | Weak | Change | Minimize unmatched PII risk. |
| PostgreSQL schema | Implemented, broad | Overbuilt | Good enough | Keep | Avoid migration unless P0 requires it. |
| Relational audit | Partially append-only | Mixed | Overclaimed | Clarify/fix selectively | Task/SMS history is rebuilt, not fully append-only. |
| OpenAPI | Summary stub | Incomplete | Weak | Change | Not an executable contract. |
| CI | Passing | Strong | Good | Keep/add P0 checks | Needs mobile E2E, smoke, typegen, audit. |
| Deployment | Live | Healthy | Good | Keep | Do not migrate platform. |

## Screen Audit

| Screen | Purpose | User | Current Problem | Keep | Remove | Redesign | Demo Importance |
|---|---|---|---|---:|---:|---:|---:|
| `/` public site | Explain project | Judge/public | Too technical and long | Yes | Technical deep sections | Yes | High |
| `/about-safety` | Safety boundary | All | Too English/technical | Yes | No | Minor | Medium |
| `/app` | Start demo | Judge/citizen | Fixture-first, not SMS-first | Yes | Duplicate start actions | Yes | Critical |
| `/demo` | Alias | Presenter | Same as `/app` | No | Yes | Optional reviewer mode | Low |
| `/case/:alias` | Recovery page | Citizen/helper | Long, technical, no section focus | Yes | Raw trace as default | Yes | Critical |
| `/case/:alias/sms` | Focused SMS route | Citizen | Same as full case | No | Alias behavior | Yes | Medium |
| `/case/:alias/packet` | Packet route | Citizen | Same as full case | No | Alias behavior | Yes | Medium |
| `/dashboard` | Operator overview | Internal | Public by default | Internal only | Consumer nav | Yes | Low |
| `/dashboard/cases` | Case queue | Internal | Global synthetic runs visible | Internal only | Consumer nav | Yes | Low |
| `/dashboard/workflows` | State proof | Internal/judge | Incomplete SMS state | Internal only | Consumer nav | Yes | Low |
| `/dashboard/integrations` | Mock proof | Judge/dev | Static health | Internal only | Consumer nav | Yes | Low |
| `/dashboard/audit` | Event proof | Judge/dev | Active-case dependent | Internal only | Consumer nav | Yes | Low |
| `/dashboard/health` | Technical health | Dev | Raw config terms | Internal only | Consumer nav | Yes | Low |
| `/dashboard/demo-controls` | Reset/start | Presenter | Public internal controls | Reviewer only | Consumer nav | Yes | Medium |

## What Is Functional

- Static public site and app load.
- Six fixtures validate.
- `KS-42` can diagnose two blockers.
- SMS simulator processes canonical Hinglish input.
- Tasks are created and can be marked.
- Mock updates can clear eKYC/bank mapping.
- Synthetic payment cycle can reach credited state.
- `KS-93` can generate an unfiled packet.
- Future/live endpoints refuse.
- Safety scans catch common identifier patterns and live-system requests.
- Deterministic fallback allows the demo to work without OpenAI.

## What Is Partial or Broken

- Diagnosis causality is staged, because starting a session prepares the case.
- SMS `YES` collapses self-report and mocked recheck into one user action.
- Public run isolation is not enforced server-side.
- Dashboards expose global synthetic state.
- Dependency graph omits several blocker families.
- Packet generation is immediate and not tied to unresolved escalation state.
- Secondary fixture paths are not demo-complete.
- AI intent classification does not affect SMS command routing.
- OpenAPI is not a full contract.
- Metrics reset per request and should not be used as evidence.
- Raw unmatched user text can persist in projections/events.

## What Is Overengineered

- 13 package monorepo for a narrow POC.
- 22-table schema when reads depend mainly on JSON projections.
- Eight dashboard routes for a consumer-side evaluation.
- Broad adapter and AI tool catalogs beyond active behavior.
- Production SMS placeholder and environment surface.
- Extensive public technical narrative.
- All-fixture/all-failure ambitions in the judge path.

## What Should Be Retained

- Worker/static-asset architecture.
- PostgreSQL/Hyperdrive implementation.
- Synthetic fixtures and deterministic rules.
- Safety gates and non-official disclosures.
- SMS simulator.
- Packet builder.
- Mock adapters as internal boundaries.
- E2E and unit testing foundation.
- Documentation of limitations.

## What Should Be Redesigned

- `/app` as SMS-first entry.
- `/case/:alias` as mobile recovery page.
- Dashboard exposure and route tree.
- Consumer copy, typography, and information order.
- Self-report/recheck semantics.
- Packet readiness and escalation.
- Reviewer access/reset flow.
- Deployment/release gate documentation.

## What Should Be Removed or Hidden

- Dashboard links from consumer shell.
- `/demo` alias unless turned into scripted reviewer mode.
- Identical `/case/:alias/sms` and `/packet` behavior.
- Public raw dashboard/metrics route in the main flow.
- Decorative orbit/floating-card animations.
- Production SMS placeholder from default build story.
- Empty `@ks/test-support` package if no helper is added.

## Missing

- Original organizer brief/FAQ archive.
- `SUBMISSION.md`, originality/provenance doc, reviewer instructions, demo-video checklist/link.
- Server-side run scope.
- Explicit disclosure acceptance.
- Live OpenAI proof or fallback-only submission language.
- Mobile canonical E2E.
- Deployed smoke tests.
- Run cleanup/capacity plan.
- Database credential rotation record.

