# BW7-003 · Checks for soldered boards

**Status:** done · **Milestone:** 7 Soldered prototype · **Depends on:** [BW7-001](../M7/001-model.md)

## Goal

Typical mistakes are visible before the iron is hot.

## Scope

- Joined nets that should be separate, bare wires over foreign pads, bridges over a distance, missing joints, double holes, wrong pitch, open nets.

**Components.** `src/ruleset.ts`, `src/solder.ts`, `src/model.ts`

## Acceptance criteria

- [x] Each rule has a case that raises it and one that does not.

## Tests

Rule cases.

## Documentation

[Soldered boards](../../SOLDERED_BOARDS.md)

## Result

`joint-missing`, `solder-short`, `bridge-gap`, `bare-contact` and `pin-spacing`, next to the existing rules for double holes and open nets. `solder-short` needs `requiredNets`. Without them only supply and signal rules see a short.
