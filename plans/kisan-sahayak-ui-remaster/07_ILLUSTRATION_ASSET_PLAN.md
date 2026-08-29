# 07 Illustration Asset Plan

## Decision

Kisan Sahayak will use one coherent, original 2D illustration system: calm civic-product scenes built from simple vector shapes, grounded in contemporary Indian service contexts, and clearly independent from government identity. Illustration must help a person understand a task, status, actor, boundary, or result; it must not be decorative filler.

This plan governs the remaster asset set. It follows [02 Global Design System](./02_GLOBAL_DESIGN_SYSTEM_PLAN.md), [03 Color and Contrast](./03_COLOR_CONTRAST_PLAN.md), [04 Typography](./04_TYPOGRAPHY_PLAN.md), [05 Layout and Responsive](./05_LAYOUT_RESPONSIVE_PLAN.md), [06 Component Redesign](./06_COMPONENT_REDESIGN_PLAN.md), [09 Accessibility](./09_ACCESSIBILITY_PLAN.md), [20 Mobile Remediation](./20_MOBILE_REMEDIATION.md), and [21 Dark Mode Remediation](./21_DARK_MODE_REMEDIATION.md). Motion behavior is defined in [08 Interaction Motion Plan](./08_INTERACTION_MOTION_PLAN.md), route use is prioritized in [24 Interaction Matrix](./24_INTERACTION_MATRIX.md), transfer limits are enforced by [25 Performance Plan](./25_PERFORMANCE_PLAN.md), permanent checks are defined in [26 UI Regression Plan](./26_UI_REGRESSION_PLAN.md), sequencing is owned by [28 Implementation Order](./28_IMPLEMENTATION_ORDER.md), and the coding runbook is [30 Execution Order](./30_EXECUTION_ORDER.md). It extends the earlier [Design System Plan](../kisan-sahayak-transformation/17_DESIGN_SYSTEM_PLAN.md) without changing its trust, safety, system-font, or unofficial-product decisions.

## Current-State Findings

- `ServiceIllustration.tsx` renders ten inline `320 × 230` SVG variants: `welcome`, `payment`, `registration`, `profile`, `grievance`, `documents`, `location`, `help`, `sms`, and `success`.
- Every variant inherits the same sky, sun, cloud, field, and ground scene. This creates visual consistency, but it makes unrelated services look interchangeable and spends markup on scenery that does not explain the task.
- The generic variants are reused in public cards, authenticated service cards, page headers, empty states, payment, profile, registration, and login. Header selection is inferred from title text rather than an explicit asset contract.
- Current illustration CSS contains floating, coin, pin, pencil, pop, and message animations. Several repeat for seconds after load; this is ambient motion rather than a response to a user action.
- `SyntheticGeographyMap.tsx` is route-lazy, but its country-like silhouette and irregular regions can be read as geographic India even though the fixture is fictional. It also bakes names, counts, labels, and trends into SVG `<text>`, duplicating the adjacent list.
- The three flat CSS files `apps/web/src/styles.css`, `apps/web/src/portal.css`, and `apps/web/src/design-system.css` are loaded globally. Illustration rules and legacy map rules therefore affect every route whether or not that route renders art.
- Existing light/dark tokens, system fonts, explicit synthetic labels, route-level React splitting, and decorative/labelled SVG behavior are useful foundations to retain.

## Style Constitution

### Visual language

- Flat 2D vector scenes with clean silhouettes, rounded-but-not-toy-like geometry, restrained line work, and limited depth from overlap rather than gradients or perspective.
- A warm paper/cream ground, deep green structural ink, and stable service-family accents. Status colors remain semantic and are never the only carrier of meaning.
- People are depicted as capable participants: farmers, family helpers, CSC-style service helpers, bank staff, and review-office staff. Vary age, gender presentation, skin tone, clothing color, assistive-device use, and rural/urban context across the set.
- Indian context comes from ordinary service cues—feature phones, paper folders, passbooks, shaded service counters, simple crops, a panchayat/office notice board, and multilingual interface space—not from stereotypes.
- Use the same body construction, stroke family, corner language, lighting direction, and 8 px source grid across all scenes.
- Keep compositions calm. One primary action, one supporting actor/object, and at most one status symbol per scene.

