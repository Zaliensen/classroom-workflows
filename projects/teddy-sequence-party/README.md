# Teddy Sequence Party — sequence logic reference

Creator and classroom workflow designer: **Zachary Halaby**. Developed and iterated with AI coding assistance.

The recovered application teaches first/next/last through timed routine scenes, prompted selection, review and ordering. Its timeline helpers use 18-second segments, then cycle among three steps during review. A separate task handler changes from touching a demonstrated step to checking or arranging the sequence.

**Package status: inspected source reference, not a restored multimedia application.** This package contains no original episode data, artwork, recordings or music. It retains selected logic and tests with an invented three-step routine.

## Retained source and limitations

`sequence-core.cjs` retains the original `segment`, `currentStep` and `promptFor` function bodies. New wrappers provide explicit synthetic time/phase inputs and reject values outside the demonstration bounds. No original learner/session state is imported.

The source response handler rejects input while paused or after an item has been used, records correctness and highlights the target after an incorrect answer. That attempt record does not itself include a support flag, so this case study makes no independence-scoring claim. A future evaluation would need to distinguish hinted responses from unprompted ones.

This timed sequence workflow differs from Teddy Book Adventure's spelling, word-choice and placement task system. Static comparison found no exact function-body matches between the two reviewed files; they remain distinct workflow references within the classroom collection.

## Version and checks

Reviewed snapshot: `Teddy_Sequence_Party-3.html`, Sent September 25, 2026 at 09:42, the most recent matching Sent attachment found in the reviewed inventory. Original bytes and the exact hash remain private. Sent order alone is not a guarantee of the latest development version across all sources.

With an existing Node.js installation:

```text
node tests/test-core.cjs
```

Tests passed for timeline boundaries, the review cycle, first/next/last prompts and invalid-state rejection. No packages or network access are needed. Only the extracted functions with invented inputs were executed; the original animated lesson, voice timing and learner interaction were not.

Raw voice-bank payloads survive a simple data-URI removal, so this package uses an explicit function allowlist instead. No roster or browser-storage API was found in the reviewed snapshot's static scan. No original media, private paths or records are included here. This is a bounded source review, not a general privacy or accessibility guarantee.

The project offers a concrete discussion of pacing, interruption controls, response context and the difference between observing a correct selection and establishing independent performance. Outcomes are not invented. A software license has not yet been selected; original media rights remain outside this package.
