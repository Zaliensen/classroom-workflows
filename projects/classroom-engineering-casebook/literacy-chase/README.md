# End-of-year Literacy Chase

Creator and classroom workflow designer: Zachary Halaby. Developed and iterated with AI coding assistance.

**Rotating response formats within a writing workflow.** The source selects different activities by configured level and turn, then brings the work into a page/signature workflow. It belongs with the related end-of-year literacy family rather than a separate repository for each character theme.

## Selected version

Latest matching Sent attachment observed in the dated project search: `tom_jerry_end_of_year_literacy_chase_clips.html`, sent 2026-06-24 09:15. The selection is one candidate for this workflow; a sent date is evidence of delivery, not a complete development history. The original is retained privately and is not packaged here.

## How the code implements the workflow

| Function or component | Implemented behavior |
| --- | --- |
| `pickMode` | Rotates through level-specific response modes and tries to avoid repeating the previous mode. |
| `renderChunkBuilder / renderWordBuilder` | Break written responses into selectable construction steps. |
| `renderAllPages / exportData` | Generate artifacts from session work in the original application. |

## Why this is useful in the portfolio

Explain the classroom task, the response or pacing constraint, and the code decision that changes the experience. Point to the functions above rather than claiming a framework or platform that the project does not use. The evidence supports a discussion of user-focused implementation and state management; it does not establish adoption metrics or learning gains.

## Included and excluded

The generic mode selector is retained with isolated in-memory state and tested using fictional inputs. Original characters, videos, learner plans, signatures, text responses and export records are excluded.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
