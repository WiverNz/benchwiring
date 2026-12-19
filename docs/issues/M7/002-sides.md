# BW7-002 · Component side and solder side

**Status:** done · **Milestone:** 7 Soldered prototype · **Depends on:** [BW7-001](../M7/001-model.md)

## Goal

A person sees and edits both sides without mirroring in the head.

## Scope

- View of one board from either side.
- Make and remove joints, insulated and bare wires and bridges by clicking pads.
- Distinct drawing of leads, pads, joints, wires, bridges and copper.

**Components.** `src/SolderBoard.tsx`, `src/main.tsx`, `src/Canvas.tsx`

## Acceptance criteria

- [x] A hole keeps its name on both sides and is mirrored only in the drawing.
- [x] Every edit can be undone and survives save, reload and export.

## Tests

Chromium.

## Documentation

[Soldered boards](../../SOLDERED_BOARDS.md)

## Result

**Both sides** shows one board from the component or the solder side. Joints, wires and bridges are made by clicks, evidence is set per joint. Checked in Chromium, saved through an isolated server, and exported and imported again.
