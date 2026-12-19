# BW2-005 · Coverage of unknowns

**Status:** done · **Milestone:** 2 Electrical rule checking · **Depends on:** [BW2-001](../M2/001-erc-findings.md), [BW2-002](../M2/002-erc-esp32.md), [BW2-003](../M2/003-erc-rs485.md), [BW2-004](../M2/004-erc-pump.md)

## Goal

Make clear what was not checked, so an empty list is not read as safe.

## Scope

- List contacts without voltage, direction or rating data and parts without rules.
- Reviewed exclusions with a reason, stored in the diagram as an optional field.

**Components.** `src/model.ts`, `schema.mjs`, `src/main.tsx`

## Acceptance criteria

- [x] An empty result always shows how much could not be checked.
- [x] An exclusion expires when its contacts change.

## Tests

Node and browser tests.

## Documentation

Invariants, authoring guide.

## Result

`coverage` counts untested links, contacts without data and parts without own rules, and the panel always shows it. `exclusions` is an optional root field. Errors cannot be excluded. Checked with the `Electrical coverage` and `Electrical exclusions` tests and in the browser.
