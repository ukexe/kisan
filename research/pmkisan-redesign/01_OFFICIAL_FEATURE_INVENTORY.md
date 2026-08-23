# Official Public Feature Inventory

**Research/access date:** 2026-08-23 IST  
**Method:** unauthenticated GET and public DOM only; no form submission, CAPTCHA, OTP, report request, authentication, or beneficiary-row access.

This inventory records the current public purpose and initial state of each material capability. POST/OTP/result behavior is marked **GAP**. Source IDs resolve in [24_RESEARCH_SOURCES.md](24_RESEARCH_SOURCES.md). Build classifications are separate in [02_FEATURE_TO_BUILD_MATRIX.md](02_FEATURE_TO_BUILD_MATRIX.md).

## F01 — Homepage, scheme summary, installment update

- **feature:** Scheme overview, current notice, Farmers Corner, installment chart, exclusions, resources.
- **URL:** `https://pmkisan.gov.in/`
- **user:** Farmer, family helper, CSC helper, researcher, general public.
- **purpose:** Explain PM-KISAN and route users to public services.
- **inputs:** Language selection and navigation choices; no citizen identifier on the homepage.
- **outputs:** Scheme summary, current installment notice, historical period totals, exclusion note, service/resource links.
- **auth:** None for public content; separate login links exist.
- **sensitive data:** None required on the homepage.
- **documents:** Links to scheme PDFs, FAQs, guidelines, KCC, PM-KMY, circulars, and outreach material.
- **status:** **DIRECT OBSERVATION:** announces the 23rd installment released 20 June 2026; shows APR–JUL 2026-27 as the newest chart period.
- **errors:** Repeated navigation, duplicate `AboutUs` IDs, empty-name social links, stale linked content, and content-number contradictions on Press Release.
- **next action:** Choose a task from Farmers Corner or read a source.
- **dependencies:** Current content publishing, service route health, accessible navigation.
- **mobile:** Multiple duplicated menus and dense cards create scanning and tap-target risk.
- **language:** Homepage selector exposes English plus nine Indian languages; language availability differs on inner forms.
- **accessibility:** Skip link and screen-reader link exist, but empty links, duplicate structure, chart semantics, and repeated menus reduce clarity.
- **related features:** All F02–F25.
- **UX problems:** Organization follows portal ownership/content categories rather than farmer intent; important and destructive actions sit in one undifferentiated grid.
- **redesign:** Intent-led home with “Check status,” “Start/track registration,” “Fix details,” and “Get help” as primary routes; show source date and synthetic-demo disclosure.

## F02 — New farmer registration

- **feature:** New farmer registration entry.
- **URL:** `https://pmkisan.gov.in/RegistrationFormupdated.aspx`
- **user:** New rural or urban farmer applicant, often assisted.
- **purpose:** Begin Aadhaar-authenticated registration.
- **inputs:** Aadhaar number, mobile number, State, CAPTCHA; page states consent and Aadhaar authentication requirements.
- **outputs:** **GAP:** OTP and later registration form/outcome were not requested or observed.
- **auth:** CAPTCHA plus OTP/Aadhaar authentication implied; no step was advanced.
- **sensitive data:** Aadhaar, mobile, photograph, demographic information, and later application data.
- **documents:** FarmerID creation process is referenced; downstream land/bank documents are **GAP** on the initial state.
- **status:** **DIRECT OBSERVATION:** current route is `RegistrationFormupdated.aspx`, not the older routes in prior research.
- **errors:** Unassociated labels, unnamed Aadhaar textbox in accessibility tree, unnamed image controls, dense consent, and action-first disclosure.
- **next action:** Enter required identifiers and request OTP on the official service; not performed in research.
- **dependencies:** UIDAI authentication, mobile delivery, State/UT verification, FarmerID and land/beneficiary systems.
- **mobile:** Long legal consent and compact identity controls create high cognitive load.
- **language:** Form selector exposes English plus Assamese, Gujarati, Hindi, Kannada, Malayalam, Marathi, Tamil, Telugu, Odia, Bengali.
- **accessibility:** Visible labels have no `for` association; image controls lack names; consent/control state is difficult to interpret.
- **related features:** F04, F05, F07, F08, F11.
- **UX problems:** No clear step count, prerequisites, save/resume model, or separation between “prepare” and “authenticate.”
- **redesign:** Synthetic registration walkthrough with prerequisites, stepper, field explanations, mock validation, and a visible “official action not performed” boundary.

## F03 — Know Your Status