### Prohibited treatment

- No stock illustration, clipart, traced vendor art, emoji enlargement, or mixed illustration packs.
- No national emblem, Ashoka Lion Capital, flag treatment, ministry seal, official PM-KISAN mark, UIDAI mark, bank logo, CSC logo, political boundary, official-looking stamp, or implied endorsement.
- No Aadhaar card replica, Aadhaar number pattern, QR replica, biometric capture screen, realistic bank credential, real phone number, or real beneficiary identity.
- No 3D render, glass orb, clay character, photorealistic device, isometric dashboard, particle field, decorative AI sparkle cloud, or continuously moving scenery.
- No baked text in SVG paths, raster images, or SVG `<text>`. Labels, amounts, statuses, language variants, dates, and references remain semantic HTML so they localize, zoom, reflow, and announce correctly.
- No illustration may promise payment, eligibility, grievance filing, identity verification, or a government-system update.

## Asset Construction Contract

- Author source on a `640 × 460` grid with a stable `320 × 230` view box export where a scene uses the current card ratio. Spot art uses square or `4:3` view boxes.
- Export optimized, route-split inline-SVG React components under the illustration component boundary defined by [28 Implementation Order](./28_IMPLEMENTATION_ORDER.md), with semantic class hooks only where theme tokens are required. Remove editor metadata, hidden layers, masks that can be flattened, and decimal noise. `social-card` remains metadata-only raster art.
- Prefer fills and strokes mapped to CSS custom properties. Light and dark modes share geometry and one file; they do not ship duplicate binaries.
- Do not embed fonts, raster data URIs, JavaScript, external references, animation elements, filters, or IDs that can collide when multiple SVGs render.
- Use HTML/CSS for dynamic bars, progress, numbers, status labels, and text. The SVG supplies context, never the data visualization itself.
- Keep a protected quiet area of 12% around the primary subject so mobile crops do not cut faces, hands, devices, status marks, or interaction targets.
- A route imports only the inline asset component it uses. Do not build a single eager all-assets component or sprite that places the full catalog in the initial JavaScript chunk.
- “Budget” below means maximum compressed incremental transfer attributable to the optimized production asset. Inline SVG counts against the owning JavaScript chunk; metadata-only raster art counts as image transfer.

## Exact Asset Matrix

