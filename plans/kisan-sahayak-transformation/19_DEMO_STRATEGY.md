# 19 Demo Strategy

## Demo Thesis

The demo should prove:

```text
Problem -> New idea -> Magic moment -> Recovery -> Honest result
```

Do not start with architecture, dashboards, code, or database.

## Three-Minute Script

### 00:00-00:20 Problem

Screen: public site hero.

Narration:

> PM-KISAN sends recurring Rs. 2,000 installments to eligible farmer families. When a payment does not arrive, the reason can sit across eKYC, bank DBT mapping, land/state checks, or payment processing. The citizen does not need more status fragments. They need the next safe action.

### 00:20-00:50 Citizen Interaction

Screen: `/app`.

Action:

- Accept synthetic disclosure.
- Send/tap: `PM Kisan ka paisa nahi aaya`.

Narration:

> This is an independent prototype. No real PM-KISAN data or government system is used. One message starts a synthetic case.

### 00:50-01:30 Magic Diagnosis

Screen: recovery cards.

Expected:

- 2 issues found.
- eKYC needs action.
- bank DBT mapping needs action.
- land is clear in this demo.

Narration:

> The system does not give a generic chatbot reply. Deterministic rules split the blockers and route each one to the actor who can act.

### 01:30-02:10 Recovery

Action:

- Show first action card.
- Mark eKYC done.
- Confirm self-report.
- Run mocked recheck.
- Show eKYC clear while bank still remains.

Narration:

> Marking done only records what the user says. A separate mocked recheck changes the synthetic status. That separation is how the prototype avoids pretending to be PM-KISAN.

If time:

- Repeat for bank task.
- Run synthetic payment cycle.

### 02:10-02:35 What Makes It Different

Screen: optional proof drawer or compact trust boundary.

Narration:

> Existing tools may show status or answer questions. Kisan Sahayak turns status into an actor, ask, checklist, recheck, and packet fallback.

### 02:35-03:00 Transparency And Future

Screen: trust boundary / packet fallback.

Narration:

> The application, rules, SMS simulator, and workflow are real. The people, records, payments, and evidence are synthetic. Government systems are mocked. Production would require authorized integrations and explicit consent.

## Judge Flow

1. Open public URL.
2. Understand PM-KISAN in 20 seconds.
3. Click Try.
4. Accept synthetic disclosure.
5. Send one message.
6. See two action cards.
7. Confirm and recheck one task.
8. See synthetic state update.
9. See optional packet or outcome.

## Demo Feature Rules

Show:

- one primary case;
- one optional fallback case;
- SMS-to-card transformation;
- self-report/recheck separation;
- real/synthetic/mocked/future boundary.

Do not show in the main three minutes:

- all six fixtures;
- dashboards;
- raw audit table;
- database/schema;
- OpenAPI;
- metrics;
- evidence upload unless specifically asked.

## Fallbacks

### If OpenAI Is Unavailable

Say:

> The workflow does not depend on the model. This demo is using reviewed deterministic fallback copy. The OpenAI structured-output path is implemented and tested; live use depends on a server-side key.

If configured, show one validated OpenAI explanation.

### If Database Is Slow

Use canonical run already loaded. Do not open dashboards.

### If Payment Cycle Is Risky

End on:

- prerequisites clear in synthetic case; or
- draft packet fallback.

Say no real payment was checked or made.

### If Asked About Real PM-KISAN

Answer:

> This prototype never checks live PM-KISAN, Aadhaar, bank, PFMS, land, or grievance systems. It demonstrates the recovery journey around synthetic official-like states.

## Must-Rehearse Checklist

- [ ] Public site loads.
- [ ] Try CTA works.
- [ ] First message causes diagnosis.
- [ ] eKYC and bank blockers show separately.
- [ ] Self-report does not recheck automatically.
- [ ] `CHECK`/mock recheck clears one blocker.
- [ ] Synthetic outcome or packet works.
- [ ] Mobile 360px path works.
- [ ] Health ready.
- [ ] No dashboard needed.
- [ ] Timed under three minutes twice.

