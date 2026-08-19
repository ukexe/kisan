# Agent 04 Land Pilot Memo

Status: Build research artifact
Project: Kisan Sahayak
Researched through: 2026-08-18
Boundary: Independent hackathon prototype; all government integrations are mocked/synthetic.

## Boundary Statement

This memo is based on passive public-source reading only. It does not submit forms, query beneficiary status, authenticate, call government APIs, scrape at scale, automate portals, bypass CAPTCHA, check live payment/beneficiary status, or use real Aadhaar, bank, land, beneficiary, OTP, or other personally identifying information.

All pilot workflows below are for a synthetic hackathon replica labeled `SYNTHETIC`, `MOCKED`, or `FUTURE / AUTHORIZED PRODUCTION INTEGRATION`. The product must display: `Independent hackathon prototype - not an official government service.`

## Executive Recommendation

Recommend a **Maharashtra-only synthetic pilot workflow** for Wave 1.

Why: Maharashtra has the clearest official state-level PM-KISAN process evidence found in this pass. A Government Resolution dated 15 June 2023 assigns applicant, agriculture department, revenue department, village development, taluka, district, and village-level committee responsibilities. It specifically separates land-record work from other PM-KISAN data correction, and describes verification against `7/12`, `8A`, and mutation documents before agriculture-side approval. This gives Kisan Sahayak a credible state machine for land seeding/verification without inventing official actions.

Use Karnataka as a comparator, not the primary pilot. Karnataka FRUITS has excellent official digital-registry documentation and explicitly links farmer identity, land records, DBT/NPCI, Bhoomi, and PM-KISAN implementation. But that integration is unusually mature and may be less representative of a farmer-facing recovery journey in other states.

Do **not** generalize the Maharashtra workflow nationally. PM-KISAN is national, but land records, mutation practice, officer names, local committees, and farmer registry maturity are state/UT-specific.

## National PM-KISAN Land Dependency

The national rule shape is clear:

- PM-KISAN eligibility is tied to a landholder farmer family owning cultivable land as per land records of the concerned State/UT.
- State/UT governments identify beneficiaries, prepare and maintain beneficiary data, and upload/certify lists through the PM-KISAN portal.
- Existing state/UT land-ownership systems are used for identification, so clear, updated, digitized land records are a dependency.
- Land ownership changes, especially mutation/inheritance cases, require state administrative mechanisms and PM-KISAN portal updates where applicable.
- Portal-side correction and list finalization are for authorized officials, not for an unauthenticated third-party app.
- Current official communication also frames land-record seeding, eKYC, and Aadhaar-bank linking as required conditions for receiving benefits.

Implementation consequence for Kisan Sahayak: treat `land seeding pending/no` as a **state/revenue verification blocker** in the synthetic replica, not as a central portal API problem. The app can explain, checklist, translate, and track the citizen-side tasks, but cannot verify eligibility or update government records.

## Candidate Pilot-State Comparison

| Candidate | Evidence Quality | Workflow Clarity | Language / Demo Fit | Representativeness | Assessment |
|---|---|---|---|---|---|
| Maharashtra | High. Official GR gives actor-level PM-KISAN duties and land-record verification steps. Official Mahabhulekh portal documents 7/12, 8A, property card access. | Very high. Applicant, agriculture, revenue, taluka, district, village committee, Tehsildar, Talathi, and Krishi Sahayak roles are visible. | Strong for Marathi-first demo; Hindi/English explanations still feasible. The village-level `Krishi Sahayak` role maps well to the product name. | Medium-high. Large agrarian state, common 7/12/mutation land-record pattern, but Maharashtra-specific officer structure. | **Recommended pilot.** Best evidence-to-workflow ratio. |
| Karnataka | High. NIC/NeGD document FRUITS as a farmer registry integrated with Aadhaar, Bhoomi, land records, NPCI, DBT, and PM-KISAN in the background. | High for digital architecture, lower for farmer-facing land correction/reverification. | Kannada-first; English official docs are strong. | Medium. Strongly digitized workflow may be ahead of many states. | Best technical comparator, not primary pilot. |
| Uttar Pradesh | Medium. Official UP Agriculture portal has PM-KISAN links; UP Bhulekh documents Khatauni/land-record access and correction concepts. | Medium-low for PM-KISAN land seeding specifically; role path is less official in sources found. | Very strong Hindi demo fit and huge farmer base. | High, but evidence gaps are material. | Good future Hindi pilot after stronger official PM-KISAN workflow evidence. |
| Rajasthan | Medium. Official Apna Khata supports land records; public evidence points to Jan Aadhaar/e-Mitra/Farmer Registry patterns, but official PM-KISAN land seeding process evidence was weaker in this pass. | Medium. Good assisted-service story, but too much would be inferred. | Strong Hindi demo fit. | Medium-high, but Jan Aadhaar/e-Mitra are Rajasthan-specific. | Good assisted-access comparator; not primary. |
| Odisha | Medium-low for this narrow task. Official agriculture site shows Krushak Registry/Krushak Odisha and farmer support entry points; PM-KISAN land seeding details were less directly documented in official sources found. | Low-medium. State farmer registry is useful but PM-KISAN land workflow needs more official evidence. | Odia-first; good inclusion story. | Medium. | Defer until better official workflow evidence is collected. |

