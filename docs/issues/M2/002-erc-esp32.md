# BW2-002 · ESP32 pin rules

**Status:** todo · **Milestone:** 2 Electrical rule checking · **Depends on:** [BW2-001](../M2/001-erc-findings.md)

## Goal

Find mistakes that stop the board from booting or damage it.

## Scope

- Two outputs on one net, loads on strapping pins GPIO2, GPIO8 and GPIO9, use of GPIO18/19 with native USB, external supply into 3V3 while USB is connected.
- Pin facts with a link to the Espressif source.

**Components.** `src/catalog.ts`, `src/model.ts`

## Acceptance criteria

- [ ] Each rule has a positive and a negative fixture.
- [ ] A pin whose direction depends on firmware is a risk, not an error.

## Tests

Node tests per rule.

## Documentation

Rule table, ESP32 notes.
