# Working with the bench as an agent

**Wiring cards.** Start with the actual layout. Group related wires in a step with power removed. Give each new wire one action, name both ends and the physical connector or hole, and put the wire ID in `targets` for the first time on that action. Guide reveals it there and keeps the previous wires. Keep power-up and measurements separate. For example, target the return wire first and the signal wire second. The first card shows only the return, the next shows both. See [Reveal one wire at a time](JSON_AUTHORING_GUIDE.md#reveal-one-wire-at-a-time).

One path from the recorded bench to a result a person can rely on. It needs only the local API. The [authoring guide](JSON_AUTHORING_GUIDE.md) describes the JSON itself. Both are served at `/api/docs/agent-guide` and `/api/docs/json-authoring-guide`, and `GET /api/info` links them and repeats the steps and limits below.

## What an agent must never do

- Never switch a supply, relay, pump or instrument. The API has no route for it, and instructions leave power to the person.
- Never replace the current bench state unless the user confirmed the real wiring and explicitly approved the replacement.
- Never send an expected, calculated or remembered value as a measurement.
- Never set evidence to verified or confirm a placement on behalf of a person. Mark an action or step done only after the person reported it or an instrument showed it.
- Never call a diagram, an empty check or a finished guide proof of safe wiring.
- Never invent a pin, rating or connector. Leave it open and ask.
- Never exclude a finding without the reason the user gave.

## Find hardware

`GET /api/catalog/components` and `GET /api/catalog/components/{type}` describe every part the application knows. Both are read-only and computed from the hardware modules, so they always match the running version. You need no source code. `/api/catalog` stays available, but it holds all drawings and contacts in one very large answer. The commands use `curl` and `jq`.

```sh
# All sensors on I²C. Filters: category, manufacturer, interface, q, lang.
curl -fsS 'http://127.0.0.1:8765/api/catalog/components?category=sensor&interface=I2C'
# Search in names, order numbers and descriptions.
curl -fsS 'http://127.0.0.1:8765/api/catalog/components?q=SC1634' | jq -r '.components[].type'
# Contacts of one part.
curl -fsS http://127.0.0.1:8765/api/catalog/components/ina260 | jq '.pins.list[] | {id, name, role, signal, supplyRange}'
# What to respect and what nobody has confirmed.
curl -fsS http://127.0.0.1:8765/api/catalog/components/dfr0457 | jq '{limits: .electrical.limits, rules: .wiring.requirements, unverified}'
# Every hole of a board. Without pins=all boards return ranges.
curl -fsS 'http://127.0.0.1:8765/api/catalog/components/permaProtoFull?pins=all' | jq '.pins.list | length'
# Where the drawing of a part is. It is a standalone SVG in the coordinates of pins.list[].position.
curl -fsS http://127.0.0.1:8765/api/catalog/components/sen0601 | jq -r .pictureUrl
# JSON Schema of both answers.
curl -fsS http://127.0.0.1:8765/api/catalog/response-schema
```

Every part with a suggested circuit carries it as a complete diagram. Send it, or your own, for checking:

```sh
curl -fsS http://127.0.0.1:8765/api/catalog/components/sht45 |
  jq '{diagram: .wiring.examples[0].diagram}' |
  curl -fsS -H 'Content-Type: application/json' --data-binary @- http://127.0.0.1:8765/api/proposals |
  jq '{url: .preview.browserUrl, summary}'
```

| Question | Field |
| --- | --- |
| Which contact do I wire? | `pins.list[].id`, used as `deviceId:pinId`. `name` is the print on the part and can differ or repeat |
| What is a contact for? | `role`, explained in `pins.roles`, with `signal`, `gpio`, `domain` |
| Do voltages fit? | `supplyRange`, `logicVolts`, `highLevelFollows`, `electrical.limits` |
| What is joined inside? | `electrical.connectivity`. `passesThrough` is a path for current, not a joint |
| How does it talk? | `protocols` with default address and speed, `interfaceDetails` |
| Where does it fit? | `mounting.mountsOn`, `insertableContacts` |
| What do I write in the diagram? | `instantiation.device` and the settings in `instantiation.options` |
| Which board does it work with? | `compatibleBoards.list` with its `basis`. Nobody built these combinations |
| Do we have it? | `ownership.status`: `owned`, `ordered`, `planned` or `catalog-only` |
| Has it been tested? | `verification` with four separate answers: `documented`, `wiringValidated`, `firmwareSupported`, `hardwareVerified` |
| Which product is it? | `mpn`. Generic parts have none, `similarProducts` names real ones they follow, not what the user owns |
| How sure is it? | `status` beside a value, explained in `evidenceLevels`, and the list in `unverified` |

A flat camera cable or a plug-in board is one contact with the role `ribbon`, for example `CAM`, `FPC` or `B2B`. Join it with one wire to the matching contact. `ribbon.lines` lists what it carries.

A part in the catalog is not a part on the bench. Only `hardwareVerified` means that a real unit was tested, and a passed check of a diagram never sets it.

A missing field means not recorded. A missing limit is not an unlimited one. Report what `unverified` lists for the parts you used, and ask instead of filling a gap. For hardware that is not listed use the type `unknown` with `part` and `ports`.

### Use it from another repository

Copy this into the agent instructions of a project that uses the same hardware:

```md
Wiring diagrams come from Bench Wiring at http://127.0.0.1:8765. Do not read its source code.
1. Find parts with GET /api/catalog/components (filters: category, manufacturer, interface, q).
2. Read GET /api/catalog/components/{type} for each part. Use only pin IDs from pins.list.
3. Respect electrical.limits and wiring.requirements. Report everything in unverified.
4. Build the diagram as described in GET /api/docs/json-authoring-guide, with English and Russian texts.
5. POST {"diagram": ...} to /api/proposals, fix every error and give the user preview.browserUrl.
Follow GET /api/docs/agent-guide. Never PUT /api/state/current without explicit approval.
If the service does not answer, say so. Do not guess pins.
```

## Six steps

| Step | Request | Result |
| --- | --- | --- |
| 1. Inspect | `GET /api/info`, `/api/state/current`, `/api/catalog/components`, `/api/catalog/components/{type}`, `/api/schema` | Recorded wiring with its ETag, valid types and pins |
| 2. Propose | `POST /api/proposals` with `{"diagram": ..., "step": n, "assembly": true}` | A preview link, the changes from the bench and the findings in one response |
| 3. Check | Read `electrical`, `layout` and `coverage` in that response | Errors to fix, questions to ask, gaps to report |
| 4. Guide | Open or edit the preview in `assembly`, or write your own steps | Ordered steps with power off |
| 5. Measure | `POST /api/measurements` after the person read a value | A record tied to the exact diagram revision |
| 6. Report | Answer the user | Links, changes, findings, unknowns and results |

### 1. Inspect

Start from `/api/state/current`. It is the last record, not the real bench, so ask whether it is still right. An empty state means the wiring is unknown. Take types, pin IDs and documented facts from the [component API](#find-hardware).

Copy the parts and wires you keep, then change `kind` to `temporary`. Give every kept wire and every mounted part without `evidence` the value `unverified` first. Without it a recorded link would turn into a planned one and count as continuity. Leave `evidence` out on new links.

### 2. Propose

`POST /api/proposals` takes a complete native diagram. `step` counts from 1 and selects the guide step to compare. Leave it out for a diagram without steps. With `"assembly": true` a second preview holds the steps from the recorded bench to the proposal.

| Field | Content |
| --- | --- |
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

When you record a P 4390 series yourself, the panel in the editor shows that an agent records it and hides its own button, so the person only does the physical work. The series and its record carry `by: "agent"`. Ask for the value, unit, contacts, power state and time, or let the person attach a photo or capture. Pass them on unchanged and name the source in `recordedBy`. See [the recording rules](JSON_AUTHORING_GUIDE.md#record-actual-measurements). Without a reading there is nothing to record.

### 6. Mark progress

When the person tells you that an action or step is done, or a live instrument reading shows it, mark it. POST `{"step": 2, "action": 1, "completed": true}` to `/api/diagrams/{id}/progress` for a preview or to `/api/files/{slug}/progress` for a permanent file. Both count from 1. Leave `action` out to mark the whole step and all its actions. The last action of a step, or its last open one, marks the step too. `false` opens it again. Read `completableBy` of the step and the action first: `person` means only the person marks it, usually a physical connection, so do not try. `agent` is rare and means the editor leaves it to you, for what an instrument shows. A refused mark answers 403. The last action closes its step even when only the person may mark the step as a whole. The person can always remove your mark. When you write a guide, leave `completableBy` out, use `person` for what you cannot do or see, and `agent` only for a reading you get from an instrument. `If-Match` is optional: without it the mark lands on the latest version, and nothing else changes. The answer holds the new `revision`, the marks of every step and the diagram. An open browser shows the mark within two seconds and stays on its step, or moves on if the marked action was the one it showed.

To wait until the person marks an action, for example with Space in the editor, instead of asking them to type "done": GET `/api/files/{slug}/progress/wait?since=<revision>&timeout=60`, or `/api/diagrams/{id}/progress/wait` for a preview. It answers at once if the revision is no longer `since`, otherwise when the next mark lands or the file changes. After `timeout` seconds (at most 60, default 30) it answers 204 with the current revision in ETag, and you ask again. The answer 200 holds `revision`, `since`, `marksOnly`, the latest mark as `step`, `action` (or null), `completed`, `by` (`person` or `agent`) and `at`, and `marks`, every logged mark since `since`. Skip marks with `by: "agent"` that you set yourself, then wait again with the new revision. `marksOnly: false` means the file changed in another way, or the server restarted and forgot its log: read the diagram again. A mark of the person tells you what they did, not that it was done correctly.

A mark changes the revision of the file. A P 4390 series keeps a copy of the revision it started on, so marks during the series do not block saving it. A record you POST yourself must still name the latest revision, unless the server already keeps a copy of the older one and only marks changed.

A mark records progress. It never sets evidence, verification or the bench state, and it is not a measurement. Do not mark what you only expect or calculated.

```sh
# Create a temporary preview, mark its creation and delete it.
(
set -euo pipefail
previews=http://127.0.0.1:8765/api/diagrams
id=$(curl -fsS -H 'Content-Type: application/json' -d '{
  "version":1, "kind":"walkthrough", "power":"off",
  "title":{"en":"Progress demo","ru":"Пример отметки"},
  "verification":{"en":"Demo only","ru":"Только пример"},
  "warnings":[], "devices":[], "wires":[],
  "steps":[{
    "title":{"en":"Preview","ru":"Предпросмотр"},
    "instruction":{"en":"Create a preview.","ru":"Создайте предпросмотр."},
    "expected":{"en":"The API returns an ID.","ru":"API возвращает ID."},
    "stop":{"en":"Stop if the ID is missing.","ru":"Остановитесь, если нет ID."},
    "power":"off", "leads":[],
    "actions":[{"instruction":{"en":"POST the diagram.","ru":"Отправьте схему методом POST."}}]
  }]
}' "$previews" | jq -er '.id')
trap 'curl -fsS -X DELETE "$previews/$id"' EXIT
curl -fsS -H 'Content-Type: application/json' -d '{"step":1,"action":1,"completed":true}' \
  "$previews/$id/progress" | jq -e '.steps[0] | select(.actions[0].completed)'
)
```

### 7. Report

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
// An unknown type answers 404 and stops here.
const parts = {};
for (const type of ["dfr0845", "sen0601"]) parts[type] = await call(info.componentUrlTemplate.replace("{type}", type));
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
