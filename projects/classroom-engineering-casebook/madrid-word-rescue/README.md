# Madrid Word Rescue

Creator and classroom workflow designer: Zachary Halaby. Developed and iterated with AI coding assistance.

**Dialogue, passage construction and activity transitions.** The source advances through dialogue, sentence selection, a constructed passage and several canvas mini-games. It has separate scene, input and rendering functions.

## Selected version

Latest matching Sent attachment observed in the dated project search: `Madrid_Wild_Word_Rescue_DIALOGUE_TIMED_EDITION.zip`, sent 2026-07-15 07:42. The selection is one candidate for this workflow; a sent date is evidence of delivery, not a complete development history. The original is retained privately and is not packaged here.

## How the code implements the workflow

| Function or component | Implemented behavior |
| --- | --- |
| `dialogueDelayFor` | Computes a minimum reading delay of 2.5 seconds, increasing with word count. |
| `checkDialogueChoice` | Locks answer controls, shows an explanation, and provides either an explicit retry or a button to build the passage. |
| `startMiniGame / gameLoop` | Separate activity setup from ongoing canvas updates. |

## Why this is useful in the portfolio

Explain the classroom task, the response or pacing constraint, and the code decision that changes the experience. Point to the functions above rather than claiming a framework or platform that the project does not use. The evidence supports a discussion of user-focused implementation and state management; it does not establish adoption metrics or learning gains.

## Included and excluded

The timing helper is retained and tested. The full dialogue, characters, recordings, media, stored records and original application are excluded. A timed reading delay is a design choice, not measured comprehension.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
