# Development guide

Use the [architecture map](ARCHITECTURE.md) and [invariants](INVARIANTS.md) to trace the path you are changing. Hardware devices follow the [component architecture](COMPONENT_ARCHITECTURE.md). Read the actual caller, data transformation and test. Identify what could change in a saved diagram or on screen. Pick one relevant example and a failure case. Small changes need only the affected checks.

## Checks and generation

Run from `tools/bench-wiring` with Node 24. Install locked dependencies with `npm ci` when needed. Use a disposable working copy if installation would disturb another environment.

Enable the [pre-commit hook](../.githooks/pre-commit) once per clone with `git config --local core.hooksPath .githooks` from the repository root. Install dependencies in `tools/bench-wiring` first. The hook reads the staged versions of Markdown files and leaves unstaged edits alone. Changing the [lint configuration](../.markdownlint.json) checks all Markdown in the index.

The hook also sets Git mode `100755` on tracked shell, Python and PowerShell scripts and files in `.githooks/`. It preserves each staged file's contents. From the repository root, run `bash scripts/script-modes.sh` to repeat the CI check or append `--fix` to correct the index. On Windows use Git Bash.

| Command | When to use |
| --- | --- |
| `node --test --test-name-pattern='mounted contacts' test.mjs` | Focus a model change. Substitute fragments from the table below. |
| `npm test` | Run `test.mjs` and the `*.test.mjs` files of the hardware modules when shared logic changes. It imports TypeScript directly and uses local fixtures. |
| `npm run build` | Type-check and build the actual client. Node model tests do not compile the React UI. |
| `npm run lint:md` | Check all tracked and new non-ignored Markdown files with the same rules as the hook and CI. |
| `node check-docs.mjs` | Check generated content, examples, local documentation links, module paths and literal UI keys. |
| `node check-docs.mjs --live` | Also compare advertised methods and the served schema, catalog and guide with the checkout using read-only requests to localhost:8765. Rebuild stale servers first. |

`authoring-guide.mjs` reads the hardware registry, inventory, schema and control data. It generates the catalog section of [the authoring guide](JSON_AUTHORING_GUIDE.md) and [hardware coverage](HARDWARE_COVERAGE.md). Its review hash includes catalog and schema data plus normalized source text of model, layout, controls, outputs, language and step layout. Even formatting can change it. Review affected prose, BB830 formulas, examples and limitations **before** running `node authoring-guide.mjs --write`. Inspect the diff, then run the checks without the write flag. Do not copy generated reference tables into other documents.

Run one `npm run test:browser` at a time. It rebuilds `dist`, and a second run that empties `dist` makes the first fail with `ENOENT ... dist/index.html`.

### Windows

All checks above run natively in Windows with Node 24, from PowerShell or Git Bash. Use a `node_modules` installed by Windows npm. `npm test` skips two tests there: the clean server stop, which is Linux-only, and `Agent guide commands run as printed`, which needs `bash`, `curl` and `jq`. If `bash` on `PATH` is WSL, do not install `jq` in Windows, because the test would then run through WSL. CI on Ubuntu covers both. `npm run browser:install` and `npm run test:browser` work without extra packages.

If `docker` is a wrapper around Docker in WSL, pass relative paths or `/mnt/d/...`, not `D:\...`. Build a test image from the repository root with `docker build -f tools/bench-wiring/Dockerfile -t bench-wiring-test:local .`, then remove it with `docker rmi`.

The checker verifies literal keys and links, not the meaning of prose, dynamic translations or the behavior of HTTP handlers. Use [targeted checks](REGRESSION_CHECKLIST.md) for those. For a browser build, start `npm start` after building, or run `docker compose -f tools/bench-wiring/compose.yml up -d --build` from the repository root. Do not run both on the same port.

## Change recipes

Paths below are relative to the application directory. Test fragments refer to `test.mjs` and, for a single device, to `part.test.mjs` in its module. Update the linked architecture or invariants if the contract changes.

