# Help, FAQ, Guidelines, and Resources Audit

**Research/access date:** 2026-08-23 IST  
**Boundary:** public read-only content; no downloads were republished.

## Current resource surface

### Scheme and FAQ

- Scheme summary and exclusions on homepage
- Hindi and English scheme PDFs
- Revised FAQ
- Basic FAQ
- Additional FAQ

### Guidelines and archive

- Revised Operational Guidelines
- Agriculture Infrastructure Fund guideline
- NPCI transfer guideline
- Fund Transfer Guideline
- PM-KISAN Refund Mechanism
- Aadhaar seeding of beneficiary database
- Reimbursement of expenses
- Setting up grievance mechanism by States/UTs
- Pre-revised guidelines
- Amendments and clarifications, including Manipur-specific material

### Other official information

- Letter and Circulars
- Know About eKYC process notes in 12 languages
- PM-KISAN mobile app
- KCC form and campaign circular
- PM-KMY operational guideline, salient features, FAQ, and external route

### Communication and outreach

- Press Release
- Leaflets
- Creatives
- Social Media
- Articles & Newsletter
- Videos

## Direct observations

- `Leaflets.aspx` has a heading and global chrome but no visible leaflet content.
- `Creatives.aspx` exposes unnamed image links and numeric pagination.
- `SocialMedia.aspx` identifies Facebook, Twitter, and Instagram timelines, but only a limited accessible link/fallback is exposed.
- `Newsletter.aspx` exposes four titled items.
- `Videos.aspx` exposes titled PM-KISAN/eKYC/Kisan eMitra/installment videos and pagination.
- `PressRelease.aspx` includes new material, but several 2025–2026 titles say “20th instalment” for different release dates; this conflicts with the homepage’s current 23rd-installment statement.
- The homepage and inner pages use inconsistent language-option sets.
- Filenames and menus do not consistently identify current, historical, superseded, or State-specific material.

## Authority and freshness problem

The portal has both legacy and revised sources. Older FAQ language can conflict with revised/current all-landholding-family framing. A user needs more than a link title:

- publication/update date;
- issuing authority;
- current/superseded/historical state;
- jurisdiction;
- language;
- audience;
- short summary;
- related task;
- replacement source, if superseded.

Without this metadata, search order or filename may be mistaken for authority.

## Help architecture problem

Help is split across:

- PDF answers;
- homepage notices;
- grievance/query;
- POC directory;
- app/chatbot/CSC references;
- videos and creative assets;
- related scheme links.

**INFERENCE:** users are pushed into a channel before the portal determines whether they need information, an official transaction, assisted access, a local actor, or escalation.

## Recommended help model

### Level 1 — Task answer

Short, plain-language HTML:

- What this means
- Who handles it
- What to prepare
- What can be done online/assisted/offline
- What the synthetic redesign cannot do
- Source and last reviewed date

### Level 2 — Guided topic

Topics:

- Scheme and exclusions
- Registration and State review
- Status and installments
- Land linking
- eKYC
- Bank/Aadhaar payment route
- Corrections
- Grievance and appeal
- Refund/surrender/revocation
- Beneficiary list and public transparency

### Level 3 — Source library

Filter by:

- topic;
- document type;
- current/historical/superseded;
- authority;
- year;
- language;
- national/State-specific scope;
- citizen/official/technical audience.

### Level 4 — Escalation

Show the responsible actor and a synthetic packet builder. Official contact lookup or grievance filing remains outside the prototype.

## Content record requirements

Each resource record should include:

- `source_id`
- `title`
- `canonical_url`
- `publisher`
- `evidence_class`
- `published_or_updated_date`
- `accessed_date`
- `language`
- `jurisdiction`
- `audience`
- `topic_tags`
- `status`: current, historical, superseded, unknown
- `superseded_by`
- `plain_summary`
- `limitations`
- `last_reviewed_by`
- `last_reviewed_at`
- `link_health`

Unknown dates/statuses must be shown as unknown, not inferred.

## Editorial governance requirements

- Automated internal link-health check, but no crawling of undocumented services.
- Human review for installment numbers, dates, release locations, and high-impact copy.
- One canonical current scheme summary.
- Visible correction history for public-copy changes.
- Empty collections show an explicit empty state and content owner.
- Broken service links route to task-specific recovery, not generic error.
- State-specific documents carry a jurisdiction badge.
- Archived content cannot outrank current content in search.
- Every AI answer uses only approved source records.

## PDF and media accessibility

- Provide an HTML summary before a PDF link.
- Identify language, format, file size when known, and whether a new tab opens.
- Ensure accessible document tagging before claiming compliance.
- Images require meaningful alt text or are marked decorative.
- Videos require captions, language, duration, and transcript.
- Social embeds require a text fallback and must not block core help.
- Numeric pagination needs descriptive labels.
- Empty media sections must not render blank space as if content failed.

## Language strategy

- Store one canonical meaning record and reviewed translations.
- Mark language availability per resource; do not imply full-site parity.
- Keep official terms with plain-language explanations.
- Support long strings and script changes.
- Do not auto-translate legal/process instructions into production copy without human review.
- Preserve the 12-language eKYC source index.

## Search behavior

P0 search can be deterministic:

- indexed title, summary, topic, synonym, and official term;
- filters and keyboard-accessible results;
- “Did you mean?” from a reviewed synonym list;
- no personalized ranking using real identifiers.

AI may summarize retrieved approved sources, but deterministic search and source filtering remain authoritative.

## Acceptance criteria

- Revised/basic/additional FAQ and guideline/archive families are all represented.
- Letter/circular, mobile app, KCC, PM-KMY, press, leaflet, creative, social, newsletter, and video resources are discoverable.
- Leaflets has an explicit “No current items observed on 2026-08-23” research note in the demo dataset.
- Press-release installment contradictions are flagged for editorial review, not silently corrected as direct observations.
- Every item exposes evidence class and access date.
- Help works without opening a PDF or using AI.
- Source library has no copied official asset or unpublished content.

Related artifacts: [15_DESIGN_SYSTEM_RECOMMENDATION.md](15_DESIGN_SYSTEM_RECOMMENDATION.md), [24_RESEARCH_SOURCES.md](24_RESEARCH_SOURCES.md), and [25_RESEARCH_GAPS.md](25_RESEARCH_GAPS.md).
