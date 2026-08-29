# Beneficiary discovery redesign: list-first Coverage Explorer

## Product decision

Do **not** redesign the current view into a geographic India map.

Replace the active map/list switcher with a list-first **Coverage Explorer**. The current data cannot support a truthful geographic visualization:

- it contains one fictional State;
- it contains no geographic geometry;
- several displayed metrics are generated in the frontend rather than supplied as data;
- the current SVG is an arbitrary schematic placed over an India-like silhouette.

This decision is not a temporary visual preference. A geographic India map would imply national coverage and spatial accuracy that the application does not possess.

The redesign is frontend-only. Keep `/beneficiaries`, the existing authenticated shell, `CitizenContext`, geography endpoint, synthetic privacy boundary, and fixture hierarchy. Do not change the stack, backend, database, API ownership, or add real beneficiary data.

## Canonical constraints

- Defect severity uses only **P0, P1, P2, and P3**: P0 blocks a truthful or safe journey; P1 materially impairs completion or trust; P2 is a significant usability/consistency defect; P3 is minor polish.
- The global responsive bases are **48rem, 64rem, and 80rem**. Canonical containers are **30rem** narrow, **42rem** reading/workflow, and **60rem** wide. **320 px is the mandatory stress viewport.** Older pixel values below are current-state evidence only.
- This release has no geographic or pseudo-geographic map. The list-first Coverage Explorer is the only selection mechanism.
- Use only fields already exposed by the normalized `GeographyNode`; do not change `citizenApi`, `CitizenContext`, endpoint shape, fixture shape, or client projection. Only the source-provided counts carried by `beneficiaryCount` and `pendingCount` may appear as aggregate metrics; label `pendingCount` truthfully as “Synthetic service-request count.”
- Presentation titles, descriptions, CTA labels, and localization may change; beneficiary/public copy must use truthful Coverage Explorer wording. Catalog IDs, category enums, paths, priorities, source/status values, and existing match phrases remain frozen. Localized/search aliases may be additive.
- Motion is static at rest. Only causal focus, selection, disclosure, navigation, reset, or error feedback may use **130ms / 210ms / 360ms**.
- Final route-owned assets come from `07_ILLUSTRATION_ASSET_PLAN.md`.

## Active route and states

`/beneficiaries` is the active authenticated route at `apps/web/src/App.tsx:L116-L117`. It currently receives flattened geography from `CitizenContext` (`apps/web/src/context/CitizenContext.tsx:L96-L109`).

The redesigned route must support:

- initial loading;
- load failure and retry;
- root of the available fictional catalog;
- State, District, Sub-District, Block, and Village selection;
- search idle, searching, results, and no match;
- one selected place;
- two or three places in comparison;
- comparison limit reached;
- invalid or stale URL state;
- selected place with children;
- selected leaf with no children;
- suppressed aggregate;
- empty hierarchy;
- partial data where one metric is unavailable;
- mobile compact view;
- dark, reduced-motion, and forced-colors modes.

The existing page already has full-page loading and error branches at `apps/web/src/pages/BeneficiaryPage.tsx:L67-L86`, plus a search no-result state at `L260-L273`. Those states should be retained but recomposed.

## Exact evidence for rejecting the map

### P0 — the catalog contains exactly one fictional State

The synthetic geography object has one entry in `states`: `SYNTH-STATE-RIVERLAND`. It contains two districts, two sub-districts, two blocks, and four villages.

Evidence: `packages/synthetic-fixtures/src/citizen.ts:L691-L781`.

The UI nevertheless labels the root “India demo” at `apps/web/src/pages/BeneficiaryPage.tsx:L125-L140`. One fictional State cannot support an India coverage map.

### P0 — there is no geometry in the data contract

`GeographyNode` contains ID, parent, level, name, counts, trend, and aliases. It has no polygon, centroid, bounding box, projection, geometry source, or geometry version.

Evidence: `apps/web/src/lib/citizenApi.ts:L159-L170`.

