# BW8-001 · Equipment preparation for a procedure

**Status:** done · **Milestone:** 8 Equipment preparation · **Depends on:** [BW3-001](../M3/001-diff-engine.md), [BW3-003](../M3/003-assembly-guide.md)

## Goal

Before starting a procedure, a person can see what to collect, which parts the selected bench already records and which instruments and accessories to bring. During a run they can check what they prepared and find the steps that use it.

## Example

The recorded bench has one 10 kΩ resistor. The procedure needs three and uses the same oscilloscope in two steps. The following example assumes the probes are explicitly drawn and the bench record is complete for these items.

| Group | Item | Required | Recorded on bench | To prepare | Used in |
| --- | --- | ---: | ---: | ---: | --- |
| Components | 10 kΩ resistor | 3 | 1 | 2 | Steps 2, 4 |
| Measuring instruments | Oscilloscope | 1 | 0 | 1 | Steps 3, 5 |
| Measuring instruments | Probes for the oscilloscope | 2 | 0 | 2 | Steps 3, 5 |
| Measuring instruments | Multimeter | 1 | 0 | 1 | Step 2 |

The summary counts four rows to prepare. Checking the resistor row means both additional resistors are ready. Expanding it shows the individual component IDs. A recorded part still needs physical inspection. If the multimeter also has two identifiable test leads, add a separate accessory row for them.

## Scope

Deliver a read-only list first (sections 1-4), then add a checklist for each run (section 5). Both stages work with existing v2 diagrams. Keep derived quantities out of the diagram. Preparation never assigns a bench, changes wiring, completes a step, verifies a connection or records a measurement.

## Implementation plan

Paths below are relative to `tools/bench-wiring`.

### 1. Resolve the procedure and bench

Use the same inputs as the operation the person is about to perform.

| Entry point | Procedure | Bench record for quantities |
| --- | --- | --- |
| New run in `src/DocumentPicker.tsx` | Load `GET /api/revisions/{document.head}` for a non-archived procedure with steps. | Prefer the document's bench, then the selected bench, otherwise none. Read `GET /api/benches/{id}/current` for that bench only. |
| Resume or open a run | Load `GET /api/runs/{id}` and its `run.revision`. Follow a superseded run's `next` as the guide does. | Use `run.bench` and load `run.baseline` through the revisions API. A null baseline stays unknown even if the bench now has a record. |
| Unsaved edits in the guide | Calculate a local preview from the edited diagram. | Label the baseline and disable persistence until the saved revision and active run are resolved. |

- Keep the selected bench ID, numeric version and current revision together. Discard late responses when the document, run or bench changes. Clear preview checks on a switch to another bench or procedure.
- Distinguish no selection, `record: null`, an empty recorded drawing and a failed request. None proves the bench is physically empty. Show all requirements, label unknown coverage "Check on bench" and offer retry on errors. Never substitute another bench or a partial draft.
- On resume, compare the live bench pointer with the pinned baseline. If it differs, show "Bench changed" and offer a read-only comparison with the latest record. Keep the saved list and marks tied to the original baseline. Use New run to adopt the latest record.

### 2. Derive requirements across all steps

Add a pure module in `src/preparation.ts` shared by the browser and library. Return stable row keys, group, specification, instance IDs, quantities, uncertainty reasons and step or action IDs. Keep translated labels, display order and canvas coordinates out of identity.

1. Resolve each step independently with `forStep(base, step)` in `src/stepLayout.ts`. This applies added and removed wires, specification overrides and `layout.absent`, including dependent mounts. Exclude devices absent in every step. Keep temporary parts used only in the middle.
2. Visit every action with `actionStep` in `src/guide.ts`, or the step itself when there are no actions. Use `visible` on the resolved layout. An explicit `leads: []` clears inherited leads. Ignore dormant IDs missing from that view. Apply `guideWires` for the first visible connection and navigation only.
3. Distinguish presence from use. Collect use links from the step meter, effective preview device, controls, targets, lead endpoints and wiring or mount changes. A shared device drawn throughout need not be used at every step. Show items with no known use separately and flag ambiguous requirements. Never parse translated prose.
4. Count repeated use of the same device ID and physical specification once. A change from 1 kΩ to 10 kΩ under one ID requires two specifications across the procedure. Changing a meter range does not. Scope local wire IDs to their step and flag uncertain reuse across steps.

#### Instruments and cables

