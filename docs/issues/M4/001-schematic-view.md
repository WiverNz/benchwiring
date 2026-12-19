# BW4-001 · Read-only schematic

**Status:** done · **Milestone:** 4 Schematic view · **Depends on:** None

## Goal

Read the circuit as symbols and nets.

## Scope

- Build symbols from catalog pins and nets from `drawn` in `src/chain.ts`, so both views share identities.
- Place by signal chain, route with `src/tidy.ts` ideas, use labels for rails and grounds.
- Leave out breadboards, posts and plain cables.

**Components.** New `src/Schematic.tsx`, `src/schematic.ts`, `src/main.tsx`

## Acceptance criteria

- [x] Selecting a part or net selects it in both views.
- [x] Moving a part on the canvas does not change the schematic.
- [x] Links that are only drawn look different from verified ones.

## Tests

Node tests for net equality. Browser check with M10.

## Documentation

Architecture, README.

## Result

`src/schematic.ts` builds the sheet from `drawn`, `src/Schematic.tsx` shows it. Neighbouring columns are joined by lines, everything else by unique names. A net counts as verified only if every wire and seat on it is. Splices are left out like posts. Checked with the `Schematic` tests, in the browser by selecting parts and nets in both views and moving a part, and by eye with the M10 diagram.