| Asset name | Type | Purpose | Page / placement | Style composition | Light mode | Dark mode | Mobile treatment | Accessibility contract | Lazy-load rule | Compressed budget |
|---|---|---|---|---|---|---|---|---|---|---:|
| `service-guide` | Hero SVG, `16:11` | Show that a natural-language need becomes a clear service destination | Public hero; reviewer login may use the compact crop | Farmer or family helper with phone, one branching path resolving into a task card; no chatbot avatar | Cream ground, green structure, one warm action accent | Deep surface, lighter green strokes, preserved skin/clothing contrast | Center subject; omit the secondary desk object in the compact container treatment, not through a second file | Meaning is already in hero copy; render decorative with empty alt / `aria-hidden` | Eager only on `/` and `/login`; route-local elsewhere | 15 KiB |
| `payment-status` | Scene SVG, `4:3` | Explain installment state, separate snapshot from outcome, and anchor the ₹2,000 status card | Payments header/status card; Home payment summary | Phone or paper status card, staged path, bank/passbook cue; amount stays in HTML | Payments-orange accent with green completion mark | Raised dark surface and light ink; orange adjusted to AA contrast | Keep card and stage marker; crop background only | Decorative beside complete status text; never encode amount/status only in art | Route-load with `/payments`; eager if above fold | 14 KiB |
| `recovery-route` | Scene SVG, `4:3` | Visualize blocker → responsible actor → offline action → recheck | Recovery hero; public before/after; payment recovery reveal | Two distinct lanes ending at CSC-style help and bank desk, then one recheck node | Green route, profile/payments accents, warning marks | Same topology with high-contrast route and surfaces | Stack the two lanes; preserve causal order | Decorative; adjacent ordered list carries full sequence | Route-load; public below-fold instance deferred | 15 KiB |
| `service-task-board` | Scene SVG, `4:3` | Represent task-first discovery rather than department-first navigation | Home popular services; Services page header | Notice/task board with payment, correction, registration, grievance, and help tiles as shapes only | Service-family accents on paper cards | Muted service fills on raised dark cards | Use compact crop with three representative tiles | Decorative; service names remain HTML | Route-load; defer card art below first visible row | 12 KiB |
| `profile-correction` | Scene SVG, `4:3` | Explain review-before-change and corrected profile details | Profile header/summary; correction flows | Person profile card, before/after field blocks, pencil as supporting object | Profile-purple accent; neutral identity token | Purple adjusted for contrast, light ink | Preserve face and before/after arrow; remove secondary foliage | Decorative beside semantic before/after list | Route-load with `/profile*` | 12 KiB |
| `registration-journey` | Scene SVG, `4:3` | Show the five-part journey and assisted/self-service choice | Registration header and roadmap | Folder moving through five unlabelled checkpoints to a synthetic receipt | Registration-blue with green receipt mark | Lighter blue line and dark raised checkpoints | Checkpoints become vertical; no tiny details | Decorative; HTML progress names every step | Route-load with `/registration*`; status page can reuse | 14 KiB |
| `grievance-case` | Scene SVG, `4:3` | Explain “right next step,” factual evidence, duplicate check, and demo-only receipt | Grievance header, draft helper, history empty state | Citizen and case folder, evidence tiles, duplicate guard, review desk | Grievance accent plus neutral paper | Adjusted grievance accent and high-contrast folder edges | Keep folder and review handoff; hide extra evidence tile | Decorative; no grievance status exists only in art | Route-load with `/grievances` | 14 KiB |
| `coverage-hierarchy` | Diagram SVG plus HTML/CSS comparison bars | Replace the pseudo-geographic map with a truthful administrative hierarchy | Beneficiary page, immediately above list-first drill-down | Nested State → District → Sub-District → Block → Village cards connected vertically; no country silhouette or boundary shapes | Discovery-teal connectors and neutral cards | Light teal connectors and raised dark cards | Always vertical and list-first; SVG support art may collapse to a small header spot | Decorative; hierarchy, counts, suppression, and bars are semantic HTML | Route-load with `/beneficiaries`; support art may defer below first list | 10 KiB |
| `help-source-guide` | Scene SVG, `4:3` | Convey source-dated guidance leading to a related action or contact | Help header; Resources; Contacts | Open guide, date/source tab shapes, route arrow, person/office spot | Help-blue accent on paper | Light help-blue and raised dark paper | Keep guide and route; drop secondary shelf | Decorative; source date/link/status remain HTML | Route-load with `/help*` or `/resources*` | 12 KiB |
| `sms-bridge` | Scene SVG, `4:3` | Show feature phone ↔ safe service context ↔ browser continuity | SMS header, simulator intro, public SMS story | Feature phone and browser panel joined by a bounded message path; no real number or carrier mark | Teal/green inbound, warm outbound | Brighter message outlines on dark surfaces | Phone-first vertical crop; browser panel remains partial but recognizable | Decorative; transport status and messages remain live semantic content | Route-load with `/sms` or `/conversation`; public below-fold deferred | 14 KiB |
| `ekyc-channels` | Scene SVG, `4:3` | Distinguish documented OTP, CSC biometric, and mobile face routes without simulating authentication | eKYC channel panel/header | Three equal channel objects: phone, service counter, mobile-camera outline; one route-gap guard | Profile/help accents, neutral identity token | High-contrast outlines; no glowing face treatment | Three objects stack or become a horizontal icon row | Decorative; route names, limitations, and gap label remain HTML | Route-load with `/ekyc`; below status card may defer | 12 KiB |
| `manage-benefits` | Scene SVG, `4:3` | Frame refund, surrender, revocation, and land-location correction as consequential, reviewable services | Manage Benefits header and service grid | Four document/action tiles around a review checkpoint; no money-transfer promise | Warm attention plus service accents | Muted warm surface with clear warning outline | Show review checkpoint and two representative tiles; HTML keeps all options | Decorative; consequences and choices are text/forms | Route-load with `/manage*` | 12 KiB |
| `document-check` | Spot SVG, `1:1` | Support “what you need,” evidence review, and source-document states | Registration prerequisites, Resources, form review | Two paper sheets, folded corner, checklist; no seals or text lines resembling an ID | Paper white, green check, blue edge | Raised dark paper, light edge, green check | No alternate crop; scale no smaller than 72 px | Usually decorative; meaningful use gets concise alt “Documents ready for review” | Defer when below fold | 6 KiB |
| `success-receipt` | Spot SVG, `1:1` | Confirm a demo request receipt without implying official filing | Flow confirmation, completed registration/profile/grievance/manage states | Open hand with plain receipt token and check; visibly generic, no stamp | Green success with neutral paper | Light green check on raised surface | Preserve receipt/check; avoid confetti | Decorative because receipt reference and filing boundary are HTML | Load only with confirmation state or route chunk | 8 KiB |
| `empty-search` | Spot SVG, `1:1` | Make no-results states calm and recoverable | Services, Help, Beneficiary, Contacts, Resources | Magnifier beside empty task cards and a back/reset arrow | Neutral muted surface with service accent | Raised dark neutral with light outline | 80–112 px, never displaces reset action below fold | Decorative; status region announces no result and recovery action | State-load; may be in owning route chunk | 5 KiB |
| `safety-boundary` | Scene SVG, `4:3` | Explain what the prototype does and does not contact | About Safety, public trust section, boundary panels | User/task inside a clear product boundary; government, bank, identity, and land systems shown outside as generic labelled HTML companions | Green shield/boundary, neutral external nodes | Light boundary line on deep surface | Simplify to boundary + user + one external-node cluster | Decorative; full limitations remain text and lists | Route-load; public below-fold deferred | 10 KiB |
| `source-route-gap` | Spot SVG, `1:1` | Mark an observed broken/unavailable official source without inventing the missing flow | Name correction, eKYC OTP route, Help/Resources route-gap states | Broken path ending at a neutral document edge, then a safe guided detour | Error/warning used sparingly with green detour | Light warning outline and distinct detour | Keep path topology; no tiny document detail | Decorative; date, URL state, and limitation are HTML | Route/state-load | 6 KiB |
| `actor-spots` | Six coordinated mini SVGs, `1:1`: citizen/family helper, CSC-style helper, bank desk, State/local office, grievance desk, reviewer | Make responsibility immediately scannable without logos or uniforms | Recovery cards, contact roles, payment/eKYC/help callouts | Waist-up or desk-level spots using the same bodies and service props; varied people and assistive-device representation | Shared skin/clothing palette and actor-specific prop accent | Token-adjusted surfaces/strokes; same geometry | 40–64 px icon-like crop; do not hide on mobile | Decorative next to explicit actor label; alt is empty | Import only spots present in current result | 10 KiB maximum for any route; 3 KiB each |
| `brand-mark` | Minimal SVG mark, square | Identify Kisan Sahayak without resembling an official emblem | Header, footer, favicon source, loading shell | Abstract open path + leaf/task notch; word “Kisan Sahayak” remains HTML | Deep green with warm notch | Light green with warm notch | Mark-only when the owning named container is compact; name remains available to assistive tech | If linked, accessible name comes from HTML brand text / link label | Eager; immutable cached | 3 KiB |
| `social-card` | `1200 × 630` optimized PNG or JPEG, no text | Provide an original Open Graph preview without loading it in the app | Metadata only | Wide crop derived from `service-guide` plus abstract task route and brand mark; no UI copy baked in | One canonical light composition | No separate dark social asset | Safe central crop for messaging clients | Metadata alt describes “Kisan Sahayak service-guide illustration”; page title supplies copy | Never requested by app runtime | 90 KiB |

