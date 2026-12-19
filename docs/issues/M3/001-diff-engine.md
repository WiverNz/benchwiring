# BW3-001 · Diagram comparison engine

**Status:** done · **Milestone:** 3 Comparison and assembly · **Depends on:** None

## Goal

List what differs between a proposal and the current bench state.

## Scope

- Match devices and wires by ID, then by type and contacts. Report added, removed, moved, remounted, rewired and changed settings.
- Ignore bends and pure canvas position unless asked.
- `POST /api/diagnostics/compare`, read-only.

**Components.** New `src/compare.ts`, `server.mjs`

## Acceptance criteria

- [x] Renamed IDs with the same contacts are not shown as remove plus add.
- [x] The canonical file is only read.

## Tests

Node tests with renamed, moved and rewired parts.

## Documentation

Architecture, authoring guide API.

## Result

`match` and `compare` in `src/compare.ts`. Parts pair by ID and type, then by contacts, then as the only part of a type. Wires pair by contacts before ID. Evidence, colors and handheld meter leads are ignored on purpose. Checked with the `Comparison` tests, which rename every ID of three fixtures, and on an isolated server where the state file kept the same bytes.
