# 12 Workflow Redesign

## Goal

Make the workflow truthful to the citizen:

- message causes diagnosis;
- self-report is not official confirmation;
- mocked recheck is explicit;
- packet is escalation, not first response;
- hidden blockers cannot be masked by a simplified graph.

## Keep Internally

- `PMK_LIFECYCLE_*`
- `KS_CASE_*`
- `KS_SMS_*`
- task statuses
- registered events
- failure IDs

But translate them in UI.

## P0 Workflow

```text
NEW_RUN
  -> DISCLOSURE_ACCEPTED
  -> CITIZEN_MESSAGE_RECEIVED
  -> SYNTHETIC_STATUS_IMPORTED
  -> DIAGNOSIS_READY
  -> TASKS_CREATED
  -> WAITING_USER_ACTION
  -> TASK_SELF_REPORTED
  -> WAITING_MOCK_RECHECK
  -> MOCK_RECHECK_APPLIED
  -> NEXT_TASK_OR_PREREQUISITES_CLEAR
  -> SYNTHETIC_PAYMENT_OR_ESCALATION
```

## Canonical `KS-42` Path

1. User sends payment-not-received message.
2. System imports synthetic status.
3. Rules emit `PMK-F001` and `PMK-F003`.
4. UI shows eKYC first and bank mapping second.
5. User self-reports eKYC done.
6. System records task only.
7. User/presenter runs mocked recheck.
8. Mock eKYC clears only eKYC.
9. Bank task remains.
10. User self-reports bank action.
11. Mock bank recheck clears bank mapping.
12. System shows prerequisites clear.
13. Mock payment cycle may run.

## SMS Event Semantics

| User Input | Allowed State Change |
|---|---|
| `PM Kisan ka paisa nahi aaya` | Import synthetic status and diagnose. |
| `DONE` | Enter awaiting confirmation. |
| `YES` | Mark current task self-reported only. |
| `CHECK` | Apply explicit mocked recheck if a task is self-reported. |
| `STATUS` | Return safe current summary. |
| `STOP` | Stop session. |
| `START` | Begin consent/start flow. |

## Case Event Requirements

Required events for canonical path:

- `CASE_DISCLOSURE_ACCEPTED`
- `SMS_RECEIVED`
- `SYNTHETIC_STATUS_IMPORTED`
- `DIAGNOSIS_REQUESTED`
- `BLOCKER_CLASSIFIED`
- `TASKS_GENERATED`
- `SMS_TASK_DONE_RECEIVED`
- `SMS_CONFIRMATION_RECEIVED`
- `USER_MARKED_TASK_DONE`
- `RECHECK_RECOMMENDED`
- `OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC`
- `SYNTHETIC_STATUS_UPDATED`
- `BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC`
- `PREREQUISITES_VERIFIED`
- `PAYMENT_CYCLE_OPENED`
- `FTO_SIGNED`
- `SANCTION_ORDER_ISSUED`
- `PAYMENT_FILE_SENT`
- `BANK_RESPONSE_WAITING`
- `BANK_RESPONSE_SUCCESS`

Names can use existing registered events, but the sequence must be truthful.

## Packet Escalation

Packet readiness:

- active blocker remains after user action and explicit recheck; or
- status is waiting/pending and selected as unresolved demo; or
- user chooses `KS-93` fallback.

Packet should set case state to user-review/draft-ready and show "Filed: NO."

Do not generate packet as a primary first action for `KS-42`.

## Dependency Graph Redesign

Consumer graph should show:

- Your information;
- Identity/eKYC;
- Bank DBT setup;
- State/local verification if relevant;
- Payment processing;
- Escalation if unresolved.

Rules:

- If active failures remain, never label overall state "clear."
- Physical verification, State delay, exclusion, and credit-not-visible must appear in summary.
- Raw `PMK-F###` IDs stay hidden unless user expands technical proof.

## Secondary Workflow Handling

For deadline:

- Keep secondary fixtures as selectable in internal/reviewer mode.
- Do not promise full recovery for all six fixtures.
- If a secondary workflow is partial, label it as "scenario evidence" or hide it from main demo.

Priority:

1. `KS-42` complete.
2. `KS-93` packet fallback.
3. `KS-64` physical verification no-eligibility counterexample if time.
4. Others regression only.

## Tests

P0:

- first message creates diagnosis;
- creating SMS session alone does not prepare diagnosis;
- `DONE` does not mark task;
- `YES` marks task only;
- `CHECK` applies mocked update;
- active blocker prevents "clear" summary;
- packet not ready before unresolved state;
- `KS-42` reaches synthetic outcome;
- `KS-93` reaches draft packet.

