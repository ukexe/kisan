# 20 Reviewer Access Plan

## Decision

The current synthetic demo does not need real user accounts. Reviewer access should be no-login by default unless the hackathon explicitly requires credentials.

Because the organizer guidance says reviewer credentials are required, provide a synthetic reviewer instruction block even if the app itself remains public:

```text
Reviewer access:
URL: https://kisan-sahayak.ukexe06.workers.dev
Login: Not required for the synthetic demo
Demo case: KS-42
Canonical input: PM Kisan ka paisa nahi aaya
Reset: Start fresh run in reviewer mode
```

If the submission form mandates username/password fields, use documented synthetic credentials in the submission text only:

```text
Username: demo@kisansahayak.local
Password: SyntheticDemoOnly
```

Do not implement a fake login screen unless mandatory; it adds friction and does not improve the consumer journey.

## Reviewer Journey

1. Open live URL.
2. Read PM-KISAN context and prototype disclosure.
3. Click Try Kisan Sahayak.
4. Accept synthetic disclosure.
5. Send/tap canonical message.
6. See two blockers and action cards.
7. Confirm one task as self-reported.
8. Run mocked recheck.
9. See updated synthetic state.
10. Optionally open fallback packet for `KS-93`.

No terminal, database, API client, devtools, or manual seed required.

## Reviewer Mode

Add optional `/reviewer` route or reviewer drawer with:

- Start canonical `KS-42`.
- Start fallback `KS-93`.
- Start fresh browser run.
- Open safety page.
- Open internal proof route.
- Copy canonical input.
- Show three-minute script.

Hide:

- all six fixtures by default;
- global case queue;
- dashboards;
- raw events.

## Reset Behavior

Consumer/reviewer reset:

- creates a fresh scoped synthetic run;
- does not affect other visitors;
- does not truncate database.

Global reset:

- remains server-secret/admin-only;
- not part of reviewer path.

## Access Boundaries

- No real identity.
- No OTP.
- No government credential.
- No real phone.
- No PM-KISAN registration.
- No database URL.

## Submission Documentation

Add to `SUBMISSION.md`:

- live website;
- source repository;
- access statement/no-login credentials;
- canonical input;
- canonical path expected output;
- fallback case;
- reset instructions;
- known limitations;
- "do not enter real data" warning.

## Test Requirements

- Public reviewer path works in fresh browser.
- Reviewer start creates scoped run.
- Reset creates a different scoped run.
- One run cannot mutate another.
- Reviewer does not need dashboard to complete demo.
- Submission instructions match current UI.

