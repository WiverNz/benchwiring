# Working with the bench as an agent

One path from the recorded bench to a result a person can rely on. It needs only the local API. The [authoring guide](JSON_AUTHORING_GUIDE.md) describes the JSON itself. Both are served at `/api/docs/agent-guide` and `/api/docs/json-authoring-guide`, and `GET /api/info` links them and repeats the steps and limits below.

## What an agent must never do

- Never switch a supply, relay, pump or instrument. The API has no route for it, and instructions leave power to the person.
- Never replace the current bench state unless the user confirmed the real wiring and explicitly approved the replacement.
- Never send an expected, calculated or remembered value as a measurement.
- Never set evidence to verified, confirm a placement or complete a step on behalf of a person.
- Never call a diagram, an empty check or a finished guide proof of safe wiring.
- Never invent a pin, rating or connector. Leave it open and ask.
- Never exclude a finding without the reason the user gave.

## Six steps

| Step | Request | Result |
|---|---|---|
| 1. Inspect | `GET /api/info`, `/api/state/current`, `/api/schema`, `/api/catalog` | Recorded wiring with its ETag, valid types and pins |
| 2. Propose | `POST /api/proposals` with `{"diagram": ..., "step": n, "assembly": true}` | A preview link, the changes from the bench and the findings in one response |
| 3. Check | Read `electrical`, `layout` and `coverage` in that response | Errors to fix, questions to ask, gaps to report |
| 4. Guide | Open or edit the preview in `assembly`, or write your own steps | Ordered steps with power off |
| 5. Measure | `POST /api/measurements` after the person read a value | A record tied to the exact diagram revision |
| 6. Report | Answer the user | Links, changes, findings, unknowns and results |

### 1. Inspect

Start from `/api/state/current`. It is the last record, not the real bench, so ask whether it is still right. An empty state means the wiring is unknown. Take types, pin IDs and documented connector facts from the catalog.

Copy the parts and wires you keep, then change `kind` to `temporary`. Give every kept wire and every mounted part without `evidence` the value `unverified` first. Without it a recorded link would turn into a planned one and count as continuity. Leave `evidence` out on new links.

### 2. Propose

`POST /api/proposals` takes a complete native diagram. `step` counts from 1 and selects the guide step to compare. Leave it out for a diagram without steps. With `"assembly": true` a second preview holds the steps from the recorded bench to the proposal.

