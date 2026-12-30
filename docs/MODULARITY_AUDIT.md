# Bench Wiring modularity audit

Audited on December 30, 2026 at commit `0545c04325ee` using Node 24.13.0 on Windows. This document records the findings and proposes an implementation plan. The findings below describe the original commit. The implementation now covers A, B, the editing and history work in C, and D. The saved-document lifecycle in C and the items in E remain deferred as planned. Run `node --test src/modularity.test.mjs` to check the fixes and module boundaries. All code paths and commands are relative to [tools/bench-wiring](../tools/bench-wiring/).

## Recommendation

Keep Bench Wiring as a single application and retain the current hardware component architecture. The highest priority is to share the rules that translate a physical connection into electrical connections. Different views of the same diagram currently disagree. In one case, the soldering report marks incompatible connectors as `verified`. Start with task A. It can ship independently of any editor changes.

| Task | When to tackle it | Expected outcome |
| --- | --- | --- |
| A. Connection rules | First, as a standalone fix | The analyzer, schematic and soldering report agree on connectivity |
| B. Core dependencies | After A or independently, as a separate refactor | Geometry and contact data are available without loading validation or analysis code |
| C. Document editing | Next time the editor changes | Editing rules can be tested without React, the DOM or a browser |
| D. Pin semantics | When adding support for more controllers | Changing a pin label leaves electrical checks unchanged |
| E. Other module boundaries | When a specific feature needs them | The next prototype can proceed without extra work |

Before implementation, read [AGENTS.md](../AGENTS.md), the [architecture](ARCHITECTURE.md), [invariants](INVARIANTS.md), [decisions](DECISIONS.md), [component architecture](COMPONENT_ARCHITECTURE.md) and [development recipes](DEVELOPMENT_GUIDE.md). Preserve JSON v1, published types and contact IDs, coordinates, the meaning of evidence levels and the If-Match procedure. Test in memory or on isolated copies. Do not write to `diagrams/` or change the current bench state, M11 or measurement records.

## What already works well

- Each of the 143 device types has its own folder, definition, overview and drawing. The browser and Node share the [contract](../tools/bench-wiring/src/components/hardware/shared/contract.ts) and [registry](../tools/bench-wiring/src/components/hardware/registry.ts). Vite loads the [drawings](../tools/bench-wiring/src/components/hardware/faces.ts) separately. Commit `0545c04` added 21 types without changing Canvas, the model, the electrical analyzer or the server.
- [Contract tests](../tools/bench-wiring/src/components/hardware/hardware.test.mjs) check device independence, drawings, translations, published contacts and the ability to read saved diagrams. Their coverage has limits. The check for hardcoded device types scans the top level of `src` and a few entry points, with exceptions for structural types. If the core gains subdirectories, extend the scan to cover them while excluding device modules and tests.
- Step resolution, diagram comparison, soldering plans, measurements and temporary diagrams already have separate modules. Keep the boundary between data and React. The current needs do not justify plugins, separate services, a package per board or a new storage format.

## A. Resolve the connectivity discrepancy

**Confirmed defect.** In [model.ts](../tools/bench-wiring/src/model.ts), `analyze` uses `mated` to check whether a plug fits a jack. Then `connect` joins the center and sleeve separately using `connector.center` and `connector.sleeve`. In [chain.ts](../tools/bench-wiring/src/chain.ts), `drawn` links wire endpoints and ribbon lines but neither resolves the two poles of a DC connector nor rejects incompatible pairs. When tracing through a connector, `chain` also assumes the contact IDs are `+` and `-`. Some devices use `center` and `sleeve`.

The [schematic](../tools/bench-wiring/src/schematic.ts), highlighting, [prototype-to-board comparison](../tools/bench-wiring/src/production.ts) and [soldering plan](../tools/bench-wiring/src/solderPlan.ts), including `intendedNets` and `netReport`, all use `drawn`. The audit reproduced the discrepancy in the schematic and the report. The other workflows still need individual checks.

### Reproduce the original issue or check the fix without a server

Run the following block in PowerShell from `tools/bench-wiring`. It reads an [existing fixture](../tools/bench-wiring/fixtures/screw-terminal-flow.json) and creates a modified copy in memory. The second case deliberately adds a synthetic `verified` flag to test contradictory input.

```powershell
@'
import { readFileSync } from "node:fs"
import { checked } from "./schema.mjs"
import { analyze } from "./src/model.ts"
import { asDrawn } from "./src/electrical.ts"
import { schematic } from "./src/schematic.ts"
import { netReport } from "./src/solderPlan.ts"
const d = checked(JSON.parse(readFileSync("fixtures/screw-terminal-flow.json")))
const { net } = analyze(asDrawn(d))
const sheet = schematic(d, d.wires)
const onSheet = k => [...sheet.nets.values()].find(n => n.contacts.includes(k))?.id
for (const [a,b] of d.requiredNets)
  console.log(a, b, net(a) === net(b), onSheet(a), onSheet(b))
console.log(netReport(d).nets.map(n => n.state))
const mismatch = checked({
  ...d,
  devices: d.devices.map(x => x.id === "supply" ? {...x, type:"dc595"} : x),
  wires: [{...d.wires.find(w => w.id === "mate"), evidence:"verified"}],
  requiredNets: [["supply:plug", "adapter:jack"]]
})
console.log(analyze(mismatch).findings.map(f => f.code))
console.log(netReport(mismatch).nets[0].state)
'@ | node --input-type=module
```