## Asset Value and Delivery Stages

Asset value uses **High**, **Medium**, or **Low**. Delivery stages describe sequencing, not quality:

- **Stage 1 — foundation:** style key and first-viewport/canonical-task assets required to establish the system.
- **Stage 2 — route coverage:** route-owned task and state assets added after Stage 1 geometry, safety, and fallback checks pass.
- **Stage 3 — optional distribution:** metadata or secondary supporting art that cannot block a usable route.

| Assets | Value | Delivery stage |
|---|---|---|
| `brand-mark`, `service-guide`, `payment-status`, `recovery-route`, first `actor-spots` | High | Stage 1 |
| `service-task-board`, `profile-correction`, `registration-journey`, `grievance-case`, `coverage-hierarchy`, `help-source-guide`, `sms-bridge`, `ekyc-channels`, `manage-benefits`, `document-check`, `success-receipt`, `empty-search`, `safety-boundary`, `source-route-gap`, remaining `actor-spots` | High for canonical task/safety use; Medium for secondary placements | Stage 2 |
| `social-card` | Low | Stage 3 |

## Beneficiary Presentation Decision

The current fixture does not contain real coordinates, authoritative polygons, or a defensible relationship to the outline of India. Therefore:

1. Remove the geographic-looking India silhouette and selectable pseudo-regions from the remastered beneficiary experience.
2. Make the hierarchy list the default and only primary navigation: State → District → Sub-District → Block → Village.
3. Use breadcrumbs, an “up one level” action, result count, search scoped to the current level, and visible privacy suppression.
4. When two or three same-level nodes are selected for comparison, show bars only for the direct existing catalog count. Do not calculate a percentage, rate, difference, trend, ranking, paid/pending/eKYC value, or any other derived beneficiary metric. Bars use semantic HTML, repeat the printed direct source value, use a common zero baseline, and are not part of the illustration.
5. `coverage-hierarchy` may orient the user, but it may not look geographic, accept pointer selection, duplicate the list, or imply political/administrative boundaries.
6. If a future fixture gains authoritative geometry, it requires a separate data-provenance, cartography, privacy, keyboard, and mobile review. It is not approved by this plan.

