# BW5-001 · Connector facts

**Status:** todo · **Milestone:** 5 Connectors and accessories · **Depends on:** None

## Goal

Record gender, pin count, pitch, polarity and rating where a source documents them.

## Scope

- Optional catalog data with a source per value. Unknown values stay absent.
- Show them in the part properties and the API.

**Components.** `src/catalog.ts`, `schema.mjs`, `src/Library.tsx`

## Acceptance criteria

- [ ] No value without a source.
- [ ] Existing barrel and Gravity connectors use the same fields.

## Tests

Node test that every value has a source.

## Documentation

Hardware coverage.