The API contract’s geography schema likewise contains only hierarchy and aggregate counts, not geometry: `packages/api-contract/src/citizen.ts:L218-L285`.

### P0 — the SVG regions are arbitrary generated layouts

`SyntheticGeographyMap` creates shapes based only on the number of visible nodes. It uses one large rounded blob for one node, two arbitrary cells for two nodes, and a six-cell layout for larger counts.

Evidence:

- visible nodes are selected only by parent/level at `apps/web/src/components/SyntheticGeographyMap.tsx:L15-L17`;
- hard-coded SVG silhouette and river are rendered at `apps/web/src/components/SyntheticGeographyMap.tsx:L28-L40`;
- arbitrary region layouts are generated at `apps/web/src/components/SyntheticGeographyMap.tsx:L95-L139`.

The disclaimer says the shapes are non-geographic (`apps/web/src/components/SyntheticGeographyMap.tsx:L79-L81`), but the India-like silhouette still creates a conflicting visual claim.

### P0 — key metrics are frontend inventions

The API adapter derives:

- “paid this cycle” as `beneficiaryCount - serviceRequestCount`;
- “pending” as `serviceRequestCount`;
- “eKYC complete” as exactly 88% of beneficiary count;
- “trend” from the length of the node ID.

Evidence: `apps/web/src/lib/citizenApi.ts:L486-L506`.

Those values are then presented as substantive coverage metrics at `apps/web/src/pages/BeneficiaryPage.tsx:L187-L207`, and trend is drawn on the map at `apps/web/src/components/SyntheticGeographyMap.tsx:L65-L74`.

This is the strongest reason not to make the visualization more geographic or authoritative.

## Other current problems, causes, evidence, and severity

### P1 — the page promises map/list equivalence that is not complete

The privacy panel claims “Complete map/list equivalence.” However, the search filters only `filteredChildren`; the map receives the full `geography` array and is not filtered by the query.

Evidence:

- equivalence claim: `apps/web/src/pages/BeneficiaryPage.tsx:L101-L115`;
- filtered list calculation: `apps/web/src/pages/BeneficiaryPage.tsx:L53-L55`;
- map receives all nodes: `apps/web/src/pages/BeneficiaryPage.tsx:L211-L225`;
- only the adjacent alternative list uses `filteredChildren`: `apps/web/src/pages/BeneficiaryPage.tsx:L226-L235`.

The result is two different choice sets while search is active.

### P1 — selection, search, view, and comparison are not represented in the URL

`selectedId`, `view`, and `query` are local React state.

Evidence: `apps/web/src/pages/BeneficiaryPage.tsx:L25-L31`.

Reload, browser back, copying a link, and opening a selected place in a new tab lose the user’s location. There is no comparison state.

### P1 — the current map overstates interaction quality

SVG regions are anchors with click handlers, but there is no roving focus, arrow-key spatial navigation, selected-place focus management, or search-aware filtering. The adjacent list is the reliable interaction, making the map redundant.

Evidence: `apps/web/src/components/SyntheticGeographyMap.tsx:L41-L77`.

### P2 — hierarchy language still asks users to understand administrative levels

The page title says “without learning the hierarchy,” but the primary panel leads with “State → District → Sub-District → Block → Village,” and placeholders are generated from raw level names.

Evidence: `apps/web/src/pages/BeneficiaryPage.tsx:L121-L150`.

The hierarchy should remain available as context, not as a prerequisite.

### P2 — privacy suppression exists but current fixture data never exercises it

Values below 20 are suppressed in `safeCount`, but all four current villages contain 73–84 synthetic beneficiaries.

Evidence:

- suppression rule: `apps/web/src/pages/BeneficiaryPage.tsx:L277-L318`;
- village values: `packages/synthetic-fixtures/src/citizen.ts:L724-L734` and `L761-L770`.

The redesigned state still needs explicit fixture-independent acceptance criteria for suppressed values.

