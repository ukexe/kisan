# Final validation

Validation date: 2026-08-23

## Build and code quality

- release safety gate: passed;
- Biome lint/format: passed;
- TypeScript: passed;
- Vite production build: passed;
- Wrangler dry-run bundle: passed;
- generated Worker bindings: current;
- production dependency audit: no known vulnerabilities;
- `pnpm check`: passed.

Local runtime warning: the workstation uses Node 22.11.0 while the repository,
Vite and `.node-version` require Node 22.12.0 or newer. CI uses 22.12.0.

## Unit and integration tests

- test files: 11 passed;
- tests: 104 passed;
- PostgreSQL integration used an isolated PostgreSQL 17 database;
- no unit/integration skips in the final database-backed run.

Coverage includes:

- six fixtures and `PMK-F001`–`PMK-F015`;
- natural English, Hindi and Hinglish intent;
- contextual bank-task completion;
- YES/self-report versus CHECK/recheck;
- STOP/START/HELP and Hindi equivalents;
- SMS two-segment budgets;
- Sinch and compatibility-adapter normalization/signatures;
- valid/invalid/stale webhook security;
- allowlist and replay/idempotency;
- live delivery callbacks and redacted browser feed;
- AI structured output/fallback authority;
- run isolation, packet gating and payment-state guards.

## Browser tests

Final local Playwright:

- 26 passed;
- 10 intentional project skips;
- desktop Chromium, Pixel-class mobile and explicit 360px project;
- responsive matrix: 360, 375, 390 and 412px.

Final deployed Playwright against
`https://kisan-sahayak.ukexe06.workers.dev`:

- 26 passed;
- 10 intentional project skips;
- canonical `KS-42` passed on all three projects;
- `KS-93` packet fallback passed on all three projects;
- public story, Hindi interaction, dark-mode persistence and empty login passed;
- serious/critical axe checks passed for public, login and diagnosed recovery.

The ten skips are expected: performance runs once on desktop; the four explicit
viewport-matrix tests run once on desktop rather than repeating in both mobile
projects.

## Performance

Final deployed three-sample result:

- median LCP: 392 ms;
- CLS: 0;
- maximum measured interaction latency: 136 ms;
- worst first deployed sample LCP: 1,772 ms;
- performance budgets passed.

Built initial application assets:

- main JS: approximately 89.65 KB gzip;
- main CSS: approximately 9.81 KB gzip;
- no video, heavy animation library, analytics or tracker.

## Visual QA

Manually inspected:

- public, login, conversation and recovery routes;
- 1440px desktop and 360px mobile;
- light and dark themes;
- mobile drawer/backdrop;
- interpretation stages;
- recovery cards and collapsed secondary detail;
- empty login and storage;
- no horizontal overflow;
- no collapsed card columns;
- no citizen audit trail/internal IDs.

Representative deployed screenshots:

- public desktop: `page-2026-08-22T20-55-58-981Z.png`;
- empty mobile login: `page-2026-08-22T20-56-58-155Z.png`.

## Deployment

- Cloudflare Worker: `kisan-sahayak`;
- public URL: <https://kisan-sahayak.ukexe06.workers.dev/>;
- runtime implementation commit: `2330817`;
- code upload version: `482a3446-d1d7-4a80-943d-87f88ae63895`;
- current secret-change version: `94fc844c-c98b-4083-b7c9-41ce8871c543`;
- Worker startup time reported by deploy: 41 ms;
- PostgreSQL through Hyperdrive: ready;
- `/ready`: passed;
- `/health`: passed;
- final deployed browser suite: passed.

Configured secret names:

- `DEMO_ADMIN_SECRET`;
- `DEMO_SESSION_SECRET`;
- `KS_REVIEWER_PASSWORD`.

## Product validation

- natural-language primary journey: passed;
- visible AI/fallback source: passed;
- real backend-derived progress stages: passed;
- two clear recovery actions: passed;
- user self-report is not external confirmation: passed;
- explicit deterministic recheck: passed;
- gated draft escalation: passed;
- simplified consumer navigation: passed;
- empty/manual login: passed;
- semantic dark mode: passed;
- Hindi, English and Hinglish: passed;
- no live government/bank integration: passed.

## SMS status

Implemented:

- `SmsProvider` abstraction;
- mock provider;
- selected Sinch live adapter;
- inbound and delivery webhooks;
- raw-body HMAC, timestamp/nonce and replay checks;
- one-phone allowlist and keyed hash;
- fixed/template outbound response layer;
- redacted live browser polling projection;
- STOP/HELP precedence;
- duplicate-safe processing.

Not externally available:

- no Sinch India Extended Short Code;
- no DLT/provider approval;
- no live SMS credentials;
- no actual-phone test.

Therefore the deployed UI correctly reports `SYNTHETIC DEMO`. Real SMS must not be
claimed.

## AI status

- bounded OpenAI structured-output path: implemented and tested;
- one natural-language interpretation call when configured;
- deterministic control-command bypass: tested;
- deterministic fallback: complete;
- deployed `OPENAI_API_KEY`: absent;
- deployed UI truthfully reports fallback;
- no successful standalone Codex CLI review is claimed.

## Database status

- Neon project and Kisan schema identified with authenticated management access;
- deployed PostgreSQL/Hyperdrive health: ready;
- migrations and seed: passed locally;
- previously exposed `neondb_owner` credential: not rotated.

The owner explicitly chose to defer the coordinated Neon password and Hyperdrive
rotation on 2026-08-23. This remains the primary external security blocker.

## Remaining manual/external actions

1. Rotate the Neon role credential and update Hyperdrive in one coordinated window.
2. Provision/approve the Sinch India Extended Short Code and DLT route if real SMS
   is required.
3. Run five real-phone conversations before changing the UI to `LIVE SMS`.
4. Add an authorized OpenAI key only if live model proof is required.
5. Record and link the final demo video.

## Reviewer credentials

- Username: `reviewer@kisansahayak.demo`
- Password: `KISAN-DEMO-2026`
- Instructions: [REVIEWER_ACCESS.md](REVIEWER_ACCESS.md)

The login form is intentionally empty and does not store or auto-insert these
credentials.
