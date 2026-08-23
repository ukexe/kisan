# Beneficiary List Audit

**Research/access date:** 2026-08-23 IST  
**Route:** `https://pmkisan.gov.in/Rpt_BeneficiaryStatus_pub.aspx`  
**Boundary:** no selection changed and no report requested; no beneficiary row was accessed.

## Direct observations

- The page heading is “Benificiary List” in the observed DOM.
- It exposes a five-level hierarchy:
  1. State
  2. District
  3. Sub-District
  4. Block
  5. Village
- The final action is “Get Report.”
- State shows a 37-option list in the initial state.
- District, Sub-District, Block, and Village selects exist but have no accessible names in the observed accessibility tree.
- No authentication is visible before the report request.

Because the report was not requested, its columns, row count, names, identifiers, pagination, export, update date, error states, and privacy behavior are all **GAP**.

## Public-service purpose

Official material describes location-wise beneficiary lists as a transparency capability. The initial hierarchy supports that intent, but this audit does not establish that every reported row is current, complete, or appropriate to reproduce.

## UX findings

### Cascading-select burden

- Users must understand administrative geography.
- Each selection likely controls the next list, but loading and empty behavior were not observed.
- Losing a selection can force a full restart.
- No breadcrumb or current path summary is visible initially.
- “Sub-District” and “Block” may be unfamiliar or vary by State.

### Accessibility burden

- Four dependent selects are unnamed in the accessibility snapshot.
- The hierarchy relationship is not conveyed as a step sequence.
- A user cannot infer why a control is disabled/unpopulated from its accessible name.
- Any resulting report would require semantic headers, captions, sorting/pagination announcements, and responsive alternatives; these are unobserved.

### Privacy and replication risk

The redesign must not:

- request the official report;
- reproduce beneficiary rows;
- use real names, villages, registration details, or payment data;
- scrape or cache the list;
- infer inclusion, exclusion, eligibility, or payment from public list presence;
- create a realistic public-search feature that could be mistaken for official data.

## Redesign purpose

Demonstrate the **hierarchy and transparency interaction**, not actual beneficiaries.

### Synthetic hierarchy

Use obviously fictional labels:

`SYNTH-STATE-A → SYNTH-DISTRICT-A1 → SYNTH-SUBDISTRICT-A1 → SYNTH-BLOCK-A1 → SYNTH-VILLAGE-A1`

Synthetic outputs may include:

- fictional aggregate beneficiary count;
- fictional “updated for demo” date;
- fictional coverage/completeness state;
- link to a synthetic methodology note;
- no person-level rows.

Counts should be rounded or clearly artificial and always labeled `SYNTHETIC DEMO DATA`.

## Recommended interaction

1. Explain what the official list concept is.
2. Show a text breadcrumb for the current fictional path.
3. Let the user move one level at a time.
4. Keep prior levels editable.
5. Announce loading/empty mock states.
6. Show an aggregate summary at Village level.
7. Offer a semantic list/table of the same hierarchy.
8. Provide “Start over” without page reload.

## Visual option

Use a lightweight original 2D hierarchy:

- simple rectangles/circles connected with CSS or SVG lines;
- no geographic shape;
- no tile server;
- no boundary polygon;
- no coordinate;
- no location permission;
- no political color coding;
- no implication of accurate scale or adjacency.

The list/table equivalent is the source of truth. The diagram is a secondary aid. See [12_MAP_OPPORTUNITY.md](12_MAP_OPPORTUNITY.md).

## Mobile behavior

- One level per expandable section.
- Current breadcrumb remains readable and wraps.
- Aggregate summary appears before optional diagram.
- Diagram becomes a vertical step list under 768px.
- Preserve selection state during back navigation.
- No horizontal table is required; use labeled key/value rows.

## Accessibility requirements

- Each select has an explicit label, description, and current selection.
- Use a fieldset/legend or ordered step structure.
- Announce when the next level becomes available.
- Disabled controls explain the prerequisite.
- Diagram nodes are not focusable duplicates; one semantic list represents the path.
- Counts include text labels, not color-only encoding.
- Empty state says whether the fictional data is absent or a mock service failed.

## Error states

- Synthetic hierarchy unavailable
- No fictional child locations
- Stale fixture version
- Invalid path combination
- Reset required
- Attempted real place/beneficiary input
- Attempted report/export request

The last two return a safety message and offer the fictional hierarchy.

## Acceptance criteria

- State→District→Sub-District→Block→Village order matches the observed public form.
- No official report request occurs in tests, demo, or runtime.
- No real administrative names, map tiles, boundaries, or beneficiary rows ship in fixtures.
- Every visual node has a list/table equivalent.
- Keyboard and screen-reader users can complete the synthetic drilldown.
- The page states that presence/absence in the demo says nothing about real eligibility or payment.