- Extract accessories before calling `physicalView`. It discards handheld meter leads and omits shared procedure leads. Use `probes` on the effective action to recognize meter contacts. Count repeated touches by the same identifiable lead once. Keep simultaneous red and black leads distinct.
- Use module traits and the catalog section to separate instruments, probes, supplies and cables. A probe also has `instrument` and a USB cable can have `feed`. Give each physical item one row and link it to its parent when known. Never count a probe's tip, clip and BNC as three accessories or infer probes from channel capacity.
- Count identifiable jumpers and cable assemblies once. Exclude loose endpoint placeholders and internal conductors. Do not exclude all `plumbing` devices. Add missing traits through the [component contract](../../COMPONENT_ARCHITECTURE.md) and modules. Keep type names out of generic UI code.

#### Generated assembly guides

`src/assembly.ts` retains parked parts and may rename old wires or devices. The final step alone cannot identify removals. Today `library/http.mjs` returns the comparison to the caller but saves only the baseline as `source`. A proposal can have the same source.

- For newly generated guides, capture the mapping of removed, replaced and retained IDs while generating the guide. Store it as revision metadata in the same library transaction as draft creation, outside portable v2 content. Return it on revision reads. Distinguish the generation baseline from the run baseline.
- Only classify proven removals as "To remove". Keep them out of additional quantities. For old guides, imports, changed baselines or edits without a valid mapping, show uncertain items for review. Do not infer removal from position, ID suffix, title, source alone or omission from an ordinary procedure.

### 3. Compare quantities and specifications

- Use `physicalView`, `match` and `compare` from `src/compare.ts` for candidate pairs and changes. Preserve their existing semantics. A comparison can report a replacement as a settings change and can leave interchangeable parts unmatched.
- Check type, part, normalized variant, nominal value, rating, connector, contact count and cable capabilities where applicable. Unknown required attributes need review. Ignore position, label, operating mode and adjustable settings. A remount alone requires no extra unit.
- Allocate compatible ID and contact matches first. Pool remaining interchangeable units by exact specification, even with renamed IDs. Never allocate one bench item to two requirements. For known counts use `max(0, required - reusable)`. When three resistors are required and one interchangeable unit is recorded, show two to prepare without inventing which location it will occupy.
- Show "Recorded on bench" and "To prepare" for components. Keep instruments and supplies in their own sections with the same quantity columns. Show "To remove" separately from preparation totals. Only rows with a known positive quantity to prepare enter the checklist. Unknown coverage shows the full required count and "Check on bench", never a guessed shortfall or a ready state.
- Use `src/equipment.ts` for ownership information only. An owned model gives no guarantee of quantity, location or readiness.

### 4. Release the read-only view

- Place "Preparation" beside New run. Label a resumed list with its specific run and revision, especially when several runs share a document. Fetch details on demand. Opening or closing the panel must leave runs unchanged.
- Show the bench name, revision, summary, catalog thumbnails and expandable rows. In `src/main.tsx`, reuse the panel with "Entire procedure" and "Current step" filters. Navigate to a visible step and action before selecting an instance. Never reveal future wires early or change progress. Keep unassigned items visible in the full list.
- Use the existing English keys and Russian, German and Spanish translations in `src/messages.ts`. Support keyboard navigation, text status labels and narrow screens. Exclude the panel from the guide's capture-phase shortcuts so Space toggles a checkbox and arrows stay in the panel. Keep New run available without preparation.

### 5. Persist readiness per run

Extend `library/store.mjs`, `library/http.mjs` and `src/documents.ts` together. The following API additions are proposed. Existing callers can still start a run without preparation.

| Operation | Contract |
| --- | --- |
| Preview to New run | Keep checks local until submission. Extend `POST /api/runs` with optional preparation data including the expected head, bench ID, bench version, baseline and checked rows. Require the submitted revision to equal the reviewed head. Recalculate and validate the rows inside the start transaction. On mismatch return 412 with no run created. Refresh and review changed rows. |
| Save a check | Add `PUT /api/runs/{id}/preparation` with a row key, expected row details and a boolean. Recompute the row server-side against the pinned revisions. Reject unknown, stale or non-actionable rows. Return the updated run. |
| Read and resume | Include readiness in the run detail response and successful run updates. Store it separately from `marks` with an empty default for existing runs. Keep collection and detail response types consistent. |
| Save a procedure | Extend `carryRuns`. Preserve the historical run. For each successor keep its inherited baseline and transfer checks only for unchanged requirements. Report dropped checks. A separately started run never inherits a prior run's checks. |

