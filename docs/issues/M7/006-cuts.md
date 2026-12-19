# BW7-006 · Cut copper and more boards

**Status:** done · **Milestone:** 7 Soldered prototype · **Depends on:** [BW7-001](../M7/001-model.md), [BW7-002](../M7/002-sides.md)

## Goal

Boards that need a cut or have another layout can be planned as well.

## Scope

- Cut of a Perma-Proto strip or rail between two holes.
- Stripboard.
- Quarter-size, mint tin and Pi HAT versions of the Perma-Proto.

**Components.** `src/solder.ts`, hardware modules

## Acceptance criteria

- [x] A cut separates exactly the two sides and is visible on both sides.
- [x] Each board follows a document of its maker.

## Tests

Connectivity and geometry.

## Documentation

[Soldered boards](../../SOLDERED_BOARDS.md)

## Result

`cuts` on a soldered board, split in `src/copper.ts` for nets and drawing alike, with the **Cut copper** tool on both sides. `stripboard` follows the BusBoard ST1, `permaProtoQuarter`, `permaProtoMint`, `permaProtoSmall` and `permaProtoHat` the Adafruit board files. Copper that branches, such as the supply nets of the HAT, cannot be cut in the plan. The strip width of stripboard is typical, no maker document states it.
