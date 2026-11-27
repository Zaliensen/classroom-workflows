# Madrid Arena

Creator and classroom workflow designer: Zachary Halaby. Developed and iterated with AI coding assistance.

**Quiz feedback connected to game progression.** The source connects exploration, quizzes, upgrades and a canvas arena through explicit stages. It is distinct from Madrid Word Rescue's dialogue-and-passage workflow.

## Selected version

Latest matching Sent attachment observed in the dated project search: `START_Madrid_Arena_Challenge_V2.html`, sent 2026-07-20 08:29. The selection is one candidate for this workflow; a sent date is evidence of delivery, not a complete development history. The original is retained privately and is not packaged here.

## How the code implements the workflow

| Function or component | Implemented behavior |
| --- | --- |
| `showStage / completeStage` | Manage progression between the setup, exploration, game and quiz views. |
| `answerQuiz` | Prevents repeated scoring after the quiz is marked answered; incorrect answers disable choices and expose a hint. |
| `renderUpgradeRack / awardUpgrade` | Connect quiz progression to visible upgrades. |

## Why this is useful in the portfolio

Explain the classroom task, the response or pacing constraint, and the code decision that changes the experience. Point to the functions above rather than claiming a framework or platform that the project does not use. The evidence supports a discussion of user-focused implementation and state management; it does not establish adoption metrics or learning gains.

## Included and excluded

Documentation only. The source can also award a lower reward when only one option remains; that behavior must not be described as an independent correct answer. Media, saved state and the full game are excluded.

Static inspection and JavaScript parsing were performed on the recovered source without launching it. Only the generic excerpts identified in the collection's provenance file are runnable here. The original full application has not been runtime-tested in this review. Any future complete public release needs a separate source and media review.

See the [collection README](../README.md) for the runnable excerpt checks and family relationships.
