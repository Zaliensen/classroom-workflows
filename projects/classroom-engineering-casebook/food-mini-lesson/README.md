# Food Mini Lesson

Creator and classroom workflow designer: Zachary Halaby. Developed and iterated with AI coding assistance.

**Vocabulary and a multi-select construction task.** The source provides separate Egypt and Spain lesson routes, vocabulary, a passage, checks and a build-a-dish activity. It is an instructional precursor with a different workflow from World Plate and Food Truck.

## Selected version

Latest matching Sent attachment observed in the dated project search: `Egypt_Spain_Food_Mini_Lesson.zip`, sent 2026-07-22 08:48. The selection is one candidate for this workflow; a sent date is evidence of delivery, not a complete development history. The original is retained privately and is not packaged here.

## How the code implements the workflow

| Function or component | Implemented behavior |
| --- | --- |
| `introScreen / vocabScreen / passageScreen` | Render lesson stages from a content object. |
| `toggleIngredient / updatePlate` | Maintain a selected set and update the constructed response. |
| `checkBuild` | Requires every expected ingredient and rejects any selected distractor before showing success. |

## Implementation decisions

The construction task uses a set of selected ingredient indexes rather than a single answer. `toggleIngredient` adds or removes a choice and refreshes the plate. `checkBuild` checks both directions: every required ingredient must be selected, and every selected ingredient must belong. Selecting all options therefore cannot satisfy the task when distractors are present; feedback identifies choices to remove.

## Included and excluded

Documentation only. Original images and source content are excluded. Food and cultural content has not been fact-checked for public teaching use; this note describes the software workflow.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
