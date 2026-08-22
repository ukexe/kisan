# 26 Scope Cut Plan

## Purpose

Protect the project from scope creep. The deadline is August 27, 2026. The winning surface is one consumer journey, not maximum backend breadth.

## Do Not Build Before Submission

### Government/Official Integrations

- live PM-KISAN status lookup;
- Aadhaar/eKYC;
- UIDAI;
- PFMS;
- NPCI;
- bank status;
- land-record portals;
- CPGRAMS or PM-KISAN grievance filing;
- scraping, browser automation, endpoint discovery, CAPTCHA bypass.

Reason: forbidden or unsafe; not needed for synthetic POC.

### Real SMS

- production SMS provider;
- DLT registration;
- real inbound phone route;
- official-looking sender;
- real farmer outreach.

Reason: high compliance risk; simulator already proves product interaction.

### Production Infrastructure

- Queues;
- Durable Objects;
- R2;
- D1 migration;
- Neon Functions;
- Sentry/Datadog;
- custom analytics;
- multi-environment IaC;
- full backup/DR program.

Reason: does not improve judge-visible consumer journey.

### Full Auth System

- OAuth;
- RBAC;
- user accounts;
- operator roles;
- tenant model.

Reason: synthetic no-login demo preferred. Add only lightweight run scoping.

### Dashboard Expansion

- actor workload;
- full audit filters;
- adapter observability;
- queue metrics;
- health charts;
- source registry viewer.

Reason: judges should not evaluate admin tooling.

### Feature Expansion

- all six fixtures in main demo;
- all 15 failures in UI;
- registration and eligibility journeys;
- document OCR/image/PDF parsing;
- Maharashtra land as primary path;
- physical verification as main demo;
- payment-return recovery as main demo;
- multilingual expansion beyond English/Roman Hindi.

Reason: reduces clarity and increases unsupported claims.

### Visual Gimmicks

- Three.js;
- 3D government workflow;
- particles;
- gamification;
- decorative scroll choreography;
- long animated architecture.

Reason: does not reduce citizen time/frustration.

### Architecture Rewrite

- new framework;
- schema replacement;
- full event sourcing;
- generated OpenAPI rewrite if it delays P0;
- package restructuring;
- replacing Worker/Hyperdrive.

Reason: current foundation works; product correctness is the gap.

## Keep As Documentation/Future Vision Only

- future authorized adapters;
- production SMS;
- real identity/consent;
- operator dashboard;
- full security program;
- all-fixture recovery suite;
- human escalation workflow.

## Scope Guard Question

Every proposed new feature must answer:

> Does this help the citizen get to an answer or action faster in the three-minute demo?

If no, cut or defer.

