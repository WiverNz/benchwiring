# BW7-007 · Module footprints and header lengths

**Status:** done · **Milestone:** 7 Soldered prototype · **Depends on:** [BW7-001](../M7/001-model.md)

## Goal

More modules of the bench can sit on the board instead of beside it.

## Scope

- Measured header positions for INA260 and other 2.54 mm modules.
- Socket and pin strips with a chosen number of contacts.
- Mounting holes as obstacles.

**Components.** Hardware modules, `src/layout.ts`

## Acceptance criteria

- [x] Every footprint follows a drawing or board file of the maker.
- [x] Part types and contact IDs stay unchanged.

## Tests

Geometry.

## Documentation

[Soldered boards](../../SOLDERED_BOARDS.md)

## Result

`ina260`, `tps63070` and `bq25185` sit by the header of their board files. New contacts repeat nets of the existing ones, no ID changed, and some pads moved by up to 8 units to match the files. `pinHeader` and `socketStrip` take `ways` from 1 to 40. `drills` adds mounting holes to a perfboard or stripboard, and parts or links over any mounting hole are reported. DFRobot modules have no 2.54 mm header and stay beside the board.
