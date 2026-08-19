# Agent 11 Work Memo: Security And Privacy

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

Disclosure: Independent hackathon prototype - not an official government service.

## Assignment

Wave 3 Agent 11 created the security and privacy threat model for Kisan Sahayak.

Output created:

- `research/kisan-sahayak/18_SECURITY_MODEL.md`
- `research/kisan-sahayak/_work/agent11_security_privacy.md`

Plan file was not edited.

## Protocol Compliance

The work followed `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`.

Boundary observed:

- Passive reading of existing research artifacts only.
- No live PM-KISAN interaction.
- No beneficiary lookup.
- No forms submitted.
- No authentication.
- No government APIs.
- No scraping or portal automation.
- No real Aadhaar, PAN, bank, OTP, phone, beneficiary, registration, payment, land, grievance, credential, or other PII.
- No government branding, endorsement, or official-service claim.

## Inputs Read

Final artifacts read:

- `03_PMKISAN_DOMAIN_MODEL.md`
- `04_PMKISAN_CITIZEN_JOURNEY.md`
- `05_PMKISAN_STATE_MACHINE.md`
- `06_FAILURE_MODE_DATABASE.md`
- `07_CITIZEN_PAIN_POINTS.md`
- `08_MIDDLEMAN_ANALYSIS.md`
- `09_SMS_FEASIBILITY.md`
- `10_SMS_UX_SPECIFICATION.md`
- `12_WORKFLOW_ENGINE.md`
- `22_COMPETITIVE_ANALYSIS.md`

Work memos read:

- `_work/agent01_official_domain.md`
- `_work/agent02_payment_failures.md`
- `_work/agent03_ekyc_aadhaar_bank_dbt.md`
- `_work/agent04_land_pilot.md`
- `_work/agent05_citizen_pain_middlemen.md`
- `_work/agent06_sms_feasibility_ux.md`
- `_work/agent08_canonical_workflow.md`
- `_work/agent12_competition.md`

Seed and protocol read:

- `research/india-public-digital-services-decision-brief.md`
- `research/kisan-sahayak/_templates/RESEARCH_PROTOCOL.md`

Available final files in the workspace at the time of this pass were `03` through `10`, `12`, and `22`. Files `13` through `17` were not present in the discovered Kisan Sahayak research directory.

## Main Security Decision

Kisan Sahayak should be treated as a **synthetic recovery literacy workspace**, not a thin client over real PM-KISAN.

That decision drives the full threat model:

- The MVP cannot collect real PII.
- The MVP cannot query or mutate official systems.
- SMS is a constrained checklist/command channel, not identity or freeform AI chat.
- User-marked task completion is not official completion.
- AI can explain synthetic status with source-grounded confidence, but cannot decide eligibility, promise payment, complete eKYC, file grievances, or infer hidden PM-KISAN/PFMS/NPCI reasons.

## Claim IDs Created

`18_SECURITY_MODEL.md` defines:

| claim_id | summary | class | confidence |
|---|---|---|---|
| `C-SEC-001` | Hackathon MVP must use synthetic records, mocked adapters, and explicit non-official disclosures. | DESIGN_DECISION from protocol | VERIFIED |
| `C-SEC-002` | Real sensitive identifiers are out of scope for the MVP. | DESIGN_DECISION from protocol | VERIFIED |
| `C-SEC-003` | Phone number is a weak identifier because phones may be shared, stolen, reassigned, or helper-controlled. | INFERENCE from SMS research | SUPPORTED |
| `C-SEC-004` | SMS, uploads, OCR, status snippets, and grievance text are untrusted inputs. | DESIGN_DECISION | SUPPORTED |
| `C-SEC-005` | User-marked task completion is not official confirmation and must not mutate PM-KISAN lifecycle without fixture update. | DESIGN_DECISION from canonical workflow | VERIFIED |
| `C-SEC-006` | Future production integrations require formal authorization, consent, audit, legal review, and data-protection controls. | DESIGN_DECISION from boundary and source limitations | SUPPORTED |

## Threats Covered

The final model explicitly covers:

- SMS spoofing.
- SIM compromise.
- Stolen/shared/recycled phone.
- Lookup enumeration.
- Brute force.
- Replay.
- Duplicate actions.
- Duplicate future official submissions.
- Prompt injection.
- Malicious SMS.
- Data leakage.
- PII exposure.
- Incorrect status interpretation.
- Unsupported claims.
- Insider access.
- Authorization.
- Session binding.
- Consent.
- Encryption.
- Audit.
- Rate limits.
- Data minimization.
- Retention.
- Deletion.
- Official impersonation.
- Future adapter overreach.

