# Improvement roadmap

Small tasks that each leave a working feature. Order follows practical value for Rhizo Edge M10, the ESP32 to DFR0845 to SEN0601 bench. Work from the top. The next task is the first one that is not done and whose dependencies are done. `node check-docs.mjs` in `tools/bench-wiring` prints it and fails when this table and the issue files disagree.

## Boundaries for every task

- Preserve the [v2 diagram format](../README.md#file-format-v2). Keep library metadata and run progress outside the drawing.
- One connection model. Reuse `analyze`, `drawn`, `tidy`, the catalog and step layouts instead of adding a second one.
- A drawing, an expectation, a check mark and a measurement are four different things and stay separate on screen, in JSON and in the API.
- No control of real hardware. No route switches a supply, relay or pump or talks to an instrument.
- The current bench state changes only through its existing confirmed and revision-checked route.

## What already exists

| Need | Present today | Missing |
| --- | --- | --- |
| Measurements | Expected meter and scope previews, `min` and `max`, stop text, step check marks, creation and save dates | Any place for a real value, image or trace |
| Rule checking | Coded findings with severity, certainty and source for nets, supplies, ESP32 pins, RS485, pump drivers and instruments. Coverage of unknowns, reviewed exclusions and `POST /api/diagnostics/electrical` | Rules for the remaining catalog parts, current ratings |
| Comparison | Differences to the recorded bench or another draft, numbered marks on the diagram, a generated assembly guide, revisions, one rolling backup and step deltas | Choosing an older revision to compare with |
| Schematic | Read-only sheet with symbols, lines and named nets, shared selection, SVG and PNG export | Choosing the arrangement by hand |
| Connectors | True-scale terminal block, DC jack, Gravity cable, USB, jumpers, header, lever splice, test lead and gland. Documented facts with sources. Diode, TVS and fuse with entered ratings | Measured outlines for estimated parts, checks of current against ratings |
| Agents | One documented workflow with a tested example, one response for a whole proposal, discovery, schema, catalog, diagnostics, assembly previews, measurements, guarded bench state | Editing a proposal and checking it again in one request |

## Ideas taken from other tools

| Tool | Useful idea | Decision |
| --- | --- | --- |
| [KiCad 9 schematic editor](https://docs.kicad.org/9.0/en/eeschema/eeschema.html) | Typed pins with a conflict map, severity per rule, excluded markers, net navigator. [Command line ERC](https://docs.kicad.org/9.0/en/cli/cli.html) with severity filter and exit code | Codes, severity, exclusions and an API result. No symbol editor or layout |
| [Wokwi](https://docs.wokwi.com/wokwi-ci/cli-usage) | `lint` for a diagram, scripted [pin expectations](https://docs.wokwi.com/wokwi-ci/automation-scenarios), [logic traces](https://docs.wokwi.com/guides/logic-analyzer) as files | Checks and captures for real hardware. No simulation, because a simulated value must never look measured |
| [Fritzing](https://github.com/fritzing/fritzing-app/wiki/2.1-Part-file-format) | One part file with connectors shared by breadboard and schematic views | One model with two views. No PCB view |
| [Cirkit Designer](https://www.cirkitdesigner.com/docs/) | Assistance with wiring and large part library | Agent API over a small catalog with sources. No generated part data |

## Tasks

### Milestone 1 · Measurement history

Answers the M10 question that blocks work today: what was actually measured, on which wiring, and when.

| Task | Result | Depends on | Status |
| --- | --- | --- | --- |
| [BW1-001](issues/M1/001-measurements-manual.md) | Record manual measurements | - | done |
| [BW1-002](issues/M1/002-measurements-attachments.md) | Attach photos and screenshots | BW1-001 | done |
| [BW1-003](issues/M1/003-rigol-import.md) | Import DHO814 captures | BW1-001 | done |
| [BW1-004](issues/M1/004-expected-vs-measured.md) | Compare expected and measured | BW1-001, BW1-003 | done |
| [BW1-005](issues/M1/005-measurement-history.md) | History across revisions | BW1-001, BW1-002, BW1-003 | done |

### Milestone 2 · Electrical rule checking

Catches a wrong T/R, supply or ground before power is applied, and says what is unknown.

| Task | Result | Depends on | Status |
| --- | --- | --- | --- |
| [BW2-001](issues/M2/001-erc-findings.md) | Structured findings | - | done |
| [BW2-002](issues/M2/002-erc-esp32.md) | ESP32 pin rules | BW2-001 | done |
| [BW2-003](issues/M2/003-erc-rs485.md) | RS485 and sensor rules | BW2-001 | done |
| [BW2-004](issues/M2/004-erc-pump.md) | Pump driver rules | BW2-001 | done |
| [BW2-005](issues/M2/005-erc-unknowns.md) | Coverage of unknowns | BW2-001, BW2-002, BW2-003, BW2-004 | done |

### Milestone 3 · Comparison and assembly

Turns a proposal into an ordered list of changes against the recorded bench.

| Task | Result | Depends on | Status |
| --- | --- | --- | --- |
| [BW3-001](issues/M3/001-diff-engine.md) | Diagram comparison engine | - | done |
| [BW3-002](issues/M3/002-diff-view.md) | Show changes on the diagram | BW3-001 | done |
| [BW3-003](issues/M3/003-assembly-guide.md) | Ordered assembly guide | BW3-001, BW2-001 | done |

### Milestone 4 · Schematic view

Shows the same nets without physical clutter. Read-only.

| Task | Result | Depends on | Status |
| --- | --- | --- | --- |
| [BW4-001](issues/M4/001-schematic-view.md) | Read-only schematic | - | done |
| [BW4-002](issues/M4/002-schematic-export.md) | Schematic export | BW4-001 | done |

### Milestone 5 · Connectors and accessories

Adds the parts needed to assemble M10 with documented data only.

| Task | Result | Depends on | Status |
| --- | --- | --- | --- |
| [BW5-001](issues/M5/001-connector-facts.md) | Connector facts | - | done |
| [BW5-002](issues/M5/002-connector-parts.md) | Headers, splices and test leads | BW5-001 | done |
| [BW5-003](issues/M5/003-protection-parts.md) | Protection parts | BW5-001, BW2-001 | done |

### Milestone 6 · Agent workflow

Lets Claude Code and Codex do the above through the API with clear boundaries.

| Task | Result | Depends on | Status |
| --- | --- | --- | --- |
| [BW6-001](issues/M6/001-agent-guide.md) | Agent guide and discovery | BW1-001, BW2-001 | done |
| [BW6-002](issues/M6/002-agent-proposals.md) | Proposal round trip | BW3-001, BW3-003, BW6-001 | done |

### Milestone 7 · Soldered prototype

Turns a working breadboard into a permanent prototype. The design is in [soldered boards](SOLDERED_BOARDS.md).

| Task | Result | Depends on | Status |
| --- | --- | --- | --- |
| [BW7-001](issues/M7/001-model.md) | Soldered boards and joints | - | done |
| [BW7-002](issues/M7/002-sides.md) | Component side and solder side | BW7-001 | done |
| [BW7-003](issues/M7/003-checks.md) | Checks for soldered boards | BW7-001 | done |
| [BW7-004](issues/M7/004-proposal.md) | Proposal from a breadboard | BW7-001, BW7-003 | done |
| [BW7-005](issues/M7/005-export.md) | Workshop export | BW7-002, BW7-003 | done |
| [BW7-006](issues/M7/006-cuts.md) | Cut copper and more boards | BW7-001, BW7-002 | done |
| [BW7-007](issues/M7/007-modules.md) | Module footprints and header lengths | BW7-001 | done |

### Milestone 8 · Equipment preparation

Show what a procedure needs before work starts and what the selected bench already records.

| Task | Result | Depends on | Status |
| --- | --- | --- | --- |
| [BW8-001](issues/M8/001-equipment-preparation.md) | Equipment preparation for a procedure | BW3-001, BW3-003 | done |

## Keeping status honest

1. Set `in progress` in the issue and in the table before changing code. One task at a time.
2. Tick an acceptance criterion only after checking it. Name the check in the issue when it is not obvious.
3. Set `done` in both places when every criterion is ticked, tests pass and docs are updated. Otherwise leave `in progress` and write a short Remaining section.
4. Record a deliberate change of scope in the issue. Do not reword a criterion to make it pass.
