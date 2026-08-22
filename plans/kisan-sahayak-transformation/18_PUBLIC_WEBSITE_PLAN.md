# 18 Public Website Plan

## Purpose

The public website explains Kisan Sahayak. It does not operate the recovery workflow.

The application operates the product.

## Current Problem

The current public site is polished but too technical:

- architecture explorer appears early;
- AI/workflow/production/security sections are long;
- technical deep dive competes with the citizen problem;
- the PM-KISAN context is not explained quickly enough for unfamiliar judges.

## Target Route

`/` remains the public explanation website.

Primary CTA:

- `Try Kisan Sahayak` -> `/app`

Secondary:

- `Safety and limits` -> `/about-safety`
- `Source code` -> GitHub

## New Story Sequence

### 1. Hero

Headline:

> PM-KISAN payment not received? Start with the next action, not a status code.

Subcopy:

> Kisan Sahayak is an independent hackathon prototype. It uses synthetic PM-KISAN-like data to turn a missing installment problem into a clear recovery plan.

CTA:

- Try Kisan Sahayak.
- Watch 60-second overview when video is available.

### 2. PM-KISAN In 15 Seconds

Copy:

> PM-KISAN is an income-support scheme where eligible landholding farmer families receive Rs. 6,000 per year in three Rs. 2,000 installments. When an expected installment does not arrive, the reason can involve eKYC, land records, bank DBT mapping, State approval, or payment processing.

### 3. The Problem

Show:

```text
Payment not received
eKYC pending
Bank DBT mapping pending
What should I do first?
```

Explain:

- status is not an action plan;
- citizens may visit the wrong actor;
- helpers may ask for unnecessary sensitive data.

### 4. The New Idea

Copy:

> Do not make the citizen learn PM-KISAN workflow. Translate the workflow into the next actor and action.

### 5. Magic Interaction

Interactive mini-demo:

```text
User message -> 2 blockers -> 2 action cards
```

This should be the main visual story.

### 6. Recovery Plan

Show two example cards:

- eKYC action;
- bank DBT/NPCI mapper action.

Each card includes what to ask and what not to share.

### 7. SMS Plus Mobile

Explain:

- SMS starts the case and supports reminders/confirmations.
- Mobile page handles details.
- No real phone/SMS provider is required in the demo.

### 8. Trust Boundary

Four cards:

- Real: app, rules, workflow, SMS simulator, packet builder.
- Synthetic: people, cases, payments, evidence.
- Mocked: PM-KISAN-like status, eKYC, bank, PFMS, land, grievance.
- Future: authorized integrations only.

### 9. AI Role

Short:

> AI understands and explains. Rules decide.

No long model architecture.

### 10. Try It

CTA returns.

## Remove From Primary Page

- Production architecture map.
- Long technical accordion.
- Detailed evidence pipeline.
- Dashboard/observability content.
- Repeated actor grids if not directly supporting story.
- Continuous decorative animations.

Move these to optional:

- `/about-safety`;
- GitHub docs;
- internal proof drawer.

## Website Innovation

Use one interaction:

- SMS bubble typed or tapped;
- status chips transform into action cards.

Do not use:

- 3D;
- particles;
- decorative background motion;
- long scroll-driven choreography.

## Accessibility/Performance

- Keep static HTML metadata accurate.
- Avoid remote fonts/media.
- Keep first-load assets at or below current baseline.
- Add noindex at server/route level for app/internal routes if feasible.
- Ensure public mobile menu Escape/focus works.
- Focus hash targets.
- Preserve reduced motion.