- Bind each check to its run, revision and baseline. Compare canonical row details including specification, required and additional counts, instance IDs and allocated bench items before transferring a check. Rebind retained checks to the successor. A language change alone must preserve them.
- Use the existing transaction, event and receipt mechanisms. Extend `request` to preserve HTTP status on errors and accept a reusable `Idempotency-Key` for retries of the identical request. Send the quoted run version in `If-Match` on updates. Advance the run version on a real change without modifying run status, action marks or bench version. Keep completed and superseded checklists read-only.
- In `src/main.tsx`, serialize checklist and progress writes for the same run. Refresh on conflicts and follow `next` on supersession. Compare both run ID and version during polling since a successor may also start at version 1. Discard stale responses and keep the current step on preparation-only updates.
- Count checked rows against actionable rows across the whole procedure, independent of filters. Show unresolved items separately even when there are zero actionable rows. Never report readiness as proof of electrical safety.

## Acceptance criteria

- [x] Preview creates no run. An empty drawing and a missing record have distinct messages and neither establishes physical absence.
- [x] The chosen document, bench and baseline agree with New run or Resume. A changed live bench cannot silently replace a run baseline.
- [x] The example produces the stated quantities. A changed nominal value requires replacement and a moved part is reused.
- [x] Temporary equipment appears once, removal-only parts stay out of preparation totals and ambiguous cases prompt review.
- [x] Instruments, accessories and supplies remain identifiable regardless of bench or ownership status.
- [x] All four UI languages support the full list, step filtering, navigation and starting without completing the checklist.
- [x] Checks survive resume, remain isolated between independent runs and carry to a successor only for unchanged requirements.
- [x] A stale preview creates no run. Retrying an identical start creates no duplicate. Concurrent progress and checklist updates cannot overwrite one another.
- [x] Existing v2 diagrams round-trip unchanged. Tests confirm that bench state, progress, evidence and measurements remain independent.

## Tests

Use Node 24, disposable fixtures and a temporary library. Follow the [regression checklist](../../REGRESSION_CHECKLIST.md).

| Check | Coverage |
| --- | --- |
| `npm test` model cases | Extend `test.mjs` with renamed duplicates, changed values under one ID, missing ratings, remounts, absent supports, temporary devices, action lead overrides, handheld meter leads and one cable with multiple conductors. |
| `npm test` library cases | Extend `library/store.test.mjs` with old database defaults, assembly mapping after reload, stale preview rollback, replay, two runs, conflicting writes, successor chains, a changed live bench and unchanged evidence. Check metadata expiry with disposable drafts. |
| `npm run test:browser` | Extend `library/browser.mjs` using Chromium and the existing isolated fixtures in `clearance-fixture.mjs` and `browser-review.mjs`. Cover rapid bench switches, narrow layouts, all locales, Space and arrows, first-use selection, unchanged guide position and resume after an edit. |
| `npm run lint:md` and `node check-docs.mjs` | Verify documentation, links, status and dependencies. |

## Documentation

Document the workflow in the [README](../../../README.md), the calculation in [architecture](../../ARCHITECTURE.md) and readiness boundaries in [invariants](../../INVARIANTS.md). Describe run API changes and review [decisions](../../DECISIONS.md) before changing persistence. For catalog or schema changes, review the [authoring guide](../../JSON_AUTHORING_GUIDE.md), regenerate references with `node authoring-guide.mjs --write` and inspect the diff.

## Result

The library and guide share the equipment panel. The browser and server use the same calculation. The run API exposes the calculated list, verifies submitted rows and keeps separate readiness checks. Assembly roles are retained for compatible edits. Imported guides without reliable roles can require manual review.

Verified with the Preparation model and library tests, including migration of a disposable SQLite database, and the Chromium library scenario covering all four locales, keyboard navigation, changed baselines, successors and a run without checks. The full Node and Chromium suites passed. No physical equipment was tested.

## Follow-up work

Plan separately after testing the first release with real procedures.

1. Let authors add tools, consumables, optional accessories and explicit alternatives with quantities, step references and English and Russian names. Decide how to store revision-specific extras before extending the editor, API or schema.
2. Add verified stock quantities and shortage reports once inventory tracks individual units or counts.
3. Offer a printable list and a combined list for multiple procedures, distinguishing reusable equipment from consumables.
