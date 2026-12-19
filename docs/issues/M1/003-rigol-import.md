# BW1-003 · Import DHO814 captures

**Status:** done · **Milestone:** 1 Measurement history · **Depends on:** [BW1-001](../M1/001-measurements-manual.md)

## Goal

Turn an existing Rhizo Edge DHO814 capture folder into a record with the real waveform.

## Scope

- Read `metadata.json` with `.u16le` or CSV files written by the Rhizo Edge `dho814_cli.py`. PicoScope CSV uses the same columns.
- Scale raw samples with the recorded preamble. Keep true minimum and maximum, sample count and interval. Reduce the trace to a min/max envelope so spikes survive.
- Keep file names, sizes and SHA-256. Drop serial numbers, host names and local paths.
- Browser file picker and a command for agents that use the same parser.

**Components.** New `src/capture.ts`, `import-capture.mjs`, `src/measurements.ts`, `src/Measurements.tsx`

## Acceptance criteria

- [x] Minimum and maximum equal the analysis stored by the capture tool.
- [x] A narrow spike remains visible in the reduced trace.
- [x] A truncated, failed or foreign capture is refused with a reason.
- [x] No connection to the oscilloscope is made.

## Tests

Node tests with synthetic captures. Manual check with a real capture folder, read-only.

## Documentation

Authoring guide, README, regression checklist.

## Result

`src/capture.ts` serves the browser picker and `import-capture.mjs`. Checked with synthetic folders and read-only with 14 valid DHO814 folders of up to 10 million samples per channel, whose limits matched, and one PicoScope run. Failed and invalid captures were refused. Native CSV, BIN and WFM exports of the scope are not supported because no sample was available.
