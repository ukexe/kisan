# Help, contacts, resources, and PM-KMY redesign specification

## Decision and scope

Turn the current Help route family into one coherent, source-dated guidance system:

- `/help` — searchable structured answers retained by additive frontend presentation normalization;
- `/help/contacts` — fictional help roles by place and service;
- `/resources` — source-dated official links and document context;
- `/resources/pm-kmy` — plain-language information about the separate PM-KMY pension scheme.

This is a frontend information-architecture and presentation change. Reuse the existing knowledge response, contacts, resources, route catalog, language context, and authenticated shell. This plan authorizes only an **additive frontend presentation normalization** in `apps/web/src/lib/citizenApi.ts`: preserve every existing `KnowledgeArticle` field and add raw-response-backed lead summary, structured sections, `reviewedOn`, and all source references already returned by the current API. Do not change an endpoint, request, backend, source record, application state, stack, crawler, or fabricate content.

Do not:

- invent current official guidance, contacts, phone numbers, deadlines, document availability, or enrollment access;
- copy government marks or full official documents into the app;
- treat PM-KMY as part of PM-KISAN income support;
- turn informational links into apparent official transactions.

## Canonical constraints

- Defect severity uses only **P0, P1, P2, and P3**: P0 blocks a truthful or safe journey; P1 materially impairs completion or trust; P2 is a significant usability/consistency defect; P3 is minor polish.
- The global responsive bases are **48rem, 64rem, and 80rem**. Canonical containers are **30rem** narrow, **42rem** reading/workflow, and **60rem** wide. **320 px is the mandatory stress viewport.** Older pixel values below are evidence only.
- `KnowledgeArticle` and `normalizeKnowledgeArticle` may gain optional, additive presentation fields copied directly from the existing raw response: `leadSummary`, `sections`, `reviewedOn`, and `sources`. Existing normalized fields and consumers remain compatible.
- No endpoint, request, backend, source data, state machine, or fabricated-content change is authorized. If the raw response does not contain a desired field, defer that field and do not block release.
- Presentation titles, descriptions, CTA labels, and localization may change. Catalog IDs, category enums, paths, priorities, source/status values, and existing match phrases are frozen; localized/search aliases may be additive.
- Motion is static at rest. Only causal focus, search, filter, disclosure, reset, success, or error feedback may use **130ms / 210ms / 360ms**.
- Final route-owned assets come from `07_ILLUSTRATION_ASSET_PLAN.md`.

## Active routes and state inventory

The active router mounts all four routes at `apps/web/src/App.tsx:L118-L121`. They are protected by reviewer access because they sit inside `RequireReviewer` and `AppShell` (`apps/web/src/App.tsx:L106-L135`).

Every route must have complete:

- loading;
- load error with retry;
- loaded;
- filter/search active;
- no-result;
- reset;
- partial-data;
- external-source unavailable;
- stale/historical/route-gap source;
- compact mobile;
- dark, reduced-motion, and forced-colors states.

Route-specific states:

- `/help`: all topics, existing category selected, query entered, answer collapsed, answer expanded, one/all response-provided sources rendered, limited-metadata fallback, related action present/absent.
- `/help/contacts`: all places/services, filtered results, no matching role, raw/unknown fictional place ID, no contact data.
- `/resources`: all categories, selected category, current, historical, external, broken source, no resources.
- `/resources/pm-kmy`: content available, one or more source links unavailable, source-status warning, return to PM-KISAN help.

The current context fetches knowledge, geography, contacts, and resources together in one `Promise.all` (`apps/web/src/context/CitizenContext.tsx:L88-L117`). A single failed request can therefore put the whole resource set into an error state; the UI must state what is unavailable rather than showing an empty result as if search found nothing.

## Current problems, causes, evidence, and severity

### P1 — structured source material is flattened by a fixable frontend projection

The domain knowledge article contains a summary, structured sections, `reviewedOn`, and one or more sources. The frontend normalization concatenates the summary and every section body into one paragraph, stores section headings only as search terms, selects only the first source, and hardcodes status to `CURRENT`.

Root cause and evidence:

- structured contract: `packages/api-contract/src/citizen.ts:L156-L188`;
- flattening and first-source selection: `apps/web/src/lib/citizenApi.ts:L471-L483`;
- the Help accordion renders only one paragraph and one source link: `apps/web/src/pages/HelpResourcePages.tsx:L121-L154`.