- **feature:** Beneficiary/payment status lookup.
- **URL:** `https://pmkisan.gov.in/BeneficiaryStatus_New.aspx`
- **user:** Registered farmer or trusted helper.
- **purpose:** Retrieve current PM-KISAN status and payment information.
- **inputs:** Registration number, CAPTCHA, then OTP to the registered mobile number.
- **outputs:** **DIRECT OBSERVATION of hidden result shells:** Payment Status, Bank Name, UTR No., Payment Mode, Account Credited, Credited on, Financial Year wise e-KYC, and Message.
- **auth:** CAPTCHA and OTP; no OTP requested.
- **sensitive data:** Registration number, mobile linkage, bank/payment/UTR information.
- **documents:** None on initial state.
- **status:** Live initial page; result data unobserved.
- **errors:** Input has no accessible name; result shells are present before retrieval; no plain-language status-to-action explanation is visible.
- **next action:** Request OTP and retrieve status on the official page; not performed in research.
- **dependencies:** Registration/mobile records, eKYC, payment/PFMS/bank data, OTP service.
- **mobile:** Result density may require stacked sections; current hidden shell suggests desktop-origin layout.
- **language:** No page-level language selector was visible in the initial accessibility snapshot.
- **accessibility:** Empty label associations and unnamed refresh control; headings are used for result labels rather than a coherent result structure.
- **related features:** F04, F05, F09, F11, F20.
- **UX problems:** Status is treated as a lookup result rather than a guided explanation of blocker, owner, next action, wait state, and escalation.
- **redesign:** P0 synthetic status workspace with installment timeline, three prerequisite gates, actor-owned next steps, confidence/source panel, and deterministic mock transitions.

## F04 — Know Your Registration Number

- **feature:** Registration-number recovery helper.
- **URL:** `https://pmkisan.gov.in/KnowYour_Registration.aspx` (**SECONDARY/INDEXED** endpoint; linked from current status/grievance pages).
- **user:** Farmer who cannot locate a registration number.
- **purpose:** Recover the identifier needed for status and grievance routes.
- **inputs:** Indexed official extract indicates Aadhaar or registered mobile; exact current direct form state not audited.
- **outputs:** Registration number after verification; **GAP**.
- **auth:** OTP implied; no request made.
- **sensitive data:** Aadhaar/mobile and registration number.
- **documents:** None known.
- **status:** Linked from current public pages; direct route details remain partially indexed.
- **errors:** It is a dependency hidden inside other journeys rather than an obvious recovery path.
- **next action:** Complete recovery on the official channel.
- **dependencies:** Identity/mobile records and OTP.
- **mobile:** Should be a short recovery branch, not a separate dead end.
- **language:** **GAP** for current direct page.
- **accessibility:** **GAP** for direct page.
- **related features:** F03, F06, F09, F17–F19.
- **UX problems:** Identifier recovery is required before help, increasing abandonment.
- **redesign:** Contextual “Don’t know this?” help with a synthetic recovery explanation; never collect a real identifier.

## F05 — Status of self/CSC registration

- **feature:** Self-registered or CSC-registered farmer application status.
- **URL:** `https://pmkisan.gov.in/FarmerStatus.aspx`
- **user:** Farmer who registered directly or through CSC.
- **purpose:** Check application/approval status rather than installment status.
- **inputs:** Aadhaar number and CAPTCHA.
- **outputs:** **GAP:** no result requested.
- **auth:** CAPTCHA; no OTP visible in initial state.
- **sensitive data:** Aadhaar and application status.
- **documents:** None on initial state.
- **status:** Live public GET.
- **errors:** Identity input is action-first and offers little explanation of how this differs from Know Your Status.
- **next action:** Search on the official page; not performed.
- **dependencies:** Self-registration/CSC records and State/UT review.
- **mobile:** Compact form is possible, but distinction from payment status must remain prominent.
- **language:** No page-level selector visible in the initial snapshot.
- **accessibility:** CAPTCHA image controls are unnamed; form context is sparse.
- **related features:** F02, F03, F04, F07.
- **UX problems:** Two “status” services use different identifiers and outcomes without a shared mental model.
- **redesign:** Consolidated synthetic “Track registration” journey with stages: started, identity verified, submitted, State review, approved/needs correction.

## F06 — Update mobile number

