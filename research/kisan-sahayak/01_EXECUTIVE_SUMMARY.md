# Executive Summary

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Recommendation

Build **Kisan Sahayak: PM-KISAN Payment Rescue Desk** as a synthetic recovery workspace for a stopped PM-KISAN installment.

The product should not be a government portal clone, a PM-KISAN status checker, an eligibility checker, a live eKYC flow, a bank/NPCI/PFMS tracker, a grievance portal, or a generic farmer chatbot. The defensible product is a workflow layer that turns a PM-KISAN-like synthetic status into:

- a likely blocker,
- the responsible actor,
- a source-grounded next action,
- an actor-routed task ledger,
- a template SMS / IVR companion path,
- a draft-only query or grievance packet if unresolved,
- an audit trail proving the prototype used synthetic data and mocked systems only.

## Product Thesis

PM-KISAN is a real, high-scale, recurring DBT scheme. Official-source research shows the payment journey depends on land seeding, eKYC, Aadhaar-bank linking, State/UT verification, FTO/PFMS/banking payment flow, failed transaction reporting, and grievance/query channels.

The citizen pain is not simply "bad UI". A farmer or family helper may see status fragments such as eKYC pending, land seeding pending, Aadhaar-bank mapper pending, payment generated, bank response pending, physical verification, or unresolved delay, but still not know which actor owns the next step: CSC, bank, State/UT agriculture or revenue office, PM-KISAN portal/app, PFMS/payment system, or grievance channel.

Kisan Sahayak should explain and organize recovery. It must not claim to recover money, decide eligibility, complete eKYC, check live PM-KISAN status, inspect bank/NPCI/PFMS data, verify land records, or file grievances.

## MVP

The MVP should build the synthetic end-to-end spine from `02_HACKATHON_REQUIREMENTS.md`, `05_PMKISAN_STATE_MACHINE.md`, `06_FAILURE_MODE_DATABASE.md`, `10_SMS_UX_SPECIFICATION.md`, `12_WORKFLOW_ENGINE.md`, `13_MOCK_GOVERNMENT_SYSTEM.md`, `19_SYNTHETIC_DATA_SPEC.md`, and `20_TESTING_STRATEGY.md`:

```text
synthetic fixture
  -> disclosure accepted
  -> synthetic status imported
  -> deterministic diagnosis
  -> canonical PMK-F failure IDs
  -> actor-routed tasks
  -> SMS/IVR command path
  -> mock adapter event
  -> mock payment-ready/credited state or draft-only packet
  -> audit/dashboard trace
```

Primary demo fixture:

- `SYNTH-PMK-001` / `SYNTH-CASE-001` / `KS-42`.
- `PMK-F001`: eKYC missing or not completed.
- `PMK-F003`: Aadhaar not mapped to bank / NPCI mapper missing.

This fixture is the best first build because it demonstrates two independent mandatory blockers, keeps the main story out of state-specific land complexity, and allows a three-minute synthetic journey with SMS confirmation and mocked adapter updates.

## Critical Evidence

The research supports these build rules:

- PM-KISAN provides Rs. 6,000 per year in three Rs. 2,000 installments to eligible landholding farmer families, through DBT into bank accounts. See `03:C-PMK-001`, `03:C-PMK-004`, and `06:C-PMK-001`.
- State/UT governments identify, verify, upload, and maintain beneficiary and land-linked records. See `03:C-PMK-006`, `03:C-PMK-007`, and `06:C-PMK-002`.
- Land seeding, eKYC, and Aadhaar-bank linking are current mandatory prerequisites in the reviewed PM-KISAN sources. See `03:C-PMK-017`, `06:C-PMK-005`, and `06:C-PMK-006`.
- eKYC routes include official OTP, CSC biometric, and app face-authentication concepts, but the prototype cannot perform any real eKYC. See `03:C-PMK-018` and `06:PMK-F001`.
- Bank/NPCI mapper work is distinct from ordinary Aadhaar KYC; PFMS does not update NPCI mapper records for the user. See `06:C-DBT-010`, `06:C-DBT-011`, and `06:C-DBT-015`.
- Failed transactions and reprocessing are PM-KISAN/DBT concepts, but timing is not publicly resolved enough to promise payment dates. See `06:C-PMK-004`, `06:PMK-F010`, and `29:G-AUD-003`.
- PM-KISAN query/grievance concepts exist, including PM-KISAN query and CPGRAMS references, but the prototype may only draft a packet for user review. See `03:C-PMK-022`, `03:C-PMK-023`, `06:PMK-F015`, and `29:G-AUD-014`.

