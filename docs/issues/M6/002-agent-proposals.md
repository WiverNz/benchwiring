# BW6-002 · Proposal round trip

**Status:** done · **Milestone:** 6 Agent workflow · **Depends on:** [BW3-001](../M3/001-diff-engine.md), [BW3-003](../M3/003-assembly-guide.md), [BW6-001](../M6/001-agent-guide.md)

## Goal

Propose, compare and hand over a change in one response.

## Scope

- Create a preview with comparison and findings in the result. Promotion stays a separate human action.

**Components.** `server.mjs`

## Acceptance criteria

- [x] The response links the preview, the changes and the findings.
- [x] No route lets an agent replace the bench state without the existing precondition.

## Tests

Isolated HTTP test.

## Documentation

Agent guide.

## Result

`POST /api/proposals` returns preview, changes, findings, layout warnings and an optional assembly preview. A refused request saves nothing. Checked with the `Agent proposal` test against the separate routes, and with `Agent routes`, which tries every advertised path and write method against the bench state. Read-only trial with a copy of the recorded bench and step 9 of the M10 guide.
