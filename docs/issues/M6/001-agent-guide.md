# BW6-001 · Agent guide and discovery

**Status:** todo · **Milestone:** 6 Agent workflow · **Depends on:** [BW1-001](../M1/001-measurements-manual.md), [BW2-001](../M2/001-erc-findings.md)

## Goal

One documented path for an agent from reading the bench to attaching evidence.

## Scope

- Workflow page linked from `/api/info` with inspect, propose, check, guide, measure and report steps.
- List what an agent must never do, such as power control, replacing the bench state without approval or inventing a reading.

**Components.** `server.mjs`, `docs/`, `AGENTS.md`

## Acceptance criteria

- [ ] An agent can follow it with the API alone. The example runs against an isolated server.

## Tests

Scripted run of the documented example.

## Documentation

New agent guide, `AGENTS.md`.
