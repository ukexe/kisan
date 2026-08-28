# Reviewer access

## Login

- URL: <https://kisan-sahayak.ukexe06.workers.dev/login>
- Username: `reviewer@kisansahayak.demo`
- Password: `KISAN-DEMO-2026`

The login form deliberately starts empty:

- no prefilled username;
- no prefilled password;
- no credential placeholder;
- no auto-login;
- no credential storage in localStorage/sessionStorage.

Type both values manually. They create an in-memory signed reviewer session and an isolated synthetic run. They have no government, bank or beneficiary authority.

## Canonical path

1. On `/`, enter `PM Kisan ka paisa nahi aaya` under **What happened?**
2. Review the transparent interpretation and open the matched service.
3. Sign in; Payment Centre prepares the canonical synthetic recovery case.
4. Review the two actor-owned action cards.
5. Choose **Mark this step done**, then **Recheck synthetic case** for each task.
6. Open **Recovery plan**.
7. Choose **Show the synthetic payment outcome** after visible prerequisites clear.
8. Open `/sms` for the equivalent guided message journey.

## Fallback path

1. Open `/internal/reviewer`.
2. Select **Start packet fallback**.
3. Send `STATUS`.
4. Open **Recovery plan**.
5. Choose **Prepare draft**.

Expected: `SYNTHETIC DRAFT · NOT FILED`.

## Live SMS

No live number is currently provisioned. The deployed app must remain labelled `SYNTHETIC DEMO`.

If a future Sinch India Extended Short Code passes the gate in `LIVE_SMS_DEMO.md`, the reviewer may use the separately documented allowlisted demo phone. A judge is never required to provide a personal phone number.

## Reset

Use `/internal/reviewer` to start a selected fixture, or sign out and open a new session. This
rotates the reviewer run without changing another visitor.

## Never enter

- Aadhaar or PAN;
- OTP, PIN, card or bank password;
- real PM-KISAN registration/beneficiary data;
- real bank, land, payment or grievance identifiers.