## Recommended Maharashtra Synthetic Workflow

Pilot label: `SYNTHETIC_MH_LAND_VERIFICATION_V1`.

Scenario: a synthetic farmer sees a mocked PM-KISAN status with `Land Seeding: No/Pending`, while eKYC and Aadhaar-bank states may be `Yes/No` independently. The app explains that the land blocker is routed through the state-side land verification path, not through a live PM-KISAN status lookup.

Suggested synthetic states:

- `KS_CASE_STATUS_IMPORTED_SYNTHETIC`
- `KS_CASE_DIAGNOSED_LAND_BLOCKER`
- `KS_CASE_NEEDS_MH_LAND_RECORD_PACKET`
- `KS_CASE_WAITING_REVENUE_VERIFICATION_MOCK`
- `KS_CASE_WAITING_AGRICULTURE_APPROVAL_MOCK`
- `KS_CASE_LAND_SEEDED_MOCK`
- `KS_CASE_GRIEVANCE_PACKET_READY_SYNTHETIC`

Actor mapping for the demo:

- Farmer/applicant: completes only synthetic intake; in real life, official actions stay on official routes. Applicant-side prerequisites in the Maharashtra GR include registration through the central portal/Taluka Agriculture Officer/CSC, eKYC, Aadhaar-bank linking, and following government instructions.
- Agriculture department: in Maharashtra official evidence, handles self-registration approval, taluka registration, non-land data correction, physical verification, wrongly-ineligible correction, deceased marking, grievance redressal, publicity, and coordination.
- Revenue department: certifies whether the applicant is eligible/ineligible based on land records, corrects land-record-related information, and updates beneficiary land records.
- Tehsildar/revenue path: receives applicant information for landholding verification from the Taluka Agriculture Officer and verifies against land-record documents such as `7/12`, `8A`, and mutation entries.
- Village-level support: Maharashtra GR names a village committee including Krishi Sahayak, Talathi, Gram Sevak/Gram Vikas Adhikari, and society secretary for publicity, local guidance, and helping beneficiaries complete eKYC, Aadhaar-bank linking, and land-record update prerequisites.
- Kisan Sahayak prototype: explains the above, generates a document/task checklist, creates an evidence timeline, and produces a grievance-ready packet. It never claims to verify land, submit to PM-KISAN, or change a record.

Synthetic document packet:

- Mock PM-KISAN status screenshot with watermark `SYNTHETIC DEMO DATA`.
- Mock `7/12` extract summary.
- Mock `8A` extract summary.
- Mock mutation entry/order summary.
- Mock Aadhaar-name field using clearly fake/redacted values only.
- Mock bank Aadhaar/NPCI receipt if the case combines land and bank blockers.

Do not ask for, store, or display real Aadhaar, real bank details, real survey numbers, real village records, or real beneficiary IDs.

## Product Rules Allowed From Evidence

Allowed deterministic rules, if separately reviewed:

