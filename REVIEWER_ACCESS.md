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

1. Sign in.
2. Select **Start conversation**.
3. Send `PM Kisan ka paisa nahi aaya`.
4. Review the visible interpretation and two action cards.
5. Send `DONE`, `YES`, then `CHECK` for the first task.
6. Send `bank wala kar diya`, then explicitly recheck.
7. Open **Recovery plan**.
8. Continue the synthetic example after visible prerequisites clear.

## Fallback path

1. Open **Reviewer tools**.
2. Select **Start packet fallback**.
3. Send `STATUS`.
4. Open **Recovery plan**.
5. Choose **Prepare draft**.

Expected: `SYNTHETIC DRAFT · NOT FILED`.

## Live SMS

No live number is currently provisioned. The deployed app must remain labelled `SYNTHETIC DEMO`.

If a future Sinch India Extended Short Code passes the gate in `LIVE_SMS_DEMO.md`, the reviewer may use the separately documented allowlisted demo phone. A judge is never required to provide a personal phone number.

## Reset

Use **Fresh demo run**. This rotates the reviewer run without changing another visitor.

## Never enter

- Aadhaar or PAN;
- OTP, PIN, card or bank password;
- real PM-KISAN registration/beneficiary data;
- real bank, land, payment or grievance identifiers.
