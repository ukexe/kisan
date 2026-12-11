# Final validation

Validation date: 2026-08-28

## Build and code quality

- release safety gate: passed;
- Biome lint/format: passed;
- TypeScript: passed;
- Vite production build: passed;
- Wrangler dry-run bundle: passed;
- generated Worker bindings: current;
- production dependency audit: no known vulnerabilities;
- `pnpm check`: passed after the final design-system and route changes.
- `pnpm check:full`: passed.
- private httpSMS Wrangler dry run: passed without deploying it.

The workstation uses Node 22.23.2. `.node-version` and CI remain pinned to the
supported 22.12.0 baseline.

## Unit and integration tests

- test files: 14 passed, 1 PostgreSQL file skipped because `DATABASE_URL` was
  intentionally absent from the test process;
- tests: 135 passed, 2 database-dependent tests skipped;
- all deterministic domain, API, safety, SMS and state-transition tests passed.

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

- 42 passed;
- 45 intentional project/opt-in skips;
- desktop Chromium, Pixel-class mobile and explicit 360px project;
- responsive matrix: 320, 360, 375, 390 and 412px;
- all consumer route families checked at 390px with no horizontal overflow;
- canonical `KS-42` and `KS-93` passed on all three projects;
- public interpretation, Hindi interaction, dark-mode persistence and empty login passed;
- route-wide Axe checks produced no automated violations;
- form-error focus/linkage, reduced motion, forced colors, invalid routes and one shared
  SMS poller are covered.

The skips are intentional: desktop-only route matrices and performance are not
repeated in mobile projects, and visual regression is opt-in with
`VISUAL_REGRESSION=1` on Windows Chromium.

## Performance

Final local three-sample result:

- median LCP: 500 ms in the dedicated final run (348 ms in the full gate);
- CLS: 0;
- median measured interaction latency: 80 ms;
- median TTFB: 53.5 ms;
- worst cold sample LCP: 928 ms;
- performance budgets passed.

Built initial application assets:

- loaded JavaScript: approximately 334 KB decoded on the public route;
- CSS: approximately 155 KB decoded / 24.5 KB gzip;
- no video, heavy animation library, analytics or tracker.

## Visual QA

Manually inspected:

- public hub, login, services, payment, recovery, grievance and beneficiary map;
- 1280px desktop and 390px mobile;
- light and dark themes;
- mobile drawer, bottom navigation and desktop shell;
- interpretation stages;
- recovery cards and collapsed secondary detail;
- empty login and storage;
- no horizontal overflow;
- no collapsed card columns;
- no citizen audit trail/internal IDs.

Eight committed Playwright baselines cover public desktop/light, public mobile/dark,
empty login, services, Payment Centre, recovery cards, Grievance Centre and the
beneficiary map. The opt-in visual suite passed after the final snapshot update.

## Deployment

- Cloudflare Worker: `kisan-sahayak`;
- public URL: <https://kisan-sahayak.ukexe06.workers.dev/>;
- Wrangler 4.127.1 authentication: passed;
- runtime implementation commit: `3eefd56`;
- final code upload version: `1bff20cd-2d9f-4f89-aa45-ee4793ffe5ff`;
- Worker startup time reported by deploy: 74 ms;
- PostgreSQL through Hyperdrive: ready;
- `/ready`: passed with live government adapters and packet filing disabled;
- `/health`: passed with simulator SMS and synthetic-only data;
- deployed desktop smoke/accessibility matrix: 16 passed;
- deployed mobile-360 public and canonical recovery journey: 3 passed.
- final post-judge recovery completion smoke: passed on the deployed Worker.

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
- Sinch and private httpSMS live adapters;
- inbound and delivery webhooks;
- raw-body HMAC, timestamp/nonce and replay checks;
- maximum two-phone allowlist and keyed hashes;
- fixed/template outbound response layer;
- redacted live browser polling projection;
- STOP/HELP precedence;
- duplicate-safe processing.

Not enabled in the safe public release:

- no public India production sender route;
- no claim of DLT/provider production approval;
- no public live-SMS credentials or phone allowlist;
- no live-phone result is substituted with a fake carrier event.

Therefore the deployed UI correctly reports `SYNTHETIC DEMO`. Real SMS must not be
claimed.

## AI status

- bounded OpenAI structured-output path: implemented and tested;
- one natural-language interpretation call when configured;
- deterministic control-command bypass: tested;
- deterministic fallback: complete;
- deployed health reports model configuration available;
- deterministic fallback remains available and rules retain authority;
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
- Password: `<set-locally>`
- Instructions: [REVIEWER_ACCESS.md](REVIEWER_ACCESS.md)

The login form is intentionally empty and does not store or auto-insert these
credentials.