| Field | Content |
|---|---|
| `preview` | `browserUrl` for the user, `apiUrl` and `revision` for later edits |
| `against`, `changes`, `renamed`, `power` | Revision of the bench record and each physical difference |
| `electrical` | Findings and coverage for every step, as in [the electrical check](JSON_AUTHORING_GUIDE.md#check-the-wiring-electrically) |
| `layout` | Geometry warnings |
| `guideHints` | Steps and actions that do not name one pair of contacts |
| `assembly` | The second preview, or `null` if nothing needs assembly or it was not asked for |
| `summary` | Number of changes, errors, risks, unknowns and links nobody tested |
| `promotion` | Reminder that the bench record changes only after approval |

Nothing is saved if the diagram is invalid. Change a proposal with PUT or PATCH on `preview.apiUrl` and its revision in `If-Match`, then check it again.

### 3. Check

Fix every `error` before you hand the link over. Turn a `risk` or `unknown` into a question or a check for the person. Report `coverage` too. It counts links without an electrical test and parts without rules.

For a bare ESP32-C3 module also POST `{diagram, step?, against?}` to `/api/diagnostics/production`. It lists missing supporting parts and changed GPIO numbers. Report every open and undecided entry. Never call such a drawing a finished or verified circuit. See [production hardware](PRODUCTION_HARDWARE.md).

For a permanent prototype POST `{board: {type, outline?, holes?}, diagram?}` to `/api/solder-plan`. It returns a draft with the nets of the breadboard and nothing placed or soldered. Ask the person for the board they own, propose holes and links, and check the draft with `/api/diagnostics/solder`. Neighbouring perfboard holes are separate, and a lead needs an entry in `joints`. On `stripboard` a whole row is joined, so plan a `cuts` entry wherever a part lies along a strip. See [soldered boards](SOLDERED_BOARDS.md).

### 4. Guide

The generated steps have power off and end with open points. They are a draft. Read them, correct names and limits, and add measurements with expected ranges and a stop condition. One action is one operation, so one jumper, one conductor or one probe pair each. A power change starts a new step. Follow [the rules for actions](JSON_AUTHORING_GUIDE.md#actions). Write English and Russian.

### 5. Measure

Ask for the value, unit, contacts, power state and time, or let the person attach a photo or capture. Pass them on unchanged and name the source in `recordedBy`. See [the recording rules](JSON_AUTHORING_GUIDE.md#record-actual-measurements). Without a reading there is nothing to record.

### 6. Report

Give the preview link first. Then list the changes, the errors and open questions, what could not be checked, and results with their source. Say which parts of the wiring are only drawn.

The record of the bench changes in a separate step. After the user confirmed the real wiring and approved the replacement, send the complete step-free state with PUT to `/api/state/current` and the ETag you read in `If-Match`. The server answers 428 without it and 412 if the record changed meanwhile. Then read it again and ask.

## Complete example

Save it with the ending `.mjs` and run it with Node 24 on the computer with Bench Wiring. It proposes an isolated soil sensor beside the recorded wiring, creates two previews and changes nothing else. `READING` is empty unless a person supplied a value.

```js
const bench = process.env.BENCH_URL || "http://localhost:8765";
async function call(path, method = "GET", data, headers = {}) {
  const response = await fetch(new URL(path, bench), {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    body: data && JSON.stringify(data),
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw Error(response.status + " " + body.error.message);
  return body;
}

// 1. Inspect
const info = await call("/api/info");
const state = await call(info.currentState.apiUrl);
const { devices: catalog } = await call(info.catalogUrl);
for (const type of ["dfr0845", "sen0601"]) if (!catalog[type]) throw Error("Missing " + type);
const known = state.devices.length > 0;

// 2. Propose. Recorded links keep their doubt, new links stay without evidence.
const unsure = (x) => ({ ...x, evidence: x.evidence || "unverified" });
const taken = new Set([...state.devices, ...state.wires].map((x) => x.id));
const free = (id) => (taken.has(id) ? free(id + "-new") : id);
const [iso, soil] = ["rs485", "soil"].map(free);
const right = Math.max(0, ...state.devices.map((x) => x.x)) + 2400;
const links = [["12V", "VCC", "#8a5630"], ["GND", "GND", "#161c27"], ["A", "A", "#f2cf2c"], ["B", "B", "#2b6fd6"]];
const diagram = {
  version: 1,
  kind: "temporary",
  title: { en: "Isolated soil sensor", ru: "Изолированный датчик почвы" },
  verification: { en: "Proposed, not built", ru: "Проект, не собрано" },
  power: "off",
  warnings: [
    ...state.warnings,
    { en: "Keep every supply unplugged while wiring.", ru: "Не подключайте питание во время монтажа." },
  ],
  devices: [
    ...state.devices.map((x) => (x.mount ? unsure(x) : x)),
    { id: iso, type: "dfr0845", x: right, y: 0 },
    { id: soil, type: "sen0601", x: right - 700, y: 500 },
  ],
  wires: [
    ...state.wires.map(unsure),
    ...links.map(([from, to, color], i) => ({
      id: free("sensor-" + (i + 1)), kind: "circuit", from: iso + ":" + from, to: soil + ":" + to, color,
    })),
  ],
  steps: [],
  requiredNets: links.map(([from, to]) => [iso + ":" + from, soil + ":" + to]),
};
const result = await call("/api/proposals", "POST", { diagram, assembly: true });

// 3. Check
const findings = result.electrical.steps.flatMap((s) => s.findings);
const ask = (severity) => findings.filter((f) => f.severity === severity).map((f) => f.message);
if (result.summary.errors) throw Error("Fix first: " + ask("error").join(" / "));

// 4. Guide. The person follows the steps, this script does not.
const guide = result.assembly && (await call(result.assembly.apiUrl));

// 5. Measure. Only with a value the person really read.
const reading = process.env.READING && JSON.parse(process.env.READING);
const record =
  reading &&
  (await call("/api/measurements", "POST", {
    ...reading,
    source: { kind: "preview", id: result.preview.id, revision: result.preview.revision },
  }));

// 6. Report
console.log(JSON.stringify({
  preview: result.preview.browserUrl,
  guide: result.assembly?.browserUrl,
  steps: guide?.steps.map((s) => s.title.en),
  benchRecorded: known,
  changes: result.changes.map((c) => [c.change, c.kind, c.after ?? c.before, c.from, c.to].filter((v) => v && v !== "-").join(" ")),
  questions: [...ask("risk"), ...ask("unknown")],
  untestedLinks: result.summary.untestedLinks,
  measured: record ? [record.id] : [],
}, null, 2));
```

Delete both previews with `DELETE` on their `apiUrl` if nobody needs them. Otherwise they expire after 168 hours.
