# BW1-002 · Attach photos and screenshots

**Status:** done · **Milestone:** 1 Measurement history · **Depends on:** [BW1-001](../M1/001-measurements-manual.md)

## Goal

Keep the photo or screenshot that supports a reading with the record.

## Scope

- PNG, JPEG and WebP upload up to 10 MB each, checked by content rather than name.
- Thumbnails in the panel and a full view.
- SHA-256 and size in the record. Files are stored once per record and never executed or inlined as HTML.

**Components.** `measurements.mjs`, `server.mjs`, `src/Measurements.tsx`

## Acceptance criteria

- [x] An image can be added to a new record, viewed after reload and fetched by API.
- [x] SVG, HTML, mismatched content and oversized files are rejected.
- [x] Attaching a photo does not change evidence on any wire.

## Tests

Node tests for signatures, limits and path safety. Browser upload of a generated PNG.

## Documentation

Authoring guide API section, invariants.

## Result

Images live beside the record under their content hash, so the record file never changes. Checked with the `Images are checked` test, an isolated HTTP server and a browser upload.
