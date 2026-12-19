# BW5-002 · Headers, splices and test leads

**Status:** done · **Milestone:** 5 Connectors and accessories · **Depends on:** [BW5-001](../M5/001-connector-facts.md)

## Goal

Add the parts missing for the M10 build.

## Scope

- Male pin header strip, lever splice, banana to hook test lead, M16 cable gland as a mechanical part.

**Components.** `src/catalog.ts`, `src/components/hardware/`

## Acceptance criteria

- [x] True scale, sources and two instances checked in the browser.

## Tests

Catalog and browser tests.

## Documentation

Hardware coverage, authoring guide.

## Result

Types `pinHeader`, `leverSplice`, `hookLead` and `cableGland`. All are drawn to the canvas scale. Only the lever splice has documented outer dimensions. The other three outlines are typical values and marked `estimated`. Sources for the test lead disagree on its voltage, so none is stored. Checked with the `Headers, splices` test and two instances of each in the browser.
