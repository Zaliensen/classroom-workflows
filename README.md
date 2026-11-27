# Classroom workflows — Zachary Halaby

I design classroom software around the way students participate and the decisions teachers need to make. This collection shows adaptable tasks, explicit progression, usable feedback and careful treatment of learning evidence.

**Creator and classroom workflow designer: Zachary Halaby.** Developed and iterated with AI coding assistance. My portfolio emphasizes the classroom needs, interaction choices, adaptations and iteration behind the tools. See each project for retained source, reconstruction details and validation.

Classroom activities are designed for Smartboard touch interaction; keyboard controls are an unused backup. Public demos use fictional content and software checks are recorded separately from real-device classroom validation.

## Review the work in five minutes

1. Read the [workflow case brief](CASE_STUDY.md): the user decision, data definitions, tradeoffs, verification and proposed rollout.
2. [Try the evidence demonstration](https://zaliensen.github.io/demos/lesson-evidence-workflow/index.html): compare a retry, an access adaptation and an answer cue.
3. Inspect [World Food Truck](projects/world-food-truck/README.md) for guided task sequencing, then [reproduce the synthetic operational report](projects/classroom-data-reports/README.md). The [portfolio](https://zaliensen.github.io/) follows the same three-case reading path.

The collection demonstrates workflow design, data interpretation and technical investigation. Its public examples do not claim production deployments or measured classroom outcomes.

## Selected implementations

- [Accessible Storybook Generator and Theater](projects/storybook-theater/README.md) — **work in progress**: carry supported story choices into a structured book and synchronized playback; includes a local review mode and the recovered React application source.
- [Lesson Evidence Workflow](projects/lesson-evidence-workflow/README.md): preserve first responses and distinguish access support from answer help.
- [World Plate](projects/world-plate/README.md): follow a restaurant workflow from recipes and prices to customer service.
- [World Food Truck](projects/world-food-truck/README.md): turn a planning activity into an ordered setup, review and delivery flow.
- [World Literacy Board](projects/world-literacy-board/README.md): adapt tasks and teacher-controlled progression within a configurable game.
- [Animal Habitats](projects/animal-habitats/README.md): inspect how answer-field size, reading and word building change participation.

## Collection

Nine packages provide standalone activity demos, one contains a React application with a local review mode, one contains a reproducible synthetic report, and seven contain documentation or reviewed code references. Shared themes and versions are grouped instead of presented as separate completed applications.

| Project | Treatment | Evidence |
| --- | --- | --- |
| [Classroom Workflow Reporting](projects/classroom-data-reports/README.md) | Reproducible synthetic report | Invented operational data, explicit denominators, missingness and a deterministic Python generator with tests. |
| [Accessible Storybook Generator and Theater](projects/storybook-theater/README.md) | **Work in progress** — original-derived React source with a local review mode | Structured story choices, book composition and shared playback data; original artwork and hosted AI are excluded from the default review experience. |
| [Lesson Evidence Workflow](projects/lesson-evidence-workflow/README.md) | Reduced source-derived demo | First response versus retry; access support versus answer help; unknown observations and condition-aware comparisons. |
| [Animal Habitats](projects/animal-habitats/README.md) | Reduced source-derived demo | Passage, vocabulary and word-building tasks with adjustable answer fields and teacher pacing. |
| [Classroom Reading Studio](projects/classroom-reading-studio/README.md) | Reduced source-derived demo | Printed word inspection, manual scanning and explicit supported completion. |
| [Chicken Life Cycle](projects/chicken-life-cycle/README.md) | Reconstructed demo | Eight stages and six activity types with one-, two- or three-choice participation. |
| [World Plate](projects/world-plate/README.md) | Cleaned original-code demo | Restaurant setup, recipes, prices, customer service and state transitions; original assets replaced. |
| [World Food Truck](projects/world-food-truck/README.md) | Cleaned original-code demo | Choose, learn, plan, decorate, review and deliver across three country configurations. |
| [World Literacy Board](projects/world-literacy-board/README.md) | Cleaned original-code demo | Configurable board-game progress, literacy activities and teacher-controlled turns. |
| [Lunar I Spy](projects/lunar-i-spy/README.md) | Cleaned original-code demo | Hotspots, hints and progress tracking with a newly drawn scene. |
| [Music Literacy Activity](projects/music-literacy-activity/README.md) | Cleaned original-code demo | Teacher-paced music/literacy activities and procedural visual feedback. |
| [Letter and Music Literacy](projects/letter-music-literacy/README.md) | Source reference | Reusable activity builders and evidence controls; reviewed extracts, not the original media-heavy apps. |
| [Teddy Book Adventure](projects/teddy-book-adventure/README.md) | Source reference | Word/spelling, placement and sorting workflow; reviewed generic code only. |
| [Teddy Sequence Party](projects/teddy-sequence-party/README.md) | Source reference | Timed first/next/last activity loop; reviewed generic code only. |
| [Classroom Workflow Case Studies](projects/classroom-workflow-case-studies/README.md) | Documentation | First-answer preservation, support confirmation and comparison conditions. |
| [Country Literacy Quests](projects/country-literacy-quests/README.md) | Source reference collection | One reusable board-quest engine plus separate arcade, detective and compass workflows. |
| [Classroom Engineering Casebook](projects/classroom-engineering-casebook/README.md) | Source reference collection | Pathfinding, dialogue timing, question variety, staged lessons, tracing progression and exact-match checks. |
| [Summer Literacy](projects/summer-literacy/README.md) | Documentation | Task queues and adaptive activity generation; publication would require coordinated capture/logging/media refactoring. |

## Preview and verification

Run `node scripts/verify.mjs` for the collection checks. See [VERIFYING.md](VERIFYING.md) for runtime requirements, the Storybook checks and optional source/portfolio synchronization checks.


Serve this repository with an existing Python installation:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8765/projects/lesson-evidence-workflow/`. No dependency installation is needed for the nine standalone classroom demos. The Storybook Generator is a separate React/Vite package: follow its README for Node installation, local preview and tests. Source-reference packages have no app entry point.

Testing covers selected state transitions, activity generation, scoring, input and link behavior. It does not establish learning outcomes, assistive-device compatibility or production reliability.

## Source and data boundaries

Recovered versions were compared using dated distribution records and code evidence. Source hashes and selected version notes appear in individual packages. A later sent date alone does not establish the latest implementation.

The release contains no original student rosters, responses, signatures, reports or classroom media. Neutral replacements and new illustrations are identified in project notes. Any example values are invented. Original source archives and private recovery material are not part of this repository.

Individual projects retain their attribution and license-status notes. No blanket license or rights to excluded media are asserted.

Primary profile: [Zaliensen](https://github.com/Zaliensen).
