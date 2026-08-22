# 23 Security Plan

## Security Position

This remains a synthetic public demo. The goal is not production-grade welfare-data security; the goal is to prevent real data entry, prevent cross-run demo corruption, avoid official impersonation, and make all boundaries honest.

## P0 Risks

1. Previously exposed database credential.
2. Public case enumeration and mutation.
3. Raw unmatched freeform text persistence.
4. Missing reviewer/run scope.
5. Live OpenAI key handling if configured.
6. Official-looking or payment-guarantee copy.

## P0 Controls

### Credential Rotation

- Rotate the database role password.
- Update Hyperdrive.
- Verify `/health`.
- Revoke old credential.
- Record completion in deployment/release notes.

### Run Scope

- Add opaque browser/reviewer run capability.
- Require it for current-case reads and mutations.
- Do not expose all cases in consumer path.
- Keep global dashboard hidden/internal.

### Raw Input Minimization

- Block known identifier patterns.
- For unblocked freeform text, store safe intent/summary only in public projections.
- Add tests for names, villages, addresses, and unsupported live-status requests.
- Do not log raw text.
- Do not send unsafe text to OpenAI.

### Disclosure

- Explicitly capture disclosure acceptance before case creation/diagnosis.
- Preserve visible disclosure in app, SMS, packet, docs.

### AI Secret Handling

- `OPENAI_API_KEY` server-side only.
- Never expose in Vite/env client.
- Use `store:false`.
- Add live validation only with authorized key.
- Keep deterministic fallback complete.

### Packet Safety

- Packet label: `SYNTHETIC DRAFT ONLY - NOT FILED`.
- Filed status fixed to no/not filed.
- Review screen required before copy/download.
- No real complaint filing.

## What Not To Secure By Building Now

- Full login provider.
- RBAC.
- PII vault.
- encryption/key rotation program.
- real SMS consent backend.
- government integration authorization.

These are future production no-go prerequisites, not hackathon work.

## Security Test Plan

P0:

- real-looking identifiers blocked;
- live integration request refused;
- wrong run token cannot read/mutate;
- dashboard/global cases not used in consumer route;
- raw unmatched PII-risk text absent from public case projection;
- packet cannot be filed;
- future endpoints refuse;
- OpenAI unavailable fallback safe;
- forbidden generated payment/eligibility/official claims blocked;
- database credential not in source or output.

P1:

- CSRF/CORS review;
- CSP regression;
- dependency audit;
- secret scanning;
- replay/dedup tests;
- high-volume/rate limit test.

## Release Checklist

- [ ] Database credential rotated.
- [ ] Hyperdrive updated and verified.
- [ ] `.env`, `.dev.vars`, and secrets not committed.
- [ ] `wrangler.jsonc` has safe prototype settings.
- [ ] Run scope enforced.
- [ ] Consumer app no longer fetches global cases.
- [ ] Live government adapters disabled.
- [ ] Packet filing disabled.
- [ ] OpenAI key, if present, server-only.
- [ ] Submission docs warn not to enter real data.

