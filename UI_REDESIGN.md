# UI redesign

Status date: 2026-08-28

## Outcome

Kisan Sahayak is now a complete synthetic redesign of the PM-KISAN citizen
experience. It leads with:

> Tell us what you need. We’ll show you where to go.

The recovery engine remains the differentiator, embedded inside Payments rather than
presented as the whole product. The main journey no longer leads with fixtures, SMS
menu numbers, audit events, rule IDs, run IDs, database details or administrative
portal structure.

## Public story

The public page now behaves as a citizen service hub:

```text
How can we help?
  -> payment / registration / corrections / grievance / beneficiary / eKYC
  -> natural-language service routing
  -> status card and next action
  -> phone-to-web continuity
  -> source-dated help and resources
  -> real / synthetic / mocked / future disclosure
```

Direct `/` and client-side `/` now use the same React page. The duplicate static landing page was removed.

## Consumer application

Primary navigation:

- Home
- Payments
- Services
- Help
- Profile

Recovery, Manage Benefits, SMS and Safety remain contextual/secondary. Reviewer tools
live only at `/internal/reviewer`; sign-out remains an account action.

The consumer routes include `/payments`, `/services`, `/profile`, `/registration`,
`/grievances`, `/beneficiaries`, `/ekyc`, `/help`, `/resources`, `/manage` and `/sms`.
The legacy conversation remains at `/conversation`; `/recovery` remains a focused
recovery URL.

The citizen home shows:

- returning synthetic account state and notifications;
- universal English/Hindi/Hinglish service discovery;
- latest ₹2,000 installment and attention state;
- open actions and popular services;
- persistent language, case and request continuity.

Payments and recovery show:

- six-installment history and raw KYS-style fields;
- payment dependency/stage tracker;
- why the action matters;
- who can help;
- where to go;
- what to ask;
- what to bring;
- what not to share;
- what happens after;
- truthful self-report and separate recheck;
- gated draft escalation.

Registration, mobile/name/missing-information corrections, grievance, eKYC, refund,
surrender/revocation and narrow State/District location correction produce working
synthetic requests, receipts, timelines and never-filed status. Beneficiary discovery
uses a lazy original schematic map with a complete list/table equivalent.

Secondary detail is collapsed to reduce mobile density. Audit/rule metadata remains
available in backend contracts but is absent from primary citizen routes.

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

The compatibility styles are now governed by the semantic remaster layer in
`apps/web/src/design-system.css`, with existing selectors retained only where routes
still need them:

- primary, secondary, accent, surface, text and functional status colours;
- stable service families for payments, registration, profile, grievance, discovery and help;
- spacing scale;
- radii and shadows;
- typography hierarchy;
- buttons, inputs, cards, tags and alerts;
- navigation and mobile controls;
- recovery and message components;
- service pages, forms, status/case cards, map/list, resources and receipts.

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

- 320
- 360
- 375
- 390
- 412
- 768
- 1024
- 1280
- 1440+

Controls target at least 44 CSS pixels where practical. The UI includes skip links,
visible labels, linked error summaries, keyboard focus, reduced-motion support,
semantic headings, `role="log"` for messages, status announcements, non-drag map
controls, complete table equivalents and text labels in addition to colour.

English, Hindi and Hinglish modes preserve navigation and service context. Hindi sets
the document language to `hi`; a visible translation-status notice distinguishes
plain-language UI from official/technical labels retained in English for accuracy.

## Research basis

The redesign applies, without copying branding:

- GIGW 3.0 citizen-centred/mobile/accessibility guidance;
- WCAG 2.2 AA reflow, focus and target-size principles;
- UMANG/DigiLocker multilingual, assisted and accessibility patterns;
- public-service task/status research from GOV.UK.

Kisan Sahayak remains visually independent and never presents itself as a Government of India website.