The loss occurs only in `normalizeKnowledgeArticle`; the current API response already contains the structure. Fix it additively by retaining raw `article.summary` as `leadSummary`, copying `sections`, `reviewedOn`, and every source object while preserving the existing flattened `summary`, first-source compatibility fields, `terms`, `status`, and `relatedServiceId`. No endpoint or backend change is needed.

### P1 — source date is presented as one page-wide date instead of answer-specific freshness

The results panel says “Source checked 23 August 2026” regardless of the article, even though each article carries `sourceDate`.

Evidence:

- hardcoded panel eyebrow: `apps/web/src/pages/HelpResourcePages.tsx:L116-L120`;
- per-article date appears only at the bottom of an opened answer: `apps/web/src/pages/HelpResourcePages.tsx:L140-L153`;
- resource data has individual dates: `packages/synthetic-fixtures/src/citizen.ts:L508-L685`.

Each answer needs its raw `reviewedOn` plus every response-provided source title, publisher, date, and URL; resources retain their existing source date/status. Do not infer any metadata absent from the raw response.

### P1 — category labels expose internal service IDs and have no deliberate order

Categories are created from `article.category`, then displayed by replacing underscores. The normalized category is the first service ID or article kind, so labels can become implementation vocabulary such as `PAYMENT_STATUS`.

Root cause and evidence:

- categories generated from data order: `apps/web/src/pages/HelpResourcePages.tsx:L24-L41`;
- display transformation: `apps/web/src/pages/HelpResourcePages.tsx:L101-L113`;
- category normalization from first service ID: `apps/web/src/lib/citizenApi.ts:L471-L482`.

Keep the existing normalized category values and membership frozen. Map only their visible labels to plain language, use a deterministic display order, and show an “Other guidance” label without changing the underlying category.

### P1 — search and filter states cannot be reset clearly

When no help answer matches, the page suggests a shorter term or contact/grievance routes but has no “Clear search and filters” control. Contacts also has no reset action in its no-result state. Resources has a reset button, making route behavior inconsistent.

Evidence:

- Help no-result state: `apps/web/src/pages/HelpResourcePages.tsx:L157-L163`;
- Contacts no-result state: `apps/web/src/pages/HelpResourcePages.tsx:L297-L303`;
- Resources does include “Show all resources”: `apps/web/src/pages/HelpResourcePages.tsx:L409-L420`.

### P1 — contact results expose raw synthetic IDs rather than readable fictional places

The adapter copies `stateId` and `districtId` directly into contact display fields. The page renders those values as visible place labels and select options.

Root cause and evidence:

- adapter mapping: `apps/web/src/lib/citizenApi.ts:L570-L583`;
- visible State options and result labels: `apps/web/src/pages/HelpResourcePages.tsx:L239-L293`.

The redesigned frontend should format the existing synthetic aliases into “Riverland (fictional)” and “Sunfield (fictional)” without changing the endpoint.

### P1 — PM-KMY information is split from the resource catalog

The PM-KMY page hardcodes facts and three direct URLs, while the resource catalog separately contains a PM-KMY resource. This creates two content sources that can drift.

Evidence:

- hardcoded facts and source links: `apps/web/src/pages/HelpResourcePages.tsx:L427-L513`;
- PM-KMY resource record: `packages/synthetic-fixtures/src/citizen.ts:L657-L670`.

The page should use one frontend content descriptor that references the existing resource record and explicitly distinguishes stable explanatory copy from source status.

### P2 — the answer accordion is natively operable but visually underspecified

`<details>`/`<summary>` provides baseline keyboard behavior, but the summary has no explicit expand/collapse icon or state text, and answer headings are plain spans rather than a deliberate hierarchy.

Evidence: `apps/web/src/pages/HelpResourcePages.tsx:L121-L155`.

The target may keep native disclosure semantics, but must make state, heading level, focus, and hit area explicit.

### P2 — article/source status detail is not present in the raw knowledge response

The frontend compatibility type allows `CURRENT`, `HISTORICAL`, and `ROUTE_GAP`, but normalization currently sets `CURRENT`; the raw knowledge article and source schemas do not provide a status field.

Evidence: `apps/web/src/lib/citizenApi.ts:L147-L157` and `L471-L483`.

Resources preserve their supplied status (`apps/web/src/lib/citizenApi.ts:L586-L596`). Keep existing status values frozen; do not manufacture article/source statuses. Richer knowledge status is deferred unless a future raw response actually supplies it, and this does not block release.

