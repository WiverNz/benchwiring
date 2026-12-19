# BW6-001 · Agent guide and discovery

**Status:** done · **Milestone:** 6 Agent workflow · **Depends on:** [BW1-001](../M1/001-measurements-manual.md), [BW2-001](../M2/001-erc-findings.md)

## Goal

One documented path for an agent from reading the bench to attaching evidence.

## Scope

- Workflow page linked from `/api/info` with inspect, propose, check, guide, measure and report steps.
- List what an agent must never do, such as power control, replacing the bench state without approval or inventing a reading.

**Components.** `server.mjs`, `docs/`, `AGENTS.md`

## Acceptance criteria

- [x] An agent can follow it with the API alone. The example runs against an isolated server.

## Tests

Scripted run of the documented example.

## Documentation

New agent guide, `AGENTS.md`.

## Result

`docs/AGENT_GUIDE.md` is served at `/api/docs/agent-guide`. `GET /api/info` links it and returns the steps and limits as data, and a test keeps both lists equal. The `Agent guide example` test runs the documented script against a real server with empty folders, and the image check in `.github` runs it inside a disposable container. `PORT` was added for such servers, the default is still 8765. The authoring guide now asks for explicit approval before the bench state is replaced, as `AGENTS.md` already did.