- **feature:** Mobile-number update lookup.
- **URL:** `https://pmkisan.gov.in/MobileUpdation_Pub.aspx`
- **user:** Registered farmer needing to change the contact number.
- **purpose:** Find a record and begin mobile update.
- **inputs:** Search by registration number or Aadhaar, identifier, CAPTCHA.
- **outputs:** **GAP:** downstream mobile update/verification not observed.
- **auth:** Search plus later verification presumed; no step advanced.
- **sensitive data:** Aadhaar/registration number and mobile.
- **documents:** None on initial state.
- **status:** Live public GET.
- **errors:** Placeholder misspells “Registration”; search basis and security consequences are underexplained.
- **next action:** Search and complete the official verification flow.
- **dependencies:** Registration identity, current/new mobile verification, OTP.
- **mobile:** Radio choice and one identifier field can work well if labels and focus order are corrected.
- **language:** No selector visible in the initial snapshot.
- **accessibility:** CAPTCHA controls unnamed; current form depends on placeholder text.
- **related features:** F03, F04, F09, F17–F19.
- **UX problems:** The page does not explain which OTP destination will be used or what happens if the old number is unavailable.
- **redesign:** Contextual recovery guide and synthetic branch model for “old number available / unavailable”; live change intentionally excluded.

## F07 — Edit/update self registration

- **feature:** Update a self-registered farmer record.
- **URL:** `https://pmkisan.gov.in/SearchSelfRegisterfarmerDetailsnewUpdated.aspx`
- **user:** Self-registered farmer whose application details need editing.
- **purpose:** Search the registration and proceed to an update workflow.
- **inputs:** Aadhaar number, CAPTCHA, Aadhaar consent.
- **outputs:** **GAP:** editable fields and submission outcomes not observed.
- **auth:** Search/Aadhaar authentication implied; no action performed.
- **sensitive data:** Aadhaar, photograph, demographics, application details.
- **documents:** FarmerID process referenced; downstream evidence **GAP**.
- **status:** Live and linked from current homepage.
- **errors:** Page title and content are broad, consent dominates, and it does not state which fields are editable before identity entry.
- **next action:** Search and continue on official channel.
- **dependencies:** Original registration, Aadhaar authentication, State review, FarmerID.
- **mobile:** Dense consent is poorly suited to a small viewport.
- **language:** Eleven-language selector plus English.
- **accessibility:** Unnamed identity textbox/image controls; consent association is unclear.
- **related features:** F02, F05, F08, F13, F14.
- **UX problems:** Correction intent is discovered only after the user commits sensitive input.
- **redesign:** Consolidate into a correction router that first asks what is wrong, explains ownership, then runs a synthetic mock path.

## F08 — Update missing beneficiary information

- **feature:** Missing-information update search.
- **URL:** `https://pmkisan.gov.in/SearchBeneficiaryInformationUpdate.aspx`
- **user:** Existing beneficiary with missing scheme information.
- **purpose:** Locate a record by Aadhaar or registration number and continue to update.
- **inputs:** Search type, Aadhaar/registration number, CAPTCHA, consent.
- **outputs:** **GAP:** missing fields, editable data, and outcomes not observed.
- **auth:** Identity search and authentication implied.
- **sensitive data:** Aadhaar/registration number, demographics, missing beneficiary fields.
- **documents:** FarmerID process referenced; later documents **GAP**.
- **status:** Live and linked as “Update Missing Information.”
- **errors:** Browser title says “Updation of Self Registered Farmers,” which blurs F07 and F08; initial field label does not update clearly for both search modes in the accessibility tree.
- **next action:** Search and continue officially.
- **dependencies:** Beneficiary record, Aadhaar/registration match, State processing.
- **mobile:** One-column flow is feasible but needs conditional labeling and summary.
- **language:** Eleven-language selector plus English.
- **accessibility:** Unnamed identifier input and image controls; labels/headings are not reliably associated.
- **related features:** F07, F13, F14.
- **UX problems:** “Missing information” is not defined; route ownership and expected fields are hidden.
- **redesign:** Consolidated correction triage with synthetic examples: identity, contact, land/location, bank/payment, missing record, or unknown.

## F09 — Grievance raise, status, document, appeal

