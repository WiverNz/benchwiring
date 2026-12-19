# BW2-004 · Pump driver rules

**Status:** todo · **Milestone:** 2 Electrical rule checking · **Depends on:** [BW2-001](../M2/001-erc-findings.md)

## Goal

Keep the pump safe during boot and wrong supply.

## Scope

- DFR0523 and DFR0457 control without a pull-down, pump supply from the ESP32 or a breadboard, missing common reference, supply outside 5 to 6 V, missing current rating.

**Components.** `src/catalog.ts`, `src/model.ts`

## Acceptance criteria

- [ ] A floating control line is a risk and names the GPIO.
- [ ] No rule suggests powering the pump.

## Tests

Node tests per rule.

## Documentation

Rule table, pump notes.