## Hard Boundaries

These are non-negotiable:

- No live PM-KISAN, UIDAI, PFMS, NPCI, bank, CSC, Mobile Seva, Kisan eMitra, CPGRAMS, state land-record, or other government-system interaction.
- No forms, authentication, OTPs, eKYC, scraping, browser automation, endpoint discovery, government API calls, payment tracking, or grievance filing.
- No real or realistic Aadhaar, PAN, bank account, IFSC plus account, OTP, password, phone number, PM-KISAN registration, beneficiary ID, payment reference, land survey number, grievance number, document, or complaint text.
- Every government-adjacent surface must be labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- Every public-facing flow must show: `Independent hackathon prototype - not an official government service.`
- AI explains and drafts; deterministic rules decide. AI cannot mutate `PMK_LIFECYCLE_*`, `KS_CASE_*`, `KS_SMS_*`, task completion, payment state, or packet filing state.
- SMS is template-first with `STOP`, `HELP`, `CALL`, consent, short sessions, idempotency, and sensitive-input blocking.

## Build Control Sources

For implementation, use these files as controlling:

- `05_PMKISAN_STATE_MACHINE.md`: canonical actors, states, events, timers, confidence labels, and alias map.
- `06_FAILURE_MODE_DATABASE.md`: canonical `PMK-F001` through `PMK-F015` failure taxonomy.
- `10_SMS_UX_SPECIFICATION.md`: SMS states, parser, templates, safety behavior, and IVR handoff.
- `12_WORKFLOW_ENGINE.md`: deterministic rules, guards, transitions, idempotency, packet rules.
- `13_MOCK_GOVERNMENT_SYSTEM.md`: mock adapters and allowed synthetic transitions.
- `14_DATABASE_SCHEMA.md` and `15_API_SPECIFICATION.md`: storage and API contracts.
- `18_SECURITY_MODEL.md`: threat model and safety gates.
- `19_SYNTHETIC_DATA_SPEC.md`: six core fixtures and negative safety categories.
- `20_TESTING_STRATEGY.md`: required test matrix.
- `28_RESEARCH_SOURCES.md` and `29_RESEARCH_GAPS.md`: source traceability and safe fallbacks.

## Top Risks

1. **Kisan eMitra overlap**: Kisan eMitra is already an official PM-KISAN AI surface. Mitigation: present Kisan Sahayak as a recovery case workspace with task ledger, evidence packet, SMS state, and audit trail, not as a chatbot novelty.
2. **Mocked integrations look fake**: Judges may expect live APIs. Mitigation: make "government systems are mocked by design" part of the safety story, while showing real internal workflow, rules, SMS parser, idempotency, packet builder, and audit ledger.
3. **SMS production overclaiming**: India SMS has DLT, template, sender, provider, consent, and legal constraints. Mitigation: use `SYNTHETIC SMS SIMULATOR` or allowlisted team phones only; prove state behavior, not carrier reach.
4. **AI overreach**: AI could sound authoritative. Mitigation: rules classify; AI explains; validators block payment, eligibility, official-integration, and filing claims.
5. **Identifier and impersonation risk**: PM-KISAN contexts involve Aadhaar, bank, land, phone, and welfare data. Mitigation: block real identifiers, avoid official branding, watermark synthetic screens, and show the disclosure everywhere.
6. **State-specific land complexity**: Maharashtra evidence is strong but state-specific. Mitigation: keep Maharashtra as `SYNTH-PMK-002` with `Maharashtra pilot only - do not generalize nationally.`
7. **Unresolved status/timing gaps**: No complete public status dictionary or reprocessing cadence was found. Mitigation: use normalized synthetic statuses only; unknowns route to clarification, wait/recheck, or draft packet fallback.

## Final Build Promise

By the end of the MVP demo, a judge should understand this sentence:

```text
Kisan Sahayak turns a synthetic stopped PM-KISAN installment into a source-grounded recovery case: blocker, actor, task, SMS confirmation, mocked official-state update, draft packet fallback, and audit trail, without touching real government systems or real PII.
```