| Case | Observed at the audited commit | Acceptance criterion |
| --- | --- | --- |
| `supply:+` and `soil:VCC` | The analyzer joins them. The schematic shows nets 0 and 3. The report says `open`. | One supply net. The report says `drawn`. |
| `supply:-` and `soil:GND` | The analyzer joins them. The schematic shows nets 1 and 4. The report says `open`. | One return net, separate from the positive supply. The report says `drawn`. |
| RS485 A and B | Each pair connects. Both rows say `drawn`. | Preserve both connections and keep A and B isolated from each other. |
| 5.5 x 2.5 mm plug and 5.5 x 2.1 mm jack | The analyzer reports `barrel-mismatch` and `required-net-open`. The report says `verified`. | Preserve both diagnostics. The report must say `open` even when the wire is marked `verified`. |

Net numbers describe this run only. Tests should compare whether contacts share a net without relying on specific numbers. In [test.mjs](../tools/bench-wiring/test.mjs), `Barrel plugs` checks the analyzer, while `Schematic nets equal the nets of the drawing` uses three other fixtures. Both tests pass at the audited commit.

### Implementation steps for A

1. Add regression tests for the matching and mismatched pairs above. For a matching pair, reverse the wire direction and check both poles in each direction. Verify that the poles stay isolated. Use `dc595` and `dcJackCable25` to cover different contact IDs. Never infer polarity from connector shape.
2. Extract a pure function from `analyze` that takes the wire endpoints and pin definitions and returns the permitted endpoint pairs or a reason for rejection. Use the `connector` fields for DC connectors and retain `ribbonLines` for ribbons. An ordinary wire yields one pair. Preserve the mechanical plug-to-jack link for wire selection while keeping the two poles electrically separate.
3. Call the function from both `analyze` and `drawn`. Keep the wire ID on graph edges for highlighting. In `chain`, read the pole IDs from the contact definition. Check that `intendedNets` preserves every line without introducing extra connection requirements when creating a soldering plan.
4. Keep each view's rules separate. The analyzer accounts for evidence, `asDrawn` represents the intended wiring, the schematic separates series elements for display and multimeter leads must never merge nets. Avoid a single global check for all these modes. Never upgrade evidence automatically.
5. Close the task once the new cases and the checks below pass and wire selection has been visually verified in a temporary diagram. Keep the original fixtures intact.

## B. Break the dependency cycle in the core

A static scan of 547 source files found one group of four modules with cyclic dependencies. The scan covered TS and TSX files in `src` and five server-side MJS files. It followed local value imports and re-exports, excluding type-only imports, dynamic loading and Vite glob imports. The audit found no startup failure.

| Dependency | Reason |
| --- | --- |
| [model.ts](../tools/bench-wiring/src/model.ts) → [guide.ts](../tools/bench-wiring/src/guide.ts), [layout.ts](../tools/bench-wiring/src/layout.ts), [solder.ts](../tools/bench-wiring/src/solder.ts) | Action validation, placement, soldering checks and net analysis |
| guide, layout, solder → model | All three call `model(d)` to resolve a device instance. Layout and solder also use `endpoint`. |
| guide → layout | The `isBase` predicate |
| layout → solder → layout | Layout only needs `inHole` to determine hole occupancy. Soldering checks need geometry. |

**Minimal plan.** Move `model(d)` and `endpoint` into a small contact lookup module whose only runtime dependency is the registry. Preserve support for instance variants and unknown Wokwi devices. Redirect the three imports from model to this module and use `import type` for document types. Move `inHole` to an independent module for wire rules that both layout and solder can import. Keep the existing named exports for other callers. Leave the remaining types and the structure of `analyze` in place for now.

**Acceptance criteria.** No runtime import path leads from guide, layout or solder back to model, or from layout to solder. Resolve relative paths and follow re-exports when checking dependencies. Add a focused check for these boundaries to the existing tests without introducing a separate service. Test placement on BB830 and 3K5V, underside soldering, device variants, Wokwi import and action target references. Identical inputs must produce the same JSON, contacts, placement and warning codes.

## C. Separate editing rules from the UI

[main.tsx](../tools/bench-wiring/src/main.tsx) has 3,865 lines and changed in 24 of the last 50 commits that touched `src`, the server or the data schema. The main concern is how many responsibilities `App` combines. It holds the document and its revision, synchronizes progress, edits wires, manages history and renders the interface. For example, `commit` updates action references, checks previews, calls `confirm`, validates the document and resets progress. To decide which edits to group in history, `record` reads `document.activeElement`.

