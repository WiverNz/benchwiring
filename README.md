# Bench Wiring

Run from the root of this repo with Docker Compose on WSL2 or Docker Desktop.

```sh
docker compose -f tools/bench-wiring/compose.yml up -d --build
```

Open [Bench Wiring](http://localhost:8765/) or the [GPIO5 walkthrough](http://localhost:8765/diagrams/gpio5-boot-check). Stop with the same Compose file and `down`. No firmware, broker, network instruments or Rhizo Edge installation are required to view or edit diagrams. The optional capture command displayed in the walkthrough runs separately from the Rhizo Edge repo. Review it before running. The app never executes diagram content.

## Use

- In Guide, select a numbered step. The power badge describes the **required board state**. Disconnect all actuator loads throughout the GPIO5 checks. Check physical labels and earth compatibility first. The meter screen shows the mode only. Read the actual instrument. The 9.2–10 kΩ range is specific to this bench procedure. Stop on uncertainty. Check marks are session notes and clear on edits or refresh. Step navigation allows preview at any time.
- Click a wire or pin to trace a net. Hover for pin details. Drag devices or the background. Scroll to zoom and use the frame button to fit. Crossings without a terminal are separate. Device artwork is schematic and not to scale. The ESP is front-facing with Micro-B down. J1 is left, J3 right, pins numbered from the top. IO5 is GPIO5 at J3.10.
- Choose Edit wiring, then select a layer and color. Click two pins. A wire inherits the selected layer. Select a device for settings or a wire for endpoints, color and removal. Moving a device clears manual routes on its attached wires. The all-leads view overlays different tests for editing only. Use Guide for actual measurements. Author step sequences and lead membership in JSON. Recheck instructions after editing.
- Use the top selector for existing files or a blank diagram. Import creates an unsaved copy. Save as creates a new file. Export downloads native JSON. A stale browser save is rejected if the disk revision changed. Keep diagrams local and trusted. The unauthenticated service publishes only on IPv4 loopback.

## File format v1

Write UTF-8 JSON with LF to `tools/bench-wiring/diagrams/<slug>.json`. Use lowercase letters, digits, hyphens and underscores, beginning with a letter or digit, up to 81 characters. Prefer atomic replacement. Files are polled about every 1.6 seconds. Open `http://localhost:8765/diagrams/<slug>`. No restart, plugin or API call required. Copy [the complete example](tools/bench-wiring/diagrams/gpio5-boot-check.json) or start with this minimal document.

```json
{
  "version": 1,
  "title": "GPIO5 pull-down",
  "verification": "Proposed",
  "warnings": ["Verify R1 before use."],
  "power": "off",
  "devices": [
    {"id":"esp","type":"esp","x":450,"y":70},
    {"id":"R1","type":"resistor","ohms":10000,"x":766,"y":326}
  ],
  "wires": [
    {"id":"pull","from":"esp:J3.10","to":"R1:1","color":"#40dc9a","kind":"circuit"},
    {"id":"return","from":"R1:2","to":"esp:J3.12","color":"#161c27","kind":"circuit"}
  ],
  "steps": []
}
```

All top-level fields above are required. The executable schema is [validate](tools/bench-wiring/src/model.ts). Use [catalog.ts](tools/bench-wiring/src/catalog.ts) for exact lowercase type keys, signal descriptions, logical domains, optional manufacturer links, and local contact coordinates. To list pins from tools/bench-wiring with Node 24, run:

```sh
node --input-type=module -e 'import {catalog} from "./src/catalog.ts"; for(const [type,m] of Object.entries(catalog)) console.log(type,m.pins.map(p=>p.id).join(" "))'
```

- Device and wire IDs are unique within each collection and use ASCII letters, numbers, underscores, dots or hyphens. Device x/y specify the top left in canvas units. Optional settings include ohms, probe ratio (1 or 10), and meter mode (off, resistance, continuity, voltage or current).
- Wires reference device:pin IDs. Use six-digit hex colors. Optional via is an ordered array of absolute [x,y] pairs. Solid circuit wires are permanent. Striped lead wires are temporary, including power applied only for a given step. Probe BNC denotes a cable connection. Ground clips are separate contacts. USB denotes a complete cable connection.
- Each ordered step requires title, instruction, expected and stop strings, power (on/off), and leads (array of lead IDs). Optional fields include meter (device ID) paired with mode, numeric min/max inclusive bounds and string unit, and command (display only). Describe tolerances and pass criteria in expected. Edit verification and warnings explicitly when evidence changes.
- BB830 has 63 independent groups on each side (a1–e1, f1–j1 and so on). Four independent rails T+, T-, B+, B- have contacts numbered 1–50. Verify continuity on the actual board. No implicit links between devices placed over one another.
- Wokwi import maps board-esp32-c3-devkitm-1 GPIO labels and numbers and wokwi-resistor terminals 1/2. Unrecognized parts and terminals become flagged placeholders. Original input remains in original. Routing, rotation, virtual behavior, unsupported colors and exact duplicate rail positions may differ. Unknown device references are rejected.

## Verification and limits

Run `npm ci && npm test && npm run build` inside tools/bench-wiring using Node 24. For local testing after building, `npm start` listens on 127.0.0.1. Rebuild Compose after source changes.

Checks follow wires, common ESP rails, jumper links, breadboard strips and attached probe grounds. They cannot establish actual potential, correct jack selection, lead compensation, firmware behavior, wiring quality, or safe operation. There is no simulation, automatic pass decision or physical verification. Generic terminal lists do not imply connector order. Check actual probe markings, supply polarity and accessories. Low-voltage DC only.
