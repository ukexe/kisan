# 09 SMS Experience Plan

## Product Decision

SMS is the entry, reminder, and re-entry channel. It is not the entire product and not a freeform AI chatbot.

Recommended experience:

```text
SMS/in-app message
  -> short diagnosis
  -> mobile recovery link/page
  -> SMS confirmations and reminders
```

## Why SMS Plus Mobile Page

| Criterion | SMS-Only | SMS + Mobile Recovery Page |
|---|---:|---:|
| Feature-phone compatibility | Strong | Still possible for short messages |
| Smartphone usability | Limited | Strong |
| Multiple blockers | Hard | Clear |
| What to carry/ask | Too long | Easy |
| Demonstration value | Moderate | Strong |
| Accessibility | Good for short text | Better with large controls and visual cards |
| Technical feasibility | Already partly built | Already partly built |
| Cognitive load | High after many SMS | Lower with cards |

Recommendation: SMS-first entry with optional mobile recovery page.

## Required SMS Commands

| Command | Behavior |
|---|---|
| `START` | Restart consent path after opt-out. |
| `STOP` | Stop session and outbound messages. |
| `HELP` | Show short fixed help menu. |
| `MENU` | Show available commands. |
| `CALL` | Open simulated IVR/voice fallback preview. |
| `STATUS` | Return current safe case summary. |
| `DONE` | Begin self-report confirmation for current task. |
| `YES` | Confirm pending self-report only. |
| `NO` | Cancel pending self-report. |
| `CHECK` | Run explicit mocked recheck after self-report. |

`CHECK` is the critical new command/interaction required to separate user attestation from mocked official-state change.

## Canonical SMS Flow

```text
User:
PM Kisan ka paisa nahi aaya

System:
KS demo: 2 issues found in case KS-42. First eKYC, then bank DBT mapping. Open recovery plan: /case/KS-42

User:
DONE

System:
Mark eKYC action done by you? Reply YES to confirm, NO to cancel. This does not update PM-KISAN.

User:
YES

System:
Recorded as self-reported. Reply CHECK to run the mocked demo recheck.

User:
CHECK

System:
Mocked recheck: eKYC is now clear in the synthetic case. Next action: bank DBT mapping.
```

Repeat `DONE -> YES -> CHECK` for the bank task.

## SMS State Model

Visible states:

- disclosure needed;
- active;
- awaiting confirmation;
- self-reported, awaiting recheck;
- stopped;
- expired;
- rate limited;
- handoff/voice fallback.

Internal states may continue to use canonical `KS_SMS_*`, but primary UI should translate them.

## Safety Requirements

- Do not store raw unsafe input.
- Do not send unsafe input to OpenAI.
- Do not include real name, village, phone, Aadhaar, bank, PM-KISAN, land, or grievance details in SMS.
- Use case aliases only.
- Keep one action per SMS.
- Preserve STOP semantics.
- Enforce session expiry.
- Deduplicate provider message IDs.
- Maintain delivery monotonicity.

## UI Requirements For `SmsSimulator`

- Larger SMS text and input controls.
- Visible current state.
- Character limit and warning.
- Preserve failed draft.
- Send/queued/delivered/failed states.
- Quick actions should either send immediately or be labelled "fill message."
- Confirmation prompt must be prominent.
- Voice fallback should be clearly simulated.

## Real SMS Decision

Do not add real SMS for hackathon P0.

Reasons:

- DLT/sender/template/legal setup is unresolved.
- Provider inbound behavior varies.
- The simulator already demonstrates state, template, delivery, and webhook concepts.
- Real SMS increases risk without improving the consumer idea.

Nice-to-have later:

- team-owned allowlisted phone path;
- provider signature validation;
- DLT-approved template catalog;
- retention and consent policy.