### P2 — tests currently lock in the map rather than the truthful product decision

Current tests explicitly click “Map,” expect the SVG, and maintain a map visual baseline.

Evidence:

- functional assertion: `tests/e2e/citizen-services.spec.ts:L27-L39`;
- visual assertion: `tests/e2e/visual.spec.ts:L82-L95`.

Those tests must be replaced with Coverage Explorer hierarchy, URL-state, comparison, and keyboard-equivalence tests.

### P2 — localization is mostly limited to title and description

Only beneficiary title/description are in the language catalog. Breadcrumbs, metrics, search, privacy, empty states, and map copy are hardcoded English.

Evidence: `apps/web/src/context/LanguageContext.tsx:L56-L57` and localized values at `L109-L111`, `L158-L159`, and `L209-L211`.

## Target hierarchy and composition

Use this page order:

1. Page header and synthetic-data boundary.
2. Coverage Explorer control bar.
3. “Where you are” path.
4. Current level list.
5. Selected-place summary.
6. Optional comparison workspace.
7. Data provenance and privacy details.

The list is always the primary and only selection mechanism in this release.

## Header

- Eyebrow: “Fictional coverage explorer”
- Title: “Explore synthetic beneficiary coverage”
- Description: “Choose a fictional place, move one level at a time, and compare aggregate counts. No person records or real geography are used.”
- Status: `FICTIONAL HIERARCHY · AGGREGATES ONLY`
- Back: `/services`.

Do not use “India demo,” “national coverage,” “map,” or “beneficiary list” where those terms could imply real geographic/person data.

## Coverage Explorer

### Control bar

Controls appear in this order:

1. Search current level.
2. Metric selector.
3. “Compare places” toggle.
4. “Reset explorer.”

Search label changes in plain language:

- root: “Find an available fictional State”
- State: “Find a District in [State]”
- District: “Find a Sub-District in [District]”
- Sub-District: “Find a Block in [Sub-District]”
- Block: “Find a Village in [Block]”

Do not expose the hierarchy through placeholder text alone.

### “Where you are” path

Use a breadcrumb `<nav>` with:

- “Coverage home” as the root;
- one button/link per selected ancestor;
- `aria-current="page"` on the current place;
- “Up one level” adjacent to, not duplicating, the breadcrumb on mobile.

The path must be readable when wrapping over multiple lines.

### Current-level list

Each place row shows:

- level in plain language;
- fictional name;
- selected metric value;
- privacy state;
- “Explore [place]” action;
- “Add to comparison” when comparison mode is on.

Rows are native links whenever the destination is representable in the URL. This enables open-in-new-tab and standard browser behavior.

Sort:

- default alphabetical by display name;
- optional metric high-to-low and low-to-high;
- sort choice is represented in URL state.

No cards that mimic geographic regions. Use a clean, dense list suited to low bandwidth and small screens.

## Metric truth model

### Allowed primary metrics

Use only values with a defensible source:

- **Synthetic beneficiary count** — the source-provided count already exposed as normalized `beneficiaryCount`.
- **Synthetic service-request count** — the source-provided count already exposed as normalized `pendingCount`.

The current frontend aliases source `serviceRequestCount` to normalized `pendingCount`. Change only the rendered label; do not add a field, alter normalization, or change the API client.

### Remove from the primary explorer

Do not show:

- paid this cycle;
- pending verification;
- eKYC complete;
- trend percent.

The current values are generated by frontend arithmetic and ID length, not sourced observations. If retained for developer diagnostics, they must not appear on the citizen route.

### Provenance disclosure

Every metric summary includes:

- `Synthetic fixture`;
- fixture/version date when available;
- “Not official PM-KISAN data”;
- definition;
- suppression rule.

## Selected-place summary

After selection, render:

- place and level;
- full ancestor path;
- one large selected metric;
- available next-level links, without inventing a derived summary count;
- “Explore next level” heading;
- compare action;
- provenance note.