- **feature:** Raise grievance and check grievance status.
- **URL:** `https://pmkisan.gov.in/Grievance.aspx`
- **user:** Farmer with an unresolved scheme/service issue.
- **purpose:** Start a grievance or check a prior grievance.
- **inputs:** Mode, temporary/registration number, CAPTCHA, OTP; later description and file upload are present in the DOM.
- **outputs:** **DIRECT OBSERVATION of later shells:** Grievance ID, Registration Number, Grievance Date, Category, Description, Status; hidden appeal description, upload, preview, and Submit Appeal control.
- **auth:** CAPTCHA and OTP; no step advanced.
- **sensitive data:** Registration/temporary ID, grievance narrative/status, uploaded evidence, potentially identity/payment/land data.
- **documents:** Upload and preview concepts are present; accepted formats/size are **GAP**.
- **status:** Live initial page; raise/status result and appeal behavior unobserved.
- **errors:** Public label varies between “Helpdesk,” “Query Form,” and “Grievance”; upload validator text leaks into headings; hidden appeal controls are not explained early.
- **next action:** Verify identity, provide a precise grievance, track, and possibly appeal on the official service.
- **dependencies:** Registration recovery, OTP, category/routing, storage, status lifecycle, appeal rules.
- **mobile:** Long narrative/upload/status history needs stepwise sections and draft persistence.
- **language:** No page-level selector visible in initial snapshot.
- **accessibility:** CAPTCHA image unnamed; hidden shells and controls create noisy semantics; radio labels are present but heading hierarchy is overloaded.
- **related features:** F03, F04, F08, F20, F21.
- **UX problems:** Users must already understand category and remedy; no preflight evidence checklist or status-to-next-action guidance.
- **redesign:** Synthetic grievance-preparation workspace and mock tracker; draft packet, evidence checklist, timeline, and appeal explanation; no live filing.

## F10 — Beneficiary list

- **feature:** Location-wise beneficiary report.
- **URL:** `https://pmkisan.gov.in/Rpt_BeneficiaryStatus_pub.aspx`
- **user:** Public visitor seeking a village-level beneficiary list.
- **purpose:** Drill down geographically and request a report.
- **inputs:** State → District → Sub-District → Block → Village, then Get Report.
- **outputs:** Beneficiary rows would follow; **not requested and not observed**.
- **auth:** None visible before report request.
- **sensitive data:** Geographic selections are not inherently sensitive; beneficiary rows may contain personal data and are out of scope.
- **documents:** Generated report/list; format and fields **GAP**.
- **status:** Live initial hierarchy; heading misspells “Beneficiary.”
- **errors:** Four dependent selects have no accessible names; hierarchy is a form, not an explorable information model.
- **next action:** Select each level and request report on official service; intentionally not done.
- **dependencies:** Administrative geography datasets and public beneficiary-report policy.
- **mobile:** Cascading selects can be slow and error-prone; needs progressive loading and retained selections.
- **language:** No page-level selector visible.
- **accessibility:** District through Village selects are unnamed in the accessibility tree.
- **related features:** F01, F20.
- **UX problems:** No explanation of report contents/privacy and no breadcrumb, search, loading, empty, or stale-data state visible initially.
- **redesign:** Original synthetic 2D hierarchy with list/table equivalent and fictional counts; no real map tiles, boundaries, beneficiary rows, or report calls.

## F11 — Know About eKYC process notes

- **feature:** Multilingual eKYC process information.
- **URL:** `https://pmkisan.gov.in/KnowAboutEKYC.aspx`
- **user:** Registered farmer or helper choosing an eKYC method.
- **purpose:** Link official process notes by language.
- **inputs:** Select one of 12 language links.
- **outputs:** Official language-specific PDF process note.
- **auth:** None for information.
- **sensitive data:** None to read the notes.
- **documents:** Hindi, Assamese, Bengali, English, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu PDFs.
- **status:** **DIRECT OBSERVATION:** live index; **OFFICIAL DOCUMENT:** notes describe OTP, biometric CSC, and face-app modes.
- **errors:** Bare language list does not compare prerequisites, device needs, assistance, or failure recovery.
- **next action:** Read a note and choose an official eKYC channel.
- **dependencies:** PDF accessibility, current process governance, portal/app/CSC availability.
- **mobile:** PDFs can be difficult on low-memory phones and offer poor in-context navigation.
- **language:** Strong 12-language document coverage; not integrated into a unified page experience.
- **accessibility:** Link names are clear, but PDF accessibility and language metadata were not audited.
- **related features:** F02, F03, F12, F23.
- **UX problems:** The user must open documents to compare methods; terminology remains process-centered.
- **redesign:** Side-by-side method chooser with source links, prerequisites, privacy warnings, “when this works,” and “where to go”; actions remain external/mock.

## F12 — Direct eKYC action route

