# BW4-001 · Read-only schematic

**Status:** todo · **Milestone:** 4 Schematic view · **Depends on:** None

## Goal

Read the circuit as symbols and nets.

## Scope

- Build symbols from catalog pins and nets from `drawn` in `src/chain.ts`, so both views share identities.
- Place by signal chain, route with `src/tidy.ts` ideas, use labels for rails and grounds.
- Leave out breadboards, posts and plain cables.

**Components.** New `src/Schematic.tsx`, `src/schematic.ts`, `src/main.tsx`

## Acceptance criteria

- [ ] Selecting a part or net selects it in both views.
- [ ] Moving a part on the canvas does not change the schematic.
- [ ] Links that are only drawn look different from verified ones.

## Tests

Node tests for net equality. Browser check with M10.

## Documentation

Architecture, README.