### P2 — related actions are narrow and may fall back silently

`servicePath` covers eight IDs and defaults everything else to `/services`.

Evidence: `apps/web/src/pages/HelpResourcePages.tsx:L538-L550`.

The target related-action display resolves the existing normalized `relatedServiceId` against the frozen active portal catalog and labels fallback behavior. It does not add IDs or paths.

### P2 — localization covers the Help title but not the content system

The language catalog contains only `help.title`; search labels, category names, answers, contacts, resource status, PM-KMY facts, reset states, and source metadata are English.

Evidence: `apps/web/src/context/LanguageContext.tsx:L48` and `apps/web/src/pages/HelpResourcePages.tsx:L65-L191`.

## Target cross-route hierarchy

All four routes use:

1. Back link and route title.
2. Plain-language purpose.
3. source/synthetic boundary.
4. primary search/filter task.
5. results with result count.
6. empty/reset recovery.
7. related action.
8. source and freshness detail.

Keep service actions distinct from external source links:

- internal action: button/link styling and “Open [service]”;
- external source: external-link icon, currently exposed date/status/format, and “opens in a new tab.” Do not infer a publisher.

## `/help`: searchable structured answers

### Header

- Eyebrow: “Help and guidance”
- Title: “Find a clear, sourced answer”
- Description: “Search PM-KISAN guidance, understand difficult terms, and open the related task.”
- Status: `SOURCE-DATED GUIDANCE · NOT AN ELIGIBILITY DECISION`
- Back: `/app`.

### Search composition

Order:

1. visible label: “What do you want to understand?”
2. search input;
3. category choices;
4. active-filter summary;
5. result count;
6. reset action.

Visible citizen labels for the existing normalized categories, in deterministic display order:

- Payments and recovery
- Registration
- Profile and eKYC
- Eligibility and verification
- Grievances
- Beneficiary coverage
- Other schemes
- All topics

Search across:

- answer title;
- additive raw-backed lead summary;
- additive section headings and bodies;
- normalized `terms`;
- existing category label;
- related service labels;
- every additive source title and publisher;
- source URL host only when useful;
- additive localized/search aliases.

Copy sections/source metadata only from the raw response; do not reconstruct them from the flattened summary or URL. Normalize case and whitespace, but do not use fuzzy matching that invents relevance. If there is no match, show related existing-category suggestions and a full reset.

### URL state

Represent safe state in the URL:

`/help?q=bank+dbt&category=payments&open=SYNTH-KNOWLEDGE-PAYMENT-STAGES`

- bound `q` to the existing safe search limit;
- use stable article IDs for `open`;
- remove invalid category/article values;
- back/forward restores query, category, and open answer;
- reset returns to `/help`.

No personal information belongs in the help query. Keep the existing safety reminder beside the field.

## Additively normalized answer anatomy

Each answer disclosure shows, before expansion:

- question/title as a heading;
- a concise visual excerpt of raw-backed `leadSummary`, falling back to existing `summary` only when needed;
- the existing category with a localized display label;
- the currently normalized status;
- raw-backed `reviewedOn` or existing source-date fallback;
- expand/collapse affordance.

Expanded content order:

1. **Short answer** — additive `leadSummary` copied from raw `article.summary`.
2. **Structured guidance** — every raw `sections[]` item in source order, preserving heading/body pairs.
3. **Terms in this answer** — the existing normalized `terms`, when present.
4. **Sources** — every raw `sources[]` reference with source title, publisher, source date, and URL.
5. **Related service** — resolved from the existing normalized `relatedServiceId`, when present.
6. **Important boundary** — route-owned static prototype guidance, clearly separate from article content.

Never invent section headings, source labels, publisher, status, or dates. If additive fields are absent at runtime, render the existing compatibility summary/source fields and an honest limited-metadata state.

### Source status language

- Knowledge answer: “Article reviewed on [reviewedOn]. Source dated [sourceDate].” Use only raw dates.
- Existing normalized article status may remain visible but is not promoted to per-source status.
- Historical/external/broken/route-gap labels apply only to resource/status fields that already carry those values.
- If a knowledge source has no raw status, show no source-status badge.

Never infer that an older source is current because the URL still resolves.

## Accessible accordion specification

Keep native `<details>`/`<summary>` unless testing reveals a browser-specific blocker.