- **feature:** Referenced Aadhaar eKYC action.
- **URL:** `https://pmkisan.gov.in/aadharekyc.aspx`
- **user:** Farmer attempting portal eKYC.
- **purpose:** Historically implied OTP eKYC entry.
- **inputs:** None observed.
- **outputs:** Generic 404 error page.
- **auth:** Not reachable.
- **sensitive data:** Would involve Aadhaar/OTP if functional; none entered.
- **documents:** None.
- **status:** **DIRECT OBSERVATION:** broken; redirects to `ErrorPage.aspx?status=404`.
- **errors:** Generic “Something Went Wrong” with no eKYC recovery route.
- **next action:** Use the current official app/CSC/process guidance; exact portal replacement link is **GAP**.
- **dependencies:** Route governance and eKYC service ownership.
- **mobile:** Broken on all viewports.
- **language:** Generic error only.
- **accessibility:** Error has a return link but no actionable service-specific explanation.
- **related features:** F11, F03.
- **UX problems:** A critical mandatory requirement can lead to an unhelpful dead end.
- **redesign:** Do not reproduce the action; contextual method guide and explicit external-action boundary.

## F13 — State transfer / narrow address-location correction

- **feature:** Correct State/District location for one ineligibility reason.
- **URL:** `https://pmkisan.gov.in/UpdationOfAddressForIneligible.aspx`
- **user:** Beneficiary marked ineligible because they do not belong to the recorded State/District.
- **purpose:** Correct the location of cultivable land.
- **inputs:** Registration number or Aadhaar, CAPTCHA, OTP, consent; later land document upload implied.
- **outputs:** Correction request/status **GAP**.
- **auth:** CAPTCHA, OTP, Aadhaar consent; no action performed.
- **sensitive data:** Aadhaar/registration, address/location, land ownership evidence.
- **documents:** Cultivable-land proof in beneficiary’s name.
- **status:** Live; homepage labels it broadly as “State Transfer Request.”
- **errors:** Broad link label hides narrow eligibility condition; copy has grammatical errors and says current-trimester processing may delay change.
- **next action:** Use only when the stated State/District ineligibility reason applies.
- **dependencies:** Land records, State/District jurisdiction, payment-processing state, document review.
- **mobile:** Long notes and consent need collapsible, readable sections without hiding risk.
- **language:** Selector includes a duplicate Kannada option and otherwise broad language coverage.
- **accessibility:** Checkbox accessible name is “on”; consent is linked separately; identity field naming is weak.
- **related features:** F07, F08, F10, F20.
- **UX problems:** Easy to misinterpret as general address transfer/correction.
- **redesign:** Narrowly labeled correction scenario inside a consolidated router; synthetic document checklist only.

## F14 — Name correction as per Aadhaar

- **feature:** Name correction link retained in sitemap.
- **URL:** `https://pmkisan.gov.in/NameCorrection.aspx`
- **user:** Farmer with a scheme/Aadhaar name mismatch.
- **purpose:** Intended correction route.
- **inputs:** None observed.
- **outputs:** Generic 404 error.
- **auth:** Not reachable.
- **sensitive data:** Would likely involve Aadhaar/name; none used.
- **documents:** **GAP**.
- **status:** **DIRECT OBSERVATION:** stale sitemap link; broken route.
- **errors:** No task-specific recovery or redirect.
- **next action:** Use current correction/official support route; authoritative replacement is **GAP**.
- **dependencies:** Aadhaar and scheme record governance.
- **mobile:** Broken.
- **language:** Generic error.
- **accessibility:** Generic error does not explain the failed task.
- **related features:** F07, F08, F13.
- **UX problems:** Sitemap creates false confidence and a dead end for a high-frequency mismatch.
- **redesign:** Represent “name/identity mismatch” as a contextual correction category with uncertainty and official-channel guidance; no live correction.

## F15 — Recovery form for ineligible farmer

- **feature:** Online refund/recovery lookup.
- **URL:** `https://pmkisan.gov.in/Recovery_Public.aspx`
- **user:** Farmer identified as ineligible and needing recovery/refund handling.
- **purpose:** Find record and proceed with recovery.
- **inputs:** Registration number or Aadhaar, CAPTCHA, OTP, consent.
- **outputs:** Recovery details/payment path **GAP**.
- **auth:** CAPTCHA and OTP; no request made.
- **sensitive data:** Aadhaar/registration and refund/recovery information.
- **documents:** Refund mechanism PDF exists separately; later proof **GAP**.
- **status:** Live and linked from homepage as Online Refund.
- **errors:** “Recovery Form Ineligible Farmer” and “Online Refund” use different mental models; risk/next steps are not explained before identity entry.
- **next action:** Continue only through official route after understanding liability.
- **dependencies:** Ineligibility/recovery record, payment gateway/accounting, confirmation/receipt.
- **mobile:** High-stakes flow needs review and receipt stages.
- **language:** Broad selector with a duplicated Kannada entry.
- **accessibility:** Identity and CAPTCHA controls have weak names; consent control is exposed as “on.”
- **related features:** F16, F17.
- **UX problems:** Users cannot compare refund routes or know why two pages exist.
- **redesign:** Consolidated synthetic “Refund or leave scheme” explainer; live payment intentionally excluded.