## Old-to-New Mapping

| Current asset / behavior | Current main uses | Remaster replacement | Migration rule |
|---|---|---|---|
| `ServiceIllustration kind="welcome"` | Public hero, reviewer login | `service-guide` | Keep only where the scene explains service routing; login uses a compact crop, not a bespoke second style. |
| `kind="payment"` | Home cards, Services cards, Payments, generic headers | `payment-status` or `recovery-route` | Status/snapshot contexts use `payment-status`; blocker-to-action contexts use `recovery-route`. |
| `kind="registration"` | Home/Services cards and registration headers | `registration-journey` | Replace generic paper/person scene with the explicit journey asset. |
| `kind="profile"` | Home/Services, Profile, correction, eKYC headers | `profile-correction` or `ekyc-channels` | Profile/change contexts use `profile-correction`; eKYC uses its three-channel asset. |
| `kind="grievance"` | Home/Services and grievance header | `grievance-case` | Use one case-building scene and actor spots for history/ownership. |
| `kind="documents"` | Registration prerequisite, public comparison, manage-service headers | `document-check`, `recovery-route`, `manage-benefits`, or `success-receipt` | Stop using “documents” as a catch-all. Choose by user goal and state. |
| `kind="location"` | Beneficiary discovery and land-location correction | `coverage-hierarchy` or `manage-benefits` | Never show a geographic map pin for the fictional beneficiary fixture. Land correction remains a reviewed form context. |
| `kind="help"` | Help, Resources, Contacts, fallback headers | `help-source-guide`, `source-route-gap`, or `empty-search` | Separate source guidance, unavailable source, and no-result states. |
| `kind="sms"` | SMS cards and headers | `sms-bridge` | Keep phone-to-browser continuity; remove carrier-like decoration and any real-number appearance. |
| `kind="success"` | Shared success and public trust | `success-receipt` or `safety-boundary` | Receipt completion and trust boundaries become distinct concepts. |
| Shared sun/cloud/field background | Every `ServiceIllustration` variant | Per-asset quiet ground and limited context | Retain palette cohesion, not identical scenery. |
| Title-string-based `headerIllustration()` | Every service page header | Explicit asset key in page metadata | No copy heuristic; each route declares its approved asset. |
| `SyntheticGeographyMap` pseudo-map | Optional beneficiary Map view and visual baseline | List-first hierarchy + HTML comparison bars + `coverage-hierarchy` support art | Retire for current fixture and update tests/baselines accordingly. |
| Illustration float/coin/pin/pencil loops | All mounted matching SVGs | User-triggered state transitions from the motion plan | Static at rest; no ambient repeat. |

