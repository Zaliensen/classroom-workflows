# Validation

Prepared and checked on 2026-11-26.

- Both original ZIPs passed path traversal, absolute-path, symlink, encryption and bounded-size guards. Full ZIP CRC checks reported no bad member. Original archives were preserved.
- Static JavaScript parsing reported no syntax diagnostics in the media-stripped inspection copies: 12 Jungle Book and 15 Mother Hen script blocks. No original application or media was executed/decoded.
- Six retained functions and four constant initializers were re-extracted directly from the original HTML using an installed JavaScript parser. Extraction counts and hashes are recorded in `PROVENANCE.json`.
- `node --test tests.cjs`: seven tests passed. They exercise evidence boundaries, rather than copying a list of implementation assertions.
- Local Chrome/Playwright standalone-file checks cover nine browser behaviors: unknown confirmation, AAC access, preserved first error after correct retry, keyboard activation/interruption exclusion, unknown support, changed conditions, no persistence, narrow layout, and no page errors or attempted network requests.

The new demo screenshot was visually inspected. No dependency installation or network service was needed. The complete original applications, their workbook exports, persistent records, audio/video, microphone paths, real learners and assistive hardware were not tested. These checks do not establish educational effectiveness or accessibility conformance.

## November 27, 2026 follow-up

The seven evidence-rule tests pass unchanged. Only touch-target styling changed: each labelled checkbox row is at least 48 px high. Local touch-enabled Chrome checks verified repeated preset taps, correct-after-retry semantics, whole-row confirmation toggling, changed-condition feedback and a narrow layout. No browser errors, external requests or persistent storage occurred. Browser simulation does not substitute for testing on Smartboard hardware.