## F16 — Payment refund from individual farmer

- **feature:** Single-window individual refund search.
- **URL:** `https://pmkisan.gov.in/SingleWindowRefund.aspx`
- **user:** Individual farmer voluntarily returning a payment.
- **purpose:** Search by Aadhaar or mobile and begin refund.
- **inputs:** Aadhaar or mobile, value, CAPTCHA.
- **outputs:** Refund details/payment flow **GAP**.
- **auth:** Initial search; later verification/payment **GAP**.
- **sensitive data:** Aadhaar/mobile and payment information.
- **documents:** Receipt/instructions **GAP**.
- **status:** Live and discoverable by indexed official search, but not exposed in the observed homepage Farmers Corner.
- **errors:** Competes with F15 without explaining the difference; generic title.
- **next action:** Use official page only when the correct refund context is known.
- **dependencies:** Individual payment ledger, payment collection, receipt.
- **mobile:** Requires safe review, clear amount/source, and no dark patterns.
- **language:** No selector visible in the initial snapshot.
- **accessibility:** Main identifier textbox has no accessible name.
- **related features:** F15, F17.
- **UX problems:** Discoverability and route selection are inconsistent.
- **redesign:** One contextual decision tree that distinguishes recovery notice, voluntary refund, and surrender; mock outcomes only.

## F17 — Voluntary surrender

- **feature:** Voluntary surrender of future PM-KISAN benefits.
- **URL:** `https://pmkisan.gov.in/pmkisanbenefitsurrender.aspx`
- **user:** Registered farmer choosing to leave the scheme.
- **purpose:** Authenticate and surrender future benefits.
- **inputs:** Registration number, consent checkbox, CAPTCHA, OTP.
- **outputs:** Surrender confirmation **GAP**.
- **auth:** OTP to Aadhaar-registered mobile; no request made.
- **sensitive data:** Registration number, Aadhaar-linked mobile, surrender decision.
- **documents:** None visible initially.
- **status:** Live.
- **errors:** Page warns that future benefits stop and re-registration will not be possible, while separate revocation features exist; exact policy relationship is **GAP**.
- **next action:** Review consequences before any official submission.
- **dependencies:** Registration, identity authentication, scheme-status update.
- **mobile:** Destructive action needs a calm review screen and explicit confirmation.
- **language:** Broad inner-page selector.
- **accessibility:** Consent checkbox has accessible name “on”; several image buttons are unnamed.
- **related features:** F15, F16, F18, F19.
- **UX problems:** High-impact action is visually similar to routine services and contains apparently conflicting revocation messaging.
- **redesign:** Read-only/synthetic consequence simulator with reversible mock state; live surrender intentionally excluded.

## F18 — Surrender revocation request

- **feature:** Request revocation of prior surrender.
- **URL:** `https://pmkisan.gov.in/Pmkisanbenefitsurrender_revocation.aspx`
- **user:** Farmer seeking to reverse a surrender.
- **purpose:** Find surrendered record and begin revocation.
- **inputs:** Registration number or Aadhaar, CAPTCHA, OTP.
- **outputs:** Revocation request/confirmation **GAP**.
- **auth:** OTP; no request made.
- **sensitive data:** Aadhaar/registration and surrender history.
- **documents:** **GAP**.
- **status:** Live and linked from homepage.
- **errors:** Radio accessible names are “RadioButton1/RadioButton2”; alert content is not visible in the initial state.
- **next action:** Authenticate and request official review.
- **dependencies:** Prior surrender state, identity, eligibility/review policy.
- **mobile:** Needs a clear history and reason for review.
- **language:** No selector visible in initial snapshot.
- **accessibility:** Poor radio names and unnamed image controls.
- **related features:** F17, F19.
- **UX problems:** No up-front explanation of eligibility, evidence, review stages, or relationship to the surrender warning.
- **redesign:** Contextualized mock request and lifecycle; official determination remains outside.

## F19 — Surrender revocation status

