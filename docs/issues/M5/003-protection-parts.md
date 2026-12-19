# BW5-003 · Protection parts

**Status:** done · **Milestone:** 5 Connectors and accessories · **Depends on:** [BW5-001](../M5/001-connector-facts.md), [BW2-001](../M2/001-erc-findings.md)

## Goal

Draw and check fuses, TVS diodes and flyback diodes.

## Scope

- Axial diode and TVS with polarity, inline fuse holder with rating.

**Components.** `src/catalog.ts`, `src/components/hardware/`, `src/model.ts`

## Acceptance criteria

- [x] Reversed polarity is found.
- [x] A missing rating is unknown, never assumed.

## Tests

Node and browser tests.

## Documentation

Hardware coverage, rule table.

## Result

Types `diode`, `tvs` and `fuse` with an optional `rating` per device. Rules `protection-reversed`, `rating-exceeded` and `rating-unknown`. Across a load the positive side must be known from the catalog. Clamping, heat, breaking capacity and fuse size against load current are not checked. Checked with the `Protection parts` test and in the browser, including the direction of the schematic symbol.
