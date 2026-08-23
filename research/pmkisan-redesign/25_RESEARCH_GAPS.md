# Research Gaps and Safe Fallbacks

**Research/access date:** 2026-08-23 IST  
**Rule:** gaps remain visible; implementation must not fill them by guessing.

## Critical gaps

### G-01 — POST/OTP states

- **Gap:** no form was submitted and no OTP was requested.
- **Impact:** downstream fields, errors, receipts, lockouts, and recovery are unknown.
- **Fallback:** implement only synthetic product-owned states; label official downstream behavior unknown.

### G-02 — Status-value dictionary

- **Gap:** no complete official public mapping from every Know Your Status value/message to a next action.
- **Impact:** arbitrary real status text cannot be safely diagnosed.
- **Fallback:** support normalized fixtures only; unknown maps to clarification/official confirmation.

### G-03 — Current status result behavior

- **Gap:** the audit observed result shells, not populated results.
- **Impact:** value format, masking, installment grouping, errors, and history remain unknown.
- **Fallback:** use clearly fictional values and product-owned presentation.

### G-04 — Registration downstream fields

- **Gap:** fields after Aadhaar/CAPTCHA/OTP were not observed.
- **Impact:** exact current rural/urban, land, bank, family, document, FarmerID, and review steps cannot be claimed.
- **Fallback:** synthetic learning flow based on broad official concepts; do not label fields as current official UI.

### G-05 — Registration review timing

- **Gap:** no verified universal State/UT approval or correction timeline.
- **Impact:** no SLA or payment promise.
- **Fallback:** mock timeline with no real duration; use “official review.”

### G-06 — Correction field catalogs

- **Gap:** editable/missing fields behind the self-update and missing-information searches are unobserved.
- **Impact:** cannot reproduce exact correction forms.
- **Fallback:** intent router and synthetic examples; show unknown field coverage.

### G-07 — Name correction replacement

- **Gap:** `NameCorrection.aspx` is broken and no authoritative current replacement was verified.
- **Impact:** users may be sent to a dead route.
- **Fallback:** contextual guidance, explicit broken-route warning, and official help/POC suggestion.

### G-08 — Portal OTP eKYC replacement

- **Gap:** referenced `aadharekyc.aspx` is broken; exact current portal action URL was not established.
- **Impact:** no safe portal CTA can be asserted.
- **Fallback:** method guide with official process notes/app/CSC context; no direct action link in core demo.

### G-09 — State-specific land/correction processes

- **Gap:** national public sources do not define every State’s office names, documents, mutation, and land-seeding process.
- **Impact:** deterministic national instructions could be wrong.
- **Fallback:** generic State/UT/local actor; no jurisdiction-specific details without separate evidence.

### G-10 — State Transfer downstream behavior

- **Gap:** upload fields, document rules, review, and outcome were not observed.
- **Impact:** only the initial narrow condition and proof concept are verified.
- **Fallback:** synthetic checklist; no upload or processing claim.

### G-11 — Grievance categories

- **Gap:** category list and routing behavior are unobserved.
- **Impact:** AI/deterministic mapping cannot claim official category accuracy.
- **Fallback:** product-owned synthetic categories and “review official options” handoff.

### G-12 — Grievance upload policy

- **Gap:** file types, size, retention, scanning, and preview behavior are unknown.
- **Impact:** a replica upload could be unsafe and inaccurate.
- **Fallback:** P0 evidence checklist; bundled synthetic files only if later needed.

### G-13 — Appeal eligibility and timing

- **Gap:** hidden appeal controls prove a concept but not trigger, deadline, or process.
- **Impact:** cannot advise a real appeal.
- **Fallback:** mock appeal education with explicit unknown official rules.

### G-14 — Beneficiary report schema and privacy

- **Gap:** no report requested; row fields, export, update cadence, and privacy are unknown.
- **Impact:** no person-level parity is safe.
- **Fallback:** fictional hierarchy and aggregates only; beneficiary rows intentionally excluded.

### G-15 — POC result fields and freshness

- **Gap:** no State/district contact result requested; maintenance cadence unknown.
- **Impact:** bundled contact data could be stale.
- **Fallback:** synthetic actor roles and official-directory link context, not real contacts.

### G-16 — Refund-route relationship