| Change | Implementation and review checklist | Focused verification and documentation |
| --- | --- | --- |
| 1. Add hardware | Create one folder in `src/components/hardware/` and one entry in `src/components/hardware/registry.ts`. Follow [Add a device](COMPONENT_ARCHITECTURE.md#add-a-device). Do not edit Canvas, Library, the electrical engine or `src/messages.ts` for a device. A missing trait belongs in the contract first. Declare a `mount` only with evidence. | `Hardware`, `Every catalog contact`, plus two instances in the browser. Review API capabilities, run `node src/components/hardware/published.mjs --write` and regenerate catalog and coverage. |
| 2. Change pins | Edit `terminals` or `pins` of the module. Contact IDs are saved in diagrams, so add but never rename or remove. Check groups, domains, numeric volts, sources and signal prefixes used in warnings. Trace other effects through `src/layout.ts` and `src/model.ts`. | `Published contacts`, `Every catalog contact`, `breadboard paths`, `Supply compatibility`. Add a negative net assertion and review the standalone pin reference. |
| 3. Improve artwork | Edit only `Face.tsx` or `Panel.tsx` of the module, with the helpers in `src/components/hardware/shared/drawing.tsx`. Position connectors from the pins it receives, never from copied numbers. Moving a contact keeps nets but leaves stored `via` bends behind, so check affected examples. Keep `size` and `artwork` in `part.ts` true. Keep transparent hit areas aligned through rotation and scale. Use self-contained SVG. A change in `shared` affects many parts. | `Photo reference` and `Drawn contacts` plus library thumbnail, canvas, close-up and offline SVG inspection. Update geometry notes if the model changed. |
| 4. Add an interaction | Follow tool state and `pick` in `src/main.tsx`, pointer preview and release in `src/Canvas.tsx`, then `edit` and `commit`. Reuse `src/LiveInput.tsx` where appropriate. Avoid bypassing step scope or history. | Check cancellation, keyboard focus, a single undo, dirty state and both edit scopes. Update [manual workflow](JSON_AUTHORING_GUIDE.md#manual-editing-and-json-round-trips). |
| 5. Route or reconnect | Use `src/wireMove.ts`, `src/Endpoints.tsx` and `moveEndpoint` together. Check both ends, connector type, blocked targets, via trimming, loose devices and inherited confirmations. | `Exact endpoint snaps`, `Manual mounts` and a repeated browser drag. Update routing and photo guidance if behavior changes. |
| 6. Change mounting or resistors | Trace `contacts`, `physicalPins`, `leadPath` and `place` in `src/layout.ts` through `src/Physical.tsx`, Canvas, the resistor face and `src/photo.ts`. Preserve fixed seats, free coordinates and terminal order. | `Independent axial tips`, `mounted contacts`, `OLED occupies`. Try rotating body and board separately. Review formulas and regenerate. |
| 7. Extend JSON | Change types and semantic checks in `src/model.ts` plus `schema.mjs`. Check `src/stepLayout.ts` allowlists, null clearing, `src/current.ts` snapshots, translation enumeration, PATCH and legacy omission. | `Schema and catalog`, `Step layout isolates` and round trips with and without the field. Update native contract and examples, then regenerate. |
| 8. Add an endpoint | Update `server.mjs` route advertisement and dispatch together. Check precedence over legacy slug lookup, method rejection, origin, size, error shape and storage boundary. Put preview behavior in `previews.mjs`. | Test successful and rejected requests in isolation. Update the [endpoint table](ARCHITECTURE.md#validation-and-storage), guide and discovery text. Run the live check. |
| 9. Change persistence | Trace `src/current.ts`, `currentRequest`, `save`, `install` and polling in `src/main.tsx`, then `readState` and atomic writes. Check state-to-procedure evidence conversion, ETags, backups and preview TTL. | `current state flattens`, `Preview survives` and isolated conflict/restore checks. Update recovery instructions and API docs. |
| 10. Add an instrument control or action | Define target, options and mode in `panel.ts` of the instrument module and its text in `help.ts` there. Match its `Panel.tsx` and the replay in `src/Instruments.tsx`, action validation and schema. For readings check `src/outputs.ts`, `src/ResultEditor.tsx` and `src/Expected.tsx`. | `Instrument targets`, `Offline help`, `Step readouts` and `Scope geometry`. Jump directly to a later step. Update examples and regenerate. |
| 11. Localize | Add UI keys in `src/messages.ts` in slot order. Text of one device goes into `texts` of its module. Review `src/i18n.ts` for composed warnings. For diagram text check `src/language.ts`, `src/Translations.tsx` and `patchDiagram` in `previews.mjs`. | `Localized display` and `PATCH preserves`. Check all four interfaces, a fifth data language and legacy strings. Update the guide's localized fields if needed. |
| 12. Change workspace layout | Follow `src/style.css` and `src/main.tsx` through inspector sizing, library, persistent help and `src/Canvas.tsx` resize logic. Preserve manual pan, pointer conversion, keyboard focus and the working area. | Build and inspect wide and reduced CSS viewports in a long translation. Update README controls and the photo helper if selectors change. |
| 13. Change image export | Follow `src/Export.tsx` through the independent snapshot Canvas and root SVG definitions. Keep all visible contacts, labels and evidence in bounds. Check blob image CSP, object URL lifetime, pixel limits and ZIP metadata. | Compare PNG pixels at different zooms, open SVG offline, compare full JSON and inspect clipboard. Update README export guidance and `review-photo.mjs` if JSON navigation changes. |

## Releases

The version lives in `tools/bench-wiring/package.json` and its lock file. `GET /api/info` returns it. Pushes and pull requests run tests, documentation checks and the build without an image. Only a `vX.Y.Z` tag builds, checks and publishes the image as `X.Y.Z` and `latest`.

```sh
bash scripts/release.sh minor --dry-run
bash scripts/release.sh minor
```

On Windows with Git for Windows and Node 24, run the same script from PowerShell with the same options.

```powershell
.\scripts\release.ps1 minor --dry-run
.\scripts\release.ps1 minor
```

If PowerShell blocks scripts, use `powershell -ExecutionPolicy Bypass -File scripts\release.ps1 minor`. `node_modules` contains programs for one system. A checkout shared with WSL needs `npm ci` in `tools/bench-wiring` after each switch. A separate Windows clone avoids that.

The script needs a clean `main` that contains everything on GitHub. It runs the checks, then creates the release commit and the tag locally and prints the push command. `--push` pushes both at once and starts the publication. Run `npm run test:browser` before a release that changes the canvas, import or export. To check the image without publishing, start **Release image** by hand in GitHub Actions.

- `patch` fixes behavior.
- `minor` adds features, parts or optional JSON fields. Files that use them need this version or a newer one.
- `major` is for a change that older diagrams do not survive.
