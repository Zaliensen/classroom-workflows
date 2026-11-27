# Letter Writing Mission

Creator and classroom workflow designer: Zachary Halaby. Developed and iterated with AI coding assistance.

**Scaffolded construction of a personal letter.** The source routes a letter-writing task through different response formats, including pictures, missing words, chunks, punctuation, capitalization and sentence expansion.

## Selected version

Latest matching Sent attachment observed in the dated project search: `super_dad_letter_mission_v5_starfall_celebrations-1.html`, sent 2026-06-17 10:23. The selection is one candidate for this workflow; a sent date is evidence of delivery, not a complete development history. The original is retained privately and is not packaged here.

## How the code implements the workflow

| Function or component | Implemented behavior |
| --- | --- |
| `activityMode` | Uses configured level, stop and turn index to rotate through task formats. |
| `chunkSentence` | Splits a sentence into two manageable text chunks for the activity. |
| `renderLetterPreview / renderFinalLetter` | Separate preview and final letter rendering. |

## Implementation decisions

`activityMode` selects from a configured list using the stop and participant indexes, so the letter-writing sequence can reuse different response formats. `chunkSentence` supplies a smaller construction step by dividing text into two parts. These helpers determine how the response is assembled; the separate preview and final-letter renderers determine how the resulting work is presented.

## Included and excluded

The mode-routing and text-chunk helpers are retained and tested. Personal recipients, learner plans, final letters, signatures and media are excluded. The historical theme is supporting context; the design discussion centers on scaffolding a writing task.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
