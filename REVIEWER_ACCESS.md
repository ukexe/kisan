# Reviewer Access

## Public URL

<https://kisan-sahayak.ukexe06.workers.dev/>

## Login

- URL: <https://kisan-sahayak.ukexe06.workers.dev/login>
- Username: `reviewer@kisansahayak.demo`
- Password: `KISAN-DEMO-2026`

The credentials are synthetic and public for judging. They create a signed,
isolated demo run and have no government or real beneficiary authority.

## Canonical path

1. Sign in.
2. Click **Accept disclosure & start**.
3. Send `PM Kisan ka paisa nahi aaya`.
4. Confirm the two recovery cards.
5. Send `DONE`, `YES`, `CHECK`.
6. Repeat `DONE`, `YES`, `CHECK` for the bank task.
7. Open the recovery plan.
8. Run the synthetic payment cycle.

## Unresolved path

1. Open **Reviewer mode**.
2. Select **Start packet fallback**.
3. Send `STATUS`.
4. Open the recovery plan.
5. Generate the synthetic draft packet.

Expected: `SYNTHETIC DRAFT ONLY - NOT FILED`, filed status `NO`.

## Reset

Use **Fresh demo run** in the application shell or reviewer page. This rotates
the signed run and does not affect another visitor.

## Safety

Never enter:

- Aadhaar;
- PAN;
- OTP;
- bank account, PIN or password;
- real phone;
- PM-KISAN registration;
- land record;
- grievance identifier.

