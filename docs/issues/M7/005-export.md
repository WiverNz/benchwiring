# BW7-005 · Workshop export

**Status:** done · **Milestone:** 7 Soldered prototype · **Depends on:** [BW7-002](../M7/002-sides.md), [BW7-003](../M7/003-checks.md)

## Goal

Everything needed at the soldering bench fits into a few files.

## Scope

- Images of both sides, component list and checklist.

**Components.** `src/Export.tsx`, `src/workshop.ts`

## Acceptance criteria

- [x] Both images show the right side and orientation.
- [x] List and checklist name every part, joint, link and test.

## Tests

Chromium and text tests.

## Documentation

[Soldered boards](../../SOLDERED_BOARDS.md)

## Result

Pictures of both sides as PNG or SVG, CSV list and Markdown checklist, all in the ZIP as well. Wire lengths follow the drawing and include 10 mm for both ends.