- The summary contains an actual heading element.
- The complete summary is at least 44 px high.
- Add a chevron and visible “Show answer” / “Hide answer” text for high-clarity mode.
- Browser Enter/Space behavior remains native.
- Do not add a nested button inside `<summary>`.
- Expanded content begins with the short-answer heading.
- Deep-linking to `open` expands the answer and focuses its heading.
- Opening one answer does not unexpectedly close another unless an explicit “one answer at a time” mode is communicated.
- Search that removes an open answer clears `open` and moves focus to the results summary.
- Result count changes use `aria-live="polite"` after input settles.

The current 3.6rem summary target and open-state styling at `apps/web/src/design-system.css:L4297-L4313` are migration evidence; preserve their behavior through final disclosure contracts in `primitives.css` and route composition in `support.css`.

## Term presentation

- Treat normalized `terms` as searchable labels and orientation cues only.
- Use raw-backed section bodies for explanation; do not infer a definition that the response does not contain.
- A separate existing glossary may be linked when already available, but its copy is not represented as article content or source-backed by the article.

## Additive projection contract and deferred fields

The authorized frontend-only projection adds optional copies of fields that already exist in `CitizenKnowledgeArticleSchema`:

- `leadSummary` from raw `summary`;
- `sections[]` with raw `heading` and `body`, in source order;
- `reviewedOn`;
- `sources[]` with raw `sourceId`, `title`, `url`, `sourceDate`, and `publisher`.

Keep existing `summary`, `sourceUrl`, `sourceDate`, `status`, `terms`, and `relatedServiceId` behavior for compatibility. Do not mutate `CitizenContext` state semantics.

Defer any field absent from the raw response—including knowledge source status, source format, translated article bodies, or extra provenance—and do not make it a release acceptance gate.

## `/help/contacts`: fictional help-role finder

### Header

- Title: “Find the right kind of help”
- Description: “Choose a fictional place and service to see an example help role. No real official or contact detail is provided.”
- Status: `SYNTHETIC DIRECTORY`.

### Filters

1. Place
2. Service
3. Result count
4. Reset

Format raw aliases into readable fictional labels in the frontend. Preserve “All fictional States” and “All services.”

### Result card

Show:

- role in plain language;
- office in plain language;
- fictional State/District;
- supported services;
- availability;
- conspicuous `SYNTHETIC CONTACT`;
- what the citizen could ask this role;
- related service link.

Do not style the alias as a callable phone number or mail link.

### Empty/reset states

- No match: “No fictional role matches these filters.”
- Actions: “Reset filters,” “Open general Help,” and “Prepare a grievance” only after the grievance appropriateness explanation.
- No data: retry the directory load.
- Unknown raw place: show “Unknown fictional place” and source ID in a disclosure, not as the heading.

## `/resources`: source-dated library

### Header

- Title: “Official-source guides and documents”
- Description: “See what each source is for, when it was checked, and whether it is current before opening it.”
- Status: `LINKS ONLY · NO COPIED GOVERNMENT ASSETS`.

### Filters

- text search;
- citizen-facing category;
- format;
- status;
- reset all.

The current categories include scheme, FAQ, eKYC, KCC, app, circulars, outreach, PM-KMY, and demo (`packages/api-contract/src/citizen.ts:L190-L216`). Map them to readable labels without losing the original value.

### Resource card

Order:

1. title;
2. purpose;
3. current/historical/external/broken status;
4. source link/host as exposed, without inferring a publisher;
5. source date;
6. format;
7. related services;
8. external CTA.

For `BROKEN_SOURCE`, do not render an actionable external CTA. Keep the current honest behavior at `apps/web/src/pages/HelpResourcePages.tsx:L384-L392`.

### Empty/reset

Show the active filters in the message. Provide “Reset all filters.” Keep the current “Show all resources” recovery, but make it universal across search, format, and status.

## `/resources/pm-kmy`: separate-scheme guide

### Header

- Eyebrow: “Separate scheme”
- Title: “PM-KMY in plain language”
- First sentence: “PM-KMY is a voluntary contributory pension scheme; it is not the PM-KISAN income-support payment.”
- Status: `INFORMATION ONLY · NO ENROLLMENT`.

### Content order

1. Difference between PM-KISAN and PM-KMY.
2. What public documents describe.
3. Contribution/pension facts, each with source citation.
4. Documented assisted journey.
5. What this prototype cannot determine.
6. Source documents with dates/status.
7. Return to PM-KISAN Help.

Keep the current facts—entry age, contribution range, and pension amount—only when tied to a visible source and review date. The current values are at `apps/web/src/pages/HelpResourcePages.tsx:L440-L461`.

