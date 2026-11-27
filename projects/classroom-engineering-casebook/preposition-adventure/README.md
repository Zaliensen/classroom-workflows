# Preposition Adventure

Creator and classroom workflow designer: Zachary Halaby. Developed and iterated with AI coding assistance.

**Adjustable spatial-language response formats.** The source chooses among recognition, placement, sentence construction, sorting, tracing and explanation activities. It tracks the last selected activity for a participant and the last activity across the session.

## Selected version

Latest matching Sent attachment observed in the dated project search: `riley_preposition_adventure_completed_final_v7.html`, sent 2026-06-09 10:23. The selection is one candidate for this workflow; a sent date is evidence of delivery, not a complete development history. The original is retained privately and is not packaged here.

## How the code implements the workflow

| Function or component | Implemented behavior |
| --- | --- |
| `activityFor` | Uses different activity pools and attempts to avoid both the current participant's last activity and the globally previous one. |
| `prepOptionsForStudent` | Reduces the response set to two choices for one configured level. |
| `enableSimpleDrag / handleDropZone` | Separate input handling from response interpretation. |

## Implementation decisions

`activityFor` balances two histories: the participant’s previous activity and the activity most recently assigned across the session. It first tries to avoid both, then relaxes the session-wide restriction if needed. Separately, `prepOptionsForStudent` can reduce the response set to the target preposition and one distractor. Activity variety and answer-field size are therefore distinct configuration decisions.

## Included and excluded

A mode-routing excerpt is retained with invented participant labels and isolated state. No original names, goal settings, response logs, drawings, media or exports are included. Level labels are configuration values, not validated classifications of ability.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
