# Summer literacy: task routing and consistent visual clues

Creator and classroom workflow designer: **Zachary Halaby**. Developed and iterated with AI coding assistance.

This is a source-backed case study of the selected **Week 1 Summer Literacy Smartboard Game v32, no wrong visuals** application. It documents the actual recovered implementation. It is not a restored app or a new generic demonstration, and no original HTML or media is distributed in this package.

## Classroom problem and implemented approach

The application combines country-themed reading and literacy tasks with paired team turns, different response demands, prompts, teacher controls and result reporting. A later set of patches addresses a specific usability problem: a clue picture or caption could accidentally depict a wrong answer or contradict the task.

The final visual-selection layer gathers correct terms, proposes related visuals, rejects captions associated with wrong answers, removes duplicates and limits the visual set. Its task sanitizer also deduplicates distractors and adds a fallback if fewer than two choices remain. This is an implemented attempt to keep the instruction, visual clue and response options consistent; it is not evidence that every generated task was correct in classroom use.

## Source evidence

Selected snapshot: `week1_summer_literacy_smartboard_game_v32_no_wrong_visuals-1.html`, attached to Sent Items on July 10, 2026. SHA-256: `7e9b0049db47d5acb638edbaa1d802552e98f6f05467c589ba750675714899eb`.

| Code area | Implemented behavior | Design implication |
| --- | --- | --- |
| `buildTurnQueue` | Pair team turns around selected activity families | Different groups encounter a planned activity sequence |
| `makeTask` and later task wrappers | Construct choices, sorting, sequencing and other response forms | Task demand can change while a common turn workflow remains |
| `supportTry` | Retain attempts, provide hints and open team help after repeated attempts | A retry is supported activity, not automatically independent success |
| `getEffectiveElapsed`, `getTimedPoints` | Compute time-dependent game points | Timing affects game incentives and must not be interpreted as ability |
| `finishTurn` | Add named response, timing and result fields to in-memory logs | Publishing the original requires a real data-boundary review |
| Final `safeVisuals` and `sanitize` | Filter contradictory/duplicate clue visuals and answer options | Visual consistency is a product-quality concern, not only decoration |

The original contains six script blocks. Static parsing of the untouched source succeeds. In the first script alone, `buildTurnQueue` is declared seven times and `makeTask` six times. Later scripts wrap or replace earlier behavior again. Function order therefore matters; reading one earlier declaration does not establish final runtime behavior.

## Why this package contains documentation

This source connects personalized setup, named logs and CSV export with remote media, speech support and an optional microphone/noise-meter path. Removing a few visible names or images would not establish that every later override respects the same boundary. The complete original was not executed, and no original records, media, names or capture code were copied here.

A source-preserving public edition needs one coordinated integration pass: identify the final active implementations; replace personal setup with fixed fictional participants; remove record exports, microphone access and remote media; then test task generation, hints, turn progression and report semantics across the configured activities. Those changes are outstanding. A rushed alternative interface would obscure the actual engineering work, so this case study preserves the distinction.

## Portfolio use and relationship

Use this to discuss how user feedback can produce a concrete correction: keep helpful visual cues while preventing a clue from pointing toward a wrong option. The layered patch history also supplies an honest refactoring example—make the effective behavior explicit and test the boundary between generation, rendering and logging.

This is distinct from the World Literacy Board Game: the latter uses a board path and landing activities, while this application centers on generated task families, paired turns and result logs. They share subject matter, not a claim of interchangeable code. Keep country variants together within a consolidated classroom-tools repository and list this as documentation until a clean runtime passes review.

No classroom outcomes, deployment scale, accessibility conformance or validated assessment claims are made. The Sent timestamp is the latest matching lead found in the bounded search, not proof that no later version exists elsewhere. A project software license remains to be selected.