The public service destination’s observed 503 must remain a route-gap warning (`apps/web/src/pages/HelpResourcePages.tsx:L510-L513`). Do not convert document availability into an enrollment claim.

## Reset and empty-state system

Every search/filter route uses one reusable state pattern.

### Reset control

- Label: “Clear search and filters.”
- Visible whenever any non-default state is active.
- Restores all defaults and canonical URL.
- Moves focus to the route’s search label or page heading.
- Announces “[Route] reset. Showing all [items].”

### No result

Must include:

- query/filter summary;
- a specific suggestion;
- reset action;
- one safe adjacent route.

### Data unavailable

Must not reuse no-result copy. State that data could not be loaded and show retry.

### Partial data

Render available results and a warning naming the unavailable collection/source.

## Responsive behavior

- Above **80rem**, search/results may use the main column with terms/provenance in an aside inside the **60rem** container.
- Below **64rem**, the aside moves below results. The existing 1100 px collapse at `apps/web/src/design-system.css:L4813-L4821` is evidence only.
- Below **48rem**, use the **30rem** narrow container; filters wrap in document order, category controls become a vertical list or native select, metadata wraps below headings, and external links remain full-width targets. Existing 760/540 px rules are evidence only.
- Answer reading content is capped at the **42rem** container.
- Resource and contact grids become one column below 48rem; the current grid collapse at `apps/web/src/design-system.css:L5301-L5304` is evidence only.
- Long URLs are not printed as visible unbroken text.
- At the **320 px stress viewport**, all filters, disclosure labels, dates, statuses, URLs, and reset actions remain readable without horizontal overflow.

## Theme, accessibility, and language

- Preserve the Help semantic roles evidenced at `apps/web/src/design-system.css:L1970-L1976`, with final values owned only by `apps/web/src/styles/tokens.css`.
- Use semantic status tokens; historical, route-gap, current, and broken states always include text.
- Preserve the focus styling evidenced at `apps/web/src/design-system.css:L302-L306` when migrating its final state to `apps/web/src/styles/primitives.css`.
- Search inputs have visible labels, not placeholder-only labels.
- Filter groups use fieldsets/legends or native labelled selects.
- External links announce new-tab behavior.
- Dates use `<time dateTime="YYYY-MM-DD">`.
- Result counts are text and polite announcements.
- Accordion heading order remains logical when all answers are expanded.
- Answers and route art are static at rest. Causal search/disclosure/reset feedback uses only 130/210/360ms; reduced motion makes it immediate, and forced colors preserve disclosure borders/status text.
- Translate navigation, labels, categories, summaries, actions, empty/reset states, and source metadata into English, Hindi, and Hinglish.
- Source titles may remain in their published language, marked with an appropriate `lang` attribute.
- Correct page language metadata in frontend implementation; current `LanguageProvider` always sets `lang="en"` at `apps/web/src/context/LanguageContext.tsx:L239-L242`.

## Components, CSS, content, interactions, and assets

### Components

- Split the large `HelpResourcePages.tsx` presentation into route-level components while keeping its exports.
- Add frontend-only presentation primitives such as `HelpSearch`, `StructuredAnswer`, `SourceMetadata`, `FilterSummary`, `CatalogEmptyState`, `ContactRoleCard`, and `ResourceCard`.
- Add optional raw-backed `leadSummary`, `sections`, `reviewedOn`, and `sources` fields to `KnowledgeArticle` and populate them additively in `normalizeKnowledgeArticle`; preserve every existing field.
- Resolve existing `relatedServiceId` values through the frozen `PORTAL_SERVICES` catalog rather than creating a second path map.
- Reuse `ServicePageHeader`, `ServicePageLayout`, `ServicePanel`, `LabelChip`, `ExternalResourceLink`, and `PrototypeBoundaryCard`.

### CSS

- Extend `.help-search`, `.faq-list`, `.contact-results`, `.resource-grid`, and `.scheme-fact-grid`.
- Add answer metadata rows, source lists, active-filter summaries, reset controls, partial-data notices, and responsive disclosure layouts.
- Put Help/Contacts/Resources/PM-KMY route composition, answer sections, source lists, and dense result layouts in `apps/web/src/styles/support.css`.
- Put reusable search, field, disclosure, action, feedback, focus, and metadata-card contracts in `apps/web/src/styles/primitives.css`; semantic help/status values belong only in `apps/web/src/styles/tokens.css`.
- Do not add final rules to legacy `design-system.css`; its cited selectors are migration evidence only.

