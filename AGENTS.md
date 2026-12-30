# Bench Wiring

## Writing style

- Never write an em dash (U+2014) or an en dash (U+2013). Use the short ASCII hyphen (-) instead, also in ranges such as `5-30 V` and `a-e`. This applies to code, comments, UI strings, documentation, examples and generated references in every language. Preserve mathematical symbols, identifiers and imported user data.
- Never write curly double quotes (U+201C, U+201D) or German low quotes (U+201E). Use the straight ASCII quote (") instead, escaped as `\"` inside JSON and code strings.

## Markdown

- Follow the repository's `.markdownlint.json` in the editor and on the command line. Use a single space on each side of table pipes, including the separator row (`| --- | --- |`, MD060). Fix every affected row in each file you edit.
- Leave at most one blank line between blocks (MD012). Use descriptive links or angle brackets around URLs (MD034). Keep headings unique across the file (MD024) and omit trailing periods and colons (MD026).
- Run `npm run lint:md` from `tools/bench-wiring` before reporting Markdown changes. For generated tables fix the generator, regenerate the files and run `node check-docs.mjs`.
- Enable the tracked pre-commit hook once per clone with `git config --local core.hooksPath .githooks`. It checks whole staged Markdown files. Review and stage corrections yourself.

## Executable scripts

- Track shell, Python and PowerShell scripts (`*.sh`, `*.py`, `*.ps1`) and Git hooks under `.githooks/` with Git mode `100755`. Windows usually has `core.fileMode=false`. Use `git add --chmod=+x -- PATH` for a new script and check the mode with `git ls-files --stage -- PATH`.
- The pre-commit hook repairs script modes in the index without staging working tree edits. CI runs `bash scripts/script-modes.sh` from the repository root. Use `bash scripts/script-modes.sh --fix` to repair the index manually.

## Development

- Before changing a subsystem, read its [architecture](docs/ARCHITECTURE.md), [invariants](docs/INVARIANTS.md) and [change recipe](docs/DEVELOPMENT_GUIDE.md). Inspect the actual code and tests. Identify affected contracts and regression risks. Consult [decisions](docs/DECISIONS.md) when changing a boundary.
- Extend existing paths. Preserve v1 and existing behavior unless explicitly instructed otherwise. Never replace the canonical bench state during development or tests. Use disposable fixtures.
- Hardware devices are self-contained modules in `tools/bench-wiring/src/components/hardware/<type>/`. Read the [component architecture](docs/COMPONENT_ARCHITECTURE.md) before adding or changing one. Edit only the module, its registry entry and generated references. Do not name a device type in Canvas, Library, the electrical engine or other generic code. Add a trait to the contract instead. Never rename or remove a published type or contact ID.
- Run [focused checks](docs/REGRESSION_CHECKLIST.md) for what changed. Update affected docs, keep schema, catalog and authoring guide aligned, and report any intentional invariant change, compatibility limit or untested risk.
- From `tools/bench-wiring`, review and regenerate affected references with `node authoring-guide.mjs --write` after contract changes. Run `node check-docs.mjs` to verify documentation.
- For canvas, import or export changes, follow the [Node 24 and Chromium setup](README.md#verification-and-limits) and run `npm run test:browser` from `tools/bench-wiring`. Keep `npm test` browser-free. Reuse `clearance-fixture.mjs` and `browser-review.mjs` for isolated checks.

## Disk space

- Watch disk usage. Check `df -h` before a step that writes more than about 500 MB, and `docker system df` before and after image builds.
- When a task ends, delete what it created and no longer needs: working copies, test images and containers, test stores, logs and screenshots. Stop servers it started. Say what was deleted and how much space it freed.
- Regularly remove outdated build output, untagged images of this project and old build cache. Look at the content before deleting anything the task did not create.
- Never delete working data: `diagrams/` and the folder in `DIAGRAMS_DIR`, measurements, the `bench-wiring_previews` volume, `~/.local/share/bench-wiring/state-backups`, `.env` and uncommitted files. Keep `node_modules`, the current `dist`, the image in use, caches needed for the next build and test results that an issue or document refers to.
- Docker and the caches in the home folder are shared with other projects. Remove only what belongs to Bench Wiring, by name or ID. Never run `docker system prune`, `docker volume prune` or an unfiltered `docker builder prune` without the user's approval.

## Roadmap

Planned work is in the [improvement roadmap](docs/ROADMAP_IMPROVEMENTS.md) with one file per task in `docs/issues/`. When asked to continue or pick the next task, run `node check-docs.mjs` in `tools/bench-wiring`. It prints the next open task whose dependencies are done. Read its issue file and the code it names before starting. Keep the status in the issue and in the roadmap table equal, tick a criterion only after verifying it, and set `done` only when all are ticked. A finished change that affects a planned task updates that issue in the same session.

## Wiring and measurement instructions

Use [one wire per action](docs/JSON_AUTHORING_GUIDE.md#reveal-one-wire-at-a-time). Start with the actual bench, group related connections in an unpowered step and name both ends in each card. First mention each new wire ID in `targets` on the action that connects it. This keeps future wires hidden and earlier connections visible.

Before writing wiring or measurement instructions, read [the current bench state](http://localhost:8765/api/state/current) or its local copy at `tools/bench-wiring/diagrams/current-bench-state.json`. Use the recorded layout as the default starting point. An empty state means the wiring is unknown. Author the procedure separately. Only after the user confirms the final wiring and explicitly approves replacement may you update the permanent state with a complete step-free PUT to `/api/state/current` using the GET ETag in `If-Match`. Preserve unrelated wiring, review conflicts and never infer verification from a completed guide.

Write every new diagram with English and Russian translations for all human-readable content, including instructions, actions, warnings, expected results and preview notes. Use language maps such as `{"en":"Power off","ru":"Отключите питание"}`. Keep IDs, settings, endpoints, units and numeric values unchanged. Preserve all translations when editing.

For ad-hoc hardware connections or measurements, follow the [agent guide](docs/AGENT_GUIDE.md), also served at `http://localhost:8765/api/docs/agent-guide`. Discover [the local API](http://localhost:8765/api/info), find parts with `/api/catalog/components` and read contacts, limits and open questions on `/api/catalog/components/{type}`, fetch the schema, then POST `{diagram, step, assembly}` to `/api/proposals`. Fix every reported error, return `preview.browserUrl` and report the open questions and what was not checked. `/api/diagrams` stores a preview without checks. Update an existing preview via PUT or PATCH with its revision in If-Match. Previews expire after 168 hours from creation. For project documentation, reusable procedures or explicit permanent saves, update `tools/bench-wiring/diagrams/<slug>.json` and link to `http://localhost:8765/diagrams/<slug>`. Reuse existing diagrams.

Record a result through `/api/measurements` only when the user or an instrument really produced it. Pass the value, unit, contacts, power state and time exactly as reported, and name the source in `recordedBy`. Never turn an expected value, a check mark or your own calculation into a measurement. See [the recording rules](docs/JSON_AUTHORING_GUIDE.md#record-actual-measurements).

Check exact models and manufacturer pinouts against its module in `tools/bench-wiring/src/components/hardware/` and primary references. Explicitly flag unknown labels, unverified terminals, grounds and real wiring. Include power state, lead destinations, expected readings and stop criteria. Never describe a diagram or completed checklist as proof of physical wiring or safety. Use the [standalone JSON authoring guide](docs/JSON_AUTHORING_GUIDE.md) for the format.
