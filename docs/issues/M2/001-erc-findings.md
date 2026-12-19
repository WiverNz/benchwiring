# BW2-001 · Structured findings

**Status:** todo · **Milestone:** 2 Electrical rule checking · **Depends on:** None

## Goal

Give every analyzer message a stable code, a severity and a certainty, so people and agents can tell an error from a guess.

## Scope

- Extend `analyze` in place. Each finding has `code`, `severity` (error, risk, unknown, note), `certainty`, affected contacts and wires, and the existing text.
- Keep `warnings` as it is for existing callers.
- `POST /api/diagnostics/electrical` returns findings per step.
- Select a finding to highlight its contacts.

**Components.** `src/model.ts`, `server.mjs`, `src/main.tsx`, `src/photo.ts`

## Acceptance criteria

- [ ] All existing warnings have a code and unchanged text.
- [ ] A finding on a link nobody verified is never reported as certain.
- [ ] The endpoint changes nothing on disk.

## Tests

Node tests for every existing rule, plus a snapshot of codes. Browser check of highlighting.

## Documentation

Generated rule table in the authoring guide, invariants, architecture.
