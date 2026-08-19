# Kisan Sahayak Research Protocol

Researched through: 2026-08-18

## Boundary

Research the real PM-KISAN system; build only against a synthetic replica.

- Passive public-source reading and citation only.
- Do not submit forms, query beneficiary status, authenticate, call government APIs, discover undocumented endpoints, scrape at scale, automate live portals, bypass CAPTCHA, or interact with live government systems.
- Do not use or reproduce real Aadhaar, PAN, bank, OTP, password, beneficiary, payment, credential, account, or personally identifiable information.
- Every prototype component must be labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`.
- Required disclosure: `Independent hackathon prototype - not an official government service.`

## Source Hierarchy

- Tier 1: Official PM-KISAN, Ministry, PIB, Parliament, official FAQs, official guidelines, official dashboards, Digital India/Mobile Seva/API Setu documentation.
- Tier 2: CAG, parliamentary committees, official annual reports, NITI Aayog, MeitY, UIDAI, PFMS/NPCI/state documentation.
- Tier 3: Academic research, reputable journalism, policy organizations, credible NGOs.
- Tier 4: Public complaints, forums, app reviews, Reddit/social media. Use only for pain discovery, never for policy or prevalence.

## Claim Classes

- `OFFICIAL_FACT`: directly supported by official source.
- `SECONDARY_EVIDENCE`: supported by reputable non-official source.
- `USER_EVIDENCE`: anonymized public pain evidence; never workflow authority.
- `INFERENCE`: reasoned conclusion from supported facts.
- `HYPOTHESIS`: plausible but not verified.
- `DESIGN_DECISION`: product/technical choice, not a government claim.

## Confidence

- `VERIFIED`: current direct evidence from competent official authority; required for deterministic rules.
- `SUPPORTED`: direct evidence with a limitation such as age, ambiguity, or single-source scope.
- `TENTATIVE`: inference, unresolved conflict, unclear scope, or outdated evidence.
- `UNSUPPORTED`: excluded from product behavior.

## Claim ID Format

- `C-PMK-###`: PM-KISAN domain claim.
- `C-SMS-###`: SMS/telecom claim.
- `C-UX-###`: citizen pain/usability claim.
- `C-AI-###`: AI/safety architecture claim.
- `C-SEC-###`: security/privacy claim.
- `C-TECH-###`: technical architecture claim.
- `C-COMP-###`: competitive/differentiation claim.

## Source ID Format

- `S-PMK-###`: PM-KISAN/government domain source.
- `S-SMS-###`: SMS/telecom source.
- `S-UX-###`: user research/source on pain.
- `S-TECH-###`: technology/vendor/platform source.
- `S-COMP-###`: competitor/source on existing tools.

## Required Claim Record

Each important claim must include:

- claim_id
- exact claim
- class
- confidence
- source_id
- source URL/title
- source type/tier
- page/section/locator
- date published or updated
- access date
- limitations
- contradiction status
- implementation consequence

## Hypothesis-To-Rule Firewall

A deterministic workflow rule may be created only when:

- it traces to a `VERIFIED` official claim;
- exceptions and jurisdiction are encoded;
- contradictions are resolved;
- the rule references the claim and source IDs;
- a separate reviewer agrees.

`HYPOTHESIS`, `USER_EVIDENCE`, and `SECONDARY_EVIDENCE` can shape demo scenarios and product rationale but cannot determine mandatory citizen actions or state transitions.

## Public Complaint Handling

- Summarize pain categories only.
- Do not copy names, handles, exact locations, case numbers, phone numbers, screenshots, or quoted narratives containing identifying details.
- Public availability is not consent.
- If an official document exposes PII, cite the document generally but do not reproduce the PII passage.

## Canonical Namespaces

- Failure IDs: `PMK-F001`, `PMK-F002`, ...
- PM-KISAN lifecycle states: `PMK_LIFECYCLE_*`
- Kisan Sahayak case states: `KS_CASE_*`
- SMS conversation states: `KS_SMS_*`
- Events: upper snake case, e.g. `SMS_RECEIVED`
- Mock records: `SYNTH-PMK-001`, `SYNTH-CASE-001`
- API errors: `KS_ERR_*`

## Final File Metadata

Every final artifact should start with:

```
# <Title>

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.
```

## Quality Gates

- No uncited critical PM-KISAN workflow claim.
- No real or realistic sensitive identifier.
- No official-looking endorsement or copied government branding.
- No live integration, real grievance, real payment, or undocumented endpoint.
- `30_BUILD_READY_SPEC.md` introduces no new government fact not present in files 02-29.
