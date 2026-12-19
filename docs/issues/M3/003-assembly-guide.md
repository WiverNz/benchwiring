# BW3-003 · Ordered assembly guide

**Status:** done · **Milestone:** 3 Comparison and assembly · **Depends on:** [BW3-001](../M3/001-diff-engine.md), [BW2-001](../M2/001-erc-findings.md)

## Goal

Generate the physical steps to get from the bench to the proposal.

## Scope

- Order by power off, remove, move parts, add parts, grounds, signals, supplies last, then checks from structured findings.
- Create a normal preview with English and Russian text. The author edits it like any guide.

**Components.** New `src/assembly.ts`, `server.mjs`, `src/main.tsx`

## Acceptance criteria

- [x] Applying all steps gives the proposed wiring.
- [x] Supplies are always connected last and no step powers anything.
- [x] The current bench state is never replaced.

## Tests

Node test that replays the steps. Browser smoke.

## Documentation

Authoring guide, invariants.

## Result

`src/assembly.ts` and `POST /api/assembly`. An outside supply that stays in place is also unplugged first and connected last. Wires of one group are listed together, up to four per step. Parts that are not placed yet wait beside the drawing, because steps cannot add parts. Checked by replaying fixed and random changes in the `Assembly` tests, on an isolated server and in the browser.