- **feature:** Track surrender-revocation status.
- **URL:** `https://pmkisan.gov.in/revocation_status.aspx`
- **user:** Farmer who submitted a revocation request.
- **purpose:** Retrieve review status.
- **inputs:** Registration number or Aadhaar, CAPTCHA, OTP.
- **outputs:** Revocation status **GAP**.
- **auth:** OTP to PM-KISAN registered mobile; no request made.
- **sensitive data:** Aadhaar/registration, mobile linkage, revocation status.
- **documents:** None visible initially.
- **status:** Live and linked from homepage.
- **errors:** Separate route fragments the surrender journey.
- **next action:** Authenticate and check official status.
- **dependencies:** F18 request record and review workflow.
- **mobile:** A single timeline should replace route hopping.
- **language:** No selector visible.
- **accessibility:** CAPTCHA image unnamed; otherwise radio labels are clearer than F18.
- **related features:** F17, F18.
- **UX problems:** Request, status, and consequences are spread across three pages.
- **redesign:** Consolidate surrender/revocation into one synthetic history with clear pending/approved/rejected/unknown mock states.

## F20 — Search point of contact

- **feature:** State or district nodal contact search.
- **URL:** `https://pmkisan.gov.in/SearchSNODetails.aspx`
- **user:** Farmer/helper seeking an escalation contact.
- **purpose:** Search State or district nodal details.
- **inputs:** State-vs-district mode and State selection; district dependency **GAP** until mode/State changes.
- **outputs:** Contact details **GAP:** no search performed.
- **auth:** None on initial state.
- **sensitive data:** Public official contact data only; no citizen identifier required.
- **documents:** None.
- **status:** Live.
- **errors:** “Search district Nodal” capitalization inconsistency; result fields and update date not explained.
- **next action:** Select jurisdiction and search official directory.
- **dependencies:** Maintained contact directory and State/district hierarchy.
- **mobile:** Suitable for a simple directory/card list.
- **language:** No selector visible.
- **accessibility:** Initial controls have usable names; dependent district behavior unobserved.
- **related features:** F09, F10, F13, F21.
- **UX problems:** Contact discovery is detached from the issue and responsible actor.
- **redesign:** Contextual actor directory using synthetic roles; show why/when to contact, office level, and questions to ask.

## F21 — FAQ, guidelines, archive, circulars

- **feature:** Policy and help document library.
- **URL:** Homepage document links plus `https://pmkisan.gov.in/LetterandCirculars.aspx`
- **user:** Farmer helper, official, researcher, support staff.
- **purpose:** Publish revised/basic/additional FAQs, operational and other guidelines, archive, circulars, NPCI/fund-transfer/refund/Aadhaar/grievance guidance.
- **inputs:** Browse and open a document.
- **outputs:** PDFs and circular listings.
- **auth:** None.
- **sensitive data:** None.
- **documents:** Revised FAQ, Basic FAQ, Additional FAQ, revised/archived guidelines, NPCI/fund-transfer/refund/Aadhaar/grievance PDFs, circulars.
- **status:** Live links; source dates and supersession are inconsistently surfaced.
- **errors:** Legacy FAQ language can conflict with revised/current scheme framing; labels do not show “current,” “historical,” or “superseded.”
- **next action:** Read the controlling current source or seek official confirmation.
- **dependencies:** Document governance, versioning, accessible PDF publishing.
- **mobile:** PDF-first delivery is heavy and hard to compare.
- **language:** Mixed and document-specific; Hindi/English and other coverage are inconsistent by artifact.
- **accessibility:** PDF tagging and reading order were not audited; link text is often generic.
- **related features:** F01, F09, F11, F15.
- **UX problems:** Users must infer authority and recency from filenames.
- **redesign:** Searchable source library with topic, audience, language, publication date, status, summary, and “what changed” metadata.

## F22 — Communication and outreach library

- **feature:** Press releases, leaflets, creatives, social media, articles/newsletter, videos.
- **URL:** `PressRelease.aspx`, `Leaflets.aspx`, `Creatives.aspx`, `SocialMedia.aspx`, `Newsletter.aspx`, `Videos.aspx`
- **user:** General public, media, outreach teams, farmers seeking explainers.
- **purpose:** Publish news and communication material.
- **inputs:** Browse links, pagination, embeds, or media.
- **outputs:** Press links, image assets, social embeds, articles, videos.
- **auth:** None.
- **sensitive data:** None.
- **documents:** Articles, images, external press/video/social content.
- **status:** **DIRECT OBSERVATION:** Leaflets page is empty; Creatives exposes unnamed image links/pagination; Videos has titled items; Newsletter has four visible items.
- **errors:** Press Release labels multiple 2025–2026 releases as “20th instalment,” conflicting with current 21st–23rd sequence; empty and unlabeled collections lack governance states.
- **next action:** Open a clearly dated source.
- **dependencies:** Editorial workflow, external embed availability, asset alt text, archive metadata.
- **mobile:** Media grids/embeds may be heavy; text-first summaries are needed.
- **language:** Mixed English/Hindi; no consistent filter.
- **accessibility:** Creative image links lack names; social embeds may not expose useful fallback content; pagination is numeric only.
- **related features:** F01, F21, F23.
- **UX problems:** Content freshness and correctness are not reliably signaled.
- **redesign:** Unified, dated media library with accessible cards, alt text/transcripts, language/type filters, explicit empty states, and editorial validation.

