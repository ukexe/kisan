# Map and Geographic Hierarchy Opportunity

**Research/access date:** 2026-08-23 IST  
**Recommendation:** do not build a real map.

## Evidence

- **DIRECT OBSERVATION:** Beneficiary List uses State → District → Sub-District → Block → Village.
- **DIRECT OBSERVATION:** POC search distinguishes State and district nodal contacts.
- **DIRECT OBSERVATION:** the State Transfer route is actually a narrow cultivable-land State/District correction.
- **GAP:** no beneficiary report or contact-result dataset was requested.

These are administrative hierarchies, not evidence that a geographic map is needed.

## Why a real map is the wrong choice

- Political/administrative boundary data introduces accuracy, licensing, update, and jurisdiction risks.
- Real tiles or boundaries can imply that the redesign is connected to official location data.
- Village/sub-district names could lead users to expect real beneficiary results.
- Maps add network weight and mobile rendering cost.
- Keyboard and screen-reader parity is expensive and often incomplete.
- Geographic shape adds little to the main task, which is choosing a known administrative path.
- A map can overemphasize visual exploration when the service needs deterministic form/list navigation.

## Explicit exclusions

Do not use:

- Google Maps, Mapbox, OpenStreetMap tiles, or any tile provider;
- GeoJSON, shapefiles, coordinates, geocoding, or location permission;
- national, State, district, block, or village boundary assets;
- choropleths, heat maps, pins, or “live beneficiary” counts;
- political colors, geographic adjacency, or scale;
- real place names in fixtures;
- map-based eligibility, routing, or personalization.

## Recommended visual

Build an original, lightweight 2D **administrative hierarchy**, not a map.

### Structure

`State`  
`↓`  
`District`  
`↓`  
`Sub-District`  
`↓`  
`Block`  
`↓`  
`Village`

Use synthetic labels and simple CSS/SVG connectors. Each node may show:

- current fictional selection;
- level type;
- fictional aggregate count;
- whether the next level is available;
- source label `SYNTHETIC`.

## Source-of-truth alternative

The semantic list/table is authoritative:

1. Level
2. Selected fictional value
3. Fictional child count
4. Status
5. Next action

The diagram must consume the same data and never contain additional information.

## Interaction model

- Start with all levels visible as a five-step path.
- Selecting one fictional item enables the next step.
- Preserve breadcrumb and allow changing an earlier level.
- Changing an earlier level clears dependent mock values after confirmation.
- At Village level, show only fictional aggregate summary.
- Provide “Switch to list view” and remember the local preference.
- No zoom, pan, drag, or hover-only content.

## Motion

Allowed:

- 150–250 ms fade/connector reveal after a deliberate selection;
- short count transition with final value immediately available to assistive technology;
- vertical step expansion.

Reduced-motion mode:

- no animated connector;
- immediate state change;
- no count tween.

## Mobile

- Default to vertical list.
- Diagram is optional below 768px.
- Breadcrumb wraps and remains text.
- Never require horizontal panning.
- Render useful text before decorative SVG.

## Accessibility

- One keyboard path through controls.
- Nodes are headings/list items, not an SVG-only interface.
- SVG is `aria-hidden` when it duplicates list content.
- State changes are announced politely.
- Every level has an explicit label and help text.
- Counts and availability do not rely on color.

## Where to use it

- Beneficiary-list synthetic demo
- “Who handles this?” actor hierarchy
- Registration review ownership
- Correction jurisdiction explanation

Do not reuse it as a decorative India map on the homepage.

## Acceptance criteria

- No geospatial dependency or asset appears in package/config/network tests.
- All labels and counts are fictional.
- The hierarchy exactly preserves State→District→Sub-District→Block→Village.
- Full task works in list-only mode.
- No beneficiary-level row can be opened.
- The visual remains under a small static asset/JS budget and does not block text rendering.