- If synthetic status says `Land Seeding: No/Pending`, route the case to a state/revenue land-record verification task, not to bank/eKYC.
- If synthetic status says `eKYC: No`, route to eKYC explanation and official-mode guidance only; do not authenticate.
- If synthetic status says `Aadhaar Bank Seeding: No`, route to a bank/NPCI task, not a land-record task.
- In the Maharashtra pilot, land-record correction/verification tasks should name Maharashtra-specific artifacts (`7/12`, `8A`, mutation entry) and officials only with clear `Maharashtra pilot only` labels.

Rules not allowed:

- Do not infer real eligibility from uploaded land documents.
- Do not tell a real farmer that Maharashtra's flow applies in another state.
- Do not query PM-KISAN `Know Your Status`, beneficiary lists, or state portals.
- Do not call any official API or attempt hidden portal integration.
- Do not rank, profile, or flag real beneficiaries.

## Claim Register

| claim_id | Exact claim | Class | Confidence | source_id | Locator | Limitations | Contradiction status | Implementation consequence |
|---|---|---|---|---|---|---|---|---|
| C-PMK-401 | PM-KISAN defines a landholder farmer family by ownership of cultivable land as per land records of the concerned State/UT, and uses the existing land-ownership system for identifying beneficiaries. | OFFICIAL_FACT | VERIFIED | S-PMK-401 | Revised Operational Guidelines, sections 3 and 5.1; converted text lines 25-29 and 49-50. | 2020 guideline; later operational notes may refine process. | No contradiction found. | Land-record state must be a core synthetic dependency. |
| C-PMK-402 | State/UT governments are responsible for identifying eligible landholder farmer families, preparing beneficiary databases, avoiding duplicate payments, reconciling bank-detail issues, and digitizing/linking land records with Aadhaar and bank details. | OFFICIAL_FACT | VERIFIED | S-PMK-401 | Sections 6.1-6.3; converted text lines 127-133. | National guideline; state procedures vary. | No contradiction found. | Product routes responsibility explanations by actor: state/revenue/agriculture/bank. |
| C-PMK-403 | PM-KISAN portal record preparation includes official State/District/Block/Tehsil/Taluka logins, a correction window for authorized district/block officials, verified lists e-signed by officials, and State Nodal Officer submission. | OFFICIAL_FACT | VERIFIED | S-PMK-401 | Sections 9.1-9.6; converted text lines 151-206. | Does not describe citizen UX for every state. | No contradiction found. | Prototype must mock portal updates and never offer live correction. |
| C-PMK-404 | PM-KISAN guidelines require state administrative mechanisms for mutation/ownership-change cases and portal updates where ownership changes affect eligibility. | OFFICIAL_FACT | VERIFIED | S-PMK-401 | Sections 5.2-5.3.4 and 11; converted text lines 51-97 and 270-274. | Eligibility details are legally sensitive; use only for explanation, not decisions. | No contradiction found. | Use `mutation/reverification` as a synthetic concept, not as real eligibility advice. |
| C-PMK-405 | State and district grievance redressal monitoring committees are to be notified; grievances should be disposed on merit preferably within two weeks; eligible excluded families should be able to represent their case. | OFFICIAL_FACT | VERIFIED | S-PMK-401 | Sections 6.4 and 7.1-7.2; converted text lines 135-142. | Does not prove current local response quality. | No contradiction found. | Evidence packet may prepare a grievance, but filing remains outside prototype. |
| C-PMK-406 | Current official PM-KISAN communication states benefits are provided upon land-record seeding in PM-KISAN, Aadhaar-bank linking, and eKYC completion. | OFFICIAL_FACT | SUPPORTED | S-PMK-403 | PIB PM-KISAN press note / 22nd installment factsheet, paragraph "The benefits of the scheme are provided..." in search-rendered official text. | Direct WebFetch timed out; source was read through search-rendered official text. Reconfirm before final build spec. | No contradiction found; aligns with seed brief. | The synthetic status model should separate land, eKYC, and Aadhaar-bank blockers. |
| C-PMK-407 | Maharashtra's 2023 PM-KISAN GR assigns applicant duties including registration through central portal/Taluka Agriculture Officer/CSC, eKYC, Aadhaar-bank linking, and following official instructions. | OFFICIAL_FACT | VERIFIED | S-PMK-406 | Maharashtra GR dated 15 Jun 2023, clause 1(i); converted text lines 39-44. | Marathi source; translation should be reviewed before public demo copy. | No contradiction found. | Maharashtra pilot can include these applicant-side tasks as synthetic checklist items. |
| C-PMK-408 | Maharashtra's agriculture department duties include approval of self-registered beneficiaries, taluka-level registration, non-land data correction, physical verification, wrongly-ineligible correction, deceased marking, grievance redressal, social audit, and publicity. | OFFICIAL_FACT | VERIFIED | S-PMK-406 | Clause 1(ii); converted text lines 45-56. | State-specific; not national. | No contradiction found. | Separate agriculture tasks from revenue land-record tasks in the mock workflow. |
| C-PMK-409 | Maharashtra's revenue department duties include certifying eligibility/ineligibility according to land records, correcting land-record-related information, and updating land-record entries. | OFFICIAL_FACT | VERIFIED | S-PMK-406 | Clause 1(iii); converted text lines 57-67. | State-specific; not national. | No contradiction found. | Land seeding recovery should point to revenue verification, not central PM-KISAN changes. |
| C-PMK-410 | Maharashtra's new-applicant workflow has the Taluka Agriculture Officer provide PM-KISAN applicant data to the Tehsildar for landholding verification, and the Tehsildar verifies against land-record documents including 7/12, 8A, and mutation entries before portal certification. | OFFICIAL_FACT | VERIFIED | S-PMK-406 | Clause 2, steps 1-7; converted text lines 71-101. | This is a state implementation GR; local execution may vary. | No contradiction found. | This is the strongest state-specific synthetic land-verification workflow. |
| C-PMK-411 | Maharashtra's village-level committee includes Krishi Sahayak, Talathi, Gram Sevak/Gram Vikas Adhikari, and society secretary, and is tasked with publicity, resolving beneficiary difficulties, guidance, and encouraging eKYC, Aadhaar-bank linking, and land-record updates. | OFFICIAL_FACT | VERIFIED | S-PMK-406 | Village-level committee clause; converted text lines 140-146. | State-specific; name/role should not be generalized. | No contradiction found. | Strong language/demo fit for `Kisan Sahayak` as a helper, not an authority. |
| C-PMK-412 | Karnataka FRUITS is an official farmer registry integrating farmer registration, beneficiary data, Bhoomi/RD land records, Aadhaar, NPCI, DBT, crop survey, and PM-KISAN implementation in the background. | OFFICIAL_FACT | VERIFIED | S-PMK-408, S-PMK-409 | NIC FRUITS page headings "Key Features", "Fruits", "FRUITS is being extensively used..."; NeGD sections "Project Details", "Benefits", "Implementation Methodology". | Strong digital architecture evidence, less detail on farmer-facing PM-KISAN land correction. | No contradiction found. | Use as architecture comparator, not primary workflow. |
| C-PMK-413 | Uttar Pradesh has strong Hindi/demo fit and official land/agriculture portals, but this pass did not find an official actor-by-actor PM-KISAN land seeding workflow comparable to Maharashtra's GR. | INFERENCE | SUPPORTED | S-PMK-410, S-PMK-411 | UP Agriculture portal PM-KISAN links; UP Bhulekh Khatauni and correction manual search-rendered official text. | Search may have missed state circulars; needs deeper follow-up before rejecting permanently. | No contradiction found. | Do not choose UP for Wave 1 deterministic workflow. |
| C-PMK-414 | Maharashtra is the best Wave 1 pilot because evidence quality and workflow clarity outweigh Karnataka's stronger digital-registry architecture and UP/Rajasthan's stronger Hindi demo fit. | DESIGN_DECISION | SUPPORTED | S-PMK-401, S-PMK-406, S-PMK-408, S-PMK-410 | Comparative analysis in this memo. | Product decision, not government fact. | No contradiction found. | Build one Maharashtra synthetic pilot and label state-specific assumptions. |
| C-PMK-415 | The Maharashtra workflow must not be generalized nationally because PM-KISAN uses State/UT land-ownership systems and state implementation mechanisms. | DESIGN_DECISION | VERIFIED | S-PMK-401, S-PMK-406 | National sections 5.1, 6.3, 8.2; Maharashtra GR clauses 1-2. | Some abstract concepts generalize, but official actors/documents do not. | No contradiction found. | UI must show `Maharashtra pilot only` for state-specific tasks. |