## F23 — Mobile app and KCC material

- **feature:** PM-KISAN mobile app download and Kisan Credit Card resources.
- **URL:** Google Play PMKISAN GoI listing; `https://pmkisan.gov.in/Documents/Kcc.pdf`; KCC saturation circular.
- **user:** Mobile user and farmer exploring related credit support.
- **purpose:** Extend self-registration/status/eKYC to app and provide KCC information/form.
- **inputs:** External store/download or PDF reading.
- **outputs:** App install or KCC document.
- **auth:** App behavior may authenticate; not audited.
- **sensitive data:** App may handle identity/status; not used in research.
- **documents:** KCC form and campaign circular.
- **status:** Discoverable from homepage.
- **errors:** Related but distinct tasks are mixed into Farmers Corner; app capabilities and data requirements are not previewed before leaving site.
- **next action:** Use the official app/store or read KCC document.
- **dependencies:** App store, supported devices, app accessibility, current KCC policy.
- **mobile:** App is mobile-native; PDF may be difficult on small devices.
- **language:** App/document-specific; **GAP** for current complete coverage.
- **accessibility:** External app and PDF were not directly audited.
- **related features:** F02, F03, F11, F21.
- **UX problems:** External transition lacks task continuity.
- **redesign:** Context cards explaining what each external resource can/cannot do; synthetic deep-link preview only.

## F24 — PM-KMY related resources

- **feature:** Pradhan Mantri Kisan Maan-Dhan Yojana links.
- **URL:** PM-KMY PDFs and `http://pmkmy.gov.in/`
- **user:** Farmer exploring pension-related scheme information.
- **purpose:** Provide operational guidelines, salient features, FAQ, and correction/ineligibility link.
- **inputs:** Browse documents/external site.
- **outputs:** PM-KMY information.
- **auth:** None for linked information.
- **sensitive data:** None on PM-KISAN page.
- **documents:** PM-KMY operational guidelines, salient features, FAQ.
- **status:** Present in global navigation, though it is a separate scheme.
- **errors:** Cross-scheme content competes with core PM-KISAN tasks and uses an HTTP external link.
- **next action:** Read the separate scheme’s official information.
- **dependencies:** External PM-KMY ownership and link governance.
- **mobile:** Should not crowd core PM-KISAN navigation.
- **language:** Document-specific.
- **accessibility:** External site/PDF accessibility not audited.
- **related features:** F21, F23.
- **UX problems:** Scheme boundary is not obvious.
- **redesign:** Move to a clearly labeled “Related schemes” area; contextualize, do not blend eligibility or data.

## F25 — Departmental and external logins

- **feature:** Department login plus CSC/eMitra/eGrama external login links.
- **URL:** `http://fw.pmkisan.gov.in/`, `https://exlink.pmkisan.gov.in/`, and state platform links.
- **user:** Authorized official, CSC VLE, or external service operator; not the redesign’s citizen user.
- **purpose:** Access role-restricted administration/services.
- **inputs:** Credentials outside the observed public page.
- **outputs:** Authorized operational systems; not observed.
- **auth:** Required.
- **sensitive data:** Potentially extensive official/beneficiary data.
- **documents:** Role-specific; **GAP**.
- **status:** Links visible on homepage; no authentication attempted.
- **errors:** One department login uses HTTP; citizen and operator entry points share the header.
- **next action:** Authorized users use their official system.
- **dependencies:** Identity, authorization, security operations, external systems.
- **mobile:** Not researched.
- **language:** Not researched.
- **accessibility:** Not researched beyond public link names.
- **related features:** F01, F11.
- **UX problems:** Increases clutter and impersonation risk in an independent redesign.
- **redesign:** Intentionally exclude all login behavior; explain that the synthetic product has no government/operator access.

## Inventory-wide finding

**INFERENCE:** the official surface contains the necessary conceptual building blocks, but it distributes them across route-specific forms before explaining the user’s problem. The redesign should preserve capability awareness while moving identity entry and official action entirely outside the prototype. See [18_FEATURE_PARITY_MATRIX.md](18_FEATURE_PARITY_MATRIX.md) for the resulting parity contract.
