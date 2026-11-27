# Lesson Evidence Workflow

Creator and classroom workflow designer: **Zachary Halaby**. Developed and iterated with AI coding assistance.

An engineering demonstration of a practical classroom problem: a correct answer after modelling or a retry should not silently replace the first response. Missing observations, access support and interrupted sessions also need distinct meanings.

This small package is **derived from recovered Mother Hen and Jungle Book source**. Six functions and four constant initializers are retained from the actual applications. The interface, scenario fixtures and stricter input guards are new. It is not either full classroom application, and none of their student information or media is included.

## Try it

Open `index.html` in a current desktop browser. There are no dependencies to install, network calls, logins, recording permissions, storage, file imports or exports. Every selectable scenario is invented; there is no field for a learner's identity or real record.

Try **Correct after retry**: the initial response remains incorrect even though the eventual response is correct. Compare **AAC access only** with **Prompted success**. Turn off adult confirmation to see missing evidence remain unknown. Change the choice count from two to four to see the comparison conditions separate.

Keyboard users can Tab between labelled controls and activate the example buttons with Enter or Space. There are no timers or animations. The result explanation is announced through a live region.

## What was recovered

The actual archives were recovered through the authorized ChatGPT Library workflow, then inspected statically. Neither original application was executed.

| Source | Inspected content | Distinct evidence workflow |
| --- | --- | --- |
| Jungle Book Studio, latest animated 2026-11-04 | One 29.1 MB HTML, 12 script blocks | Locked task conditions; initial-answer capture; separate eventual response; reading observations; precision trial history; workbook export |
| Mother Hen, 18-minute Direct Save Fixed | 27.0 MB HTML and a short README, 15 script blocks | Initial/teaching/later/retention/transfer phases; timed support events; explicit confirmation; peer exposure; comparable-condition groups |

The private audit identified 39 exact matching function declarations across the two applications, including shared persistence, summary, workbook and UI helpers. This supports reviewing them as a related application family. The original applications have not been validated end to end. See [the original application case studies](ORIGINAL_CASE_STUDIES.md) for the source-backed findings.

## Retained code and new work

`evidence-core.js` contains these recovered functions:

- Mother Hen: `promptEvents`, `assistanceBeforeInitial`, `answerHelpBeforeInitial`, `independence`, `eligible`.
- Jungle Book: `conditionSignature`, plus its hash initializer.

The original rules distinguish AAC/activation access from answer cues, require explicit support confirmation, keep practice out of initial comparisons, and represent task conditions such as wording, response method and choice count. The demo adapter additionally rejects missing initial outcomes, unknown prompt codes, legacy versions and interrupted records before interpreting a result.

[PROVENANCE.json](PROVENANCE.json) records archive/HTML hashes, script indexes and exact function hashes. It contains no local account path or private records. Functions are copied as code; this UI is a new reconstruction around them. The noncryptographic condition signature is an internal grouping aid, not a security or assessment-equivalence guarantee.

## Privacy, status and verification

All original rosters, profiles, goals, logs, name recordings, photographs, book text, artwork, audio/video, remote URLs and storage/import/export/capture paths are excluded. No real source records were sampled, transformed or fitted to create the demo scenarios.

Seven Node tests cover confirmation, access-versus-answer help, first-versus-eventual outcomes, timing, missingness, interruption/practice and condition changes. Nine local browser checks cover representative paths, keyboard operation, no persistence/network activity and narrow layout. A synthetic screenshot was visually reviewed. See [VALIDATION.md](VALIDATION.md).

The retained classifier is a prototype rule, not a validated measure of learning, disability or mastery. The original full apps contain richer reporting and policy assumptions that were not adopted here. This demo makes no decisions about actual learners and reports no learning gains, adoption metrics or classroom effectiveness.

## Relationship to the collection

This shared-core case study is part of the consolidated classroom-workflows repository. Related lessons are grouped so their shared implementation is visible. Animal Habitats/Chicken and the earlier React Story App should remain separately identified until their source and runtime differences are reviewed; related instructional goals do not prove interchangeable code.

Zachary Halaby has confirmed ownership of the classroom projects and their workflow design. Development and this reduced demonstration were AI-assisted; that credit does not claim sole manual coding or measured classroom outcomes. A project software license remains to be selected. Third-party lesson media are separate from project ownership and remain excluded. Keep the complete original applications in private quarantine. Original archives remain unchanged and private. This reviewed demonstration and its documentation are published in the classroom-workflows collection.

## Touch interaction review — November 27, 2026

The whole labelled checkbox row is now a minimum 48 px high tap target, matching the large preset buttons and selectors. Tapping the label area toggles explicit confirmation without changing the underlying evidence rules. Repeated preset taps remain idempotent; there is no automatic advance or response timer.

All seven evidence-rule tests still pass. A local touch-enabled Chrome check verified preset changes, preserved first-versus-eventual outcomes, tapping the full confirmation row, changed-condition feedback and a narrow layout. No actual Smartboard hardware, classroom outcomes or assistive-device conformance was tested.
