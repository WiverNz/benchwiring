# BW3-001 · Diagram comparison engine

**Status:** todo · **Milestone:** 3 Comparison and assembly · **Depends on:** None

## Goal

List what differs between a proposal and the current bench state.

## Scope

- Match devices and wires by ID, then by type and contacts. Report added, removed, moved, remounted, rewired and changed settings.
- Ignore bends and pure canvas position unless asked.
- `POST /api/diagnostics/compare`, read-only.

**Components.** New `src/compare.ts`, `server.mjs`

## Acceptance criteria

- [ ] Renamed IDs with the same contacts are not shown as remove plus add.
- [ ] The canonical file is only read.

## Tests

Node tests with renamed, moved and rewired parts.

## Documentation

Architecture, authoring guide API.
