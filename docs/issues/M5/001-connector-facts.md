# BW5-001 · Connector facts

**Status:** done · **Milestone:** 5 Connectors and accessories · **Depends on:** None

## Goal

Record gender, pin count, pitch, polarity and rating where a source documents them.

## Scope

- Optional catalog data with a source per value. Unknown values stay absent.
- Show them in the part properties and the API.

**Components.** `src/catalog.ts`, `schema.mjs`, `src/Library.tsx`

## Acceptance criteria

- [x] No value without a source.
- [x] Existing barrel and Gravity connectors use the same fields.

## Tests

Node test that every value has a source.

## Documentation

Hardware coverage.

## Result

`ports` in `src/catalog.ts` holds each value with its source, `src/Ports.tsx` shows them and `/api/catalog` returns them. The Gravity cable and the Adafruit jack have no published current rating, so none is stored. The stored sources were opened or listed by a search, and values they do not state were removed, such as the gender of the Gravity plug. Checked with the `Connector facts` test, which also compares barrel and Gravity data on both sides.
