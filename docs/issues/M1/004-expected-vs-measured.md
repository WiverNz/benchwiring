# BW1-004 · Compare expected and measured

**Status:** done · **Milestone:** 1 Measurement history · **Depends on:** [BW1-001](../M1/001-measurements-manual.md), [BW1-003](../M1/003-rigol-import.md)

## Goal

Show the illustrated expectation and the real trace together without mixing them up.

## Scope

- Overlay the expected range of a step on an imported trace with separate line styles and names.
- For a numeric step with `min`, `max` or preview `range`, state whether the reading is inside it.
- Say why when units or power state cannot be compared.

**Components.** `src/Measurements.tsx`, `src/Expected.tsx`, `src/measurements.ts`

## Acceptance criteria

- [x] Expected and measured data keep different labels in every language and in exports.
- [x] A comparison is never stored as a verdict.
- [x] Missing limits give no result instead of a pass.

## Tests

Node tests for limits and units. Browser check of both layers.

## Documentation

Authoring guide result section, invariants.

## Result

`compareReading` and `expectedTrace` in `src/measurements.ts`. Checked with the `Expected limits` and `expected trace` tests and in the browser.

Image export still shows only the diagram, so it contains no measured data that could be mislabeled. Exporting records is part of BW1-005.
