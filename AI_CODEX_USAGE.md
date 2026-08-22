# AI And Codex Usage

## Application AI

The application includes a direct OpenAI Responses API structured-output path.

Allowed:

- classify safe ambiguous service intent;
- understand English and Roman Hindi/Hinglish;
- explain deterministic recovery outputs in plain language;
- interpret visibly synthetic text evidence.

Not allowed:

- decide eligibility;
- invent blockers;
- change case or payment state;
- perform eKYC;
- query live systems;
- file a grievance;
- generate unbounded production SMS.

Control commands such as `STOP`, `START`, `DONE`, `YES`, `CHECK`, `STATUS`,
`HELP`, `MENU` and `CALL` bypass OpenAI.

## Deterministic fallback

The complete canonical journey works without an OpenAI key. Invalid output,
timeout, missing credentials or claim/authority validation failure uses reviewed
deterministic copy.

The current local and deployed environments do not have `OPENAI_API_KEY`
configured. The UI and documentation must therefore describe live output as
deterministic fallback, not as a live model response.

## AI-assisted engineering

OpenAI-based coding agents in Cursor contributed to:

- PM-KISAN research synthesis;
- product and architecture planning;
- TypeScript implementation;
- tests and debugging;
- consumer UX transformation;
- Cloudflare deployment preparation;
- security and compliance review;
- documentation.

## Standalone Codex

The Codex CLI is installed:

```text
codex 0.1.2504161551
```

An earlier read-only review attempt failed because no OpenAI API key was
available. Do not claim successful standalone Codex use unless an authorized
review is later run and its date, prompt, result and fixes are recorded.

