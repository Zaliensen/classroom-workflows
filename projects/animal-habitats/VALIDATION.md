# Validation

Checked on 2026-11-26 with Node.js 24.15.0 and the existing local Chrome installation. No original archived application was executed. Only the reviewed clean demo and new test fixtures were run.

`node tests/test-core.cjs` uses Node's standard library and checks all nine tasks at three choice settings: the correct answer remains available, options are unique, an incorrect response does not complete a task, letters advance in order, modeled support remains flagged, and repeated submission after completion is ignored. Invalid levels/word positions and HTML escaping are also checked.

Additional local Playwright checks passed for both packages: choice resizing; showing a model without submitting; manual scan focus and Right Arrow; visible support labeling; fictional turn selection; word inspection; the full nine-activity route; reset; no browser storage writes; narrow layout and larger text; direct `file:` opening. No JavaScript page errors or attempted external requests occurred. Desktop and mobile screenshots were visually inspected; screenshots remain in private review materials.

Static checks found no original identity matches, embedded media data URI, long base64 payload, private absolute path or media file in the clean package. This is a bounded check of these files, not a general de-identification proof.

Limits: only local Chrome was tested; no screen reader, assistive hardware, student session, learning study, full accessibility audit or production deployment was tested. The original media-based experience is not restored.

## November 27, 2026 follow-up

Both 27-combination core suites still pass. `node tests/test-interactions.cjs` adds checks for a reproduced rapid-tap redraw defect, backup focus after a wrong answer, deliberate input after the 300 ms settling interval, and reset clearing the input guard. The guard changes only acceptance timing in the demo shell; the recovered helper functions and lesson data remain unchanged.

Touch-enabled local Chrome checks exercised the complete nine-activity route, model/retry support labeling, repeated taps, teacher-paced Next, reset and larger-text/narrow layouts. No browser errors, external requests or storage writes occurred in the checked routes. Actual Smartboard hardware, multi-user classroom interaction, screen readers and assistive devices were not tested.