At a Village:

- state that this is the end of the available hierarchy;
- show aggregates only;
- never render person rows, names, IDs, or an empty table that suggests they could appear.

### Suppression

When a value is below 20:

- show “Suppressed” instead of a number;
- explain “This demo hides small aggregate cells”;
- remove the value from bar scaling and comparison arithmetic;
- keep the place selectable;
- announce suppression text to screen readers.

## URL state

Use ordinary non-sensitive query parameters on `/beneficiaries`.

Canonical shape:

`/beneficiaries?place=SYNTH-VILLAGE-AMBER&metric=beneficiaries&sort=name&direction=asc&q=amber&compare=SYNTH-VILLAGE-BLUE,SYNTH-VILLAGE-CORAL`

Rules:

- `place` is one valid synthetic geography ID.
- `metric` is `beneficiaries` or `serviceRequests`.
- `sort` is `name` or `metric`.
- `direction` is `asc` or `desc`.
- `q` is bounded search text and never personal data.
- `compare` contains up to three IDs at the same level.
- Omit default values from the canonical URL.
- Reject IDs not present in the current catalog.
- If a place is valid but its ancestors are missing, return to the nearest valid level and show a recovery notice.
- If compared places are at different levels, keep the first valid level and remove incompatible entries with an announced notice.
- Back/forward restores path, search, sort, metric, and comparison exactly.
- “Reset explorer” returns to `/beneficiaries` and focuses the page heading.

This requires only route-local router/query-state work. It does not authorize an API-client, context, normalization, catalog, or data-contract change.

## Comparison bars

Comparison is optional and secondary to the list.

### Rules

- Compare two or three places at the same administrative level.
- Use horizontal bars with a common zero baseline.
- Scale bars to the largest visible unsuppressed value.
- Print the numeric value next to every bar.
- Include a text summary such as “Sunfield has 20 more synthetic beneficiaries than Moonfield.”
- Never encode the result by length or color alone.
- Suppressed or missing values show a patterned/outlined “Not comparable” row with explanatory text.
- Provide “Remove,” “Clear comparison,” and “Copy comparison link.”

### Keyboard and screen-reader equivalence

The comparison must also be a semantic list:

- place name is the item heading;
- metric value is text;
- relative difference is text;
- bar is `aria-hidden` when it duplicates that text;
- remove buttons have unique accessible names.

The user can complete selection, comparison, removal, and reset without pointer, drag, hover, or spatial-map interaction.

## Search and empty states

### No search match

- Heading: “No place matches ‘[query]’ at this level.”
- Actions: “Clear search” and “Go up one level.”
- Preserve metric, sort, and comparison.

### Empty hierarchy

- Heading: “No fictional coverage areas are available.”
- Explain that no real lookup will be attempted.
- Action: retry data load.

### Leaf

- Heading: “This is the most detailed fictional level available.”
- Action: compare, go up, or reset.

### Invalid URL

- Heading: “That fictional place is not in this dataset.”
- State what was reset.
- Provide “Open Coverage home.”

## Future map threshold

A map must not return merely because more cards would look appealing.

### Geographic India map gate

A geographic India map remains prohibited until all of the following are true:

1. the intended national set of State/UT regions is explicitly defined and complete;
2. versioned polygon geometry exists for every displayed top-level region;
3. every geometry ID matches a data ID;
4. projection, boundary source, date, and known gaps are documented;
5. metrics are source-provided rather than generated from counts or identifier length;
6. map and list expose exactly the same filters, selected place, metric, suppression, and URL state;
7. keyboard and screen-reader users can perform every map task through an adjacent equivalent list;
8. visual and accessibility tests cover zoom, focus, selection, contrast, and reduced motion.

If even one condition fails, no India silhouette or political-boundary visual is allowed.

### Local/schematic map gate

A non-geographic schematic may be considered only when:

- at least three peer regions are visible at the current level;
- geometry/layout data is supplied explicitly for every peer rather than generated from array position;
- it is labelled “schematic” before the visual;
- it adds a task not already clearer in the list;
- it passes the same URL and keyboard equivalence requirements.

The current dataset meets none of these geometry conditions.

## Responsive behavior

- Above **80rem**, list and selected summary may use a 7/5 split inside the **60rem** container; comparison occupies full width below.
- Below **64rem**, supporting provenance moves below the explorer. The current 1100 px aside collapse at `apps/web/src/design-system.css:L4813-L4821` is evidence only.
- Below **48rem**, use one column inside the **30rem** narrow container; keep search, metric, sort, and place rows in document order, with rows allowed to use two lines.
- Reading/provenance copy is capped by the **42rem** container.
- Comparison bars keep at least 44 px removal targets and never require horizontal scrolling.
- Breadcrumbs wrap; do not use a horizontally scrolling chip rail as the only path representation.
- At the **320 px stress viewport**, long fictional names, URLs, breadcrumbs, values, and action labels wrap without clipping or horizontal overflow.

## Theme, accessibility, and language

- Preserve the discovery roles evidenced at `apps/web/src/design-system.css:L1965-L1968`, with final values owned only by `apps/web/src/styles/tokens.css`.
- Use semantic tokens with dark equivalents rather than fixed map colors.
- Selected, compared, suppressed, and unavailable states require text and icon, not color alone.
- Preserve the focus ring evidenced at `apps/web/src/design-system.css:L302-L306` when migrating its final state to `apps/web/src/styles/primitives.css`.
- Search has a persistent visible label and announces result count after a settled change.
- List links have descriptive accessible names.
- Breadcrumbs use `<nav aria-label="Selected fictional location">`.
- Sort and metric controls use native selects or correctly implemented radio groups.
- Bars never contain essential information that is absent from text.
- Lists, support art, and bars are static at rest. Causal selection/navigation feedback uses only 130/210/360ms; reduced motion makes it immediate and never animates bar growth.
- Forced-colors mode retains outlines and selected-state labels.
- Translate the full explorer, metrics, hierarchy names, empty states, privacy text, and comparison summary into English, Hindi, and Hinglish.
- Correct document language metadata during frontend implementation; current `LanguageProvider` always writes `lang="en"` at `apps/web/src/context/LanguageContext.tsx:L239-L242`.

## Components, CSS, content, interactions, and assets

### Components

- Replace the `SyntheticGeographyMap` branch in `BeneficiaryPage`.
- Add frontend-only primitives such as `CoverageToolbar`, `CoverageBreadcrumbs`, `CoverageList`, `CoverageSummary`, `CoverageComparison`, and `MetricProvenance`.
- Keep `ServicePageHeader`, `ServicePageLayout`, `ServicePanel`, `ActionButton`, and `LabelChip`.
- Reuse the current normalized `GeographyNode` fields and hierarchy traversal. Do not edit the API client/projection or add a map/data dependency.

### CSS

- Remove citizen-route dependence on `.synthetic-geography-map`, `.map-region-*`, and India silhouette styling.
- Treat the accessible list foundation at `apps/web/src/design-system.css:L4091-L4113` as migration evidence.
- Add dense row, selected row, comparison bar, suppressed value, wrapped breadcrumb, and compact mobile states.
- Use transform-free state changes under reduced motion.
- Put Coverage Explorer hierarchy, rows, provenance, suppression, comparison, and no-map route composition in `apps/web/src/styles/support.css`.
- Put reusable links, fields, selectors, disclosures, feedback, focus, and bar/card primitives in `apps/web/src/styles/primitives.css`; discovery/status token values belong only in `apps/web/src/styles/tokens.css`.
- Do not add final rules to legacy `design-system.css`; migrate or retire its cited selector families.

### Content

Preferred:

- “fictional place,” “synthetic aggregate,” “coverage explorer,” “service-request count,” “suppressed,” and “not official data.”

Avoid:

