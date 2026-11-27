# Literacy Team Challenge

Creator and classroom workflow designer: Zachary Halaby. Developed and iterated with AI coding assistance.

**Multiple response modes with explicit tracing completion.** The source combines team turns, question history, choice, placement, tracing and coloring. Its later tracing version separates drawing, completion and continuing.

## Selected version

Latest matching Sent attachment observed in the dated project search: `japan_literacy_team_activity_v2_trace_continue.html`, sent 2026-07-14 12:57. The selection is one candidate for this workflow; a sent date is evidence of delivery, not a complete development history. The original is retained privately and is not packaged here.

## How the code implements the workflow

| Function or component | Implemented behavior |
| --- | --- |
| `pickQuestion` | Uses per-participant question history and a recent-question list to reduce repetition. |
| `renderTrace` | Enables Finish Tracing after a drawing movement; a separate Continue button advances after completion. |
| `renderChoices / renderDrag / renderColor` | Implement different response formats within the same activity shell. |

## Why this is useful in the portfolio

Explain the classroom task, the response or pacing constraint, and the code decision that changes the experience. Point to the functions above rather than claiming a framework or platform that the project does not use. The evidence supports a discussion of user-focused implementation and state management; it does not establish adoption metrics or learning gains.

## Included and excluded

Documentation only. Learner names, question-history records, remote media and the full app are excluded. Any drawing movement can unlock completion; the source does not verify letter shape or handwriting accuracy.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
