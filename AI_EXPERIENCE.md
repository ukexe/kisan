# AI experience

## What the citizen sees

```text
You said
"PM Kisan ka paisa nahi aaya"

Kisan Sahayak understands
Payment not received
Hinglish / Roman Hindi
```

The UI then shows the actual workflow stages and recovery plan.

It never displays chain-of-thought, hidden prompts, model reasoning, or invented confidence claims.

## Authority boundary

AI may:

- classify safe English, Hindi and Hinglish;
- identify a bounded conversation intent;
- summarize and translate;
- explain deterministic recovery output in plain language;
- read visibly synthetic evidence.

AI may not:

- decide eligibility or entitlement;
- determine a real payment/government/bank state;
- add or remove a blocker;
- choose an unsupported actor;
- mark a task complete;
- perform a recheck;
- initiate payment;
- file a grievance;
- freely generate outbound SMS.

Deterministic code owns those decisions.

## One-call policy

For a natural-language message:

1. safety and control commands run first;
2. when `OPENAI_API_KEY` is configured, one primary structured intent call is attempted;
3. the result must pass strict schema validation;
4. deterministic routing applies the accepted intent;
5. core workflow continues even if the call fails.

Control commands such as STOP, HELP, YES, DONE and CHECK bypass the model.

## Deterministic fallback

The fallback understands the core demo in:

- English;
- Hindi in Devanagari;
- Roman Hindi/Hinglish.

It covers payment not received, eKYC, bank DBT, land, grievance, status, task completion, recheck, HELP, START and STOP.

The UI labels the source truthfully:

- `Validated AI interpretation`, or
- `Deterministic language fallback`.

The current deployed Worker has no OpenAI key unless one is configured separately. It must not claim live model use when fallback is active.

## Outbound SMS

AI does not write unrestricted SMS. Deterministic workflow selects a reviewed template and supplies bounded variables. All localized templates are tested to stay within two SMS segments with representative values.

## Safety

- raw unsafe input is blocked before model processing;
- OpenAI requests use `store: false`;
- model output is checked against allowed intents/failures/claims;
- SMS and case state can change only through deterministic services;
- the same message is not interpreted repeatedly without need.
