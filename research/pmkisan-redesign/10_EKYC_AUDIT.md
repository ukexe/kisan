# eKYC Experience Audit

**Research/access date:** 2026-08-23 IST  
**Public information route:** `https://pmkisan.gov.in/KnowAboutEKYC.aspx`  
**Broken referenced route:** `https://pmkisan.gov.in/aadharekyc.aspx`

## Evidence summary

- **DIRECT OBSERVATION:** homepage states eKYC is mandatory for registered PM-KISAN farmers and highlights biometric eKYC availability for CSC VLE, mobile app, and State-authorized users.
- **DIRECT OBSERVATION:** Know About eKYC links 12 official process-note PDFs: Hindi, Assamese, Bengali, English, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu.
- **OFFICIAL DOCUMENT:** the process-note/PIB evidence describes three method families:
  1. OTP-based eKYC
  2. Biometric eKYC through CSC/assisted channels
  3. Face-authentication eKYC through the mobile-app ecosystem
- **DIRECT OBSERVATION:** `aadharekyc.aspx` resolves to the generic 404 error page.
- **GAP:** no method was started; no Aadhaar, OTP, biometric, face, app, CSC, or State-user interaction occurred.

## Method comparison

### OTP-based

- Best fit: user has access to the relevant Aadhaar-linked mobile and can use the portal flow.
- Requires official Aadhaar authentication and OTP.
- Risks: inaccessible OTP handling, shared phone, wrong/old mobile, network delay, resend confusion.
- Redesign role: explain prerequisites and safe preparation only.

### Biometric through CSC/assisted channel

- Best fit: user needs assisted access or cannot use OTP route.
- Requires an authorized channel and biometric process outside the redesign.
- Risks: travel, queue, fee/trust uncertainty, wrong service visit, oversharing.
- Redesign role: show what the channel is for, privacy guard, and questions to ask.

### Face authentication through app ecosystem

- Best fit: compatible mobile/device/app route and user able to complete face flow.
- Requires official app and face-auth process.
- Risks: device compatibility, camera permission, liveness/quality failure, accessibility, helper misuse.
- Redesign role: explain requirements and alternatives; never simulate capture.

## Current experience strengths

- Multilingual official notes recognize the need for language coverage.
- Multiple methods support different access situations.
- Homepage gives eKYC strong prominence.
- Official mobile/CSC/State channels are acknowledged.

## Current experience weaknesses

- The method index is document-first rather than decision-first.
- Users must open PDFs to compare routes.
- The broken action route provides no eKYC-specific recovery.
- Method prerequisites, privacy, device needs, and fallback are not summarized together.
- “eKYC complete” can be confused with “payment guaranteed.”
- Homepage current wording foregrounds biometric availability but does not itself present the full three-method comparison.

## Redesign goal

Provide a **source-grounded eKYC method chooser and preparation guide**.

### Entry questions

Use only non-sensitive choices:

1. Can you access the mobile number linked to Aadhaar? Yes / No / Not sure
2. Can you visit an authorized assisted channel such as CSC? Yes / No / Need help finding one
3. Do you have a compatible smartphone and prefer an app route? Yes / No / Not sure
4. Do you need language or accessibility assistance?

No answer determines eligibility. The deterministic router only compares method fit.

### Method card content

- Method name and plain-language summary
- Where it happens
- What the user should expect
- What access/device is typically needed
- Privacy warning
- Common non-authoritative failure categories
- Alternative method
- Official source link and date
- “The prototype cannot perform or confirm this”

### Mock task behavior

The user can mark:

`I completed this step outside the demo`

That produces `EKYC_TASK_SELF_REPORTED_DONE`, not an official eKYC status. A separate mock adapter event is required to move the synthetic fixture to `EKYC_READY_IN_DEMO`.

## Prohibited implementation

- Aadhaar field or realistic masked Aadhaar
- OTP field, send/resend action, or OTP simulator that resembles the official process
- webcam/camera permission
- biometric/face sample
- UIDAI or PM-KISAN SDK/API
- screenshot/document upload
- CAPTCHA interaction
- claim that eKYC is completed, accepted, updated, or synchronized
- redirect to the broken `aadharekyc.aspx`

## Plain-language copy

Use:

- “eKYC is an official identity-verification requirement.”
- “Choose a method that fits your access situation.”
- “This demo explains the options; it does not authenticate you.”
- “Completing a requirement does not guarantee a payment date.”
- “Confirm completion through an official PM-KISAN channel.”

Avoid:

- “Verify now”
- “Scan your face”
- “Send OTP”
- “Your eKYC is successful”
- “Your installment will be released”

## Accessibility requirements

- Method comparison works as headings and lists, not only cards.
- Avoid PDF dependency; provide concise HTML summary and official PDF link.
- Human-reviewed language copy; do not rely on machine translation for official instructions.
- Camera/biometric interaction is not simulated.
- Explain an assisted alternative for every digital method.
- Icons have text labels.
- Reduced-motion path changes.
- Large touch targets and visible focus.

## Failure and uncertainty handling

The redesign may explain generic categories only:

- mobile access issue;
- OTP not received/expired;
- biometric capture issue;
- face/app/device issue;
- record mismatch;
- service unavailable;
- completion not reflected.

These are guidance categories, not diagnoses of a real case. For “completion not reflected,” route to wait/recheck and grievance preparation without promising timing.

## Acceptance criteria

- All three official method families appear with sources.
- Twelve official language-note links are represented in the resource model.
- Broken action route is documented but never used as a CTA.
- No identity/authentication input or device permission exists.
- Mock task completion and mock official-like status remain separate.
- eKYC is shown as one prerequisite, not the only reason for payment delay.
