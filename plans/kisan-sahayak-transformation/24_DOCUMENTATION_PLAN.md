# 24 Documentation Plan

## Missing Required Documentation

Add before submission:

- `SUBMISSION.md`
- `HACKATHON_BRIEF.md` or equivalent archived source text/links when available
- `HACKATHON_FAQ.md` or equivalent archived source text/links when available
- `ORIGINALITY.md`
- demo video checklist/link placeholder
- reviewer access instructions
- final validation record

Do not invent organizer rules. If exact source text/URLs are unavailable, state that constraints are taken from the project prompt/context and remain unverified against the original organizer page.

## Existing Docs To Update

| File | Change |
|---|---|
| `README.md` | Update product positioning, live AI status, database credential rotation status, reviewer flow, current limitations. |
| `DEMO.md` | Rewrite demo around message -> cards -> self-report -> recheck. Remove dashboard-first steps. |
| `ARCHITECTURE.md` | Clarify implemented truth versus future/ideal claims; avoid overclaiming append-only/task history. |
| `SECURITY.md` | Add run scope and raw input minimization. Record production no-go. |
| `MOCK_INTEGRATIONS.md` | Clarify which mock adapters are actively used and which are boundaries. |
| `HACKATHON_COMPLIANCE.md` | Add organizer clarifications and live-AI/Codex status after validation. |
| `docs/AI_BUILD_LOG.md` | Add authorized Codex/live OpenAI outcome or fallback-only statement. |
| `.env.example` | Remove/defer unused real SMS/Cloudflare token variables from default path. |

## New `SUBMISSION.md` Outline

```markdown
# Kisan Sahayak Submission

## Live Demo
URL:

## Source
Repository:

## Reviewer Access
No login required / synthetic credentials if required:

## Canonical Demo
Input:
Expected:

## What Is Real

## What Is Synthetic

## What Is Mocked

## What Is Future Only

## OpenAI/Codex Contribution

## Limitations

## Validation
Commit:
Date:
Checks:

## Demo Video
Link:
```

## New `ORIGINALITY.md` Outline

- Created for hackathon.
- Source repository history.
- Custom code/assets.
- AI-assisted build disclosure.
- No copied government branding.
- No private APIs.
- Open-source dependency license summary.

## Reviewer Instructions

Include:

- live URL;
- no-login or demo credential;
- canonical case `KS-42`;
- canonical input;
- fallback case `KS-93`;
- reset instructions;
- do not enter real data;
- expected duration under three minutes.

## Validation Record

Record:

- commit SHA;
- database credential rotation complete;
- `/health` output summary;
- `pnpm check`;
- production E2E result;
- mobile E2E result;
- OpenAI/Codex validation;
- demo rehearsal timings.

## Documentation Tone

- Be honest.
- Avoid claiming field-measured impact.
- Avoid "official" or "we recover payment."
- Say "synthetic case" and "mocked recheck."
- Separate product vision from implemented demo.

