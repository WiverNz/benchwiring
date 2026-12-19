# BW1-001 · Record manual measurements

**Status:** done · **Milestone:** 1 Measurement history · **Depends on:** None

## Goal

Store a reading taken by a person next to the diagram revision and guide step it belongs to. Today a step has an expected result and a check mark, but the real value lives in chat or in memory.

## Scope

- Record store with server-assigned ID and date, kept outside the diagram JSON so v1 files and revisions do not change.
- Snapshot of the exact diagram revision, so a record stays readable after later edits or preview expiry.
- Voltage, resistance, current, frequency and continuity with contacts, instrument, power state, time, note and an optional verdict by the author.
- Guide and editor panel to add and list records. A record from different wiring is marked.

**Components.** `server.mjs`, new `measurements.mjs` and `src/measurements.ts`, new `src/Measurements.tsx`, `src/main.tsx`, `src/messages.ts`

## Acceptance criteria

- [x] A saved reading survives reload and container restart.
- [x] A record keeps its value, unit, contacts, step and revision. The server rejects an unknown contact, a wrong unit, a stale revision and a missing value.
- [x] Nothing is prefilled from the expected result, and no verdict is derived.
- [x] Changing the wiring marks earlier records. Marking a step as completed does not.
- [x] Diagram files, the current bench state and preview revisions stay byte for byte unchanged.

## Tests

Node tests for validation, snapshots, wiring identity and immutability. Browser smoke for adding, listing and the changed-wiring mark. HTTP check in an isolated store.

## Documentation

Authoring guide API section, architecture storage table, invariants, regression checklist, `AGENTS.md` evidence rules.

## Result

Records live in `diagrams/measurements/`. Wiring identity ignores moves, bends, colors, evidence and check marks. Checked with the `Measurements` tests, the browser smoke, an isolated HTTP server across a restart and a throwaway container with its own volume across a restart.
