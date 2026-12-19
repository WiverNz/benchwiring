# BW3-002 · Show changes on the diagram

**Status:** done · **Milestone:** 3 Comparison and assembly · **Depends on:** [BW3-001](../M3/001-diff-engine.md)

## Goal

See each change where it happens.

## Scope

- Compare with current state from the toolbar. Added, removed and changed items get a shape and a label, not color alone.
- Click a change to focus it with the existing chain focus.

**Components.** `src/Canvas.tsx`, `src/main.tsx`

## Acceptance criteria

- [x] Every listed change can be highlighted.
- [x] Nothing is written.

## Tests

Browser smoke.

## Documentation

README, regression checklist.

## Result

`src/Changes.tsx` lists the changes and `marks` in `src/compare.ts` gives each one a numbered shape. Removed items appear as dashed outlines at their former place. Checked in the browser: every entry highlights exactly one mark inside the canvas, numbers do not overlap, the document stays unchanged and the state route only receives GET.