## Loading and Delivery Rules

- The public first viewport may eagerly load `brand-mark` and `service-guide` only. All service-card art below the fold is deferred.
- Authenticated route chunks import one principal scene and only the actor/spot assets required by the visible state. Navigating to Payments must not download Grievance, Registration, map, or social art.
- Reserve width, aspect ratio, and minimum height before an external asset loads. Deferred art must not cause content layout shift.
- Text and primary controls render before optional art. A missing, blocked, or slow illustration must leave a complete usable page with no empty bordered panel.
- Prefer immutable hashed production chunks/assets. Do not preload the full catalog; prefetch at most the next high-confidence route after the current route is interactive and only on capable connections.
- Do not load `social-card` through CSS, React imports, or hidden DOM.
- SVG optimization is part of the build acceptance, but no new runtime or animation library is allowed.

## Accessibility and Localization Rules

- Default scene usage is decorative because adjacent HTML communicates the same concept more precisely. Use `aria-hidden="true"` for inline SVG or `alt=""` for `<img>`.
- If art is the only concise orientation cue, give it a short localized accessible name and a nearby long explanation in HTML. Never expose internal SVG layer names.
- No task, actor, order, status, warning, amount, trend, progress, or success exists only in art or color.
- At 200% browser zoom and 400% text zoom, the page may crop or hide decorative background detail, but never semantic content.
- Hindi and Hinglish do not require separate illustrations because text is never baked into assets.
- In forced-colors mode, it is acceptable for decorative fills to flatten. Semantic HTML icons, outlines, status text, and controls must remain visible.
- Faces and hands must not be placed under status chips or mobile crops. Representation review includes gender, age, skin tone, clothing, disability, and avoidance of “helpless beneficiary” framing.

## Production Sequence

1. Complete Stage 1 by approving `service-guide`, `payment-status`, `recovery-route`, one actor spot, and `brand-mark` as the style key.
2. Test that key in light, dark, 320 px, 360 px, 390 px, 1280 px, 200% zoom, reduced motion, and forced colors before drawing the rest.
3. Complete Stage 2 task-family scenes and state spots, then Stage 3 metadata-only social art.
4. Optimize and measure every export against the matrix; reject rather than silently raising a budget.
5. Replace string-derived header selection with an explicit asset manifest during implementation.
6. Remove obsolete generic SVG branches, pseudo-map use, and ambient illustration CSS only after route-by-route replacements and regression baselines are ready.

The beneficiary composition and direct-count truth contract are owned in detail by [16 Beneficiary Discovery Redesign](./16_BENEFICIARY_MAP_REDESIGN.md); this asset plan supplies only its non-geographic support art.

## Acceptance Gate

- [ ] Every named matrix asset exists in one recognizable style and has an explicit route/state owner.
- [ ] No stock/clipart, official emblem, Aadhaar replica, official logo, geographic India map, 3D asset, or baked text is present.
- [ ] Light/dark share geometry and pass contrast/legibility review.
- [ ] Mobile crops preserve the subject and never displace the primary task.
- [ ] The app remains fully usable when every illustration request is blocked.
- [ ] The beneficiary route is list-first with semantic comparison bars and no pseudo-geography.
- [ ] No route exceeds its asset budget or downloads unrelated art.
- [ ] The shared eager `/login` art budget is at most 18 KiB: `brand-mark` at most 3 KiB plus `service-guide` at most 15 KiB.
- [ ] All art is static at rest; any transition follows [08 Interaction Motion Plan](./08_INTERACTION_MOTION_PLAN.md).
- [ ] Accessibility, visual, geometry, and fallback cases are locked by [26 UI Regression Plan](./26_UI_REGRESSION_PLAN.md).
