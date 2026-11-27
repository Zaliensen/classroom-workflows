# End-of-year Literacy Adventure

Creator and classroom workflow designer: Zachary Halaby. Developed and iterated with AI coding assistance.

**Related literacy engine with different activity banks.** This version shares exact feedback, event, turn and page-rendering functions with Literacy Chase. It has distinct activity banks and sentence/sequence renderers, so its behavior is documented as a branch of the same broader family.

## Selected version

Latest matching Sent attachment observed in the dated project search: `humpty_last_day_literacy_adventure_v2.html`, sent 2026-06-23 09:32. The selection is one candidate for this workflow; a sent date is evidence of delivery, not a complete development history. The original is retained privately and is not packaged here.

## How the code implements the workflow

| Function or component | Implemented behavior |
| --- | --- |
| `pickMode` | Selects from the current stop's configured activity bank and avoids the previous mode when possible. |
| `renderEditSentence / renderSequence` | Provide editing and ordering activities. |
| `renderStudentPage / renderAllPages` | Build a final page from the original session state. |

## Why this is useful in the portfolio

Explain the classroom task, the response or pacing constraint, and the code decision that changes the experience. Point to the functions above rather than claiming a framework or platform that the project does not use. The evidence supports a discussion of user-focused implementation and state management; it does not establish adoption metrics or learning gains.

## Included and excluded

Documentation only; no second runnable clone or separate repository is created for this character theme. Original learner state, signatures, generated pages and media are excluded.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
