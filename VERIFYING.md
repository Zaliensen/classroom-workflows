# Verify the public collection

From the repository root, with **Node.js 24** and **Python 3.12 or newer** available:

```sh
node scripts/verify.mjs
```

The collection command uses Node built-ins and Python's standard library. It needs no npm or pip installation, API keys, private archives or recovery scripts. It exits nonzero if any test or static check fails. If Python is not on your PATH, select its executable explicitly:

```sh
node scripts/verify.mjs --python /path/to/python3
```

Quote paths containing spaces. The script detects `python3`, `python`, then the Windows `py -3` launcher when no override is supplied. It does not modify project source or the checked-in report; report reproduction happens in a temporary directory.

## What the command covers

| Check | Evidence covered |
| --- | --- |
| Lesson Evidence Workflow | First response versus retry, access support, answer help, unknown evidence, exclusions and changed task conditions |
| Animal Habitats and Classroom Reading Studio | Available answers across tasks and choice levels, retries, supported completion, invalid states and completion locks |
| Chicken Life Cycle | Eight stages, six activity families, three choice settings, explicit placement, incorrect input and fresh state |
| World Plate and World Food Truck | Planning requirements, recipe/delivery progress, duplicate-response protection, accounting or completion transitions and reset behavior in simulated DOM/timers |
| World Literacy Board | Exactly one bonus-turn handoff, pending dice input, settings cancel/reset, stale callbacks and completed-game behavior with controlled timers |
| Letter/Music, Teddy and reference collections | Reviewed task builders, timeline boundaries, pathfinding and other selected generic functions |
| Synthetic classroom report | Unit checks plus fresh fixture, summary and HTML generation compared byte-for-byte with the checked-in artifacts |
| Static structure | Catalog paths and completeness against project folders; literal local HTML/Markdown/CSS links and supported anchors; runtime file existence; standalone and inline classic-script syntax without execution |
| Verification tooling | Negative fixtures confirm that broken links, wrong filename case, stale copies and unexpected mirror files cause failure |

The source manifest is [scripts/runtime-manifest.json](scripts/runtime-manifest.json). The test-command list is explicit in [scripts/verify.mjs](scripts/verify.mjs), so adding a new project does not silently execute arbitrary new scripts. Add its reviewed tests and runtime files deliberately.

Static link checks do not fetch external URLs or interpret dynamically constructed links. DOM simulations are not browser, touch-board or screen-reader tests. Reference-package tests exercise selected functions, not the full original applications. These checks do not establish educational outcomes or production reliability.

## Check the portfolio copies before publishing

With the public portfolio repository checked out beside this repository:

```sh
node scripts/verify.mjs --site ../zaliensen.github.io
```

This adds literal local-link checks across the portfolio and compares the ten manifest-listed classroom demo/report directories against this source collection. Only CRLF-to-LF normalization and the exact HTML documentation-link rewrites listed in the manifest are allowed. All other content must match; missing or extra files fail. It neither copies files nor contacts GitHub. Older portfolio projects maintained outside this collection are covered by the site link pass, not this source-parity comparison. Rendered project notes are also checked for links, not equivalence with Markdown.

Before upload, run that command after updating both checkouts, then preview the changed apps and inspect the intended interaction, keyboard focus, reset and narrow layout. Source parity checks working files, so review the Git diff and publish the corresponding source and website commits together. A separate website revision is not automatically included in this repository's CI.

## Storybook Generator and Theater: separate WIP build

This React/Vite package is intentionally separate from the dependency-free collection command. It remains a work in progress; a successful build is not evidence that every recovered branch has been exercised. From the repository root:

```sh
cd projects/storybook-theater
npm ci --ignore-scripts
npm test
npm run build
```

Installation requires access to the npm registry. Tests use the public local-review code and mocked broker contracts; no hosted provider credentials or calls are needed. Keep hosted mode disabled. See the [package README](projects/storybook-theater/README.md) for the exact review flow, local-only defaults and known limitations. `node_modules` and `dist` stay ignored.

## Continuous integration and release checks

[Collection verification](.github/workflows/verify.yml) runs the aggregate command on pushes to `main`, pull requests and manual dispatch. [Storybook WIP verification](.github/workflows/storybook.yml) separately runs the three npm commands when its project or workflow changes, or on manual dispatch. The workflows have only `contents: read`, do not persist checkout credentials, and do not deploy or publish anything.

After publishing, check **Collection verification** on the exact source commit. If Storybook changed, also check **Storybook WIP verification**; otherwise a path-filtered skip does not represent a fresh Storybook test. Then open the deployed website and check the changed flows and links. Green source CI does not prove that Pages has deployed the matching website commit.

The action revisions were resolved from the official `v7` tags on November 27, 2026 and pinned to full commits. Runtime selection and permissions follow the official [setup-node](https://github.com/actions/setup-node), [setup-python](https://github.com/actions/setup-python), [checkout](https://github.com/actions/checkout) and [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) documentation. Recheck those primary sources when updating a pin or runtime version.
