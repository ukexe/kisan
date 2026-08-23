# Design System Recommendation

**Research/access date:** 2026-08-23 IST  
**Recommendation:** an original product theme built on UX4G/GIGW service-design patterns and a WCAG 2.2 AA target.

## Standards basis

- **OFFICIAL DOCUMENT:** UX4G is a MeitY/Digital India initiative providing user-centered, reusable government-service components and guidance.
- **OFFICIAL DOCUMENT:** GIGW 3.0 targets user-centricity, usability, security, responsive behavior, and WCAG 2.1 AA conformity for Indian government sites/apps.
- **OFFICIAL DOCUMENT:** WCAG 2.2 adds useful AA requirements for focus not obscured, target size minimum, redundant entry, and accessible authentication.

The redesign is independent, not a government property. Use those patterns for quality, not to imply certification or endorsement. Do not copy PM-KISAN branding, emblem, exact layout, or official visual identity.

## Design foundations

### Typography

- System/native or well-supported open font with broad Indian-script coverage.
- Base body size at least 16px; comfortable line height around 1.5.
- Short line length for help and consent content.
- Sentence case for actions and headings.
- No all-caps paragraph copy.
- Reserve monospace for synthetic IDs/source IDs.

### Color

Use semantic tokens, not ad hoc hex values:

- surface/background
- text/secondary text
- border
- action/action hover/action text
- focus
- info
- success
- warning
- danger
- synthetic
- mocked
- official fact
- inference
- gap

Meet contrast requirements and never encode evidence/status by color alone. Avoid a palette that mimics the official portal.

### Spacing and layout

- 4px base spacing scale with semantic aliases.
- Mobile-first single column.
- Content max width optimized for reading.
- 44px preferred target size for important controls.
- No horizontal scrolling for core journeys.
- Cards are used only when they create meaningful grouping.

### Shape and elevation

- Modest radii and borders.
- Minimal shadows.
- Avoid glassmorphism, depth theater, and glossy official-looking badges.
- Use stable layout over decorative elevation.

### Motion

- Tokenized durations/easing.
- Local, purposeful transitions only.
- Full reduced-motion equivalent.
- No 3D or continuous animation; see [14_3D_ANIMATION_OPPORTUNITY.md](14_3D_ANIMATION_OPPORTUNITY.md).

## Required semantic labels

Every government-adjacent surface uses visible text:

- `SYNTHETIC DEMO DATA`
- `MOCKED ACTION`
- `OFFICIAL DOCUMENT`
- `DIRECT OBSERVATION`
- `SECONDARY/INDEXED`
- `INFERENCE`
- `GAP`
- `NOT AN OFFICIAL GOVERNMENT SERVICE`

Labels include accessible descriptions and are not represented only as color chips.

## Component set

### Global

- SkipLink
- PrototypeDisclosure
- Header
- IntentNavigation
- LanguageSelector
- Breadcrumbs
- Footer
- SourceBadge
- EvidenceLabel
- Offline/MockStatusBanner

### Service discovery

- IntentCard
- ServiceCatalog
- ServiceBoundaryNote
- ResponsibleActorCard
- RelatedServiceLinks
- ExternalOfficialLink

### Forms and workflows

- Field
- Fieldset
- ChoiceCardGroup backed by native radio/checkbox
- Stepper with text position
- ErrorSummary
- InlineError
- ReviewSummary
- MockSubmitButton
- ConfirmationPanel
- WaitVsActPanel

### Status

- SyntheticCasePicker
- StatusAnswer
- InstallmentTimeline
- PrerequisiteGateList
- PaymentPath
- NextActionCard
- SafeEvidenceTrace
- MockEventHistory

### Help and content

- PlainLanguageAnswer
- SourceCard
- SourceFilters
- SupersededNotice
- EmptyCollectionState
- DocumentLink
- VideoTranscriptLink
- GlossaryTerm

### Specialized

- CorrectionRouter
- EkycMethodCard
- GrievancePacketPreview
- MockGrievanceTimeline
- AdministrativeHierarchy
- HierarchyListEquivalent
- ConsequenceReview
- SensitiveInputBlock

## Form pattern

Each form:

1. states why the question is asked;
2. uses a programmatic label and description;
3. marks required/optional in text;
4. accepts only synthetic-safe data or fixed choices;
5. validates on submit/blur without disruptive announcements;
6. includes an error summary;
7. provides review before mock mutation;
8. confirms that no official system was contacted.

Do not recreate CAPTCHA or OTP fields. Represent them as an “official step outside this demo” information block.

## Status pattern

Display in this order:

1. plain-language answer;
2. current blocker(s);
3. next actor/action;
4. installment and prerequisite detail;
5. wait/recheck/escalation;
6. source/confidence;
7. mock history.

Never lead with UTR, bank, or backend acronyms.

## Content style

- Start with the answer.
- Use one action per sentence.
- Expand terms on first use.
- Say who owns the next step.
- Distinguish act versus wait.
- Avoid passive blame.
- Never say “eligible,” “verified,” “paid,” “submitted,” or “updated” about a person unless clearly describing a synthetic fixture.
- Keep official terms available for recognition, but lead with plain language.
- Show uncertainty directly.

## Language readiness

- All strings externalized.
- Store meaning, language, review status, and source.
- Components tolerate 30–50% text expansion.
- Apply `lang` correctly to mixed-language text.
- Use locale-correct number/date formatting while retaining source wording where quoted.
- Human review is required for public-service instructions.
- No flag icons for languages.

## Accessibility quality gates

- Automated checks plus keyboard, screen reader, zoom/reflow, contrast, and reduced-motion manual testing.
- 200% zoom and 320/360px reflow without loss.
- Correct headings/landmarks and one page-level H1.
- Visible focus never obscured by sticky UI.
- Accessible authentication principles applied to any mock gate.
- List/table alternative for diagrams.
- Captions/transcripts for media.
- No empty-name links or controls.
- No duplicate IDs.
- No placeholder-only labels.

## Content-governance tokens

Components that present sources should require:

- evidence class;
- publication/update date or unknown;
- access date;
- current/historical/superseded status;
- jurisdiction;
- limitations;
- canonical URL.

This makes content governance part of the UI contract, not an editorial afterthought.

## Adoption strategy

1. Define tokens and core semantics.
2. Build global disclosure, labels, forms, errors, and source cards.
3. Build status and workflow components.
4. Add specialized service patterns.
5. Add media/content patterns.
6. Document every component with states, keyboard behavior, responsive behavior, and prohibited use.

## Acceptance criteria

- No copied official CSS, logo, emblem, screenshot, or layout.
- UX4G/GIGW/WCAG are cited as standards influence, not claimed certification.
- Every P0 component has default, loading, empty, error, disabled, and mock-success states.
- All components work with AI and motion disabled.
- Evidence labels and prototype disclosure remain visible at point of risk.
