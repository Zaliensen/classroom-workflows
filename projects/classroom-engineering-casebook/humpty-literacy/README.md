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

## Implementation decisions

Here the activity pool comes from the current stop and configured level. `pickMode` rotates that pool using the participant and stop indexes, then selects a mode different from the previous one when available. Keeping activity banks in the stop configuration lets this branch vary its editing and sequencing tasks while sharing turn, feedback and page-rendering functions with Literacy Chase.

## Included and excluded

Documentation only; no second runnable clone or separate repository is created for this character theme. Original learner state, signatures, generated pages and media are excluded.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
