# 3D and Animation Opportunity

**Research/access date:** 2026-08-23 IST  
**Decision:** no 3D.

## Why 3D does not serve this product

The core problems are comprehension, routing, confidence, accessibility, and safe workflow demonstration. A 3D farm, India map, payment pipeline, or cinematic hero would:

- add download, GPU, battery, and startup cost;
- perform poorly on low-end or constrained mobile devices;
- compete with status and next-action content;
- increase motion sensitivity and keyboard/screen-reader disparity;
- imply geographic or operational realism the synthetic product does not have;
- create an official-looking spectacle without improving task success;
- raise maintenance and testing cost.

No evidence in the public-service audit shows that spatial depth is required.

## Explicit exclusions

- WebGL, Three.js, Babylon.js, model viewers, shaders, or canvas scenes
- GLTF/GLB/FBX/OBJ assets
- 3D India, State, district, farm, bank, or payment visualization
- camera movement, scroll-jacked scenes, particle fields, or parallax landscapes
- autoplay loops, video backgrounds, or animated counters presented as live data
- 3D CAPTCHA, Aadhaar, bank card, government building, or document metaphor

## Recommended alternative

Use an original, lightweight 2D synthetic visual language:

- layered service cards;
- simple status timeline;
- prerequisite gate rows;
- actor-to-action connectors;
- administrative hierarchy;
- source/confidence chips;
- small line illustrations or geometric motifs;
- list/table equivalents for every diagram.

No official logo, emblem, portal screenshot, copied farmer artwork, political shape, or branded government palette is required.

## Meaningful motion

Motion may clarify:

- a mock state change;
- a step becoming available;
- expansion of details;
- movement from current blocker to next action;
- insertion of a new audit event;
- transition between hierarchy levels.

Recommended parameters:

- 150–250 ms for local UI transitions;
- opacity/transform only where practical;
- no essential information visible only during motion;
- no continuous decorative loop;
- no cumulative animation delay in a workflow.

## Reduced-motion behavior

When `prefers-reduced-motion: reduce`:

- transitions become immediate or near-immediate;
- no connector drawing, count tween, parallax, or auto-scroll;
- state change is indicated with text and focus/announcement;
- content order and meaning remain identical.

## Performance budget

The research recommendation for the visual layer:

- no 3D runtime dependency;
- no large hero media;
- diagrams rendered with semantic HTML and small CSS/SVG;
- defer nonessential illustrations;
- text and controls usable before decorative assets;
- avoid layout animation and cumulative layout shift;
- test on a 360px viewport and constrained network/CPU profile.

Exact bundle budgets should be set after the application stack is known, but a 3D exception should require a new user-tested rationale.

## Accessibility checks

- Motion does not move focus.
- Screen readers receive final state, not animation narration.
- Color and movement are never the only status cues.
- Animated insertion uses restrained live-region announcements.
- Pause/stop controls are unnecessary because continuous motion is prohibited.
- Diagrams remain understandable with CSS, SVG, and images disabled.

## “Wow” without spectacle

The intended wow factor is:

- instant transformation of a confusing synthetic status into a clear plan;
- visible separation of official fact, inference, and gap;
- responsive text/list and 2D views sharing the same data;
- deterministic state history with safe AI explanation;
- polished multilingual/accessibility behavior.

This is detailed in [23_WOW_FACTOR_PLAN.md](23_WOW_FACTOR_PLAN.md).

## Acceptance criteria

- Dependency/config scan finds no 3D library or model asset.
- No page requires continuous animation.
- Reduced-motion mode preserves all understanding and control.
- First meaningful content is not delayed by illustration.
- Every diagram has a complete semantic alternative.