## Controls Added

### MVP controls

- Synthetic-only fixtures and obvious fake identifiers.
- Safety gate for sensitive input blocking and redaction.
- No raw sensitive payloads in logs, prompts, packets, SMS, analytics, or uploads.
- Disclosure acceptance before diagnosis.
- SMS opt-in, STOP, HELP, START, short sessions, and non-sensitive case aliases.
- SMS simulator or allowlisted real-phone demo only.
- Fixed SMS templates; no freeform LLM-generated SMS.
- Webhook signature/source validation where provider support exists.
- Idempotency keys for status import, diagnosis, tasks, packets, SMS sends, inbound SMS, and delivery callbacks.
- Monotonic delivery state.
- Output guardrails against official claims and payment promises.
- Audit `WorkflowEvent` envelope with payload hash, rule version, confidence, evidence refs, and redaction status.

### Future production controls

- Formal authorization for PM-KISAN, UIDAI/eKYC, PFMS, NPCI/bank, DigiLocker, Mobile Seva/SMS, CPGRAMS, state land systems, or any other official integration.
- Legal/privacy review before handling real citizen data.
- Consent ledger and delegated-helper permissions.
- Strong user authentication, step-up checks, session binding, and RBAC.
- TLS, encryption at rest, field-level encryption/tokenization, KMS/HSM-backed key management, secret rotation.
- Tamper-evident audit logs and admin access monitoring.
- Adapter go-live gates with idempotency, retry budgets, dead-letter queues, and rollback.
- Production retention/deletion policy and user deletion/export workflow.
- Prompt-injection, unsupported-claim, and low-confidence AI review process.
- Incident response runbooks.

## Test Matrix Added

`18_SECURITY_MODEL.md` includes a security test matrix with tests for:

- SMS signature rejection.
- Stolen/shared phone task completion.
- Prompt injection over SMS/status snippets.
- Replay and duplicate inbound webhooks.
- Duplicate `DONE` commands.
- Case alias enumeration.
- Inbound/outbound rate limits.
- Sensitive value blocking.
- Real-looking upload rejection.
- Redacted logging.
- SMS PII masking.
- Session expiry.
- Authorization failure.
- STOP/START consent handling.
- AI refusal for eligibility/payment/filing claims.
- Rule behavior for payment pending, physical verification pending, and unknown failures.
- Official-claim copy blocks.
- Brand/impersonation review.
- Audit completeness.
- Retention and deletion.
- Encryption review.
- Insider export monitoring.
- Future adapter duplicate filing and live-endpoint go-live blocking.

## Important Handoff Notes

1. Treat `18_SECURITY_MODEL.md` as a Wave 3 guardrail layer over `05_PMKISAN_STATE_MACHINE.md` and `12_WORKFLOW_ENGINE.md`.

2. If the build later adds any real SMS provider, start with the MVP constraints:
   - allowlisted team phones only,
   - fixed templates only,
   - no real farmer outreach,
   - STOP/HELP,
   - webhook verification,
   - idempotent inbound processing.

3. If the build later adds uploads or OCR, the upload path must default-deny real-looking documents in the MVP. Only project-authored synthetic fixtures should be accepted.

4. If the build later adds an LLM layer, it must use redacted structured facts and source/rule context. Raw SMS, raw uploads, and raw grievance text should not be sent to the model.

5. If the build later adds production accounts or real official adapters, do not reuse MVP assumptions. The production section in `18_SECURITY_MODEL.md` should become a separate authorization, legal, and security checklist.

## Unsafe Copy To Block

Preserve these forbidden examples in implementation tests:

```text
We checked your PM-KISAN status.
We completed your eKYC.
Your payment will come.
You are eligible.
You are ineligible.
Enter Aadhaar or OTP.
We filed your grievance.
PFMS will fix NPCI mapper.
This is connected to PM-KISAN.
```

Safe alternative pattern:

```text
Based on the synthetic status shown, this demo can explain the likely blocker and prepare a checklist. Confirm real actions only through official PM-KISAN, CSC, bank, State/UT, or grievance channels.
```

## Open Risks

- Kisan eMitra may already provide deeper personalized remediation than public sources reveal; Kisan Sahayak should keep the non-official synthetic recovery-workspace position.
- Production SMS legal category and DLT setup remain unresolved; SMS production cannot be assumed.
- State-specific land workflows remain jurisdiction-specific; Maharashtra pilot terms must not be generalized.
- Phone number identity remains weak even with opt-in.
- Real Aadhaar/eKYC, bank/NPCI, PFMS, or grievance workflows remain high risk until formal authorization and expert review exist.
