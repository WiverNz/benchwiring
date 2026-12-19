# BW2-001 · Structured findings

**Status:** done · **Milestone:** 2 Electrical rule checking · **Depends on:** None

## Goal

Give every analyzer message a stable code, a severity and a certainty, so people and agents can tell an error from a guess.

## Scope

- Extend `analyze` in place. Each finding has `code`, `severity` (error, risk, unknown, note), `certainty`, affected contacts and wires, and the existing text.
- Keep `warnings` as it is for existing callers.
- `POST /api/diagnostics/electrical` returns findings per step.
- Select a finding to highlight its contacts.

**Components.** `src/model.ts`, `server.mjs`, `src/main.tsx`, `src/photo.ts`

## Acceptance criteria

- [x] All existing warnings have a code and unchanged text.
- [x] A finding on a link nobody verified is never reported as certain.
- [x] The endpoint changes nothing on disk.

## Tests

Node tests for every existing rule, plus a snapshot of codes. Browser check of highlighting.

## Documentation

Generated rule table in the authoring guide, invariants, architecture.

## Result

Codes, severity, highest certainty and sources are in `src/ruleset.ts`. `analyze` returns `findings` beside the unchanged `warnings`. `src/electrical.ts` adds a run over the diagram as drawn, so mistakes on untested links are found and marked `drawn`. `src/photo.ts` needed no change because layout codes stay separate. Checked with the `Electrical` tests, a comparison with the previous analyzer over 5980 varied analyses with identical warnings, an isolated server whose files did not change, and a browser check of the highlight.
