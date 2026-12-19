# BW7-004 · Proposal from a breadboard

**Status:** done · **Milestone:** 7 Soldered prototype · **Depends on:** [BW7-001](../M7/001-model.md), [BW7-003](../M7/003-checks.md)

## Goal

A breadboard diagram becomes a starting point for a soldered board with the same intended nets.

## Scope

- New unsaved diagram with required nets and unplaced parts.
- Comparison of nets and both drawings side by side.
- The same through the API.

**Components.** `src/solder.ts`, `src/SolderCompare.tsx`, `server.mjs`

## Acceptance criteria

- [x] No joint, hole or route is invented.
- [x] The source diagram and the bench state stay unchanged.

## Tests

Net comparison, isolated HTTP test, Chromium.

## Documentation

[Soldered boards](../../SOLDERED_BOARDS.md)

## Result

`solderProposal` and `netReport` in `src/solderPlan.ts`, `POST /api/solder-plan` and `POST /api/diagnostics/solder`. Tried read-only with copies of the recorded bench and the M10 guide.