### Content

Preferred:

- “reviewed on,” “public source,” “current/historical,” “known route gap,” “what this means,” “related action,” “fictional role,” and “information only.”

Avoid:

- “official answer” without a source/date, “contact this officer,” “enroll here,” “downloaded from government” when only linked, “eligible,” and “guaranteed.”

### Interactions

- Search/category/open-answer state is URL-addressable.
- Reset is available from every filtered/no-result state.
- Opening external content never loses the current search state.
- Related internal actions carry non-sensitive return context.
- Stale source or route-gap labels cannot be dismissed as cosmetic notices.

### Assets

- Use the final route-owned `help-source-guide`; use `source-route-gap` only for an observed unavailable source and `empty-search` only for a true no-result state. Use `document-check` only where a current resource context actually concerns documents.
- Reuse Lucide search, book, document, external-link, landmark, and warning icons.
- Do not add government logos, scans, copied PDF pages, portraits, maps, or fake contact avatars.

## Translation and low-literacy ownership

- The product-content owner approves answer framing, source/freshness boundaries, reset guidance, contact role wording, and PM-KMY separation.
- The Hindi/Hinglish localization owner translates all route-owned UI while preserving resource titles and source URLs as exposed and applying correct `lang` metadata.
- A low-literacy reviewer checks that expanded answers expose one plain answer, a scannable complete source list, and one next action without requiring knowledge of internal category IDs or status enums.
- These owners sign off before visual QA.

## Implementation order

1. Add raw-backed optional `leadSummary`, `sections`, `reviewedOn`, and all `sources` references to the frontend `KnowledgeArticle` projection while preserving existing fields.
2. Define localized display labels for existing categories and resolve existing `relatedServiceId` values through the frozen catalog.
3. Build URL-backed Help search, filters, reset, and result summary.
4. Build the accessible structured-answer accordion from additive raw-backed lead summary, sections, reviewed date, all sources, existing terms/status, and related service.
5. Present terms as labels, use only response-provided section bodies, and link to an existing glossary only when already available.
6. Rebuild Contacts with friendly fictional labels, services, and reset/empty states.
7. Rebuild Resources with search, format/status filters, and provenance.
8. Consolidate PM-KMY facts and source status into one frontend content descriptor.
9. Add partial-load, route-gap, historical, broken-source, and retry states.
10. Add English/Hindi/Hinglish content and correct document language metadata.
11. Add responsive, dark, reduced-motion, forced-colors, keyboard, and screen-reader tests.

## Acceptance criteria

- `/help` renders raw-backed lead summary, every response-provided section in order, `reviewedOn`, every response-provided source reference, existing category/terms/status, and related service.
- `citizenApi.ts` changes are additive only: all existing normalized fields remain compatible, and no endpoint, request, backend, source data, state, or fabricated-content behavior changes.
- Any desired field absent from the raw response is explicitly deferred and does not block release.
- Categories retain their existing values/membership and use plain localized display labels.
- Search covers title, additive lead summary/sections/all source titles and publishers, terms, category label, related service, and additive localized/search aliases without replacing frozen match phrases.
- Query, category, and open answer are represented in the URL and restored by back/forward/reload.
- The accordion is fully keyboard operable, has visible expanded/collapsed state, logical headings, and 44 px targets.
- Every filtered or no-result state offers “Clear search and filters.”
- Load failure is visually and semantically distinct from no results.
- Contact places are readable fictional names, not raw `SYNTH-*` headings.
- Contact aliases are never styled as real callable/email destinations.
- Resource cards show purpose, status, source date, format, and external-link behavior before the CTA.
- Historical, external, broken, and route-gap resources are visibly distinct in text.
- PM-KMY is explicitly separated from PM-KISAN and never offers enrollment.
- PM-KMY facts are paired with visible source metadata and the existing availability warning.
- All four routes have loading, error, loaded, filtered, no-result, reset, and partial/unavailable states.
- Full English, Hindi, and Hinglish route-owned content is present with correct language metadata and recorded content/localization/low-literacy approval.
- Light, dark, reduced-motion, and forced-colors modes preserve content, status, and focus.
- All routes use 30/42/60rem containers, switch composition at 48/64/80rem, work without horizontal overflow at the 320 px stress viewport, and have no automated accessibility violations.
- No stack, backend, API, database, crawler, or official-content ingestion change is proposed or required.