- “India coverage,” “State performance,” “beneficiaries paid,” “eKYC rate,” “trend,” “district map,” and “village beneficiary list” unless clearly qualified as fictional aggregate discovery.

### Interactions

- Selection is link-based and URL-addressable.
- Search filters only the current level and cannot produce a different hidden visual set.
- Compare selection is limited to same-level peers.
- Back/forward, reload, copied URL, and open-in-new-tab preserve state.
- Focus moves to the selected-place summary after explicit selection, but browser back returns focus near the originating row when possible.

### Assets

- Use the final route-owned `coverage-hierarchy` support art and `empty-search` only for true empty/no-match states, as defined by `07_ILLUSTRATION_ASSET_PLAN.md`.
- Do not use an India silhouette, political boundary, satellite imagery, pin map, heat map, choropleth, or geographic icon arrangement.
- `coverage-hierarchy` is decorative orientation only: it cannot accept selection, duplicate the list, or imply boundaries. Comparison bars and all values are semantic HTML/CSS.

## Translation and low-literacy ownership

- The product-content owner approves truthful metric labels, privacy/suppression language, and the Coverage Explorer display title/description without changing catalog identifiers.
- The Hindi/Hinglish localization owner maintains complete explorer, hierarchy, URL-recovery, comparison, and empty-state parity.
- A low-literacy reviewer verifies that a citizen can choose and compare a fictional place without understanding the hierarchy in advance or interpreting bar length alone.
- These owners sign off before visual QA.

## Implementation order

1. Remove the map product requirement and freeze the metric truth model.
2. Add URL parsing, canonicalization, and invalid-state recovery.
3. Build link-based hierarchy navigation and search.
4. Recompose selected-place, leaf, loading, error, empty, and suppression states.
5. Render only normalized `beneficiaryCount` and `pendingCount` with truthful labels; hide derived metrics without changing `citizenApi` or `CitizenContext`.
6. Add same-level comparison and text-equivalent bars.
7. Add reset, back/forward, reload, and copied-link behavior.
8. Add English/Hindi/Hinglish content and correct document language metadata.
9. Add responsive, dark, reduced-motion, forced-colors, keyboard, and screen-reader styling.
10. Replace map-focused tests and baselines with Coverage Explorer tests.

## Acceptance criteria

- No geographic India map, India silhouette, arbitrary region shape, or map toggle appears on `/beneficiaries`.
- The plan’s rejection rationale remains documented in product/code comments where the map branch is removed.
- The root is “Coverage home,” not “India demo.”
- Only source-provided counts already carried by normalized `beneficiaryCount` and `pendingCount` appear as primary metrics; `pendingCount` is displayed as “Synthetic service-request count.”
- `citizenApi`, `CitizenContext`, the normalized field set, endpoint, fixtures, and catalog contract are unchanged.
- Paid, pending-verification, eKYC-complete, and trend values derived by the current adapter are not presented as sourced facts.
- State → District → Sub-District → Block → Village navigation is complete through ordinary links/list rows.
- Search, place, metric, sort, direction, and up to three same-level comparison IDs are URL-addressable.
- Back/forward, reload, copied URL, and open-in-new-tab restore the same explorer state.
- Comparison bars include printed values and a full text equivalent.
- Suppressed and missing values are excluded from misleading visual comparison.
- Keyboard and screen-reader users can perform every task available to pointer users.
- Loading, error, empty, no-match, leaf, suppression, compare-limit, incompatible-compare, and invalid-URL states have recovery actions.
- Full English, Hindi, and Hinglish content is available with correct document language metadata and recorded content/localization/low-literacy approval.
- Light, dark, reduced-motion, and forced-colors modes preserve meaning and focus.
- The route uses 30/42/60rem containers, switches composition at 48/64/80rem, has no horizontal overflow at the 320 px stress viewport, and has no automated accessibility violations.
- No stack, backend, database, endpoint, or real-data change is proposed or required.
