# Accessible Storybook Generator and Theater

**Status: Work in progress — actively developed prototype.** Story wording, choice quality, illustrated theater integration, accessibility validation and performance remain areas of ongoing development. This public edition is a reviewable snapshot of the project.

**Creator and classroom workflow designer: Zachary Halaby.** Designed and iterated with AI coding assistance.

This project explores how a learner can create a story through manageable choices, then experience those choices as a book and a coordinated story presentation. The original React application includes guided story construction, structured book generation, playback controls and experimental alternative input methods.

My contribution centers on the classroom problem, participation options, workflow design and iterative direction of the implementation. This repository provides the code behind that work so reviewers can examine both the approach and its limitations.

## The classroom problem

An open-ended writing prompt asks a learner to manage several tasks at once: invent a character, choose a setting, organize events and communicate a response. The application breaks that process into choices and carries the selected details through a shared story plan. Different presentation and input options explore ways to support participation without making the learner start from a blank page.

The engineering question is how to preserve a learner's choices as the content moves between interfaces. A selected character, setting or action should remain meaningful in the finished story and its playback. The source includes plan repair, validation, book-quality checks and a shared playback adapter to make those transitions inspectable.

## What this release contains

This is an **original-derived source release**, prepared from the recovered working application on November 27, 2026. It includes newer working-copy modules, rather than treating the last historical Git commit as the complete application. It is separate from the smaller Story Studio reconstruction already shown in the portfolio.

The public edition provides a local review experience with fictional content. Its deterministic composition mode is a publication adaptation, not a claim that an AI service generated the displayed prose. The original AI-author integration and theater implementation remain available for code review. The generated artwork library, provider credentials, private work queues, source history, saved outputs and classroom records are excluded.

## Architecture

```mermaid
flowchart LR
    A[Guided choices] --> B[Story plan and blueprint]
    B --> C[Composition and validation]
    C --> D[Structured book pages]
    D --> E[Shared playback adapter]
    E --> F[Book text and controls]
    E --> G[Theater scene timing]
```

- `src/StoryAppExperience.jsx`: the recovered classroom interaction flow.
- `src/storyEngine/`: story plans, blueprints, author prompts, book composition and validation.
- `src/storyPlayback/`: shared page/beat adapters, playback controls, text and animation panels.
- `src/animation/storybook/`: scene direction, choreography, actors, props and timing in the original theater.
- `src/accessibility/` and `src/engagement/`: target sizing, choice presentation and participation settings.
- `server/`: the recovered local-development AI-author broker; it is not a production hosting service.

The original author path tries a hosted broker and supported browser-model options. An unavailable author is reported as an error; the original path does not silently substitute template output. The public local review mode is explicitly separate.

## Run locally

Use Node.js 20.19+ on the 20.x line, or Node.js 22.12 or later. This release was checked with Node.js 24.15.0.

From the repository root:

```sh
cd projects/storybook-theater
npm ci --ignore-scripts
npm test
npm run dev
```

Open the loopback URL printed by Vite, normally `http://127.0.0.1:5173`. Package installation needs an internet connection; the default application review does not need a model service. Follow the start screen, keep the fictional name **Reader**, choose a story route and complete its choices. The finished book uses the existing local composer. Playback presents the active page as text and explicitly identifies the omitted artwork.

```sh
npm run build
npm run preview
```

The optional hosted-author source is for developer inspection. It requires explicit server and client opt-in, credentials supplied only to the server and a running local broker. The default Vite configuration does not install that broker. A static build or GitHub Pages cannot run it, and this release does not deploy it.

## Public-edition changes and checks

- Fixed the demonstration identity to Reader and excluded saved records, logs, environments and original media.
- Replaced the generated-image dependency graph with an explicit media-free adapter and text theater; retained the scene and playback source for inspection.
- Wired the existing deterministic composer into an explicitly labeled local mode. Provider calls and browser-model fallback require separate opt-in.
- Disabled the camera/gaze route in the review interface and removed the entry page's remote PDF script.
- Started narration off and limited enabled narration to voices the browser reports as local. Manual reading remains available if no local voice exists.
- Replaced imported-corpus rule metadata with publication defaults; no source corpus is distributed.
- Added a loopback-only check, a 64 KiB request limit and a fictional-name check to the optional development broker.

`npm test` checks local composition, repeatability, the fixed fictional identity, cancellation, disabled hosted generation and zero fetch calls. It also exercises the recovered author broker and story/animation checks with injected fixtures. These checks do not make live provider requests. Build and browser review results are recorded in `verification.json`.

The production build passes with a large-bundle warning: the retained story experience is approximately 1.81 MB minified (450 kB compressed). Splitting that engine and profiling lower-powered classroom devices remain practical next steps.

## Scope and next iteration

This project supports a discussion of user-centered workflow design, translating choices into structured data, keeping multiple views consistent and investigating failure cases. It does not establish measured learning gains, adoption numbers, compatibility with particular assistive devices or experience deploying Palantir platforms.

The original camera/gaze experiments are retained as research code, not validated access methods. The public review experience does not require a camera or a model-provider account. Original generated artwork is not included, so the public presentation does not reproduce the fully illustrated theater.

The generated wording is a draft. Some combinations still produce awkward choice labels or prose and need editorial review. Passing structural and playback checks does not establish the quality of every theme, the suitability of the content for a particular learner or the effectiveness of the activity.

Before using a hosted author with real learners, the application would need a separately reviewed data flow, deployment controls and classroom evaluation. The broker is intended for local development; the added review guards do not provide production authentication or rate limiting. No public backend is deployed by this release.

No license to excluded artwork or other third-party materials is granted. No blanket license is asserted for this recovered source release.