1. Start with the logic in `commit` and `edit` that prepares a change. A pure function should take the original diagram, the change and the step context. It should return an updated document, an indication that nothing changed, an error or a request for a decision about an incompatible preview. Keep the dialog, translation and retry with an explicit decision in the UI. Reuse [stepLayout.ts](../tools/bench-wiring/src/stepLayout.ts), [guide.ts](../tools/bench-wiring/src/guide.ts) and [outputs.ts](../tools/bench-wiring/src/outputs.ts).
2. Separately extract history transitions from `record` and `historyStep`. Have React indicate whether edits belong to the same typing session. Keep network writes, the saved baseline, revision and progress outside this function. Preserve the separate paths for device names and descriptions, procedure text and completion marks.
3. When the next task involves saving, extract the logic that manages the open document across `install`, loading, saving and handling remote progress marks. Test a late server response after a new edit, a rejected revision and both clean and modified documents. Keep the storage protocol unchanged.

**Acceptance criteria.** Node tests without a DOM must cover declining preview removal without partially applying the change, cleaning up dependent references, keeping step edits local, resetting progress and setting `reviewRequired` after a procedure change, preserving progress when renaming a device and grouping typing into a single undo operation. In a browser, check undo/redo, import, reopening and step navigation on a temporary diagram. Keep a rewrite of [Canvas.tsx](../tools/bench-wiring/src/Canvas.tsx) and any change of state management approach outside this task.

## D. Make GPIO identification independent of display text

This is a risk for future extensions. The audit found no confirmed defect on current controllers. [model.ts](../tools/bench-wiring/src/model.ts) uses `signal.startsWith("GPIO")` for overvoltage checks. [electrical.ts](../tools/bench-wiring/src/electrical.ts), [componentApi.ts](../tools/bench-wiring/src/componentApi.ts), chain and production each extract the number from text independently. In `pinRole`, the code assumes that digits always follow the GPIO prefix. Renaming a signal could change both electrical checks and the display.

- Introduce one way to read a GPIO identifier from a `Pin`. Add an explicit field to the contract for new pins and retain prefix parsing for older definitions. Accept GPIO number 0. Keep `line` for its existing purpose of describing the signal's function.
- Migrate callers to the shared lookup while preserving the API response format, import aliases and existing IDs. Keep board names out of the core. Migrate other protocols and contact types only as needed.
- Test GPIO0, an alternative label, a missing number and a pin with no GPIO function. Changing a label on the same diagram must preserve voltage-level diagnostics, assignment conflicts and pin mappings in the prototype comparison. If the contract changes, update the [component architecture](COMPONENT_ARCHITECTURE.md) and check the generated references.

## E. Work to defer

- **Breadboards.** Commit `fce9478` extended support for boards with external terminals. Layout, model, [Physical.tsx](../tools/bench-wiring/src/Physical.tsx), [wireMove.ts](../tools/bench-wiring/src/wireMove.ts) and [schema.mjs](../tools/bench-wiring/schema.mjs) now distinguish holes from terminals. When adding the next board, extract a shared predicate for whether a contact accepts an inserted pin. On the 3K5V, a terminal must accept a wire without counting as a hole for a component lead. Check soldered boards separately before applying the same restriction.
- **Schema and validation.** Of the same 50 commits, 15 changed both the model and JSON Schema. Check that the fields stay consistent and retain semantic validation. The API's `checked` function combines Ajv and `validate`. Browser import deliberately performs fewer checks. Exercise new settings with the same valid and invalid values in both paths, allowing for this difference.
- **Server.** [server.mjs](../tools/bench-wiring/server.mjs) has 961 lines. Storage and instruments already have separate modules. When expanding the API, extract handlers one route group at a time, starting with catalog reads. Preserve shared request checks, limits, route precedence, revision handling and backups of the current state. No immediate move is necessary.
- **Performance.** App calls `analyze` directly, and `electrical` evaluates both the original and the as-drawn versions. Those two evaluations serve different purposes. Before introducing caching, measure the cost of changing selection, mode and step on a large temporary diagram. This audit did not measure render time.

## Verification and release order

Implement and verify each task separately. A can ship on its own. For B, keep function moves separate from behavioral changes. C and D are independent. Start work on E only when a specific product requirement calls for it. If module boundaries change, update the architecture and invariants in the same change.

At the audited commit, seven contract tests and eight selected tests covering connectivity, schematics and copper cuts passed. Run the following commands from `tools/bench-wiring` to repeat the checks. Add the new tests for A to the name filter or include them in the existing `Barrel plugs` and `Schematic` groups.

```powershell
node --test src/components/hardware/hardware.test.mjs
node --test --test-name-pattern='Barrel plugs|Schematic|Signal chain|Cuts need real|A cut separates exactly' test.mjs src/components/hardware/solder.test.mjs
node check-docs.mjs
```

Run `npm test` after changes to shared logic. For Canvas, import or export changes, follow the [setup instructions](../README.md#verification-and-limits) and run `npm run test:browser`. If the contract changes, run `node authoring-guide.mjs --write`, review the diff and rerun `node check-docs.mjs`. Consult the [regression checklist](REGRESSION_CHECKLIST.md). The audit did not include the full browser suite or physical hardware tests.
