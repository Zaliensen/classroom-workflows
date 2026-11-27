# Letter Crew: make response demands explicit

Creator and classroom workflow designer: **Zachary Halaby**. Developed and iterated with AI coding assistance.

## Problem and implemented approach

A classroom activity may need to support simple object selection, word recognition, ordered actions or dragging without treating those as the same task. The selected Letter Crew source turns a configured activity into an explicit sequence of response steps.

At level 1, a drag activity becomes an object-selection step; higher settings retain a destination-based drag. Word activities add a first-letter step at level 3. Multi-object tasks can shorten to one object, and rhythm tasks request one, two or three taps. These are observable interface demands, not a validated assignment of learner ability.

## Source evidence

Selected snapshot: `Letter_Crew_Full_Screen-2.html`, sent October 6, 2026 at 08:35, the most recent matching Sent attachment found in the reviewed inventory. SHA256: `20e0579c6679a95fecd0039030c83c0795a67cd754e24b6ac71a2f0b3091fcae`.

| Code path | Observable design decision | Practical reason |
| --- | --- | --- |
| Later `buildStoryTask` declaration | Translate activity type and configured level into explicit word, object, drag, rhythm or multi-step responses | Make differences in task demand inspectable |
| `step` | Represent each response as a kind, target, prompt and optional extra fields | Keep task construction separate from rendering |
| `score` | Open an adult scoring step with support initially unset | Require an explicit observation instead of assuming support |
| `commit` wrapper | For non-scored activities, retain a teacher observation and clear first/final correctness fields | Separate participation from scored performance |

Missing Music is a related content branch in the same family, with 36 exact function-body matches. Its tasks emphasize letter matching, beginning sounds and story comprehension. One family README covers both branches rather than creating duplicate repositories.

## Adaptation and tradeoff

The workflow connects the instructional activity with adult observation, while making response complexity configurable. That creates flexibility, but a level number alone does not tell a reviewer what happened. Recording the actual task and support is more useful than interpreting every successful tap as equivalent performance.

Selected source functions are preserved in the accompanying letter/music logic reference with invented test inputs. The full multimedia application has not been restored in that package. No deployment, usability or learning-effectiveness result is claimed.

## Version and publication boundary

A different Library copy has later override code and named pending-observation recovery helpers that are absent from this selected Sent snapshot. Those features are not attributed to this version. A sent date establishes when a copy was distributed, not a universal development chronology.

The originals contain learner profiles, rosters, persistent records and embedded media. None is included in this case study. The notes describe the creator's workflow design without publishing student records, artwork or recordings.
