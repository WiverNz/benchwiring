# BW7-001 · Soldered boards and joints

**Status:** done · **Milestone:** 7 Soldered prototype · **Depends on:** -

## Goal

A perfboard and the Perma-Proto boards exist with the copper of the maker, and only a joint connects a lead.

## Scope

- Generic perfboard with size and hole count, two Perma-Proto sizes from the board files.
- Joints, solder-side wires, bare wires and bridges as optional fields.
- Placement of the existing parts, plus socket strip and PCB terminals.

**Components.** `src/solder.ts`, `src/model.ts`, `src/chain.ts`, `src/layout.ts`, hardware modules, `schema.mjs`

## Acceptance criteria

- [x] Adjacent perfboard holes are not connected. An unsoldered lead is not connected.
- [x] Every Perma-Proto hole has the position and net of the board file.
- [x] Existing diagrams keep their nets, warnings and drawings.

## Tests

Connectivity and geometry without a browser.

## Documentation

[Soldered boards](../../SOLDERED_BOARDS.md)

## Result

`perfboard`, `permaProtoHalf` and `permaProtoFull` with `joints`, `holes`, `socketed`, and `side` and `link` on wires. `terminal508`, `terminal350` and `socketStrip` are new. Holes and nets are compared with the Eagle files in `solder.test.mjs`. Drawings, nets and API of the former types were compared with the previous version.
