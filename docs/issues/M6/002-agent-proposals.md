# BW6-002 · Proposal round trip

**Status:** todo · **Milestone:** 6 Agent workflow · **Depends on:** [BW3-001](../M3/001-diff-engine.md), [BW3-003](../M3/003-assembly-guide.md), [BW6-001](../M6/001-agent-guide.md)

## Goal

Propose, compare and hand over a change in one response.

## Scope

- Create a preview with comparison and findings in the result. Promotion stays a separate human action.

**Components.** `server.mjs`

## Acceptance criteria

- [ ] The response links the preview, the changes and the findings.
- [ ] No route lets an agent replace the bench state without the existing precondition.

## Tests

Isolated HTTP test.

## Documentation

Agent guide.
