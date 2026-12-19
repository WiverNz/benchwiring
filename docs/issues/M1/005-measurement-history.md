# BW1-005 · History across revisions

**Status:** done · **Milestone:** 1 Measurement history · **Depends on:** [BW1-001](../M1/001-measurements-manual.md), [BW1-002](../M1/002-measurements-attachments.md), [BW1-003](../M1/003-rigol-import.md)

## Goal

Follow one contact over time, for example 3V3 at startup on board 1 and board 2.

## Scope

- List all records of a diagram, grouped by contact and quantity, including steps that were renamed or removed.
- Open the stored snapshot of a record as an unsaved copy.
- Include records and attachments in the ZIP export.

**Components.** `src/Measurements.tsx`, `src/Export.tsx`, `measurements.mjs`

## Acceptance criteria

- [x] Records of removed steps stay reachable.
- [x] The ZIP holds records, images and the matching snapshots.

## Tests

Browser smoke and ZIP content check.

## Documentation

README export section.

## Result

`threads` in `src/measurements.ts` feeds the history dialog. The stored diagram opens as an unsaved copy and the ZIP holds records, images and snapshots. Checked with the `History groups` test and in the browser by removing the step, reopening its diagram and reading the ZIP back.
