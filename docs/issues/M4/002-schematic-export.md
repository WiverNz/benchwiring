# BW4-002 · Schematic export

**Status:** done · **Milestone:** 4 Schematic view · **Depends on:** [BW4-001](../M4/001-schematic-view.md)

## Goal

Put the schematic into documentation.

## Scope

- SVG and PNG through the existing export dialog.

**Components.** `src/Export.tsx`

## Acceptance criteria

- [x] The file opens offline and keeps all labels.

## Tests

Browser smoke.

## Documentation

README.

## Result

**Content** in the export dialog selects the view, and the ZIP holds both pictures. Files use fixed colors and no page styles. Checked in an offline browser context: every label is present and inside the picture, and the PNG has twice the SVG size.