## Source Register

| source_id | Title / URL | Source type / tier | Date published or updated | Access date | Exact locator | Use | Limitations |
|---|---|---|---|---|---|---|---|
| S-PMK-401 | PM-KISAN Revised Operational Guidelines, Ministry of Agriculture & Farmers' Welfare. https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf | Official guideline / Tier 1 | Revised 29.03.2020 | 2026-08-18 | Sections 3, 5.1-5.6, 6.1-6.4, 7.1-7.2, 8.2-8.3, 9.1-9.6, 10.2-10.5, 11. Converted text lines 25-29, 49-100, 127-149, 151-206, 210-268, 270-274. | National PM-KISAN land-record, state responsibility, correction, grievance, and portal workflow basis. | National guideline is from 2020; newer circulars may refine process. |
| S-PMK-402 | PM-KISAN FAQ. https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf | Official FAQ / Tier 1 | Not stated in fetched text | 2026-08-18 | FAQ search-rendered text: eligibility based on names appearing in State/UT land records; State/UT responsibility; excluded eligible families can approach district grievance committee. | Cross-checks national rule. | WebFetch timed out; read through search-rendered official content. |
| S-PMK-403 | PIB PM-KISAN 22nd installment / press note. https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/mar/doc2026319829701.pdf and https://www.pib.gov.in/PressNoteDetails.aspx?id=157878&ModuleId=3&NoteId=157878 | Official press/factsheet / Tier 1 | March 2026 press material | 2026-08-18 | Search-rendered official text: paragraph stating benefits are provided upon land-record seeding in PM-KISAN portal, Aadhaar-bank linking, and eKYC completion; section on state role and eKYC modes. | Current prerequisite framing. | WebFetch timed out; use as SUPPORTED until direct PDF text is archived. |
| S-PMK-404 | DA&FW Farmers Welfare Division PM-KISAN page. https://www.agriwelfare.gov.in/en/FarmersWelDiv | Official ministry webpage / Tier 1 | Not stated in fetched text | 2026-08-18 | Search-rendered official text: PM-KISAN section says existing land-ownership system used; identification is sole responsibility of State/UT governments; prospective beneficiaries can access portal or SNOs/CSCs. | Confirms state responsibility and assisted access. | Search-rendered content; page may contain multiple scheme sections. |
| S-PMK-405 | PM-KISAN Know About eKYC Process. https://fw.pmkisan.gov.in/KnowAboutEKYC.aspx | Official PM-KISAN webpage / Tier 1 | Not stated in fetched text | 2026-08-18 | Heading `Know About eKYC Process`; links to language PDFs; search-rendered text on OTP/biometric/face eKYC modes. | eKYC dependency and language availability context. | WebFetch timed out; eKYC is not the main focus of this memo. |
| S-PMK-406 | Maharashtra Government Resolution on PM-KISAN procedure. https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/English/202306151614448901.pdf | Official state GR / Tier 1 | 15.06.2023 | 2026-08-18 | Clauses 1(i)-1(iv), 2, committee clauses. Converted text lines 1-3, 30-67, 71-101, 140-146. | Primary pilot-state workflow evidence. | Marathi OCR/translation; verify phrasing before public-facing copy. |
| S-PMK-407 | Mahabhulekh v2.0. https://bhulekh.mahabhumi.gov.in/ | Official Maharashtra land-record portal / Tier 1 | Page live; date not stated in fetched text | 2026-08-18 | Search-rendered official text: page title, `7/12`, `8A`, `Property Card`, `K-Prat`; district selection fields. | Confirms Maharashtra land-record artifacts used in demo. | WebFetch timed out; no beneficiary lookup performed. |
| S-PMK-408 | NIC project page: Farmer Registration and Unified Beneficiary Information System. https://www.nic.gov.in/project/fruits/ | Official NIC project page / Tier 1 | Not stated on page | 2026-08-18 | Headings `Key Features`, `Fruits`, `FRUITS is being extensively used...`; text on Aadhaar, Bhoomi, RD Land Records, NPCI, PM-KISAN with FRUITS in background. | Karnataka comparator. | Project page, not a PM-KISAN correction manual. |
| S-PMK-409 | NeGD India Stack Local: FRUITS Karnataka. https://negd.gov.in/isl/Directory/statedata/408 | Official NeGD/SeMT case study / Tier 1 | Not stated on page | 2026-08-18 | Sections `Project Details`, `Benefits`, `Implementation Methodology`; text on Bhoomi validation, Aadhaar authentication, DBT/NPCI, PM-KISAN benefits, API use, Grama One. | Karnataka architecture/evidence comparator. | Case-study style; may not reflect all current operations. |
| S-PMK-410 | UP Agriculture Department portal. https://upagriculture.com/Default_ENG.aspx | Official state agriculture portal / Tier 1 | Page live; date not stated in fetched text | 2026-08-18 | Search-rendered text: PM-KISAN declaration and remaining-beneficiary links; online registration; publisher State Agricultural Directorate, Lucknow. | UP candidate context. | Did not provide full PM-KISAN land seeding workflow. |
| S-PMK-411 | UP Bhulekh and Khatauni correction manual. https://upbhulekh.gov.in/bhulekh/ and https://upbhulekh.gov.in/ansh/manual/AnshSanshodhanPublic.pdf | Official land-record portal/manual / Tier 1 | Not stated in fetched text | 2026-08-18 | Search-rendered text: `Land Records Computerization`, `Real Time Khatauni`, administrative logins, and `Khatauni` name/guardian/address correction application process. | UP land-record context. | Not PM-KISAN-specific in fetched evidence. |
| S-PMK-412 | Rajasthan Apna Khata. https://apnakhata.rajasthan.gov.in/ | Official Rajasthan land-record portal / Tier 1 | Page live; date not stated in fetched text | 2026-08-18 | Search-rendered text: DILRMP context; free copies; land-record menu; Girdawari app link. | Rajasthan candidate context. | PM-KISAN land seeding workflow not directly documented in source found. |
| S-PMK-413 | Odisha Department of Agriculture & Farmers' Empowerment. https://agri.odisha.gov.in/ | Official state agriculture portal / Tier 1 | Page live; date not stated in fetched text | 2026-08-18 | Search-rendered text: Krushak Registry, Krushak Odisha integrated portal, e-grievance, agriculture support helpline. | Odisha candidate context. | PM-KISAN land seeding workflow not directly documented in source found. |

