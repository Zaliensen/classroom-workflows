# Validation

## Bonus/settings regression: November 27, 2026

From this package, run `node test_game.cjs` (Node built-ins only). The test executes selected public functions with a synthetic DOM and controlled timers; it does not load the private original app. It failed before the change because one bonus advanced from player 1 to player 3, then passed after the fix.

- One bonus awards two points and advances one player after celebration.
- Repeated or stale completion callbacks cannot advance again.
- Dice activation waits while celebration completion is pending.
- Opening settings settles the awarded turn once; canceling settings leaves that next player selected.
- Saving settings clears the pending callback and preserves the reset first player, scores and positions.
- Finished games do not advance; replacing an overlay invalidates its earlier callback.

Six scenarios passed. The source and portfolio runtime are compared by the repository verification command, allowing only the listed documentation-link rewrite and line-ending normalization. Browser observations below are dated separately; no new hardware-accessibility or classroom-outcome claim follows from the timer simulation.

## Initial browser review: November 26, 2026

Checked using installed Chrome in an isolated headless Playwright context, opened as a local file. Only the cleaned review edition was executed.

- 45 country/level/board-length configurations build 24, 32 or 40 spaces.
- Twelve fixed fictional players; no editable identity fields.
- Wrong matching response retains task; correct answer reveals explicit continue.
- Passport repeated activation awards exactly once.
- External video route replaced by offline teacher pause.
- Rapid extra movement blocked while landing is pending.
- Space on a focused native control does not roll dice.
- Arcade distractor cannot equal target; correct card increases round score.
- Sound/music start off; no runtime errors or network requests.

Screenshots were reviewed for desktop layout. Music and I Spy also passed the 390px horizontal-layout check. World Literacy retains its original large-board layout and is not claimed as a mobile-first interface. No external requests or page errors occurred. Static inspection rejected embedded base64 media, remote resource URLs and capture/storage APIs in the whitelisted runtime files. Original input hashes were checked again after preparation.

No real records, original recordings, screen readers, assistive hardware or classroom outcomes were tested. Browser audio playback and full-screen behavior were not exercised.