- **Gap:** exact eligibility and sequence difference between Recovery Public and Single Window Refund is not fully documented in this audit.
- **Impact:** the redesign cannot prescribe the correct real route.
- **Fallback:** explain observed purpose labels and ask users to confirm official context; mock decision guide only.

### G-17 — Surrender/revocation policy relationship

- **Gap:** surrender warns re-registration is unavailable, while revocation request/status routes exist; exact policy conditions are unobserved.
- **Impact:** no real consequence/reinstatement advice.
- **Fallback:** show the apparent conflict and use reversible synthetic scenarios only.

### G-18 — Processing/reprocessing cadence

- **Gap:** no universally verified timing after eKYC, land, bank, correction, grievance, or failed-payment action.
- **Impact:** no dates or “next installment” guarantee.
- **Fallback:** wait/recheck and draft-packet paths with no time promise.

## Quality and research gaps

### G-19 — Device/mobile usability measurement

- **Gap:** pages were inspected structurally, not through a full device/lab study.
- **Impact:** severity and prevalence of responsive problems are not quantified.
- **Fallback:** treat mobile issues as audit findings/inferences; validate redesign on representative constrained devices.

### G-20 — Complete assistive-technology test

- **Gap:** accessibility tree inspection is not a full screen-reader/keyboard audit of all states.
- **Impact:** cannot claim conformance or full official defect coverage.
- **Fallback:** set redesign requirements and run formal manual testing during implementation.

### G-21 — Translation quality/parity

- **Gap:** language presence was observed, not translation accuracy or full task parity.
- **Impact:** cannot promise equivalent multilingual service.
- **Fallback:** ship reviewed languages only; show per-resource availability.

### G-22 — Content ownership and correction workflow

- **Gap:** public pages do not expose editorial owners/review process for each item.
- **Impact:** stale links and installment contradictions may recur.
- **Fallback:** require owner/date/status metadata in redesign and manual approval.

### G-23 — Press-release installment contradiction

- **Gap:** current page contains apparently incorrect repeated “20th instalment” titles; the source of the error is unknown.
- **Impact:** silently rewriting it would hide evidence; repeating it would misinform.
- **Fallback:** show a content-quality conflict in research/demo data and use the homepage’s directly observed 23rd-installment notice for the current snapshot.

### G-24 — Kisan eMitra private/live depth

- **Gap:** public sources may not reveal all personalized remediation and grievance behavior.
- **Impact:** differentiation can be overstated.
- **Fallback:** position as synthetic redesign/case workspace, never as a superior or first chatbot.

### G-25 — Real-world user outcomes

- **Gap:** no farmer/CSC usability study, field observation, prevalence measure, or impact trial was performed in this task.
- **Impact:** cannot claim reduced visits, cost, time, errors, or improved payments.
- **Fallback:** use synthetic usability criteria and conduct consented field research separately.

### G-26 — Live integration authorization

- **Gap:** no reviewed source authorizes third-party PM-KISAN, UIDAI, bank, PFMS, NPCI, State land, CSC, grievance, or messaging access.
- **Impact:** any live adapter would be unauthorized scope expansion.
- **Fallback:** no live-integration architecture; mock only.

### G-27 — Security of official workflows

- **Gap:** server security, session, anti-automation, retention, and operational controls were not inspected.
- **Impact:** the redesign must not claim to reproduce or assess official security.
- **Fallback:** secure the independent mock app on its own terms and avoid official transaction simulation.

### G-28 — Source changes after access time

- **Gap:** public pages can change after 2026-08-23 IST.
- **Impact:** research snapshot may age.
- **Fallback:** preserve access dates, run safe public link/content revalidation before implementation release, and update the source registry.

## Highest-priority unresolved questions

1. What exact status values and action guidance appear after valid Know Your Status OTP?
2. What current official route replaces broken name correction and portal OTP eKYC?
3. Which fields/documents/states appear after registration and correction identity gates?
4. What are the grievance categories, status values, upload constraints, and appeal triggers?
5. What is the authoritative distinction among recovery, individual refund, surrender, and revocation?
6. What beneficiary-list columns and privacy/update rules apply?
7. What user-tested needs differ by language, device, disability, State, and assisted-access setting?

Answering these would require a separately authorized research protocol. They are not blockers for the synthetic redesign because safe fallbacks are already defined.

## Implementation rule

When a gap is encountered:

`preserve gap → show limitation → use fixture or deterministic fallback → point to official confirmation`

Never:

`guess → collect identity → simulate authority → promise outcome`