## Limitations

- This is not a complete legal interpretation of PM-KISAN eligibility.
- Direct fetches of some official PDF/HTML sources timed out; where used, those claims are marked `SUPPORTED` and should be rechecked before final build specs.
- Maharashtra source text was OCR-converted from Marathi. The workflow substance is clear, but public UI language should be checked by a Marathi reader.
- State implementation can differ by district and over time; this memo supports a hackathon synthetic replica, not citizen instructions.
- Candidate-state research was broad but not exhaustive. A deeper state circular search could improve UP, Rajasthan, Odisha, Bihar, Madhya Pradesh, Haryana, or Tamil Nadu comparisons.
- The exact PM-KISAN status label semantics for `Land Seeding: Yes/No` were not fully documented in official technical manuals found in this pass. Treat status labels as synthetic normalized states unless backed by final source review.

## Build Handoff

Build Wave 1 around **one Maharashtra synthetic land-verification story**:

1. Show a mocked status with `Land Seeding: No/Pending`.
2. Explain the blocker as Maharashtra revenue/agriculture verification, citing source IDs.
3. Ask for only synthetic `7/12`, `8A`, mutation, eKYC, and bank/NPCI artifacts.
4. Create actor-routed tasks: farmer, revenue/Tehsildar/Talathi, agriculture/Taluka Agriculture Officer, village support/Krishi Sahayak.
5. Advance the case through mocked state transitions only.
6. Generate a grievance-ready evidence packet if unresolved, without filing it.
7. Display `Maharashtra pilot only - do not generalize nationally`.

