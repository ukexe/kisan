# UI redesign

Status date: 2026-08-23

## Outcome

Kisan Sahayak now leads with the citizen task:

> How can we help? Tell us what happened in your own words.

The main journey no longer leads with fixtures, SMS menu numbers, audit events, rule IDs, run IDs, database details or government-like state names.

## Public story

The public page follows one narrative:

```text
Missing installment problem
  -> natural SMS insight
  -> interactive language preview
  -> shared SMS/web workflow
  -> live-SMS mirror or honest fallback
  -> AI/rules boundary
  -> concrete recovery cards
  -> real-versus-synthetic disclosure
  -> try it
```

Direct `/` and client-side `/` now use the same React page. The duplicate static landing page was removed.

## Consumer application

Primary navigation:

- Conversation
- Recovery plan
- Safety and limits

Reviewer tools, reset and sign-out remain secondary.

The app hides internal case/run IDs and uses `/recovery` for the primary recovery URL.

The conversation shows:

- phone-like message history;
- a visible `Type a message` label;
- natural example prompts;
- English, Hindi and Hinglish;
- interpretation source;
- backend-derived stages;
- action cards.

The full recovery plan shows:

- why the action matters;
- who can help;
- where to go;
- what to ask;
- what to bring;
- what not to share;
- what happens after;
- truthful self-report and separate recheck;
- gated draft escalation.

Secondary detail is collapsed to reduce mobile density. The audit trail and technical rule metadata remain available in backend contracts but are absent from the citizen route.

## Login

- username empty;
- password empty;
- no credential placeholders;
- autocomplete disabled;
- no frontend credential constants;
- no local/session storage restoration;
- no automatic sign-in;
- reviewer token held in memory;
- explicit independent-prototype and synthetic-account disclosure.

The reviewer password is a Worker secret, not a Wrangler variable.

## Design system

The previous 5,000-line override stylesheet was replaced with a smaller semantic-token system:

- surfaces, text, borders and status colours;
- spacing scale;
- radii and shadows;
- typography hierarchy;
- buttons, inputs, cards, tags and alerts;
- navigation and mobile controls;
- recovery and message components.

Cards use content-driven grids and `minmax(0, 1fr)`. No desktop card is allowed to collapse into a narrow text sliver.

## Dark mode

- defaults to `prefers-color-scheme`;
- supports System, Light and Dark;
- persists only the theme preference;
- uses independent dark surface/text/status tokens;
- preserves focus, contrast, inputs, cards and message bubbles;
- passes the same axe checks as light mode.

## Responsive and accessibility targets

Validated widths:

- 360
- 375
- 390
- 412
- 768
- 1024
- 1280
- 1440+

Controls target at least 44 CSS pixels where practical. The UI includes skip links, visible labels, keyboard focus, reduced-motion support, semantic headings, `role="log"` for messages, `role="status"` for self-report, and text labels in addition to colour.

## Research basis

The redesign applies, without copying branding:

- GIGW 3.0 citizen-centred/mobile/accessibility guidance;
- WCAG 2.2 AA reflow, focus and target-size principles;
- UMANG/DigiLocker multilingual, assisted and accessibility patterns;
- public-service task/status research from GOV.UK.

Kisan Sahayak remains visually independent and never presents itself as a Government of India website.
