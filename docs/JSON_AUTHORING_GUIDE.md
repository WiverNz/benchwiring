# Bench Wiring JSON authoring guide · version 2

Use this file alone to write one native Bench Wiring diagram. Save the contents of any **one** JSON block in the examples as UTF-8 with a `.json` extension. Open Bench Wiring, choose **Import**, then select the file. **Save as** creates an independent document. **Export → JSON** downloads the current diagram. No repository checkout, diagram generator or hardware connection is needed to author a file.

For the common GPIO5 boot task, start with **Example 4**. It combines pre-power checks and a two-channel capture. Examples 1-3 isolate the circuit, oscilloscope and multimeter respectively. Reusing the coordinate sets avoids alignment errors.

## Instructions for ChatGPT and Other AI Assistants

Identify the physical bench via `GET /api/benches`. Read `GET /api/benches/{id}/current`. A missing record means unknown wiring. Use its layout as the starting point and author a separate procedure. Confirm the final wiring and obtain explicit approval before recording any change. Offline, use a supplied export and identify remaining uncertainties.

Write every new diagram with English and Russian translations for all human-readable content, including instructions, actions, warnings, expected results and preview notes. Use language maps such as `{"en":"Power off","ru":"Отключите питание"}`. Keep IDs, settings, endpoints, units and numeric values unchanged. Preserve all translations when editing.

1. Identify the exact board variant, instrument, intended signal, return domain, supply, sequence and stop conditions. Separate the user's observations from proposed connections. Preserve existing identifiers and verified details when editing an uploaded diagram.
2. Select `type` values from the catalog in this document. Choose short, unique instance IDs. Write each endpoint as `instance:pin` using the **pin ID**, including case, punctuation and Unicode. For example, `esp:J3.10` is GPIO5. `esp:GPIO5` and `esp:IO5` are invalid.
3. If a connector or rating is uncertain, keep the affected wiring disconnected. Describe what must be verified in `warnings`, use `power: "off"` and give a stop condition. Use an `unknown` placeholder with empty ports for unidentified hardware. Ask for a model, marking or photo if necessary. Never assign pins by resemblance or wire color alone.
4. Build the permanent circuit first. For mounted parts compute all hole matches before adding wires. Use free holes on the same strip or exposed jumper ends. Add `requiredNets` for critical paths. Then add temporary leads and select them separately for every step. Include disconnect instructions, checks with power removed, instrument settings, expected observations and failure actions.
5. Check every ID and reference, numeric type, lead list, contact, ground domain and power transition. Use only fields specified below. Do not invent pin definitions, coordinates for unverified footprints, control commands or measurements. Omit optional fields instead of supplying `null`. Do not claim validation, rendering or hardware testing unless performed.
6. Include a step preview where a reference shape or reading is known. Mark illustrative assumptions, keep failure criteria explicit and never present a sketch as measured data. Return **one complete JSON file** with a meaningful filename. If file attachments are unavailable, return the raw JSON object alone. Use strict JSON with double quotes, finite numbers and no comments, trailing commas, Markdown wrappers, ellipses, expressions, template variables or omitted array entries. Never return a patch, a set of fragments or multiple concatenated objects.

### Reusable prompt

> Using the attached Bench Wiring JSON authoring guide and any supplied current-state export as the starting layout, create one complete version 2 JSON file for [hardware models and task]. Provide English (en) and Russian (ru) for every human-readable field, including every safety warning and instrument action. Preserve any extra translations. Use the documented physical mounting, exact terminals, permanent wiring and per-step leads. Include pre-power checks, instrument settings, expected results and stop conditions. Mark the layout proposed. Leave uncertain connections open and flag them. Return only the importable .json file.

## Photo-to-JSON Reconstruction

### Rules for AI-generated diagrams

- Valid JSON can still give a visually misleading diagram. Screenshot review is mandatory before accepting a reconstruction.
- Represent **every visible wire**, including short stubs, cables leaving the frame and disconnected leads.
- Keep unknown endpoints unknown. Never turn a crossing, color match or nearby hole into a contact.
- Derive coordinates from observed positions. Prefer faithful placement over decorative routing.
- Never mark a connection electrically verified from a photo alone.

### Reusable photo prompt

> Use the attached guide and photos to reconstruct one step-free Bench Wiring v2 state. Match views using printed board references, inventory all devices and both ends of each wire, and preserve the observed layout. Use loose ends for obscured destinations and explicit evidence on every mount and wire. Include English and Russian text. Do not copy the practice coordinates unless the pictures support them. Return the complete importable JSON. If you have frontend access, inspect a Fit screenshot against every view and correct it before publishing. Otherwise return a draft for screenshot review and do not claim it was tested.

### Inventory before drawing

Make a working checklist outside the JSON. These are review notes, not additional schema fields.

- [ ] Group photos by assembly state. Compare plug positions, jumper colors and component orientations before combining angles. Keep before/after setups separate. Use the sharpest top view for positions, side views for insertion and close-ups for labels. Do not assume a prior snapshot matches a newer picture.
- [ ] Record every device, model confidence, reference corner, rotation, approximate outline, header direction and visible port. Record the board ID, numbers at both ends, row letters, gap, rail markings and which way the USB socket faces.
- [ ] Give each wire a unique ID even for repeated colors. Record actual insulation color, two ends, connector shape, source view, occupied hole or last visible point, and only the turns needed to trace it. Trace from both ends. At a crossing follow the insulation through the other views. Do not pair two stubs solely by color.
- [ ] Record the resistor body center and axis separately from each leg's entry point. Record both leads even if one is hidden. Record each OLED header label and the location of each distal housing separately.
- [ ] Trace every instrument channel to its own BNC, tip and ground clip. Record meter sockets, USB and power cables including missing far ends. A visible plug or lit display alone does not establish the voltage, continuity or safe power state.
- [ ] List conflicts, uncertain rows, hidden joins and cropped edges. Count the drawn wires against the inventory by color and ID. Label unresolved items in both languages. Request another view if the missing detail matters for use.

### Register the photographs to the grid

1. Establish the local reference with column numbers increasing left to right, then apply physical rotation. Read the actual letters and rail signs. Use the default for A at the top and J below, or `reversedMarkings: true` for J at the top and A below with minus above plus on each rail pair. Use visible letters and numbers on opposite edges to detect mirrored images. Rotate the view mentally or transform it before assigning holes. A 180° photo is not evidence that column 1 became column 63.
2. Use at least two distant numbered columns and two row bands. For a perspective view identify four non-collinear known hole centers on the board plane, for example a1, a63, j1 and j63. Rectify that quadrilateral to their canvas coordinates or interpolate locally between nearby numbered holes. Check several unused holes in the center and at both ends. If they disagree, re-register. Elevated connector housings shift with viewing angle. Estimate these from the top view and confirm with a side view.
3. For an unrotated BB830 at (X,Y), column n is at X + 32 + 16(n − 1). The y offsets for a through j (j through a with reversed markings) are 78,94,110,126,142,190,206,222,238,254. The e-f gap is three pitches. Rail numbering skips physical spaces every five holes. Use the model-specific breadboard formulas below. Interpolate a free point in the same grid, retaining fractional offsets. Only call a hole exact if the entry point is distinguishable from its neighbors.
4. Work in canvas units throughout. For a device with catalog dimensions W,H, the center is C = (x + W/2, y + H/2). For a local pin (u,v), subtract (W/2,H/2), multiply by its catalog scale (ESP 2/3, others 1) and by `(sizePercent ?? 100) / 100`, rotate clockwise about zero, then add C. In screen coordinates a 90° turn maps (a,b) to (−b,a). To place a known pin, subtract that transformed offset from the observed world point to find C, then subtract the half dimensions to find x,y. Device x,y remain absolute even with a parent. Wire `via` points are absolute world positions and never local device offsets.
5. For the fictional board at (0,340) in Example 11, the visible ESP rows occupy b11-b25 and i11-i25. USB points left. With rotation 90°, J1.k occupies b(26−k) and J3.k occupies i(26−k). Therefore J3.10 is i16 at (272,578) and j16 is a **different**, exposed hole at (272,594). The center is (304,506), giving x=181, y=296 for the 246×420 catalog box. Verify all 30 pins and the USB end. Never shift a pin one column to satisfy validation. If the alignment cannot be established, omit `mount`, explain the approximate body placement and keep the affected wire ends open.

### Place contacts and preserve uncertainty

- Use `steps: []`. Use `power: "unknown"` for a snapshot when actual supply status is unconfirmed. Use `verification` for the overall status. Put per-item context in device `description` or wire `label`. The app has no separate per-end evidence field.
- For a clearly seen attachment set `"evidence":"observed"`. Use `"inferred"` when an approximate position follows from identifiable clues and explain the estimate. Use `"unverified"` when the evidence is insufficient. Assign the least certain status to the whole wire or mount. Reserve `"verified"` for independently confirmed electrical contacts. Never infer it from an image, a schema pass, an empty warning list or a previous drawing. An omitted status on a procedure can conduct as a planned connection.
- A wire needs two valid references even when only one end is known. Put a `loose` device at the last visible point and address `ID:test`. Choose `pin`, `socket`, `bare`, `tip` or `clip` for an identifiable free connector. Use `unknown` for an obscured boundary. This boundary does not assert that a real connector exists there. If neither destination is known, use two distinct loose devices. Keep separate visible stubs separate until their common path is established. For a disconnected probe, leaving tip and clip unwired is sufficient. Show a loose tip or clip separately if its position is visible away from the probe body.
- Example 11 places the black wire's occluded end at (654,509), close to R1. A loose device is 18×46 and `test` is locally (9,5), so x=645,y=504 at 0°. At 180° the world offset becomes (9,41). For the brown OLED socket at (792,241), use x=783,y=200,rotation=180. Locate the wire entry into the housing, not its far metal tip. Do not distribute unknown ends in a neat row without photo evidence.
- The example OLED at (768,398) has header centers (856,408), (872,408), (888,408), (904,408) for this VCC-first drawing. Read the actual silkscreen before assigning identities. The clock marking SCK uses `oled:SCL`. A `carrier` moves the drawing with the board and creates zero electrical contacts. If the order differs or is unreadable, use the known-port placeholder or loose ends and describe the conflict. Do not swap identities to make the drawing look right.
- For R1 at (547,502), the 42×120 box centers the body at (568,562). Rotation 270° points lead 1 left. The two holes `["h31","i38"]` anchor leads at (512,562) and (624,578). The slight diagonal is intentional. Use a candidate pair only when both seats are supported by the views, flagging an estimate as inferred. For an obscured leg, use a floating coordinate at its last visible point and explain the uncertainty in the description. Never infer continuity from a photograph. Do not force seven-pitch spacing onto bent legs.

### Trace the shortest faithful route

Keep the visible arc, color and side of each obstacle. Start with no bends, then add a point only where the trace meaningfully turns. Do not include the endpoints in `via`. Avoid running through text, unrelated sockets, LEDs or the resistor body. Do not invent intermediate posts or electrical joins to steer a line. If a genuine loop is visible, preserve it and explain why it is there. Check the bounds of all routes and loose devices, including inactive leads. One remote bend can shrink the entire bench.

Here are two alternative **wire objects** for the same exposed j16 → j31 contacts. These fragments belong inside `wires`. The direct distance is 240 units from (272,594) to (512,594).

Good for a shallow green arc visible below the two contacts, with two bends and about 286 units of wire in projection.

```jsonc
{"id":"green","kind":"circuit","from":"board:j16","to":"board:j31","color":"#18ad69","via":[[310,645],[458,645]],"evidence":"observed"}
```

Bad unless the photos actually show a loop past both ends of the board.

```jsonc
{"id":"green","kind":"circuit","from":"board:j16","to":"board:j31","color":"#18ad69","via":[[-240,594],[-240,1150],[1296,1150],[1296,594]],"evidence":"observed"}
```

The second object is structurally valid but draws 3,944 units and expands both axes. Preserve endpoints and evidence while correcting the route. If a bend or endpoint is off the photo, do not extrapolate to an arbitrary distant point.

### Validate, render, compare, repeat

Run these commands from `tools/bench-wiring` with the project dependencies installed and Node 24. The first command works without a browser. The optional screenshot mode uses the running localhost editor, Playwright and its Chromium installation. In a separate tools directory you can run `npm install --prefix /tmp/bw-review playwright` and `/tmp/bw-review/node_modules/.bin/playwright install chromium`, then prefix the screenshot command with `NODE_PATH=/tmp/bw-review/node_modules`.

```sh
node review-photo.mjs draft.json
node review-photo.mjs draft.json review-01.png
jq '{diagram: .}' draft.json | curl -fsS -H 'Content-Type: application/json' --data-binary @- http://localhost:8765/api/diagnostics
```

The CLI and diagnostic POST validate the complete native object and return advisory `warnings` and `screenshotReviewRequired`. Only the CLI screenshot command renders, exports and reimports. It uses a fresh browser, captures Fit to View at 1600×1000 and refuses to replace an existing PNG. Neither check saves diagrams. Invalid JSON or references fail validation. Geometry findings do not modify data or block saving.

- Inspect `detour` when length exceeds twice the direct distance and the excess exceeds 64 units. `bends` flags more than four bends or a nearly redundant point. `outside` flags bends over 96 units outside the equipment box. `fit` flags over 25% growth on either axis. `distant-end` flags spans over 400 units to a loose end.
- Inspect `hole-conflict`, `inserted-pin`, `misaligned`, `no-mount`, `lead-reach`, `carrier-offset`, `carrier-only`, `orphan` and `evidence` against the photos. Hole occupancy includes uncertain contacts. Meter leads are handheld tips: they never occupy a hole or trigger `inserted-pin`, but a covered hole still reports `blocked-hole`. Alternate guide steps are checked separately. Thresholds are review prompts, not physical length or clearance limits.
- Open the actual PNG. Compare overall extent first, then zoom into each row, plug and resistor leg. Trace every colored wire with your eyes to both ends. Check for obscured labels, false-looking contacts, missing cables, loose ends too close to sockets, coincident lines and misplaced instruments. Geometry checks cannot see the photos or decide whether a path matches them.
- Correct only supported details and repeat with a fresh filename such as `review-02.png`. Keep unresolved observations labeled. When satisfied, create a draft via the document API and return its browser URL. Never replace the recorded state during review.
- Without local access, supply the JSON as a draft. Ask the user to import it, use Fit and return a screenshot. Compare it with the original photos and revise. Do not claim completion of visual review without seeing the rendering.

See Example 11 for the full importable reference. Its [Chromium screenshot](photo-reconstruction.png) shows the RIGOL above the left end, two separate BNC cables, free tips and clips, four OLED wires fanning upward on the right, two short lower jumpers, and three other colored leads. The example is hypothetical. The JSON and calculations here remain usable without the PNG.

## Language maps in version 2

Use one diagram with shared wiring and measurement data. For new work, supply both `en` and `ru` in each field below that you include. Add `de`, `es` or further language tags such as `fr` and `pt-BR` when translations are available. For example, `"title":{"en":"Check GPIO5","ru":"Проверьте GPIO5","es":"Compruebe GPIO5"}`. Use nonblank strings, one per tag. Tags follow the application's language pattern and must pass JavaScript Intl.getCanonicalLocales. Do not duplicate a tag with different capitalization. Never fill gaps by labelling copied English text as Russian.

| Object | Localized fields |
| --- | --- |
| Diagram | Required `title`, `verification` and each item of `warnings`. Optional `description`. |
| Device | Optional `label` and `description`. |
| Wire | Optional `label`. |
| Step | Required `title`, `instruction`, `expected`, `stop`. Optional troubleshooting `hint`. |
| Action | Required `instruction`. Optional `title`, `expected`, `stop` and `preview.note`. |
| Expected output | Optional `preview.note` for assumptions, settling or waveform explanation and optional `label` on each scope channel. |

Keep all other properties language independent. Use a single numeric range and unit. Preserve the same thresholds and safety requirements in every translation. Put prose in action instructions rather than technical `value`, `command`, `part` or `settings` strings. Keep keys, device and pin IDs, tags on physical controls, enums and endpoints exactly as specified.

The browser remembers its interface language independently of files. It starts in English and offers English, Russian, German and Spanish. It resolves each field independently by selected tag (case insensitive), then English, then the first available translation. Legacy single strings display verbatim. Missing translations do not change the interface language. The parser accepts legacy strings and incomplete maps for compatibility. The bilingual rule applies to new authoring. In **Edit wiring → Translations** choose the field, identify the original language for legacy text and add variants. Use **Add language** for extra codes.

## What a successful import means

- **JSON syntax** checks whether the text parses. **Bench Wiring validation** checks the data structure and many references. A file can pass both and still have disconnected pins, a short, or unsafe instructions.
- **Intended wiring** is the drawing. **Physical verification** requires inspection and measurements on the actual equipment. A warning-free diagram, check mark or `verification` string cannot establish that the real assembly is safe.
- This is a low-voltage instruction viewer and editor. It does not simulate components, measure voltages, execute commands, operate instruments, detect actual power, enforce step order or certify safety. Keep actuators disconnected for these examples. Do not route pump current through breadboard contacts. Never put 5 V or 12 V on ESP32 GPIO. Respect isolation and check polarity before powering.
- If a check fails or is ambiguous, stop, disconnect power safely and investigate. Do not move physical connections under power. Never defeat protective earth. An unknown reference potential requires a separate measurement plan.

## Manual editing and JSON round trips

The editor, imports and API use the same version 2 document. There are no editor-only diagram fields. **New diagram** in the header starts an empty, unsaved walkthrough. Edit the bilingual title in **Translations**.

1. In **Edit wiring**, choose **Add component**. Search by model, maker, function or pin. Drag a card onto the canvas or click the card and then click the placement point. The point centers the unconnected device. **Duplicate** copies settings and labels with a new ID and no wires or mounting. Right-click a part for **Rotate right**, **Rotate left**, **Larger**, **Smaller**, **Restore original size**, **Duplicate** and **Delete**. Right-click a wire to move an endpoint or delete it, or empty space for undo, redo and **Fit to view**. Hold Shift to get the browser menu instead. Equipment belongs to shared wiring. Change **Edit scope** to work on one step's placement and wires.
2. Select a device for its label, X/Y (unrotated box origin), rotation, exact pin IDs and settings. Use **Size on diagram** to set a size from 10% to 150% or reset it to 100%. With just one wired contact, the editor adjusts X/Y to keep that contact in place. Otherwise the center stays fixed. Use **Fit to view** to see the whole diagram after resizing. Valid edits update the diagram immediately, including expected instrument readings. Use **Save** to persist them. For a controller board select the breadboard and the hole of its first header contact, on the `esp` that is J1.1. Only holes where the whole board fits are offered. Before occupancy checks, the choices are b15-b63 and i1-i49 on the legacy BB830 and PRT-12615. Use i15-i63 and b1-b49 on a BB830 with reversed markings or the MB-102. Inspect the resulting pin list. For a resistor, enter each lead hole independently of its body. Clear a hole field to leave that lead loose. Drag or rotate the body without moving those ends. For a SH1106 choose the exact VCC hole to mount it. On row i, **Move OLED wires to row J** explicitly relocates direct OLED wire ends to the same columns, clearing their routes and confirmations. The optional carrier remains visual only.
3. In **Select / Move**, clicking two holes only inspects them. Drag an existing colored endpoint directly or select the wire first and drag a white end handle. **Move endpoint** also lets you do this without moving devices. Check the exact ID next to the green target before dropping. A red occupied or covered target cancels the drop. The highlighted strip describes internal connectivity, even if the wire has no measured continuity. Drop on empty canvas in shared wiring to pull a connector free. Escape cancels a drag. Reconnecting can trim bends that double back or create a large detour.
4. Choose **Add wire**, a color and **Circuit** or **Test leads**. Click two exposed contacts in either order. In shared wiring, click blank canvas for the second end to create a movable `loose` socket instead. Select its body to change the connector. A wire starts straight. Select it to change **From**, **To**, evidence, label or color. Drag a teal midpoint to add a bend, drag a white handle to move it, double-click a bend to remove it. Select **Straighten** to remove all bends. Change the kind in shared wiring and review guide lead membership.
5. Manual wires and newly seated parts start with `evidence: "unverified"`. Unverified, inferred, observed and loose links do not establish continuity. Physical occupancy still matters. For a proposed topology in a walkthrough, explicitly choose **Planned circuit** to set planned evidence on the relevant wires and mounts. Never select verified solely to make a net highlight. Hover over individual holes to inspect the strip. Check rail splits separately.
6. Press **?** for shortcuts. Use Escape to cancel, Delete or Backspace to remove, Ctrl+Z to undo and Ctrl+Y to redo. In Guide, Left and Right move through actions across steps. Space marks the current action done and goes to the next one, wherever the focus is, except in text fields. A step with one action at most is marked as a whole. Shift+Space removes the mark of the current action. The arrows move even when a button or the step selector has the focus. Ctrl+S uses the usual save workflow, without changing the recorded revision. Use **Fit** after large moves. **Save** writes explicitly, **Save as** creates a separate draft and **Export → JSON** downloads native JSON. Importing opens a draft. Review warnings, translations and actual placements before publishing.

## Current bench state

A bench points to one published whole state revision. An ordinary save leaves this pointer unchanged. Treat a partial state as a subsystem only. See the [agent workflow](AGENT_GUIDE.md).

## Publish through the local API

POST `{content}` to `/api/documents` with an Idempotency-Key. For a state include its bench ID in the envelope. The default status is draft. PUT `{"status":"published"}` to `/api/documents/{id}` with the document ETag in If-Match and a new key. Use a full content object to save edits.

### From hardware to a checked diagram

Use `GET /api/catalog/components` and `GET /api/catalog/components/{type}` to inspect pins, limits and open questions. Validate against `GET /api/schema`.

## Check the wiring electrically

POST `{diagram}` to `/api/diagnostics` to review electrical and layout findings. Review the intended drawing separately from recorded continuity. For an exact revision use `GET /api/revisions/{id}/connectivity?context=physical`. Only verified connections are eligible in that context. Never override evidence to silence a finding.

## Compare with the bench and create assembly steps

Include the bench ID and current revision as `bench` and `baseline` in diagnostics. An optional `step` selects a step ID. POST the same request to `/api/assembly` to save a procedure draft. Review every proposed action before following it.

## Record actual measurements

Only record what was actually observed. POST to `/api/measurements` with `source` containing the revision ID, applicable run ID and stable step and action IDs. Preserve the reported value, quantity, unit, contacts, power state, time and recorder. Never infer a measurement from check marks, expectations or a calculated result. Keep unsaved instrument series separate. An attachment goes to `/api/measurements/{id}/attachments`.

## Native data contract

The root is a single object. All keys and IDs are case-sensitive. "Text" in the localized fields above means a language map or legacy nonempty string. Other string fields remain plain strings. Use meaningful text even though whitespace alone can pass the length check. "Number" means a finite JSON number. Use `true` and `false` for booleans. Arrays are ordered and may be empty unless otherwise indicated. There is no field to import a new catalog definition. Use only documented fields. The REST API rejects unsupported properties.

### Root fields

| Key | Required | Value and behavior |
| --- | --- | --- |
| `kind` | Yes | `state` with no steps or `procedure` with ordered steps |
| `scope` | States only | `whole` or `partial` |
| `version` | Yes | Integer 2 |
| `title` | Yes | Text shown over the canvas. |
| `verification` | Yes | Localized verification status. A prefix of `Edited` also triggers the guide review notice. |
| `warnings` | Yes | Array of localized messages displayed alongside computed warnings. Use `[]` when none are authored. Warnings apply globally. |
| `power` | Yes | `"off"` or `"on"`, the intended diagram state outside a guide step, or `"unknown"` for unconfirmed power. Steps only accept on/off. Prefer `"off"`. Each step declares its own state. |
| `devices` | Yes | Array of device objects. |
| `wires` | Yes | Array of wire objects, including all possible temporary leads. |
| `steps` | Yes | Ordered array of step objects. `[]` opens the wiring editor without a walkthrough. |
| `requiredNets` | No | Array of two-element endpoint arrays, for example `[["esp:J3.10","R1:1"]]`. No checks when omitted. Each pair asserts permanent continuity. It creates no connection. |
| `exclusions` | No | Reviewed [electrical findings](#check-the-wiring-electrically) as `{code, contacts, reason}`. Errors cannot be excluded. |
| `reviewRequired` | No | Boolean, effectively false when absent. Set true for instructions needing review. The editor sets it on many edits to guided diagrams. It is a reminder, never a safety interlock. |
| `original` | No | Arbitrary JSON retained by the Wokwi converter. Omit for new native diagrams. Preserve if editing a conversion. |

The library generates document IDs. An imported file starts as an unsaved copy.

### Device objects

| Key | Required | Value and behavior |
| --- | --- | --- |
| `id` | Yes | Unique among devices. ASCII letters, digits, dot, underscore and hyphen only, one or more. No spaces or colons. |
| `name` | No | Display name of this physical instance. A single string across languages and steps. Names may repeat. Omit or clear it to restore the usual caption. |
| `label` | No | Localized diagram caption. The existing display rules for short labels and model or value defaults apply when the name is blank or absent. |
| `description` | No | Multiline notes for this instance. Supply a language map. Legacy strings remain valid. Separate from catalog text. |
| `type` | Yes | Exact catalog key below, or the special `unknown` type. Multiple instances can share one type. |
| `x`, `y` | Both | Absolute numbers in canvas units. Negative and fractional values are allowed. Origin of the unrotated catalog box, before scaling. |
| `sizePercent` | No | Integer 10-150, default 100. Scales this drawing and its contacts uniformly. For example, use `"sizePercent": 25` for a lamp at quarter size or `"sizePercent": 150` to enlarge a sensor by 50%. Allowed on types with `capabilities.canResize` and on unknown placeholders. Physical dimensions and wire bends stay unchanged. |
| `rotation` | No | Clockwise degrees `0`, `90`, `180` or `270`, default `0`. Pivot is the box center. |
| `mount` | No | ID of an existing `bb830`, `prt12615`, `steckboard3k5v` or `mb102`, or of a soldered board. Supported by `esp`, the controller boards below, `resistor`, `sh1106`, `post` and other parts with a header. For `gravityCable` it is the ID of a `dfr0845`. Omit for a loose device. This is not a map of pin names to holes. |
| `usbPower` | No | Only `usb`, `usbCCable` and `usbCToC`. Recorded source state `"on"`, `"off"` or `"unknown"` (default). No sensing or control. Independent of diagram and step power instructions. ON during an OFF instruction warns. OFF removes the modeled USB source, unknown retains conservative legacy supply checks. |
| `clipPosition` | No | Only `probe`. Local absolute contact `[x,y]` before rotation, default `[152,58]`. Drag the clip in Select mode within 100 drawing units of this default. The wire still references `clip`. The control close-up shows the standard position. |
| `cableEnd` | No | Only `sen0601`, `sen0641`, `usb`, `usbCCable` and `usbCToC`. Local `[x,y]` of the cable jacket end before rotation, default `[300,68]` for `sen0601`. Its four conductor contacts move along. On a USB host cable it is the computer plug, default `[-90,22]`, and no contact moves. |
| `carrier` | No | For `sh1106`, a breadboard instance ID. For parts of a custom PCB, the ID of a `pcbOutline`. Moves the drawing with the board without inserting or connecting any pins. Absolute x,y remain required. |
| `outline` | No | Only `pcbOutline` (10 to 300), `perfboard` and `stripboard` (10 to 200). Width and height `[mm, mm]`. Parts of a custom PCB use 20 units per mm, the two boards with holes use 16 units per 2.54 mm. |
| `holes` | No | Only `perfboard` and `stripboard`. Columns and rows, at most 2500 holes. Enter the count of the real board, since it can be smaller than the size allows. |
| `joints` | No | Only [soldered boards](SOLDERED_BOARDS.md). Array of `{hole, evidence}`. A lead or wire end joins the copper only in a listed hole. `evidence` is optional and follows the wire rules. Never list a joint that nobody planned or saw. |
| `cuts` | No | Only [soldered boards](SOLDERED_BOARDS.md) with copper strips. Array of `{between: [hole, hole]}` for two neighbouring holes of one straight strip, or `{hole}` on `stripboard`. Optional `evidence`. In a current state a cut separates only when `verified`. |
| `drills` | No | Only `perfboard` and `stripboard`. Up to 20 mounting holes `[x, y, diameter]` in mm from the upper left corner of the component side. Holes they touch are unusable. |
| `ways` | No | `pinHeader` and `socketStrip` take 1 to 40, default 4. `terminal254` takes 2 to 4, default 2. Number of contacts. IDs run from `1a`, `1b` on. |
| `address` | No | Bus address of this unit as an integer, for parts with `i2c` or `modbus` in the catalog. I²C parts accept only the listed addresses, for example `65` (0x41) for a second `ina260`. Modbus parts accept their range. Enter it only when somebody set or read it. Omitted means not checked, never the factory value. |
| `baud` | No | Only parts with `modbus` in the catalog, one of their listed rates. Same rule as `address`. |
| `polarity` | No | Only parts with `polar` in the catalog, such as `com20` and `cop20fs`. `"center-positive"` or `"center-negative"` as measured on this unit. Without it `center` and `sleeve` carry no sign. |
| `piece`, `span`, `conductors`, `stripped`, `length` | No | Only parts with `cord` in the catalog. See [Cut cables](#cut-cables). |
| `socketed` | No | Boolean for a part with several contacts on a soldered board. True means that female headers are soldered and the part can be taken out. |
| `headers` | No | Only `rp2350wBare`, `esp32c6xiao` and `esp32c6firebeetle`, which come without soldered headers. `true` records that somebody soldered male headers. Without it their header contacts are bare holes, and a board plugged into a breadboard or a female header raises `headers-missing`. |
| `usbData` | No | Only the USB cables that take `usbPower`. `"data"` or `"charge"`. Omit it when nobody checked. A charging cable on a controller raises `usb-charge-only`. |
| `leadHoles` | No | Resistor only. Two entries in terminal 1, 2 order. Each is a breadboard hole ID or an absolute floating `[x,y]` pair. Hole IDs must be distinct. Supply `mount` exactly when at least one entry is a hole ID. |
| `leadVia` | No | Resistor only. Two arrays of absolute finite `[x,y]` bend points, one per lead in order from body to tip. Empty arrays mean no extra bends. |
| `connector` | No | For `loose` only. One of `unknown` (default), `pin` (Dupont male), `socket` (Dupont female), `bare`, `tip` or `clip`. |
| `evidence` | No | On `esp`, `sh1106`, `resistor` or `post`, describes all contacts with the mounting board. See evidence rules below. |
| `reversedMarkings` | No | BB830 only, shared across steps. Boolean, default false. See the BB830 conversion rules below. |
| `splitRails` | No | Boolean for a breadboard. True splits every rail after contact 25. False makes them continuous. Omit for the model default, true on `prt12615` and false on `bb830` and `mb102`. |
| `ohms` | No | Nonnegative number in Ω for a resistor. Use `10000` for 10 kΩ. The editor creates 10 kΩ resistors and then asks for the value from a standard series and the `variant`, but import does not fill a missing value. An axial `resistor` draws the IEC 60062 colour code of any value with two (4 bands) or three (5 bands) significant figures from 0.1 Ω up to the white (×10⁹) multiplier, for example 10 kΩ ±5 % as brown, black, orange, gold. Other values draw no bands. |
| `variant` | No | Chosen variant of a part family that the library lists once, as an object of the keys that family declares. The editor asks for it in a second step after placing. `battery`: `size` `AA` or `AAA` (absent draws AA). `resistor`: `tolerance` in percent (`20`, `10`, `5`, `2`, `1`, `0.5`, `0.25`, `0.1`, `0.05`; absent draws gold, ±5 %, on 4 bands and brown, ±1 %, on 5) and `bands` `4` or `5` (absent: 4 when two significant figures show the value, else 5). Example: `{"id":"R1","type":"resistor","ohms":4700,"variant":{"tolerance":5,"bands":4}}`. Omit a key while unknown. The resistor value stays in `ohms`. |
| `farads` | No | Only `smdCapacitor`. Positive capacitance in F, such as `1e-5` for 10 µF. Omit it while nobody chose the part. |
| `rating` | No | Only `diode`, `tvs`, `fuse`, their SMD counterparts and `ldo33`. For the regulator `volts` is the maximum input and `amps` the output current. `{volts, amps, bidirectional}` as [read from the part](#headers-splices-test-leads-and-protection-parts). |
| `ratio` | No | Numeric `1` or `10` for a passive probe. Display defaults to 10×. Specify it explicitly. |
| `mode` | No | Meter setting from the mode list below. The face shows off if absent. Use explicit `"off"` for a meter used only by steps. |
| `settings` | No | Scope, meter or probe only. Object mapping catalog control IDs to nonempty intended value strings. See Instrument actions. |
| `part`, `ports` | Only for `unknown` | `part` is descriptive text. `ports` is an array of unique nonempty strings without colons. Use only known labels, or `[]`. The renderer shows an unverified placeholder, width 248, height 70 + 26 per port, ports at (12, 56 + 26i) for zero-based index i. |

In **Edit wiring**, select any device to edit **Name** and **Description**. The name appears on the canvas and schematic. The inspector and canvas tooltip show the notes. For a language map, editing the description changes only the interface language. Use **Translations** for the others. Both fields travel in `devices[]` in native JSON, file and preview API responses and snapshots. On preview PATCH send the complete devices array, including names to keep. A description map merges by language for matching IDs.

Rhizo Edge's *Device Naming Conventions* suggest a location and number, then an optional alias for Hubs (`D01-HUB01 Asgard`). For Nodes, include the board code before the optional alias (`D01-N01 C3 Odin`, `D01-N02 P2 Thor`). These are examples. Bench Wiring imposes no naming pattern and never infers a board, location, connection or verification status from the text.

A device ID such as `DMM` is chosen by the author. A type such as `meter` selects its pins. A wire referring to `meter:COM` fails if the meter's ID is `DMM`. Unsupported types do not automatically become placeholders in native files. The separate Wokwi importer can translate some parts, including the C3 DevKitM-1 and resistors. Native files use `devices` and `wires`, never Wokwi `parts` and `connections`.

### Photographs, loose ends and evidence

**Verified by me** adds `"placementConfirmed": true` to an individual wire and displays a purple diamond. **Remove my confirmation** clears it. Missing or false means no confirmation. It is independent of `evidence` and never changes continuity analysis. For example, a user can confirm the placement of a wire previously recorded from a photo while electrical continuity remains unknown.

```jsonc
{"id":"green","kind":"circuit","from":"board:j6","to":"board:j21","color":"#16a34a","evidence":"observed","placementConfirmed":true}
```

Never set this flag from images, software checks or generated instructions. Preserve it on unchanged connections. Clear it on either endpoint change, including detaching, and downgrade stale electrical evidence. Color changes and routing bends alone do not change contacts. A step that overrides an endpoint does not inherit the original placement confirmation. When editing raw JSON or sending API replacements, the author is responsible for clearing stale claims.

Keep every visible cable. Use `observed` for a visible attachment, `inferred` for estimated destinations and `unverified` when evidence is unavailable. Use `verified` only for an explicitly established electrical connection. Choosing this value records the author's assertion. The app cannot perform a physical check. Add a bilingual label describing which end is uncertain. Selection and hover show details. Eye markers denote visual observations, question marks denote uncertainty and check marks denote electrical verification.

State and procedure content use explicit evidence. Use `planned` for intended design connections and `unverified` for unconfirmed physical wiring. Only verified mounts and verified wires between real endpoints can establish recorded continuity. Preserve independent placement confirmations. Internal strips and device groups remain as specified by the catalog. Absence of a warning is never clearance to apply power.

A flat cable (FPC) or two boards plugged together are **one** wire between two whole-connector contacts, for example `cam:FPC` to `mcu:CAM` or `exp:B2B` to `mcu:B2B`. It joins every line with the same name. Do not draw 24 single wires. The single contacts of a camera module (`D7`, `PCLK` and so on) are there for reading and measuring. A cable in the wrong socket raises `ribbon-mismatch`, a supply outside the range of the module `ribbon-supply`. The same sensor name does not prove the same cable.

For an unknown destination, create a separate `loose` device at the visible end and reference its `test` pin. Do not invent a hole ID. This device has no footprint, never joins nets and cannot terminate a verified wire. Use one per end. Use two for a completely loose cable. For a disconnected probe, leave its tip and clip unwired or draw a lead from `P1:clip` to a movable `loose` device with `connector: "clip"`. Use `tip` similarly. In shared editing select a wire and choose **From → Loose end** or **To → Loose end**, then drag the new end and choose its connector style. Reconnecting an explicitly marked wire resets its evidence to inferred.

The blue 1.3-inch `sh1106` artwork follows the [ETT module drawing](https://www.ktron.in/wp-content/uploads/2024/08/1.3-Inch-I2C-IIC-Blue-1.pdf) and the reported VCC-first variant. Facing the display with the header at the top, the drawing reads VCC, GND, SCK, SDA. The referenced module calls power VDD. Keep the existing clock endpoint ID `SCL` for the marking SCK. Variants differ. Confirm the real markings before using the pin order. Use `mount` only for this specific 16-unit pitch layout. A `carrier` is purely visual and mutually exclusive with `mount`.

### Wire objects

| Key | Required | Value and behavior |
| --- | --- | --- |
| `id` | Yes | Unique among wires. Same allowed characters as device IDs. Keep this stable when editing steps. |
| `from`, `to` | Both | Two distinct existing endpoints. Direction controls route order, not conductivity. |
| `kind` | Yes | `"circuit"` for permanent wiring, `"lead"` for temporary connections. |
| `color` | Yes | `#` followed by exactly six hexadecimal digits. Examples include `"#161c27"` for black and `"#ff4e59"` for red. Names and shorthand fail. |
| `gauge` | No | `{"awg": 22, "core": "solid"}`, `core` is `solid` or `stranded`. The editor offers the six colors of the Adafruit 1311 set as a preset. It changes no check and states no current rating. |
| `fromConnector`, `toConnector` | No | Independent Dupont end types `"pin"` (male) and `"socket"` (female). Omit for unspecified ends. A circuit jumper held by a probe tip can have two pin ends even when one endpoint is `P1:tip`. These settings describe the jumper. Keep the probe cable and ground clip separate. On a loose end the explicit wire style takes priority over its device drawing. A socket at a breadboard hole or male pin directly on the OLED header triggers a warning and excludes the wire from continuity checks. |
| `placementConfirmed` | No | Boolean. True only when the user has personally checked both physical ends in the depicted positions. Omit for new wiring. |
| `evidence` | Yes | `planned`, `observed`, `inferred`, `unverified` or `verified` for the whole connection. Use the least certain endpoint. |
| `via` | No | Ordered array of absolute numeric `[x,y]` bend pairs from source to destination. Omit or use `[]` for a straight segment. End coordinates come from the pins. |
| `side` | No | `top` (default) or `bottom`, only between two holes of one soldered board. A wire on the bottom lies on the pads and leaves the holes free. |
| `link` | No | `insulated` (default), `bare` or `bridge`, same condition. A bridge is solder between two neighbouring holes and needs no joints. |

Conducting wires join endpoints only. Bends, crossings, overlapping artwork and matching colors do not create junctions. Use different free holes on the same strip for a branch. Identical colors have no electrical meaning. A plain wire is enough for a jumper between holes. The `jumper` device is a two-ended cable with internal continuity. The `post` device represents a single mounted jumper with one exposed test end.

### Screw terminals, stripped leads and barrel plugs

Catalog pins can carry `contact`, which names the drawn attachment.

| `contact` | Physical attachment |
| --- | --- |
| `screw` | Wire entry of a screw terminal. The clamping screw is behind it. |
| `lead` | Stripped end of one conductor that belongs to the device cable. |
| `pad` | Solder pad or plated header hole. |
| `port` | Connector position, such as USB, JST, BNC or a barrel plug. |

These are catalog facts. Do not add them to the diagram JSON. Connect a `lead` to a `screw` with an ordinary circuit wire in the conductor color. Leave `fromConnector` and `toConnector` out, because neither end is a Dupont part.

A barrel plug carries two conductors. Pins with a catalog `connector` (`dc12:plug`, `dc595:plug`, `solar:plug`, `dcJackScrew:jack`) connect as a whole. One wire from a plug to a jack of the same `kind` joins center to center and sleeve to sleeve. Different sizes, two plugs, or a plug wired to a plain contact give a warning and join nothing. The `+` and `-` contacts beside a supply plug are its center and sleeve. Use them for a meter or a separately wired conductor, not together with a mated `plug` wire for the same path.

Parts named by position (`com20`, `cop20fs`, `dcPlug`, `dcJack`, `dcPlugScrew`) have `center` and `sleeve` instead of `+` and `-`. A mated wire joins center to center here too. To make a cable, draw wires from the two solder lugs of `dcPlug` or `dcJack`. To use the original plug of a supply, [cut its cable](#cut-cables) instead of drawing a second plug. A male plug in `dcJackScrew` reaches its `+` screw with the center, whatever the polarity is.

### SEN0601 and its fixed cable

The sensor has its own cable. `VCC`, `GND`, `A` and `B` are its brown, black, yellow and blue conductors. Connect each with one circuit wire from the sensor contact straight to the terminal, for example `soil:A` to `dongle:A`. That wire is the conductor, so add no extension wire, no `loose` part between and no Dupont `fromConnector` or `toConnector`. Use the conductor color. An unused conductor needs no wire.

`cableEnd` moves the end of the cable jacket together with all four contacts. Omit it for the default `[300,68]`. Stored `via` bends stay where they are. The drawn length is illustrative. The real cable is 2 m long.

On `usb`, `usbCCable` and `usbCToC` `cableEnd` moves only the computer plug, so the cable can leave the breadboard as on the bench. The plug in the board and its `USB` contact stay where they are. Omit it for the default `[-90,22]`.

### Cut cables

A part with `cord` in the catalog has a cable that a person may cut, shorten or split into conductors: `com20` (its DC output cable), `dcJackCable25`, `jumper` and the cables and spools built like `litze4`, such as `qtCable` and `debugMale`. End A of the cord is the part itself, end B its far end. The catalog lists each conductor with the contact where it ends, `a` and `b`.

Every piece is a device of the same type. The catalog gains nothing and no other part stands in for a piece.

| Key | Meaning |
| --- | --- |
| `piece` | On a piece only: the ID of the uncut device it was cut from, of the same type. The device it names keeps its ID and holds the rest. |
| `span` | `[start, end]` of the cord this device holds, from end A at `0` to end B at `1`. Order and drawing only, not a length. Omit for the whole cord. |
| `conductors` | Conductor IDs from the catalog that this device holds after somebody split the cable. Omit for all. |
| `stripped` | Cut ends that are stripped: `"a"` at the start of `span`, `"b"` at its end. Only an open cut end can be listed. |
| `length` | Planned length of the piece in mm, as an instruction. Never a measurement. |

A piece has the contact IDs of the part. A cut end takes the ID of the contact that its conductor has at that end. The supply side of a cut `com20` keeps `center` and `sleeve`, so the supply still feeds them. The plug side keeps `plug`, and its `center` and `sleeve` are now the cut conductor ends behind the plug. A length cut from `litze4` has `A.1` to `B.4` like the whole spool. Where two ends would get one ID, the cut end gets `~a` or `~b` after it, such as `VCC~a`.

- Only the piece that holds end A with all conductors is the part. It keeps the signals, voltages, supply currents and rules of the part. Every other piece is a plain cable.
- A cut end joins nothing until it is stripped. A wire or meter lead on an insulated cut end raises `cut-end-insulated`.
- A circuit wire from a cut end is that conductor going to its terminal, as with the [SEN0601](#sen0601-and-its-fixed-cable). The canvas draws it as the continuation of the conductor in the color of the wire, with its bare end at the terminal. Its cut end stays fixed, so drag the other end, or drag from an unused cut end to lay a new one. Do not add an extension wire.
- Two pieces that hold the same conductor over the same stretch raise `cord-overlap`.
- Preparation counts all pieces as the one part they were cut from.

```text
{"id":"PS1","type":"com20","x":750,"y":1510,"span":[0,0.5],"stripped":["b"]}
{"id":"P","type":"com20","x":1842,"y":827,"piece":"PS1","span":[0.5,1],"stripped":["a"]}
```

A step before the cut keeps the cable whole: put the piece in `layout.absent` and clear the fields of the device with `{"id":"PS1","span":null,"stripped":null}`. In **Edit wiring** the **Cable** section of the inspector does this: **Cut cable** halves the stretch the device holds and selects the new piece, **Split off** takes one conductor out of a multicore cable, **Join back** returns a piece. In a step the cut starts there and earlier steps keep the whole cable. The checkboxes mark each cut end stripped.

In a walkthrough cutting and stripping are separate actions. `"cut": ["P"]` on an action names the pieces it cuts off and `"strip": ["PS1","P"]` the devices whose cut ends it strips. Give the step the stripped state. Before the cutting action Guide draws the cable whole, before the stripping action the ends insulated. Electrical checks use the complete step, as with [staged wires](#reveal-one-wire-at-a-time). Later steps show the cut cable as their layout says.

### Headers, splices, test leads and protection parts

- `pinHeader` has four separate pins. `1a` to `4a` go into the breadboard, `1b` to `4b` take female sockets. Set `mount` when the lower ends sit in holes.
- `leverSplice` joins its three clamps. `hookLead` joins `banana` and `hook`. `cableGland` has no contacts and takes no wires.
- `diode` and `tvs` have `K` (cathode, the printed band) and `A`. Across a supply or a load, `K` goes to the positive side. In series against reverse polarity, `K` goes to the load. They join no nets.
- `fuse` joins `1` and `2` as long as the fuse is intact. Place it next to the supply.

Store what is printed on the part in `rating`, for example `{"volts": 40, "amps": 1}`. For a `tvs`, `volts` is the stand-off voltage and `"bidirectional": true` marks a type without polarity. Leave out every value nobody has read. The electrical check then reports it as unknown.

`ports` in the catalog lists documented connector data with a source for each value. Do not fill gaps from similar parts.

### DFR0845 and its Gravity cable

The socket order is T, R, -, + with the screws at the top, as printed on the board and drawn in the V1.0 documents. T receives controller TX. R drives controller RX. Both lines have pull-ups to the + supply, so use 3.3 V at + with an ESP32.

Both 12 V screw pairs share one isolated rail. `IN+` and `12V` are one net, as are `IN-` and `GND`. The internal supply feeds the rail through a diode, so one external 12 V source is allowed. A and B stay separate. The 120 Ω switch is not modeled.

`gravityCable` is the supplied plug. Pins `1` to `4` are its contacts and `green`, `blue`, `black`, `red` are the crimped conductors in that order. The order comes from the cable photo. A different cable can use other colors, so trace by position.

- **Plugged.** Set `mount` to the DFR0845 ID and align the contacts. On an unrotated module at (x, y) the cable goes to (x + 110, y + 230). The rotation must equal that of the module. A reversed or shifted plug joins nothing.
- **Unplugged.** Omit `mount` and place the plug anywhere else. The conductors keep their IDs and destinations, and the module is disconnected. A step can override `mount`, `x` and `y` to show plugging or unplugging.
- **Conductors.** Each one is an ordinary circuit wire from `cable:green` and so on, with `"toConnector": "socket"`. The catalog field `wireEnd` fixes this end, so a missing or different value changes nothing. A free end goes to a `loose` device with `"connector": "socket"`. Female ends need a male pin, for example `post:test`. A breadboard hole gives a warning and is excluded.
- **Evidence.** `evidence` on the cable describes the plug contact. Evidence on each wire describes its free end. Both must qualify for continuity.

The editor adds the plug, four conductors and four loose ends together. Drag the plug onto the socket or away from it, or use the Gravity socket selector. Drag each Dupont end separately. The crimped end cannot be moved.

### DFR0457 and its 3-pin Gravity cable

`gravityCable3` is the cable supplied with the DFR0457, built like `gravityCable`. Pins `1` to `3` are the PH2.0-3P plug and `green`, `red`, `black` the crimped conductors in that order. The DFR0457 socket takes it by position: 1 `control` (signal), 2 `signalVCC` (not connected on the board) and 3 `signalGND`. On an unrotated DFR0457 at (x, y) the plug goes to (x + 256, y + 78), with the rotation of the module. A 4-pin plug does not fit this socket and the 3-pin plug fits no other.

The three conductor ends sit in one female 2.54 mm housing. Each conductor is still an ordinary circuit wire from `cable:green` and so on, ending on three neighbouring pins in one row, such as `HDR:1b`, `HDR:2b` and `HDR:3b` of a `pinHeader` with `"ways": 3` in the breadboard. The housing has no key, so it may go on either way round. Ends that are not side by side raise `housing-split`. Add no jumper between header and module: the cable is the connection, and Preparation lists it once.

In **Edit wiring** the editor adds the plug with its housing on three loose ends. **Housing onto** in the inspector of the cable chooses a header, the first pin and whether the housing is turned round, and **Push the housing on** moves all three ends at once.

### Custom cables

`customCable` is one type for any cable described by its two ends and its conductors, instead of a new part per cable. `harness` on the device holds the choice:

| Key | Meaning |
| --- | --- |
| `a` | End A, the device itself. `ph2`, `jst-sh` and `jst-xh` are keyed plugs for a module socket of their kind. `dupont-f`, `dupont-m` and `bare` take wires, like the ends of `litze4`. |
| `b` | Where each conductor ends: `dupont-f`, `dupont-m` or `bare`. |
| `colors` | Insulation colors from position 1 on, 1 to 12. Their number is the number of conductors. Colors identify conductors, never functions. |
| `housing` | `true` puts the Dupont ends at B side by side in one housing, as with `gravityCable3`. |
| `pitch` | Written by the editor when the plug is seated. Omit it. |

Contacts are `A.1` to `A.n` at end A and `B.1` to `B.n` where conductor n leaves the cable. Conductor n joins `A.n` to `B.n`. As with the fixed Gravity cables, each conductor beyond `B.n` is an ordinary circuit wire to its destination. Its far end is the Dupont contact of `b`, and with `bare` the wire is the stripped conductor itself.

A keyed plug fits a socket of the same kind and number of contacts. PH2.0 with 4 conductors is the Gravity socket of the DFR0845, PH2.0 with 3 the one of the DFR0457, JST SH with 3 the debug socket of the Pico 2 WH. Seated, the plug takes the direction and pitch of the socket. The existing cable types keep their IDs and contacts, the editor offers the same cables as presets of `customCable`.

```text
{"id":"SWC","type":"customCable","x":1004,"y":1118,"rotation":180,"mount":"SW1","harness":{"a":"ph2","b":"dupont-f","colors":["#1c9b5e","#d9302c","#161c27"],"housing":true}}
```

In **Edit wiring** a placed custom cable opens its choice: a preset, end A, end B, the number and colors of the conductors and one housing. **Variant** in the inspector opens it again. Conductors that remain keep their wires and destinations. Preparation lists each build once with its ends, such as `PH2.0 → Dupont F 1×3`.

`dcJackScrew` is the 5.5 × 2.1 mm female jack with two screws. `terminalBlock` splices up to four conductors. Way n joins `na` to `nb`, and ways stay separate. See Example 12 for both parts.

### Step objects

| Key | Required | Value and behavior |
| --- | --- | --- |
| `title` | Yes | Short text heading. Order comes from the array. |
| `power` | Yes | `"off"` or `"on"` for the circuit under test. Name other supplies and their states in the instructions. |
| `instruction` | Yes | Text explaining what to disconnect, connect, configure and observe. |
| `expected` | Yes | Text shown to the operator. Write the actual criterion and units here, even if numeric metadata is present. |
| `stop` | Yes | Text describing failure, uncertainty and what action to take. |
| `id` | Yes | Stable step or action ID, unique throughout the document. Use letters, digits, hyphens and underscores. Marks belong to runs. |
| `completableBy` | No | Who may set the marks of the step and of its actions without a value of their own: `"any"` (default, usual), `"person"` (for what an agent cannot do or see, such as a physical connection) or `"agent"` (rare, only for what an instrument shows). The person may always remove a mark. The last action closes its step whoever may mark the step. |
| `layout` | No | Step-specific changes to shared wiring, defined below. |
| `leads` | Yes | Array of **wire IDs** whose kind is `lead`. Use `[]` for no temporary connections. Device IDs, endpoints and circuit wire IDs fail. |
| `meter`, `mode` | Together or neither | `meter` is an existing `meter` instance ID. `mode` is one supported mode. Overrides that meter for this step only. |
| `min`, `max`, `unit` | No | Independent optional numbers for lower and upper bounds and text for the unit. No automatic comparison, ordering check or unit conversion. |
| `preview` | No | Expected instrument display object, described in Expected instrument displays. |
| `actions` | No | Ordered array of [actions](#actions). Each is one operation that a person does and checks alone. Without it the step itself is the only action. |
| `command` | No | Nonempty display-only text. Include only if the user has specified or confirmed the external procedure. |

Start a run for progress. Marking the final open action completes the step. Reopening an action reopens the step. Export, duplication and publication never transfer progress. A check mark cannot establish electrical verification or authorize a bench update.

No automatic delays, pass/fail branches or recorded measurements are defined. Use prose for procedure-specific settings. The current guide uses `expected` rather than rendering a range from `min` and `max`.

### Step-specific wiring

Each step starts with the shared devices and wires. Apply only that step’s optional `layout` before resolving connections, warnings and previews. Omitted properties inherit shared values. A later step starts again from the shared layout. The action sequence described below still applies. Use `power`, `meter`, `mode`, `leads`, `actions` and `preview` on the step itself.

All five arrays inside `layout` are optional.

- `absent` lists unique shared device IDs to omit on this step. For example, use `"layout":{"absent":["DMM"]}` after a measurement. Repeat on each step without the meter. Mounted parts and devices on a missing carrier are also absent. The canvas, analysis and snapshots omit their wires and required net pairs involving their pins. Other required pairs remain checked. Overrides and selected step leads are retained for restoration. Actions, meter settings and previews must refer to present devices and connections. Describe physical disconnection explicitly in the instructions.
- In **Edit wiring**, select a device on a step and choose **Remove from this step**. With the selection cleared, use **Restore on this step**. **Set device step range** replaces the device's previous choices with one inclusive interval. Use shared wiring to select a device absent from every step.

- `devices` contains changes keyed by an existing device `id`. Each object requires that ID. Allowed changes are `x`, `y`, `rotation`, `sizePercent`, `mount`, `usbPower`, `usbData`, `headers`, `clipPosition`, `cableEnd`, `address`, `baud`, `polarity`, `leadHoles`, `leadVia`, `connector`, `carrier`, `evidence`, `splitRails`, `ohms`, `rating`, `ratio` and `settings`. Supply full control settings when overriding that object. Use the same values and units as for shared devices. When moving a board include new absolute positions for its mounted parts. Device creation and deletion are shared.
- `wires` contains changes keyed by an existing wire `id`. Each object requires that ID. Override `from`, `to`, `color`, `fromConnector`, `toConnector`, `evidence`, `placementConfirmed`, `gauge` or `via`. Each device or wire ID can occur once per change array. Use `null` to clear an optional inherited property, such as `via` or `mount`. Required fields cannot be cleared.
- `added` holds complete wire objects local to this step, with new IDs and no `label`. Include the IDs of local measurement leads in `leads`.
- `removed` lists unique IDs of shared circuit wires to omit in this step. To omit a test lead, leave it out of `leads`. Keep action references consistent with visible connections.

For example, if the shared diagram defines wire `red` and a test post `TP2`, the fragment `"layout":{"wires":[{"id":"red","to":"TP2:test","via":null}]}` moves the red endpoint and removes its bends only in that step. Verify the actual net at the new point. Review every translation of instructions, expected values, action descriptions and stop criteria after a change. The editor cannot infer new acceptance limits from wiring.

## Supported device catalog

The tables are generated from the application catalog. All component IDs are listed here. `unknown` is the separate placeholder described above. Numeric pin IDs in the tables are strings when used in endpoints. Copy the Greek capital omega `Ω` in `VΩ` exactly (U+03A9). Use ASCII `-` and `+` in terminal IDs.

<!-- catalog:start -->

<!-- Reviewed model, layout, schema and catalog SHA-256 342ba892b62f8ca79d51d6722e0823b833b0f2e5569d32afe8c336065cdc4f79 -->

Supported meter modes are `off`, `resistance`, `continuity`, `voltage`, `current`, `frequency`.

### Support levels and limits

- `physical` - Documented contact geometry or front-panel layout. Dimensions are illustrative.
- `functional` - Documented terminal functions with schematic positions.
- `partial` - Only the listed functions are represented. Verify variant, plug or markings.
- `mechanical` - No electrical contact. Drawn for space and cable routing only.
- `unsupported` - No native device type. Do not invent endpoints.

| Type | Manufacturer and model | Category | Level | Breadboard support | Supply | Limits |
| --- | --- | --- | --- | --- | --- | --- |
| `esp` | Espressif ESP32-C3-DevKitM-1-N4X | controller | physical | Contacts J1.1, J1.2, J1.3, J1.4, J1.5, J1.6, J1.7, J1.8, J1.9, J1.10, J1.11, J1.12, J1.13, J1.14, J1.15, J3.1, J3.2, J3.3, J3.4, J3.5, J3.6, J3.7, J3.8, J3.9, J3.10, J3.11, J3.12, J3.13, J3.14, J3.15 | 3.3 V logic. USB, 5V or 3V3 supply. | Use one input. Check strap pins. GPIO5 reserved for pump control. |
| `meter` | PeakTech P 4390 | measurement | physical | None | Battery | Use COM and the mode-specific socket. No powered resistance tests. |
| `scope` | RIGOL DHO814 | measurement | physical | None | Bench instrument | Primary. BNC shells share protective earth. Low voltage only. No rear LAN or USB controls. |
| `probe` | AUTOUTLET / RIGOL P6100 kit / passive probe | measurement | partial | None | Passive | Generic tip, BNC and clip. Check markings, rating and ratio. Kit count unknown. RIGOL lists the PVP3150 for the DHO814. |
| `resistor` | SparkFun COM-10969 assortment | prototyping | functional | Contacts 1, 2 | Passive, ¼ W | Check resistance. Independent axial leads. Reach warning is illustrative. |
| `usb` | CNC Tech / Delock USB 2.0 A to Micro-B | cable | functional | None | USB 5 V | Whole cable to device. Confirm data support. No individual USB pins. |
| `bb830` | BusBoard Prototype Systems BB830 | prototyping | physical | Continuous rails | Passive | Check rail splits. No pump current. |
| `prt12615` | SparkFun PRT-12615 | prototyping | physical | Split rails | Passive | Split rails after SparkFun. The rail lines of the owner's board run unbroken, so check with a continuity test whether its rails are split. Printed numbers count from the right. Use physical hole IDs. |
| `mb102` | Generic MB-102 | prototyping | physical | Continuous rails | Passive | Representative continuous rails. Check the actual print and rail breaks. |
| `steckboard3k5v` | E-CALL FREI STECKBOARD 3K5V / EIC-406 | prototyping | physical | Continuous rails | Passive | Signal currents only. Check each rail across holes 25 and 26 with power off. Posts have no automatic link to rails, plate or earth. |
| `dfr0845` | DFRobot DFR0845 | communication | physical | None | 3.3-5 V logic, use 3.3 V with ESP | T takes controller TX, R feeds controller RX. Both 12 V screw pairs share one isolated rail. Output up to 2 W, or external 12 V. Keep the isolated return separate. 120 Ω switch state is not modeled. No hot plug. |
| `gravityCable` | DFRobot Gravity-4pin UART cable, supplied with DFR0845 | cable | physical | None. Plugs into `dfr0845`, `sen0368`, `sen0575` | Passive | White PH2.0 plug to four female Dupont ends. Socket position sets the function. Conductor length is illustrative. |
| `sen0601` | DFRobot SEN0601 | sensor | functional | None | 5-30 V DC | Four stripped conductors at the end of its own 2 m cable. Connect them to screw terminals directly. Modbus RTU, 8N1, address 1 and 9600 baud from the factory. Assign distinct addresses separately. Verify conductor colors. |
| `fit0737` | DFRobot FIT0737 | communication | physical | None | USB host | USB stick with a pluggable 4-way screw block. Check A/B on unit. 5V comes from the host. No assumed isolation. |
| `dfr0523` | DFRobot DFR0523 | actuator | physical | None | 5-6 V DC, 1.8 A continuous, 2.5 A peak | Pump and PPM driver together. No 12 V or breadboard supply. Verify D thresholds and startup before use. M± are motor outputs. |
| `dfr0457` | DFRobot DFR0457 | actuator | partial | None | 5-36 V VIN, 3.3-10 V control | High-side P-channel MOSFET: it switches VIN to VOUT, GND of the load runs through. The control input drives an optocoupler, so control GND and load GND are separate on the board. The controller GND goes to the Gravity connector, not to the load terminal. High switches on. PWM up to 1 kHz. Up to 20 A by the maker, heat sink above 10 A. No freewheel diode on the board, inductive loads need one. Check PH2.0-3P orientation, default off, fuse, wire and connector ratings for peak current. Not the pump driver. |
| `gravityCable3` | DFRobot Gravity 3-pin cable, supplied with DFR0457 | cable | physical | None. Plugs into `dfr0457` | Passive | White PH2.0-3P plug to one 3-way female 2.54 mm housing. Socket position sets the function, on the DFR0457 signal, not connected and GND. The housing fits a 3-pin male header either way round. Conductor length is illustrative. |
| `customCable` | Generic Cable from two ends and its conductors | cable | functional | Contacts A.1, A.2, A.3, A.4 | Passive | Choose end A, end B and the color of each conductor. A keyed plug at end A goes into a module socket of its kind. Dupont ends go on header pins, one housing holds them side by side. Conductor i joins A.i to B.i and nothing else. No current rating is assumed. |
| `ina260` | Adafruit INA260 #4226 | sensor | physical | Soldered boards only, Contacts VCC, GND, SDA, SCL, Alert, VBus, VIN+2, VIN-2 | 2.7-5.5 V logic | Use 3.3 V for ESP pull-ups, 10 kΩ on SDA and SCL. Alert has no pull-up on the board. VIN+ and VIN- are the series path through a 2 mΩ shunt, not a wire and not joined to GND. High side: supply to VIN+, load to VIN-. Low side: cut jumper VB, wire VBus to the load supply, load return to VIN+, supply return to VIN-. Address 0x40, bridge A0 for 0x41, A1 for 0x44, both for 0x45. Reserve 0x44 for SHT45. Check wire and fuse ratings and the shared voltage reference before power. The chip allows 0-36 V and 15 A. Terminal block, board copper and heat can allow less and no separate limit is published. No STEMMA QT connectors. |
| `sh1106` | Binghe 1.3″ SH1106 128×64 | display | partial | Contacts VCC, GND, SCL, SDA | Check PCB and pull-ups | Reported VCC-first variant. Optional four-hole breadboard mount or visual carrier. Verify PCB order and pitch. |
| `loose` | Generic Loose wire end | cable | partial | None | Open | No electrical continuity. Connector illustration only. |
| `dc12` | Seeed Studio 110061506 | power | partial | None | 12 V DC, 2 A output | DC side only. 5.5 × 2.1 mm plug, fits dcJackScrew. Verify polarity. Never feed ESP or DFR0523. |
| `dc595` | GlobTek TR9CB3000LCP-N(R6B) | power | partial | None | 5.95 V DC, 18 W output | DC side only. 5.5 × 2.5 mm plug, does not match dcJackScrew. Verify polarity, voltage and rated wiring. |
| `dc5` | Generic 5 V source | power | partial | None | 5 V nominal | Planning aid only. No matching standalone adapter claimed. |
| `dcJackScrew` | Delock 65421 | cable | physical | None | Passive, rating of the actual part | Two conductors, 5 mm terminal pitch. Verify fit and current rating before use. Verify polarity at the screws. Not for 2.5 mm center pins. |
| `terminalBlock` | Generic 4-way pass-through screw terminal block | cable | physical | None | Passive, rating of the actual part | Each way joins its a and b sides only. Adjacent ways stay separate. |
| `float` | Standex-Meder LS03-1A66-PA-500W | sensor | functional | None | Passive reed contact | 1/2 denote the two leads. Check float orientation and contact state. No motor current. |
| `jumper` | SparkFun / generic 12794 / 12795 / 12796 / Dupont | cable | functional | None | Passive | Signal only. Drawn as male to female. Check gender and continuity. |
| `sen0454` | DFRobot SEN0454 | sensor | functional | None | 7-18 V DC, below 30 mA | Relay with COM, NO and NC, drawn after the DFRobot product page: blue COM, green NO, yellow NC. The Mouser overview of 2023-01-11 swaps green and yellow. The DFRobot sheet of 2021-08-12 at DigiKey has yellow COM, blue NC and white NO. Before GPIO use, verify isolation from both supply leads and check that wet, broken wire and loss of power all open the chosen loop. COM is not joined to GND here. Dry and wet states and fail-safe behavior are not modeled. |
| `tps63070` | SparkFun COM-15208 (IC: TI TPS63070) | power | physical | Soldered boards only, Contacts EN, PG, IN2, GND3, PS, GND4, OUT2 | 3-16 V input | Buck-boost converter board. Regulates VOUT to 3.3 V, 5 V or a custom 2.5-9 V, set by the switch. Check it before connecting a load. EN pulled toward VIN. PG open drain. |
| `bq25185` | Adafruit #6091 (IC: TI BQ25185) | power | physical | Soldered boards only, Contacts DCIN, GND, GND2, LOAD2, GND3, BATT2, TH, VS, IS, S1, S2, CE | 5 V USB-C or 5-18 V DCIN | Charger and power path board. One compatible cell. Verify polarity and charge setting. LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Battery not inventoried. |
| `solar` | Voltaic / Adafruit P126 #5366 | power | partial | None | 6 V nominal, 2 W unregulated | Open circuit about 8.51 V. 3.5 × 1.1 mm plug. Verify polarity. No direct GPIO or pump. |
| `pico` | Pico Technology PicoScope 2205A | measurement | physical | None | USB host | Backup. Two inputs and AWG. Treat shells as common PC ground. No MSO, instrument controls or live capture. |
| `xvf3800` | Seeed Studio ReSpeaker XMOS XVF3800 with enclosure | audio | partial | None | USB-C power and data | Check enclosure access and firmware. No assumed XIAO, I²S or I²C header. USB-C cable unconfirmed. |
| `usb3` | SparkFun CAB-14724 | cable | functional | None | Passive cable | Wide USB 3.0 Micro-B. Incompatible with DevKitM-1 Micro-B socket. |
| `usbExtension` | Delock 83881 / 83883 | cable | functional | None | Passive extension | A male to A female. No separate supply or pin breakout. |
| `pinHeader` | Generic 2.54 mm male header, 4 pins | cable | physical | Contacts 1a, 2a, 3a, 4a | Passive | Set 40 ways for a full strip such as Sullins PRPC040SAAN-RC, less for a cut piece. Lower ends fit a breadboard, upper ends take female Dupont sockets. No pump current. |
| `leverSplice` | WAGO 221-413 | cable | physical | None | Passive | Joins three stripped wires. Use conductors from 0.2 to 4 mm². |
| `hookLead` | Generic / Pomona 3782 style Banana to hook test lead | cable | functional | None | Passive | For a meter socket and a component lead. Sources disagree on the voltage rating, so check the lead. |
| `cableGland` | Adam Tech CG-P-M16 | cable | mechanical | None | None | Sealed entry for one cable of 4.5 to 8.5 mm. Outline is estimated. |
| `diode` | Generic Axial diode, DO-41 | passive | functional | Contacts K, A | Passive | Enter voltage and current from the printed type. Forward drop and heat are not checked. |
| `tvs` | Generic Axial TVS diode, DO-15 | passive | functional | Contacts K, A | Passive | Enter the stand-off voltage. Clamping and pulse power are not checked. |
| `fuse` | Generic Inline holder for 5 × 20 mm fuses | passive | functional | None | Passive | Enter the rating printed on the fuse. Wire size and breaking capacity are not checked. |
| `post` | Generic Jumper test point | prototyping | functional | Contacts leg | Passive | One inserted leg. Exposed end is on the same conductor. |
| `rp2350w` | Raspberry Pi Pico 2 W with headers, SC1634 | controller | physical | Contacts 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 40, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21 | 3.3 V logic. USB or 1.8-5.5 V at VSYS. | Not the PicoScope of type pico. Use one supply, or add a diode as in the datasheet. Load 3V3(OUT) with less than 300 mA. Keep metal and copper away from the 14 x 9 mm antenna area opposite to USB. The headers are soldered at the factory and point down. The debug connector is JST SH with 1.0 mm pitch, drawn wider. It takes no Dupont wire and does not supply the board. Its pin order on this version is not printed by the maker, only derived. |
| `rp2350wBare` | Raspberry Pi Pico 2 W without headers, SC1633 | controller | physical | Contacts 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 40, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21 | 3.3 V logic. USB or 1.8-5.5 V at VSYS. | Not the PicoScope of type pico. Use one supply, or add a diode as in the datasheet. Load 3V3(OUT) with less than 300 mA. Keep metal and copper away from the 14 x 9 mm antenna area opposite to USB. Shipped without headers. They must be soldered before it fits a breadboard or a female header. The edge contacts also allow soldering it flat onto a custom PCB, which is not drawn. The three debug contacts are holes with 2.54 mm pitch and stay empty when only the two long headers are soldered. |
| `debugCable` | Raspberry Pi 3-pin JST to 0.1-inch header (female), supplied with the Debug Probe | cable | physical | None. Plugs into `rp2350w` | Passive | Keyed 3-pin JST SH plug to three female Dupont ends, straight through. Position 1 is SC (SWCLK) or UART RX of the target, 2 GND, 3 SD (SWDIO) or UART TX. The plug fits the debug socket of a Pico 2 WH one way round. Conductor length is illustrative. |
| `esp32c6firebeetle` | DFRobot DFR1075 FireBeetle 2 ESP32-C6 | controller | physical | Contacts P2.1, P2.2, P2.3, P2.4, P2.5, P2.6, P2.7, P2.8, P2.9, P2.10, P2.11, P2.12, P2.13, P2.14, P2.15, P2.16, P2.17, P2.18, P1.1, P1.2, P1.3, P1.4, P1.5, P1.6, P1.7, P1.8, P1.9, P1.10, P1.11, P1.12, P1.13, P1.14 | 3.3 V logic. USB-C, 5 V at VIN or one Li-ion cell. | VIN is an input, not a 5 V output, and USB switches it off. The charger takes up to 0.5 A. GPIO4, GPIO5, GPIO8, GPIO9 and GPIO15 are read at reset. SDA and SCL repeat GPIO19 and GPIO20. GDI is an 18-pin FPC connector with 0.5 mm pitch, drawn larger, and shares its GPIOs with the headers. Two headers are packed loose, inferred from the packing list. The maker prints no distance between the rows. V1.0 and V1.1 have the same headers, no schematic of V1.2 was found. Battery polarity must be measured. |
| `esp32c6xiao` | Seeed Studio XIAO ESP32C6 | controller | physical | Contacts 1, 2, 3, 4, 5, 6, 7, 14, 13, 12, 11, 10, 9, 8 | 3.3 V logic. USB-C, 5V pin or one 3.7 V cell. | Shipped without headers. They must be soldered before it fits a board. Use one input, 5V is joined to USB and has no voltage on battery power. An external 5 V source needs a diode. GPIO3 and GPIO14 switch the antenna and are on no pin. BAT, JTAG, EN and BOOT are solder pads on the underside, drawn as seen through the board. Solder their wires before the board is seated. BAT- is the pad near D8. |
| `esp32c6devkitlipo` | Olimex ESP32-C6-DevKit-Lipo | controller | physical | Contacts EXT1.1, EXT1.2, EXT1.3, EXT1.4, EXT1.5, EXT1.6, EXT1.7, EXT1.8, EXT1.9, EXT1.10, EXT1.11, EXT2.1, EXT2.2, EXT2.3, EXT2.4, EXT2.5, EXT2.6, EXT2.7, EXT2.8, EXT2.9, EXT2.10, EXT2.11 | 3.3 V logic. USB-C, 5 V at EXT1.1 or one LiPo cell. | Never feed EXT1.1 while USB is connected, and never more than 5 V. EXT1.1 has no voltage on battery power. 3.3 V is an output only. UART0 is only on USB-UART1, native USB only on USB-JTAG1. GPIO4, GPIO5, GPIO8, GPIO9 and GPIO15 are read at reset. UEXT is a keyed 2 x 5 boxed header and repeats header pins. GPIO6 and GPIO7 have 2.2 kΩ pull-ups on the board. The charger gives 100 mA. GPIO2 and GPIO3 measure supply and battery only after closing solder jumpers. Revision A has another regulator and calls the second port USB-C1. |
| `usbCCable` | Generic USB 2.0 Standard-A to USB Type-C | cable | functional | None | USB 5 V | Whole cable to device. USB 2.0 data and 5 V, rated for 3 A by the specification, but a USB-A host may give less. Confirm data support. No individual USB pins. Not a USB-C to USB-C cable. |
| `usbCToC` | Generic USB 2.0 Type-C to Type-C | cable | functional | None | USB 5 V | Whole cable to device. USB 2.0 data and 5 V. The host gives 5 V only to a board with 5.1 kΩ on its CC contacts. No higher USB Power Delivery voltage is modeled. Confirm data support. No individual USB pins. |
| `pcbOutline` | Custom PCB outline | production | mechanical | None | None | Rectangle for arranging production parts. No layers, traces, holes or design rules. Make the real board in PCB software. |
| `esp32c3mini1` | Espressif ESP32-C3-MINI-1-N4X | production | physical | Visual only | 3.0-3.6 V, source of at least 500 mA | SMD module, not a development board. 13.2 × 16.6 × 2.4 mm, 53 pads, 4 MB flash, chip revision v1.1, -40 to 85 °C. Espressif marks this ordering code as recommended. GPIO2, GPIO8 and GPIO9 are strapping pins. Antenna needs 15 mm free space. |
| `esp32c3wroom02` | Espressif ESP32-C3-WROOM-02-N4 | production | physical | Visual only | 3.0-3.6 V, source of at least 500 mA | SMD module, not a development board. 18 × 20 × 3.2 mm, 19 pads, 4 MB flash, chip revision v0.4, -40 to 85 °C. The datasheet lists no variant with chip revision v1.1 and no mark against new designs. GPIO2, GPIO8 and GPIO9 are strapping pins. Antenna needs 15 mm free space. |
| `ldo33` | Generic Fixed 3.3 V regulator, not selected | production | partial | Visual only | Depends on the chosen part | Placeholder without a real pinout. Enter the maximum input voltage and the output current. Dropout, heat, stability and input range are not checked. |
| `smdCapacitor` | Generic Ceramic chip capacitor, 0603 size | production | functional | Visual only | Passive | Enter the capacitance. Voltage rating, dielectric and loss of capacitance under voltage are not checked. |
| `smdResistor` | Generic Chip resistor, 0603 size | production | functional | Visual only | Passive | Enter the resistance. Power and tolerance are not checked. |
| `tactSwitch` | Generic SMD push button | production | functional | Visual only | Passive | Open until pressed. Contact bounce is not modeled. Many real buttons have four pads in two joined pairs. |
| `progPads` | Custom Six test pads for programming | production | functional | Visual only | From the programming adapter or the board | Copper areas without a part. Order and spacing must match your adapter or test fixture. Use one supply at a time. |
| `usbC` | Generic USB-C receptacle for USB 2.0, not selected | production | partial | Visual only | USB 5 V | Grouped contacts instead of the 16-contact footprint. A device needs 5.1 kΩ from CC1 and from CC2 to ground. |
| `usbEsd` | STMicroelectronics USBLC6-2SC6 | production | physical | Visual only | Reference to VBUS | Protects two data lines and VBUS against electrostatic discharge. Place it close to the connector. It is no fuse and no overvoltage regulator. |
| `pcbTerminal` | Generic 4-way PCB screw terminal, not selected | production | functional | Visual only | Passive, rating of the actual part | Each way joins its board side and its wire side. Current, wire size and sealing depend on the chosen part. |
| `smdFuse` | Generic Chip fuse, 1206 size | production | functional | Visual only | Passive | Enter the rating of the chosen part. Time characteristic and breaking capacity are not checked. |
| `smdDiode` | Generic Schottky diode, SMA size | production | functional | Visual only | Passive | Enter voltage and current of the chosen part. Forward drop and heat are not checked. |
| `smdTvs` | Generic TVS diode, SMA size | production | functional | Visual only | Passive | Enter the stand-off voltage of the chosen part. Clamping and pulse power are not checked. |
| `perfboard` | Generic Perfboard, 2.54 mm, one pad per hole | prototyping | physical | Solder joints | Passive | Drawn with plated holes. Boards with pads on one side only exist too. Enter size and hole count of your board. |
| `permaProtoHalf` | Adafruit 1609 | prototyping | physical | Solder joints | Passive | Strips and rails are joined as on a breadboard. No pump current. |
| `permaProtoFull` | Adafruit 1606 | prototyping | physical | Solder joints | Passive | Strips and rails are joined as on a breadboard. No pump current. |
| `stripboard` | Generic Stripboard, 2.54 mm, single sided | prototyping | physical | Solder joints | Passive | One strip per row, always along the drawn width. Cut it wherever nets must part. Strip width is typical. Enter size and hole count of your board. |
| `permaProtoQuarter` | Adafruit 1608 | prototyping | physical | Solder joints | Passive | Strips and rails are joined as on a breadboard. No pump current. |
| `permaProtoMint` | Adafruit 723 | prototyping | physical | Solder joints | Passive | Strips and rails are joined as on a breadboard. Rails start at column 3. Row letters and the names of the single holes are not printed. No pump current. |
| `permaProtoSmall` | Adafruit 1214 | prototyping | physical | Solder joints | Passive | Strips are joined as on a breadboard, both rails run through the middle. Row letters and the names of the single holes are not printed. No pump current. |
| `permaProtoHat` | Adafruit 2310 | prototyping | physical | Solder joints | Passive | Rows, columns and header contacts are named here and not printed. Pads of the optional EEPROM are not drawn. Signals take 3.3 V only. |
| `socketStrip` | Generic 2.54 mm female header, 4 contacts | cable | physical | Soldered boards only, Contacts 1a, 2a, 3a, 4a | Passive | Set 20 ways for one strip of Adafruit 5583, two of them carry a Pico. Takes male pins and Dupont plugs. Not for pump current. |
| `terminal508` | Generic 2-way screw terminal, 5.08 mm, not selected | cable | functional | Soldered boards only, Contacts P1, P2 | Passive, rating of the actual part | Pins are two holes apart on a 2.54 mm board. Each way joins its solder pin and its wire. |
| `terminal350` | Generic 2-way screw terminal, 3.50 mm, DG381 or Phoenix Contact 5442248 | cable | functional | Soldered boards only, Contacts P1, P2 | Passive, rating of the actual part | The pitch does not fit a 2.54 mm board. Choose a 5.08 mm terminal or solder wires to it. |
| `terminal254` | Würth Elektronik WR-TBL 2109, 691210910002 / 003 / 004 | cable | physical | Soldered boards only, Contacts 1a, 2a | Passive, 6 A and 150 V per contact by the maker | 2, 3 or 4 ways at 2.54 mm. 30-18 AWG, M1.6 screw, 0.15 Nm. Each way joins its solder pin and its wire, neighbours stay separate. Pins are 3.5 mm long. The board and its strips limit the current further. |
| `sen0641` | DFRobot SEN0641 | sensor | functional | None | 5-30 V DC, below 10 mA | PPFD from 0 to 2500 µmol/(m²·s) between 400 and 700 nm. Modbus RTU, 8N1. PPFD in register 0x0000, address in 0x07D0, baud code 0, 1 or 2 in 0x07D1. Factory setting is address 1 at 4800 baud, a SEN0601 starts at 9600. A 20 cm cable with a round 4-pin connector is followed by a 70 cm adapter cable with stripped ends. Take off the white cap to measure. |
| `sht45` | Adafruit 5665 (IC: Sensirion SHT45) | sensor | physical | Contacts VIN, 3Vo, GND, SCL, SDA | 3-5 V at VIN. The bare SHT45 chip takes 1.08-3.6 V, here it runs from the 3.3 V regulator | I²C address 0x44, fixed. Avoid INA260 with A1 alone at 0x44. Two of them need separate buses or a multiplexer. 10 kΩ pull-ups go to VIN. Shipped with a loose header. Both STEMMA QT connectors and the header are the same nets. |
| `veml7700` | Adafruit 4162 (IC: Vishay VEML7700) | sensor | physical | Contacts VIN, 3Vo, GND, SCL, SDA | 3-5 V at VIN | I²C address 0x10, fixed. Two of them need separate buses or a multiplexer. Adjust gain and integration time for the light level. Up to about 120 klux. Lux follows the human eye and does not replace a PPFD sensor. 4.7 kΩ pull-ups go to VIN. Drawn as sold since April 2022. Older units are smaller and have no STEMMA QT connectors. #5378 is the right-angle version. |
| `sen0368` | DFRobot SEN0368 | sensor | functional | None | 5-12 V DC | One switching point, ±1.5 mm, for non-metallic walls of containers from 11 mm diameter. IO2 is the level signal, IO1 selects normal or inverted output. A slide switch marked 3V3, VOUT and VIN sets the sensor supply, two jumpers pull IO1 and IO2 up or down. The drawing does not store their positions. The level at IO2 for each position is not documented, measure it. Allow 500 ms for response. Increase sensitivity counterclockwise. Sensor head IP65, the adapter board is not protected. |
| `cop20fs` | Secret Jardin COP20FS | lighting | partial | None | 24 V DC, 20 W, 0.78 A | EAN 5425030267455. Full spectrum, 2.85 µmol/J, 53 µmol/s, IP65, 0-40 °C. Dimming by switching the 24 V supply at 100 Hz to 3 kHz, never by more voltage or a constant-current driver. The socket size follows from the plug of the maker's supply. Neither the diagram nor a check shows brightness. |
| `com20` | Secret Jardin COM20 | power | partial | None | 24 V DC, 20 W output, 100-220 V AC input | EAN 5425030266762. Low-voltage side only, the mains side is a closed adapter and has no contacts here. Not dimmable: switch or dim after it, between supply and lamp. Comes with pole clips for 16-25 mm. Its label in a maker picture reads COM20 R1.00, shops also list COM20R1. Compare the label of the delivered unit. |
| `dcPlug` | Generic 5.5 × 2.1 mm DC plug, not selected | cable | functional | None | Passive, rating of the actual part | Two separate conductors, center and sleeve. No current rating is assumed. Buy it for a 2.1 mm center pin and a 10 mm long plug. Purchased model still open. |
| `dcJack` | Generic 5.5 × 2.1 mm DC jack, not selected | cable | functional | None | Passive, rating of the actual part | Two separate conductors, center and sleeve. No current rating is assumed. Buy it for a 2.1 mm center pin and check that it takes a 10 mm long plug. Purchased model still open. |
| `dcPlugScrew` | Generic 5.5 × 2.1 mm DC plug to screw terminal, not selected | cable | physical | None | Passive, rating of the actual part | Two separate conductors, center and sleeve. No current rating is assumed. Buy it for a 2.1 mm center pin and a 10 mm long plug. Purchased model still open. |
| `lampClamp` | Generic Desk clamp for a 25 mm pole, not selected | lighting | mechanical | None | None | Placeholder for layout. Table thickness, pole diameter and load depend on the part you buy. |
| `lampPole` | Generic Support pole, 25 mm, not selected | lighting | mechanical | None | None | Rotate it for a vertical pole. The drawing shows a section, not the real length. |
| `poleElbow` | Generic Pole connector, 90 degrees, not selected | lighting | mechanical | None | None | Placeholder for layout. Fit and load depend on the part you buy. |
| `lampClip` | Generic Lamp clip for a pole, not selected | lighting | mechanical | None | None | The clips supplied with the COM20 fit poles of 16-25 mm. Only that range is documented. |
| `sen0575` | DFRobot SEN0575 | sensor | functional | None | 3.3-5.5 V DC, below 3 mA | Counts bucket tips, it does not see drops: light rain shows only once the bucket fills. I²C at the fixed address 0x1D, one gauge per bus. Cumulative rainfall in 1/10000 mm, tips and working minutes as counters, rainfall of the last 1-24 hours. The bucket size in mm per tip is writable: the library default is 0.2794, never write 0. The adapter has 10 kΩ pull-ups to its supply, so give it 3.3 V beside a 3.3 V controller. It is not waterproof. -40 to 85 °C. |
| `esp32s3firebeetle` | DFRobot DFR0975 FireBeetle 2 ESP32-S3 | controller | physical | Contacts P4.18, P4.17, P4.16, P4.15, P4.14, P4.13, P4.12, P4.11, P4.10, P4.9, P4.8, P4.7, P4.6, P4.5, P4.4, P4.3, P4.2, P4.1, P3.1, P3.2, P3.3, P3.4, P3.5, P3.6, P3.7, P3.8, P3.9, P3.10, P3.11, P3.12, P3.13, P3.14 | 3.3 V logic. USB-C, 5 V at VCC or one Li-ion cell. | Module ESP32-S3-WROOM-1-N16R8 with 16 MB flash and 8 MB PSRAM. The camera takes GPIO4 to GPIO8, GPIO39 to GPIO42, GPIO45, GPIO46 and GPIO48 and shares GPIO1 and GPIO2 with SDA and SCL. GPIO35 to GPIO37 serve the PSRAM and are on no pin. VCC carries 5 V on USB and the battery voltage without it, 5 V fed there does not charge the cell. GPIO0 and GPIO3 are read at reset, D13 drives the LED and D14 the button. Versions without a camera (4 MB) and with an external antenna (-U) exist. Headers are packed loose. Battery polarity must be measured. |
| `esp32s3xiao` | Seeed Studio XIAO ESP32-S3 / ESP32-S3 Sense | controller | physical | Contacts 1, 2, 3, 4, 5, 6, 7, 14, 13, 12, 11, 10, 9, 8 | 3.3 V logic, 3V3 gives up to 700 mA. USB-C, 5V pin or one 3.7 V cell. | 8 MB flash and 8 MB PSRAM. Needs its external antenna, none is on the board. Eleven GPIOs on the headers, D2 is GPIO3 and read at reset. Pins take 3.6 V at most. 5V is joined to USB and has no voltage on battery power. No reverse polarity protection at the BAT pads. JTAG, EN, USB and BAT are pads on the underside, drawn as seen through the board. The XIAO ESP32-S3 Plus is another board and does not take the camera board. Headers are packed loose. |
| `xiaoSenseCamera` | Seeed Studio XIAO ESP32-S3 Sense expansion board | camera | physical | None | 3.3 V from the XIAO, makes 2.8 V and the core voltage for the camera | Part of the XIAO ESP32-S3 Sense, order number 113991115. Takes OV2640, OV3660 and OV5640 modules with a 24-contact cable. The card shares SPI with D8, D9 and D10 and has pull-ups there. GPIO21 also drives the LED of the XIAO. Raises deep-sleep current to milliamperes. Together 15 mm high, so plan the space above a breadboard. |
| `arducamMini2mp` | Arducam Mini 2MP Plus, B0067 / B006701 (IC: OmniVision OV2640) | camera | physical | Contacts CS, MOSI, MISO, SCK, GND, VCC, SDA, SCL | 3.3-5 V, about 70 mA, 20 mA in low-power mode | 1600 × 1200 with JPEG and an 8 MB picture buffer, so the controller needs no camera interface and no extra memory. SPI mode 0 up to 8 MHz. Signals tolerate 3.3 V and 5 V. A single header row, so it stands at the edge of a breadboard and covers what lies below. Older Arduino library, no longer the current series of the maker. |
| `spiCameraGeneric` | Generic OV2640 SPI FIFO module (IC: OmniVision OV2640) | camera | partial | Contacts CS, MOSI, MISO, SCK, GND, VCC, SDA, SCL | Not confirmed. The Arducam original takes 3.3-5 V | Inexpensive boards modeled on the Arducam Mini. Electrical and software compatibility differ from seller to seller. Start on a breadboard with 3.3 V and read the version register before anything else. The drawing proves nothing about your unit. |
| `arducamMega3mp` | Arducam Mega 3MP, B0400 | camera | functional | None | 3.3 V or 5 V, 55-56 mA idle, 136-154 mA active | 3 megapixels with a fixed focus, field of view 68.75°. Pictures stay in the camera until they are read. Works on boards without a camera interface, also on the ESP32-C3. Made for single pictures, not for video. |
| `arducamMega5mp` | Arducam Mega 5MP-AF, B0401 | camera | functional | None | 3.3 V or 5 V, 55-56 mA idle, 136-154 mA active | 5 megapixels with autofocus, field of view 68.75°. Pictures stay in the camera until they are read. Works on boards without a camera interface, also on the ESP32-C3. Made for single pictures, not for video. Large pictures take several seconds over SPI. |
| `ov5640Breakout` | Adafruit 5839 (IC: OmniVision OV5640) | camera | physical | Contacts 3V, SCL, VS, PC, D9, D7, D5, D3, RT, GND, SDA, HS, XC, D8, D6, D4, D2, PD | Regulated 3.3 V. Regulators for 2.8 V and 1.5 V are on the board | 2592 × 1944, 120° lens with fixed focus. No picture buffer: the controller must take every picture at full speed and hold it. ESP32-C3 and ESP32-C6 have no camera interface, and the XIAO ESP32-S3 has too few header pins. Settings address 0x3C, the same as many OLED displays. Header pins are loose in the bag. |
| `olimexOv2640` | Olimex CAMERA-OV2640 (IC: OmniVision OV2640) | camera | functional | None | 3.3 V | 1600 × 1200. No picture buffer: the controller must take every picture at full speed. ESP32-C3 and ESP32-C6 have no camera interface, and the XIAO ESP32-S3 has too few header pins. The male header is on the back, the drawing shows it through the board. |
| `dvpOv2640` | Generic OV2640, 24-pin FPC (IC: OmniVision OV2640) | camera | partial | None | Three supplies from the camera socket: AVDD, DOVDD and DVDD | 1600 × 1200, JPEG in the sensor, fixed focus. Settings address 0x30. Fits only a 24-pin camera socket with the same contact order. No breadboard. |
| `dvpOv3660` | Generic OV3660, 24-pin FPC (IC: OmniVision OV3660) | camera | partial | None | AVDD 2.6-3.0 V, DOVDD 1.8 or 2.8 V, DVDD 1.5 V from the camera socket | 2048 × 1536, JPEG in the sensor. Settings address 0x3C, the same as many OLED displays. DVDD is taken as 1.5 V ± 5 %. Seeed ships it as an older camera of the Sense kit. Fits only a 24-pin camera socket with the same contact order. |
| `dvpOv5640` | Generic OV5640, 24-pin FPC (IC: OmniVision OV5640) | camera | partial | None | AVDD 2.8 V, DOVDD 1.8 or 2.8 V, DVDD 1.5 V from the camera socket | 2592 × 1944, JPEG in the sensor. Settings address 0x3C, the same as many OLED displays and as OV3660 and GC2145. DVDD is taken as 1.5 V ± 5 %. Fits only a 24-pin camera socket with the same contact order. |
| `dvpGc2145` | Generic GC2145, 24-pin FPC (IC: GalaxyCore GC2145) | camera | partial | None | Three supplies from the camera socket: AVDD, DOVDD and DVDD | 1600 × 1200, no JPEG in the sensor. Settings address 0x3C, the same as many OLED displays. DFRobot packs it with the DFR0975 instead of the earlier OV2640. Fits only a 24-pin camera socket with the same contact order. |
| `husb238` | Adafruit 5807 | power | functional | None | USB-C Power Delivery source, 5-20 V output by request | HUSB238 sink. Requests 5 V and 1 A from the factory, 9-20 V and up to 3 A after changing jumpers or over I²C at address 0x08. The board has no regulator and no I²C pull-ups, so the controller needs its own supply and pull-ups. The charger must offer the requested voltage. Supplied with a header and a terminal block, not soldered. |
| `husb238Switch` | Adafruit 5991 | power | functional | None | USB-C Power Delivery source, 5-20 V output by request | HUSB238 sink with a six-way DIP switch for 5, 9, 12, 15, 18 or 20 V. All switches off requests the highest voltage the charger offers. Also set over I²C at address 0x08 through STEMMA QT. Green LED on the output, OFF pads for a switch. The charger must offer the requested voltage. Exact variant to confirm. |
| `usbCBreakout` | Adafruit 4090 | cable | physical | None | VBUS of the upstream port, 5 V | Downstream USB-C receptacle with eight pads at 2.54 mm: CC2, SBU1, D+, D-, CC1, SBU2, VBUS, GND. 5.1 kΩ from CC1 and CC2 to GND ask the host for 5 V and up to 1.5 A, whether it gives that depends on the host. No regulator, fuse or Power Delivery. Horizontal variant, other variants have other order numbers. |
| `breadPower` | Joy-IT SBC-POW-BB | power | partial | None | 6-12 V at the DC jack, or 5 V over USB-A or Micro-USB | Breadboard supply, at most 700 mA. Each rail side gives 0, 3.3 or 5 V. 3.3 V, 5 V and GND also on pins. With the jack in use the USB-A port can feed another device. Seating on the breadboard, polarity of the jack and protections are not documented, so the drawing does not mount it. For dry rooms only. |
| `sbcBuck04` | Joy-IT SBC-Buck04-5V | power | functional | None | 10-40 V DC in, at most 3.5 A | Step-down converter with a fixed 5 V output, up to 6 A and 30 W. IP64 housing with three leads of about 150 mm: red input +, yellow output +, black common for input and output. Not adjustable. Protection circuits not documented. |
| `bladeFuseHolder` | IMAXX H7120 | passive | functional | None | Passive | Inline holder for mini blade fuses, to be checked on the part. Littelfuse 0297003.WXT is a MINI fuse. Check holder fit. Enter the rating of the inserted fuse. Wire size and breaking capacity are not checked. |
| `leverSplice2` | WAGO 221-412 | cable | physical | None | Passive | Joins two stripped wires. Solid and stranded wires from 0.2 to 4 mm², fine-stranded from 0.14 mm². 450 V and 32 A by IEC/EN 60664-1. |
| `leverSplice5` | WAGO 221-415 | cable | physical | None | Passive | Joins five stripped wires. Solid and stranded wires from 0.2 to 4 mm², fine-stranded from 0.14 mm². 450 V and 32 A by IEC/EN 60664-1. |
| `dcPanelJack25` | Cliff Electronic Components FC681493 | cable | functional | None | Passive, 5 A and 12 V DC per Cliff | Cliff DC13B issue 4, bottom view. Lug 1 center, lug 3 sleeve. Lug 2 connects to 3 with the plug removed. Set plug state explicitly. Unknown leaves lug 2 isolated. Plug 5.5 × 2.5 mm. |
| `dcJackCable25` | Tensility International 10-03671 | cable | functional | None | Passive, 48 V and 7.5 A | Threaded M11 panel jack for 5.5 × 2.5 mm plugs on a flat 305 mm cable, 18 AWG, stripped and tinned ends. Red to center, black to sleeve. Panel 1.5-4.5 mm, cutout 10.9 mm. Two jacks never mate, so FC681493 and this cable need a 5.5 × 2.5 mm plug between them. |
| `battery` | Generic AA or AAA cell | power | partial | None | 1.5 V nominal alkaline, 1.2 V NiMH | One cell, no holder. Voltage falls with use and load; a used alkaline cell can read 1.2 V or less. Never short the ends. |
| `powerBank` | Generic USB power bank | power | partial | None | USB 5 V per port | Any model, drawn with two USB-C ports and one USB-A port. Each port is a 5 V source; draw the cable as a wire from the port to the USB port of the load. Capacity, energy, power limits, low-load cutoff and charging while in use are recorded per unit from its label, manual or a measurement, but no check uses them yet. USB Power Delivery voltages are not modeled. Never feed a port from another supply. |
| `dfr0528` | DFRobot DFR0528 | power | partial | None | 4.5-5.5 V over Micro-USB, or one 3.7 V lithium cell | UPS HAT for the Raspberry Pi Zero, also for Pi 2, 3 and A+. Charges one 3.7 V lithium cell at up to 1.6 A and gives 5 V at up to 2 A. Battery on a PH2.0-2P socket or solder contacts, no cell included. The board controller answers on I²C at 0x10 with its own registers; a MAX17043 measures the cell. Five charge LEDs, a charge LED and a function key. The power stage gets warm. The 40-pin assignment and the socket polarity are not documented. |
| `rechargeableBattery` | Generic Rechargeable battery, any chemistry | power | partial | None | Nominal voltage from chemistry and cells, 3.7 V while unknown | One cell or a pack with two leads. Chemistry, cells, capacity, voltages, current limits, connector, polarity, size and protection are recorded per unit or taken from a product profile. Voltages that are not recorded follow from the chemistry as typical values. The drawn voltage is the nominal one; a real battery runs from its charge end voltage down to its cut-off. |
| `nau7802` | Adafruit 4538 (IC: Nuvoton NAU7802) | sensor | physical | Contacts VIN, AV, GND, SCL, SDA, DRDY | 2.7-5.5 V at VIN, straight to the chip. The internal regulator gives 2.4-4.5 V at AV and E+ | 24-bit ADC for strain-gauge bridges, two channels on Rev C. I²C address 0x2A, fixed: one board per bus. 10 kΩ pull-ups to VIN. E+ and AV are AVDD from the internal regulator, set by firmware: at most 10 mA for all cells together, and AVDD must not exceed VIN. Adafruit names 2.4-4.0 V for E+. E- is GND. Each input has a 51 Ω series resistor. DRDY goes high when a result is ready. -40 to +85 °C. |
| `kit0176` | DFRobot KIT0176 (IC: HX711) | sensor | physical | None | 3.3 V or 5 V, below 20 mA. A 3 V regulator feeds the board | Kit with a 1 kg load cell, acrylic base and plates, feet and screws. The board reads the HX711 itself and answers on I²C at 0x64-0x67, set with DIP switch J1. Range 1-1000 g, deviation below ±0.2 %. CAL calibrates automatically, RST tares. SDA and SCL have 10 kΩ pull-ups to VCC, then 2N7002 level shifters to the 3 V side: at 5 V on VCC the bus is pulled to 5 V. No power-down is documented. Two mounting holes 30 mm apart. |
| `loadCell4540` | Adafruit 4540 | sensor | functional | None | Excitation from a bridge ADC. The range is not published | Passive strain-gauge bridge for 1 kg, no amplifier: it needs a bridge ADC such as a NAU7802. Fix one end through its mounting holes and load the other in the direction of the arrow. Adafruit advises a cell for at least twice the largest load. Electrical data, holes and cable length are not published. 29 g. |
| `loadCell4541` | Adafruit 4541 | sensor | functional | None | Excitation from a bridge ADC. The range is not published | Passive strain-gauge bridge for 5 kg, no amplifier: it needs a bridge ADC such as a NAU7802. 1.0 ± 0.1 mV/V, output resistance 1000 ± 10 Ω after the diagram of the 1-10 kg series. Four M4 holes: two pairs 10 mm apart, 44 mm between the inner holes. Fix one end and load the other in the direction of the arrow. Adafruit advises a cell for at least twice the largest load. Cable 200 mm. |
| `tal220b` | SparkFun SEN-14729 | sensor | physical | None | 3-10 V DC excitation | Passive strain-gauge bridge for 5 kg, no amplifier: it needs a bridge ADC such as a NAU7802 or HX711. 1.0 ± 0.1 mV/V. Input resistance 1000 ± 10 Ω, output 1090 ± 10 Ω. Safe overload 120 % of the capacity, ultimate overload 150 %. Two M5 holes 40 mm apart. Fix one end and load the other. 4 conductors, 200 mm: red excitation +, black excitation -, green signal +, white signal -. Works from -10 to +55 °C. |
| `grovePico` | Seeed 103100142 Grove Shield for Pi Pico | prototyping | partial | None | Pico 3V3 or VBUS selected by SW1 | V1.0. Pico1 starts at pin 1, Pico21 at pin 21. J14 shares UART1 pins. A0 and A1 pin 2 are NC and omitted electrically. Analog and SPI ports use 3V3. Check SWD alignment on Pico 2. Wire the host explicitly. |
| `dfr0848` | DFRobot DFR0848 Gravity Pico | prototyping | partial | None | PH2.0 VIN 3.3-5.5 V via diode to VSYS. Ports 3.3 V | Schematic V3.0.0. P4-P7 pass through the Pico pins. P1-P3 digital and P8-P10 analog share power and return by column. SPI rows follow MISO, SCK, SS, MOSI, GND, VCC. GDI follows the V3 schematic where the wiki differs. P11 pin 1 has no net shown and is omitted. No automatic stacking or diode simulation. |
| `dfr0924` | DFRobot DFR0924 Pico terminal block | prototyping | partial | None | J1 7-24 V DC, 5 V regulator on VSYS | J3-J6 follow V1.0.0 numbering. The 5 V outputs share VSYS, not VBUS. Do not feed VSYS from another source. Indicator loads, switching and regulator startup are not simulated. |
| `groveXiao` | Seeed 103020312 Grove Base for XIAO | prototyping | partial | None | 3.3 V Grove, USB 5 V, single 3.7 V Li-ion cell | V1.2 schematic. Verify PMIC revision and battery polarity. Map D labels on the chosen XIAO before wiring. J9 battery switch and charger not simulated. Socket rows in header order. |
| `xiaoExpansion` | Seeed 103030356 XIAO Expansion Board | prototyping | partial | None | 3.3 V Grove, USB 5 V, single LiPo | V1.0. Headers in schematic order. OLED and RTC share D4/D5. Button D1, buzzer D3, SD D2 and D8-D10. Confirm host support and battery orientation. Onboard peripherals and charge management are not simulated. |
| `max17048` | Adafruit MAX17048 #5580 fuel gauge | sensor | functional | None | VIN 3-5 V logic, one 3.7 V nominal Li-ion or LiPo cell | 0x36. Battery powers the gauge. Both battery JST ports and BAT share the cell. Verify polarity before plugging in. Not a charger or protection circuit. INT pulls up to VIN. QStart is a reset input. |
| `pca9548` | Adafruit PCA9548 #5626 I²C multiplexer | sensor | functional | None | 3-5 V, Vlogic selects VIN or 3.3 V (500 mA total) | 0x70-0x77 via A0-A2. RST active low. VIN is marked V+. Upstream has 10 kΩ pull-ups. Each downstream channel requires its own pull-ups. Static snapshot of one selected channel or all off. Signal routing only. No level translator simulation, firmware switching or multi-channel masks. |
| `sbcBuck02` | Joy-IT SBC-Buck02 DEBO DCDC DOWN 6 | power | functional | None | 9-35 V DC in, 5 V DC out, max 5 A / 25 W | Screw terminals from top to bottom in the manual. Common return. Check temperature and wire ratings. Output shown at nominal voltage, not a startup simulation. |
| `zy12pdg` | Joy-IT DEBO USB-PD 4 COM-ZY12PDG | power | functional | None | USB PD up to 20 V, 5 A, 100 W | Five solder pads in the manual order. VBUS and GND are the negotiated supply pair. No separate regulated output. TRIG logic level unconfirmed. Keep CC lines off GPIO. |
| `zy12pdn` | Joy-IT DEBO USB-PD 3 COM-ZY12PDN | power | functional | None | USB-C PD up to 20 V, 5 A, 100 W | Button selects a requested profile. Use marked output pads. Do not feed PD voltages to ordinary USB loads. USB-A footprint data pads omitted. |
| `qtCable` | Adafruit 4210 STEMMA QT 100 mm | cable | functional | None | Passive | Black GND, red VIN, blue SDA and yellow SCL. No level conversion. |
| `qtMale` | Adafruit 4209 STEMMA QT to male 150 mm | cable | functional | None | Passive | Black GND, red VIN, blue SDA and yellow SCL. Check logic voltage. |
| `debugMale` | Adafruit 6375 JST-SH debug male 200 mm | cable | functional | None | Passive | Pico debug order: white SWCLK/TX, red GND, black SWDIO/RX. Check UART direction at both ends. Red is ground. |
| `debugFemale` | Adafruit 6376 JST-SH debug female 200 mm | cable | functional | None | Passive | Pico debug order: white SWCLK/TX, red GND, black SWDIO/RX. Check UART direction at both ends. Red is ground. |
| `litze4` | DONAU LITZE SWGNRTBL2 4 x 0.50 mm² 10 m | cable | functional | None | Passive | Logical conductor order only. Check insulation and current before use. |
| `delock83043` | Delock 83043 USB-C 5 A 0.5 m | cable | functional | None | Passive | E-marked cable. Whole USB plugs only. No fixed source voltage, individual CC or data pins or automatic PD negotiation. |
| `dfr0095` | DFRobot DFR0095 | actuator | functional | None | 3-5 V DC | Active high. PH2.0 signal names, not socket orientation. No optical or carrier simulation. |
| `neoPixel24` | Adafruit 1586 | lighting | functional | None | 5 V DC | One contact per function. Use a level shifter for 3.3 V data at 5 V supply. Share ground. Size supply and wiring for all pixels. |
| `bh18650w` | MPD BH-18650-W | power | functional | None | Passive | Protected button-top 18650 only. Connect a separate cell model. Check polarity, length and lead ratings. |
| `miniFuse3A` | Littelfuse / FK1 0297003.WXT / FK1 3A | passive | functional | None | 3 A, Littelfuse 297 MINI 32 V DC | Intact fuse only. Confirm FK1 voltage and holder fit. H7120 already includes its inserted fuse in the diagram. |
| `penglin` | Penglin Long Pins | cable | functional | Contacts 1a, 2a, 3a, 4a, 5a, 6a, 7a, 8a, 9a, 10a, 11a, 12a, 13a, 14a, 15a, 16a, 17a, 18a, 19a, 20a, 21a, 22a, 23a, 24a, 25a, 26a, 27a, 28a, 29a, 30a, 31a, 32a, 33a, 34a, 35a, 36a, 37a, 38a, 39a, 40a | Passive | Set 1-40 ways. Verify insertion depth and socket fit. No current rating assumed. |

### Types and canvas dimensions

| Type | Model | Box (W × H) | Real size, mm | Size basis | Valid pin IDs |
| --- | --- | --- | --- | --- | --- |
| `esp` | ESP32-C3-DevKitM-1-N4X | 246 × 420 | 25.4 × 38.91 | verified | `J1.1`, `J1.2`, `J1.3`, `J1.4`, `J1.5`, `J1.6`, `J1.7`, `J1.8`, `J1.9`, `J1.10`, `J1.11`, `J1.12`, `J1.13`, `J1.14`, `J1.15`, `J3.1`, `J3.2`, `J3.3`, `J3.4`, `J3.5`, `J3.6`, `J3.7`, `J3.8`, `J3.9`, `J3.10`, `J3.11`, `J3.12`, `J3.13`, `J3.14`, `J3.15`, `USB` |
| `meter` | PeakTech P4390 | 216 × 344 | 90 × 187 | compact | `10A`, `mA`, `COM`, `VΩ` |
| `scope` | RIGOL DHO814 | 328 × 206 | 265 × 161 | compact | `CH1`, `CH2`, `CH3`, `CH4`, `COMP`, `GND` |
| `probe` | Passive probe | 192 × 64 | 130 × 14 | compact | `BNC`, `tip`, `clip` |
| `resistor` | Resistor | 42 × 120 | 2.4 × 6.3 | estimated | `1`, `2` |
| `usb` | USB 2.0 A → Micro-B | 148 × 44 | 38 × 17 | estimated | `USB` |
| `bb830` | BusBoard BB830 | 1056 × 332 | 165.1 × 54.6 | verified | See breadboard ranges below |
| `prt12615` | SparkFun PRT-12615 | 1040 × 342 | 165.1 × 54.29 | verified | See breadboard ranges below |
| `mb102` | Generic MB-102 | 1040 × 346 | 165 × 55 | estimated | See breadboard ranges below |
| `steckboard3k5v` | FREI STECKBOARD 3K5V (EIC-406) | 1166 × 1480 | 185 × 235 | verified | See breadboard ranges below |
| `dfr0845` | DFRobot DFR0845 | 320 × 256 | 47 × 37 | verified | `T`, `R`, `-`, `+`, `12V`, `GND`, `A`, `B`, `IN+`, `IN-` |
| `gravityCable` | Gravity 4-pin cable | 104 × 60 | 9.9 × 6 | compact | `1`, `green`, `2`, `blue`, `3`, `black`, `4`, `red` |
| `sen0601` | DFRobot SEN0601 | 430 × 136 | 123 × 45 | compact | `VCC`, `GND`, `A`, `B` |
| `fit0737` | DFRobot FIT0737 | 523 × 172 | 83 × 26 | verified | `A`, `B`, `USB`, `GND`, `5V` |
| `dfr0523` | DFRobot DFR0523 | 664 × 306 | 67.5 × 40.3 | verified | `D`, `+`, `-`, `M+`, `M-` |
| `dfr0457` | DFRobot DFR0457 | 277 × 205 | 44 × 32 | verified | `VIN`, `GND`, `VOUT`, `control`, `signalVCC`, `signalGND` |
| `gravityCable3` | Gravity 3-pin cable | 64 × 50 | 6 × 8 | compact | `1`, `green`, `2`, `red`, `3`, `black` |
| `customCable` | Custom cable | 72 × 64 | 11 × 10 | compact | `A.1`, `B.1`, `A.2`, `B.2`, `A.3`, `B.3`, `A.4`, `B.4` |
| `ina260` | Adafruit INA260 #4226 | 144 × 149 | 22.9 × 22.8 | verified | `VCC`, `GND`, `SDA`, `SCL`, `VIN+`, `VIN-`, `Alert`, `VBus`, `VIN+2`, `VIN-2` |
| `sh1106` | SH1106 OLED | 224 × 212 | 35.4 × 33.5 | estimated | `VCC`, `GND`, `SCL`, `SDA` |
| `loose` | Loose end | 18 × 46 | 2.54 × 14 | compact | `test` |
| `dc12` | Seeed 110061506 | 852 × 262 | 69.3 × 41.45 | verified | `+`, `-`, `plug` |
| `dc595` | GlobTek TR9CB3000LCP-N(R6B) | 984 × 316 | 80.6 × 50 | verified | `+`, `-`, `plug` |
| `dc5` | 5 V DC source | 516 × 252 | 60 × 40 | estimated | `+`, `-` |
| `dcJackScrew` | Delock 65421 DC female to screw terminal | 240 × 88 | 38 × 14 | estimated | `jack`, `+`, `-` |
| `terminalBlock` | 4-way screw terminal block | 208 × 108 | 33 × 17 | estimated | `1a`, `1b`, `2a`, `2b`, `3a`, `3b`, `4a`, `4b` |
| `float` | LS03-1A66-PA-500W | 664 × 160 | 83 × 24 | verified | `1`, `2` |
| `jumper` | Jumper cable | 304 × 44 | 14 × 2.54 | estimated | `1`, `2` |
| `sen0454` | DFRobot SEN0454 | 490 × 300 | 47 × 47 | verified | `V+`, `GND`, `COM`, `NO`, `NC` |
| `tps63070` | SparkFun COM-15208 · TPS63070 | 200 × 200 | 31.75 × 31.75 | verified | `IN`, `OUT`, `GND`, `EN`, `PG`, `GND2`, `IN2`, `GND3`, `PS`, `GND4`, `OUT2` |
| `bq25185` | Adafruit #6091 · bq25185 | 202 × 171 | 32 × 26.3 | verified | `DCIN`, `BATT`, `LOAD`, `GND`, `USB`, `BATT-`, `LOAD-`, `GND2`, `LOAD2`, `GND3`, `BATT2`, `TH`, `VS`, `IS`, `S1`, `S2`, `CE` |
| `solar` | Voltaic P126 | 924 × 857 | 112 × 136 | verified | `+`, `-`, `plug` |
| `pico` | PicoScope 2205A | 894 × 612 | 142 × 92 | verified | `A`, `B`, `AWG`, `USB`, `GND` |
| `xvf3800` | ReSpeaker XVF3800 | 709 × 752 | 102 × 102 | verified | `USB`, `AUX`, `SPK` |
| `usb3` | USB 3.0 A → Micro-B | 500 × 112 | 38 × 17 | estimated | `A`, `MicroB3` |
| `usbExtension` | USB-A extension | 590 × 112 | 38 × 17 | estimated | `A`, `socket` |
| `pinHeader` | 4-pin male header | 64 × 73 | 10.16 × 11.5 | estimated | `1a`, `1b`, `2a`, `2b`, `3a`, `3b`, `4a`, `4b` |
| `leverSplice` | WAGO 221-413 | 118 × 117 | 18.7 × 18.6 | verified | `1`, `2`, `3` |
| `hookLead` | Banana to hook test lead | 640 × 64 | 40 × 9 | estimated | `banana`, `hook` |
| `cableGland` | Adam Tech CG-P-M16 | 195 × 139 | 31 × 22 | estimated | - |
| `diode` | Axial diode | 128 × 32 | 4.65 × 2.35 | verified | `K`, `A` |
| `tvs` | Axial TVS diode | 128 × 32 | 6.4 × 3.24 | verified | `K`, `A` |
| `fuse` | Inline fuse holder 5 × 20 mm | 380 × 76 | 40 × 12 | estimated | `1`, `2` |
| `post` | Jumper test point | 16 × 32 | 2.54 × 14 | compact | `leg`, `test` |
| `rp2350w` | Raspberry Pi Pico 2 WH (SC1634) | 132 × 322 | 21 × 51 | verified | `1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `40`, `39`, `38`, `37`, `36`, `35`, `34`, `33`, `32`, `31`, `30`, `29`, `28`, `27`, `26`, `25`, `24`, `23`, `22`, `21`, `SWCLK`, `SWGND`, `SWDIO`, `USB` |
| `rp2350wBare` | Raspberry Pi Pico 2 W (SC1633) | 132 × 322 | 21 × 51 | verified | `1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `40`, `39`, `38`, `37`, `36`, `35`, `34`, `33`, `32`, `31`, `30`, `29`, `28`, `27`, `26`, `25`, `24`, `23`, `22`, `21`, `SWCLK`, `SWGND`, `SWDIO`, `USB` |
| `debugCable` | Raspberry Pi debug cable, JST SH to 3 female | 64 × 60 | 5.8 × 4 | compact | `1`, `orange`, `2`, `black`, `3`, `yellow` |
| `esp32c6firebeetle` | DFRobot FireBeetle 2 ESP32-C6 | 160 × 378 | 25.4 × 60 | verified | `P2.1`, `P2.2`, `P2.3`, `P2.4`, `P2.5`, `P2.6`, `P2.7`, `P2.8`, `P2.9`, `P2.10`, `P2.11`, `P2.12`, `P2.13`, `P2.14`, `P2.15`, `P2.16`, `P2.17`, `P2.18`, `P1.1`, `P1.2`, `P1.3`, `P1.4`, `P1.5`, `P1.6`, `P1.7`, `P1.8`, `P1.9`, `P1.10`, `P1.11`, `P1.12`, `P1.13`, `P1.14`, `P4.1`, `P4.2`, `P3.1`, `P3.2`, `P3.3`, `P3.4`, `P3.5`, `P3.6`, `P3.7`, `P3.8`, `P3.9`, `P3.10`, `P3.11`, `P3.12`, `P3.13`, `P3.14`, `P3.15`, `P3.16`, `P3.17`, `P3.18`, `USB` |
| `esp32c6xiao` | Seeed Studio XIAO ESP32C6 | 112 × 132 | 17.8 × 21 | verified | `1`, `2`, `3`, `4`, `5`, `6`, `7`, `14`, `13`, `12`, `11`, `10`, `9`, `8`, `BAT+`, `BAT-`, `B.MTDI`, `B.MTDO`, `B.EN`, `B.GND`, `B.MTMS`, `B.MTCK`, `B.BOOT`, `B.3V3`, `USB` |
| `esp32c6devkitlipo` | Olimex ESP32-C6-DevKit-Lipo | 160 × 280 | 25.4 × 44.45 | verified | `EXT1.1`, `EXT1.2`, `EXT1.3`, `EXT1.4`, `EXT1.5`, `EXT1.6`, `EXT1.7`, `EXT1.8`, `EXT1.9`, `EXT1.10`, `EXT1.11`, `EXT2.1`, `EXT2.2`, `EXT2.3`, `EXT2.4`, `EXT2.5`, `EXT2.6`, `EXT2.7`, `EXT2.8`, `EXT2.9`, `EXT2.10`, `EXT2.11`, `UEXT1.1`, `UEXT1.2`, `UEXT1.3`, `UEXT1.4`, `UEXT1.5`, `UEXT1.6`, `UEXT1.7`, `UEXT1.8`, `UEXT1.9`, `UEXT1.10`, `BAT1.1`, `BAT1.2`, `USB-UART1`, `USB-JTAG1` |
| `usbCCable` | USB 2.0 A → USB-C | 148 × 44 | 38 × 17 | estimated | `USB` |
| `usbCToC` | USB 2.0 C → USB-C | 148 × 44 | 38 × 17 | estimated | `USB` |
| `pcbOutline` | Custom PCB outline | 1200 × 800 | 60 × 40 | pcb | - |
| `esp32c3mini1` | ESP32-C3-MINI-1-N4X | 264 × 332 | 13.2 × 16.6 | pcb | `1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `50`, `51`, `52`, `53` |
| `esp32c3wroom02` | ESP32-C3-WROOM-02-N4 | 380 × 400 | 18 × 20 | pcb | `1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19` |
| `ldo33` | 3.3 V regulator | 84 × 80 | 2.9 × 1.6 | pcb | `VIN`, `GND`, `EN`, `VOUT` |
| `smdCapacitor` | SMD capacitor | 60 × 28 | 1.6 × 0.8 | pcb | `1`, `2` |
| `smdResistor` | SMD resistor | 60 × 28 | 1.6 × 0.8 | pcb | `1`, `2` |
| `tactSwitch` | Push button | 128 × 80 | 4.2 × 3.2 | pcb | `1`, `2` |
| `progPads` | Programming pads | 314 × 68 | 15.1 × 2.8 | pcb | `3V3`, `GND`, `TX`, `RX`, `EN`, `BOOT` |
| `usbC` | USB-C receptacle | 208 × 180 | 8.94 × 7.3 | pcb | `SHIELD`, `GND`, `CC1`, `D+`, `D-`, `CC2`, `VBUS` |
| `usbEsd` | ST USBLC6-2SC6 | 80 × 84 | 1.6 × 2.9 | pcb | `1`, `2`, `3`, `4`, `5`, `6` |
| `pcbTerminal` | 4-way PCB terminal | 426 × 228 | 20.3 × 10 | pcb | `P1`, `1`, `P2`, `2`, `P3`, `3`, `P4`, `4` |
| `smdFuse` | SMD fuse | 88 × 44 | 3.2 × 1.6 | pcb | `1`, `2` |
| `smdDiode` | SMD diode | 108 × 64 | 4.3 × 2.6 | pcb | `K`, `A` |
| `smdTvs` | SMD TVS diode | 108 × 64 | 4.3 × 2.6 | pcb | `K`, `A` |
| `perfboard` | Perfboard, separate pads | 504 × 314 | 80 × 50 | estimated | `A1` to `S31`, see [soldered boards](SOLDERED_BOARDS.md) |
| `permaProtoHalf` | Adafruit Perma-Proto half-size | 512 × 320 | 81.28 × 50.8 | verified | `T-1` to `B+30`, see [soldered boards](SOLDERED_BOARDS.md) |
| `permaProtoFull` | Adafruit Perma-Proto full-size | 992 × 320 | 157.48 × 50.8 | verified | `T-1` to `B+60`, see [soldered boards](SOLDERED_BOARDS.md) |
| `stripboard` | Stripboard, copper below | 504 × 314 | 80 × 50 | estimated | `A1` to `S31`, see [soldered boards](SOLDERED_BOARDS.md) |
| `permaProtoQuarter` | Adafruit Perma-Proto quarter-size | 272 × 320 | 43.18 × 50.8 | verified | `T-1` to `B+15`, see [soldered boards](SOLDERED_BOARDS.md) |
| `permaProtoMint` | Adafruit Perma-Proto for a mint tin | 576 × 358 | 91.44 × 56.896 | verified | `T-3` to `RN3`, see [soldered boards](SOLDERED_BOARDS.md) |
| `permaProtoSmall` | Adafruit Perma-Proto for a small tin | 336 × 208 | 53.34 × 33.02 | verified | `T-1` to `RH3`, see [soldered boards](SOLDERED_BOARDS.md) |
| `permaProtoHat` | Adafruit Perma-Proto HAT | 410 × 356 | 65 × 56.5 | verified | `T+1` to `P40`, see [soldered boards](SOLDERED_BOARDS.md) |
| `socketStrip` | 4-pin female header | 64 × 40 | 10.16 × 6 | estimated | `1a`, `1b`, `2a`, `2b`, `3a`, `3b`, `4a`, `4b` |
| `terminal508` | 2-way terminal 5.08 mm | 64 × 52 | 10.2 × 8 | estimated | `P1`, `P2`, `1`, `2` |
| `terminal350` | 2-way terminal 3.50 mm | 44 × 52 | 7 × 8 | estimated | `P1`, `P2`, `1`, `2` |
| `terminal254` | Würth 2109 terminal, 2-way | 32 × 42 | 5.48 × 6.5 | verified | `1a`, `1b`, `2a`, `2b` |
| `sen0641` | DFRobot SEN0641 | 890 × 504 | 80 × 80 | verified | `VCC`, `GND`, `A`, `B` |
| `sht45` | Adafruit SHT45 #5665 | 160 × 112 | 25.4 × 17.78 | verified | `VIN`, `3Vo`, `GND`, `SCL`, `SDA`, `QT1.GND`, `QT1.VIN`, `QT1.SDA`, `QT1.SCL`, `QT2.SCL`, `QT2.SDA`, `QT2.VIN`, `QT2.GND` |
| `veml7700` | Adafruit VEML7700 #4162 | 160 × 112 | 25.4 × 17.78 | verified | `VIN`, `3Vo`, `GND`, `SCL`, `SDA`, `QT1.GND`, `QT1.VIN`, `QT1.SDA`, `QT1.SCL`, `QT2.SCL`, `QT2.SDA`, `QT2.VIN`, `QT2.GND` |
| `sen0368` | DFRobot SEN0368 | 590 × 340 | 42 × 34.5 | verified | `IO2`, `IO1`, `GND`, `VIN`, `S-IO2`, `S-IO1`, `S-GND`, `S-VCC` |
| `cop20fs` | Secret Jardin Cosmorrow COP20FS | 2962 × 202 | 470 × 32 | verified | `jack`, `center`, `sleeve` |
| `com20` | Secret Jardin Cosmorrow COM20 | 960 × 270 | 90 × 42 | estimated | `plug`, `center`, `sleeve` |
| `dcPlug` | DC male plug 5.5 × 2.1 mm | 176 × 64 | 28 × 10 | estimated | `plug`, `center`, `sleeve` |
| `dcJack` | DC female socket 5.5 × 2.1 mm | 176 × 64 | 28 × 10 | estimated | `jack`, `center`, `sleeve` |
| `dcPlugScrew` | DC male to screw terminal | 284 × 88 | 45 × 14 | estimated | `plug`, `center`, `sleeve` |
| `lampClamp` | Desk clamp for a 25 mm pole | 378 × 504 | 60 × 80 | estimated | - |
| `lampPole` | Support pole, 25 mm | 1890 × 158 | 300 × 25 | estimated | - |
| `poleElbow` | Pole connector, 90 degrees | 346 × 346 | 55 × 55 | estimated | - |
| `lampClip` | Lamp clip for a pole | 202 × 303 | 32 × 48 | estimated | - |
| `sen0575` | DFRobot Gravity SEN0575 | 640 × 420 | 118 × 59 | verified | `SDA`, `SCL`, `GND`, `VCC` |
| `esp32s3firebeetle` | DFRobot FireBeetle 2 ESP32-S3 | 160 × 378 | 25.4 × 60 | verified | `P4.18`, `P4.17`, `P4.16`, `P4.15`, `P4.14`, `P4.13`, `P4.12`, `P4.11`, `P4.10`, `P4.9`, `P4.8`, `P4.7`, `P4.6`, `P4.5`, `P4.4`, `P4.3`, `P4.2`, `P4.1`, `P3.1`, `P3.2`, `P3.3`, `P3.4`, `P3.5`, `P3.6`, `P3.7`, `P3.8`, `P3.9`, `P3.10`, `P3.11`, `P3.12`, `P3.13`, `P3.14`, `BAT+`, `BAT-`, `CAM`, `GDI`, `USB` |
| `esp32s3xiao` | Seeed Studio XIAO ESP32-S3 | 112 × 132 | 17.8 × 21 | verified | `1`, `2`, `3`, `4`, `5`, `6`, `7`, `14`, `13`, `12`, `11`, `10`, `9`, `8`, `BAT+`, `BAT-`, `B.MTDI`, `B.MTDO`, `B.EN`, `B.GND`, `B.MTMS`, `B.MTCK`, `B.D-`, `B.D+`, `B2B`, `USB` |
| `xiaoSenseCamera` | XIAO ESP32-S3 Sense camera board | 96 × 112 | 15.3 × 17.8 | verified | `CAM`, `B2B`, `SD.CS`, `SD.SCK`, `SD.MISO`, `SD.MOSI`, `D11`, `D12` |
| `arducamMini2mp` | Arducam Mini 2MP Plus | 154 × 215 | 24.4 × 34.1 | verified | `CS`, `MOSI`, `MISO`, `SCK`, `GND`, `VCC`, `SDA`, `SCL` |
| `spiCameraGeneric` | Generic OV2640 SPI camera with FIFO | 154 × 215 | 24.4 × 34.1 | estimated | `CS`, `MOSI`, `MISO`, `SCK`, `GND`, `VCC`, `SDA`, `SCL` |
| `arducamMega3mp` | Arducam Mega 3MP | 208 × 258 | 33 × 33 | verified | `VCC`, `GND`, `SCK`, `MISO`, `MOSI`, `CS` |
| `arducamMega5mp` | Arducam Mega 5MP-AF | 208 × 258 | 33 × 33 | verified | `VCC`, `GND`, `SCK`, `MISO`, `MOSI`, `CS` |
| `ov5640Breakout` | Adafruit OV5640 camera breakout #5839 | 144 × 224 | 22.86 × 35.56 | verified | `3V`, `SCL`, `VS`, `PC`, `D9`, `D7`, `D5`, `D3`, `RT`, `GND`, `SDA`, `HS`, `XC`, `D8`, `D6`, `D4`, `D2`, `PD`, `H.GND`, `H.SDA`, `H.HS`, `H.XC`, `H.D8`, `H.D6`, `H.D4`, `H.D2`, `H.PD` |
| `olimexOv2640` | Olimex CAMERA-OV2640 | 170 × 170 | 27 × 27 | estimated | `GND`, `3.3V`, `SCL`, `VSYNC`, `SDA`, `HREF`, `D0`, `RST`, `D2`, `D1`, `D4`, `D3`, `D6`, `D5`, `DCLK`, `D7`, `PWDN`, `NC` |
| `dvpOv2640` | OV2640 camera module, 24-pin FPC | 400 × 268 | 12.5 × 21 | estimated | `FPC`, `1`, `AGND`, `SDA`, `AVDD`, `SCL`, `RESET`, `VSYNC`, `PWDN`, `HREF`, `DVDD`, `DOVDD`, `D9`, `XCLK`, `D8`, `DGND`, `D7`, `PCLK`, `D6`, `D2`, `D5`, `D3`, `D4`, `23`, `24` |
| `dvpOv3660` | OV3660 camera module, 24-pin FPC | 400 × 270 | 12.5 × 21.2 | verified | `FPC`, `1`, `AGND`, `SDA`, `AVDD`, `SCL`, `RESET`, `VSYNC`, `PWDN`, `HREF`, `DVDD`, `DOVDD`, `D9`, `XCLK`, `D8`, `DGND`, `D7`, `PCLK`, `D6`, `D2`, `D5`, `D3`, `D4`, `23`, `24` |
| `dvpOv5640` | OV5640 camera module, 24-pin FPC | 400 × 580 | 12.5 × 70.5 | verified | `FPC`, `1`, `AGND`, `SDA`, `AVDD`, `SCL`, `RESET`, `VSYNC`, `PWDN`, `HREF`, `DVDD`, `DOVDD`, `D9`, `XCLK`, `D8`, `DGND`, `D7`, `PCLK`, `D6`, `D2`, `D5`, `D3`, `D4`, `23`, `24` |
| `dvpGc2145` | GC2145 camera module, 24-pin FPC | 400 × 268 | 12.5 × 21 | estimated | `FPC`, `1`, `AGND`, `SDA`, `AVDD`, `SCL`, `RESET`, `VSYNC`, `PWDN`, `HREF`, `DVDD`, `DOVDD`, `D9`, `XCLK`, `D8`, `DGND`, `D7`, `PCLK`, `D6`, `D2`, `D5`, `D3`, `D4`, `23`, `24` |
| `husb238` | Adafruit 5807 · HUSB238 | 168 × 132 | 24.5 × 20.2 | verified | `USB`, `V+`, `GND`, `SDA`, `SCL`, `D+`, `D-`, `+`, `-` |
| `husb238Switch` | Adafruit 5991 · PD switchable | 196 × 150 | 29.1 × 20.3 | verified | `USB`, `+`, `-`, `D+`, `D-`, `OFF1`, `OFF2`, `QT.GND`, `QT.V`, `QT.SDA`, `QT.SCL` |
| `usbCBreakout` | Adafruit 4090 · USB-C breakout | 128 × 88 | 20.32 × 13.97 | verified | `USB`, `CC2`, `SBU1`, `D+`, `D-`, `CC1`, `SBU2`, `VBUS`, `GND` |
| `breadPower` | Joy-IT Bread Power · SBC-POW-BB | 446 × 196 | 70 × 30 | verified | `DC`, `USB`, `MICRO`, `A+`, `A-`, `B+`, `B-`, `3V3`, `5V`, `GND` |
| `sbcBuck04` | Joy-IT SBC-Buck04-5V | 520 × 430 | 34 × 67 | verified | `IN+`, `GND`, `OUT+` |
| `bladeFuseHolder` | IMAXX H7120 · inline mini blade fuse holder | 380 × 76 | 40 × 12 | estimated | `1`, `2` |
| `leverSplice2` | WAGO 221-412 | 83 × 117 | 13.1 × 18.6 | verified | `1`, `2` |
| `leverSplice5` | WAGO 221-415 | 188 × 117 | 29.9 × 18.6 | verified | `1`, `2`, `3`, `4`, `5` |
| `dcPanelJack25` | Cliff FC681493 · DC panel socket 5.5 × 2.5 mm | 176 × 76 | 28 × 12 | estimated | `jack`, `center`, `sleeve`, `switch` |
| `dcJackCable25` | Tensility 10-03671 · panel jack 5.5 × 2.5 mm | 420 × 96 | 20 × 13 | verified | `jack`, `center`, `sleeve` |
| `battery` | Battery cell | 338 × 101 | 50.5 × 14.5 | estimated | `+`, `-` |
| `powerBank` | USB power bank | 648 × 420 | 100 × 65 | estimated | `C1`, `C2`, `A` |
| `dfr0528` | DFRobot DFR0528 · UPS HAT for Raspberry Pi Zero | 410 × 189 | 65 × 30 | verified | `P1`, `P2`, `SDA`, `P4`, `SCL`, `P6`, `P7`, `P8`, `P9`, `P10`, `P11`, `P12`, `P13`, `P14`, `P15`, `P16`, `P17`, `P18`, `P19`, `P20`, `P21`, `P22`, `P23`, `P24`, `P25`, `P26`, `P27`, `P28`, `P29`, `P30`, `P31`, `P32`, `P33`, `P34`, `P35`, `P36`, `P37`, `P38`, `P39`, `P40`, `USB`, `BAT+`, `BAT-`, `PAD-`, `PAD+` |
| `rechargeableBattery` | Rechargeable battery | 480 × 252 | 60 × 40 | estimated | `+`, `-` |
| `nau7802` | Adafruit NAU7802 #4538 | 160 × 144 | 25.4 × 22.86 | verified | `VIN`, `AV`, `GND`, `SCL`, `SDA`, `DRDY`, `B+`, `B-`, `A+`, `A-`, `E-`, `E+`, `QT1.GND`, `QT1.VIN`, `QT1.SDA`, `QT1.SCL`, `QT2.SCL`, `QT2.SDA`, `QT2.VIN`, `QT2.GND` |
| `kit0176` | DFRobot Gravity KIT0176 | 233 × 195 | 37 × 31 | verified | `S+`, `S-`, `E-`, `E+`, `SDA`, `SCL`, `GND`, `VCC` |
| `loadCell4540` | Adafruit load cell 1 kg #4540 | 684 × 136 | 80 × 12.7 | verified | `E+`, `E-`, `S+`, `S-` |
| `loadCell4541` | Adafruit load cell 5 kg #4541 | 652 × 136 | 75 × 12.7 | verified | `E+`, `E-`, `S+`, `S-` |
| `tal220b` | SparkFun TAL220B 5 kg SEN-14729 | 526 × 136 | 55 × 12.7 | verified | `E+`, `E-`, `S+`, `S-` |
| `grovePico` | Seeed 103100142 Grove Shield for Pi Pico | 608 × 777 | 97 × 123 | compact | `Pico1.1`, `Pico1.2`, `Pico1.3`, `Pico1.4`, `Pico1.5`, `Pico1.6`, `Pico1.7`, `Pico1.8`, `Pico1.9`, `Pico1.10`, `Pico1.11`, `Pico1.12`, `Pico1.13`, `Pico1.14`, `Pico1.15`, `Pico1.16`, `Pico1.17`, `Pico1.18`, `Pico1.19`, `Pico1.20`, `Pico21.1`, `Pico21.2`, `Pico21.3`, `Pico21.4`, `Pico21.5`, `Pico21.6`, `Pico21.7`, `Pico21.8`, `Pico21.9`, `Pico21.10`, `Pico21.11`, `Pico21.12`, `Pico21.13`, `Pico21.14`, `Pico21.15`, `Pico21.16`, `Pico21.17`, `Pico21.18`, `Pico21.19`, `Pico21.20`, `UART0.1`, `UART0.2`, `UART0.3`, `UART0.4`, `UART1.1`, `UART1.2`, `UART1.3`, `UART1.4`, `I2C0.1`, `I2C0.2`, `I2C0.3`, `I2C0.4`, `I2C1.1`, `I2C1.2`, `I2C1.3`, `I2C1.4`, `D16.1`, `D16.2`, `D16.3`, `D16.4`, `D18.1`, `D18.2`, `D18.3`, `D18.4`, `D20.1`, `D20.2`, `D20.3`, `D20.4`, `A0.1`, `A0.3`, `A0.4`, `A1.1`, `A1.3`, `A1.4`, `A2.1`, `A2.2`, `A2.3`, `A2.4`, `J14.1`, `J14.2`, `J14.3`, `J14.4`, `J14.5`, `J14.6`, `SWD.1`, `SWD.2`, `SWD.3` |
| `dfr0848` | DFRobot DFR0848 Gravity Pico | 608 × 1307 | 97 × 207 | compact | `P4.1`, `P4.2`, `P4.3`, `P4.4`, `P4.5`, `P4.6`, `P4.7`, `P4.8`, `P4.9`, `P4.10`, `P4.11`, `P4.12`, `P4.13`, `P4.14`, `P4.15`, `P4.16`, `P4.17`, `P4.18`, `P4.19`, `P4.20`, `P5.1`, `P5.2`, `P5.3`, `P5.4`, `P5.5`, `P5.6`, `P5.7`, `P5.8`, `P5.9`, `P5.10`, `P5.11`, `P5.12`, `P5.13`, `P5.14`, `P5.15`, `P5.16`, `P5.17`, `P5.18`, `P5.19`, `P5.20`, `P6.1`, `P6.2`, `P6.3`, `P6.4`, `P6.5`, `P6.6`, `P6.7`, `P6.8`, `P6.9`, `P6.10`, `P6.11`, `P6.12`, `P6.13`, `P6.14`, `P6.15`, `P6.16`, `P6.17`, `P6.18`, `P6.19`, `P6.20`, `P7.1`, `P7.2`, `P7.3`, `P7.4`, `P7.5`, `P7.6`, `P7.7`, `P7.8`, `P7.9`, `P7.10`, `P7.11`, `P7.12`, `P7.13`, `P7.14`, `P7.15`, `P7.16`, `P7.17`, `P7.18`, `P7.19`, `P7.20`, `P1.1`, `P1.2`, `P1.3`, `P1.4`, `P1.5`, `P1.6`, `P1.7`, `P1.8`, `P1.9`, `P1.10`, `P1.11`, `P1.12`, `P1.13`, `P2.1`, `P2.2`, `P2.3`, `P2.4`, `P2.5`, `P2.6`, `P2.7`, `P2.8`, `P2.9`, `P2.10`, `P2.11`, `P2.12`, `P2.13`, `P3.1`, `P3.2`, `P3.3`, `P3.4`, `P3.5`, `P3.6`, `P3.7`, `P3.8`, `P3.9`, `P3.10`, `P3.11`, `P3.12`, `P3.13`, `P8.1`, `P8.2`, `P8.3`, `P9.1`, `P9.2`, `P9.3`, `P10.1`, `P10.2`, `P10.3`, `P14.1`, `P14.2`, `P14.3`, `P14.4`, `P24.1`, `P24.2`, `P24.3`, `P24.4`, `P12.1`, `P12.2`, `P12.3`, `P12.4`, `P12.5`, `P12.6`, `P13.1`, `P13.2`, `P13.3`, `P13.4`, `P13.5`, `P13.6`, `P19.1`, `P19.2`, `P19.3`, `P19.4`, `P20.1`, `P20.2`, `P20.3`, `P20.4`, `P21.1`, `P21.2`, `P21.3`, `P21.4`, `P23.1`, `P23.2`, `P23.3`, `P23.4`, `P15.1`, `P15.2`, `P15.3`, `P15.4`, `P16.1`, `P16.2`, `P16.3`, `P16.4`, `P22.1`, `P22.2`, `P22.3`, `P22.4`, `P17.1`, `P17.2`, `P17.3`, `P17.4`, `P18.1`, `P18.2`, `P11.2`, `P11.3`, `P11.4`, `P11.5`, `P11.6`, `P11.7`, `P11.8`, `P11.9`, `P11.10`, `P11.11`, `P11.12`, `P11.13`, `P11.14`, `P11.15`, `P11.16`, `P11.17`, `P11.18` |
| `dfr0924` | DFRobot DFR0924 Pico terminal block | 608 × 459 | 97 × 73 | compact | `P3.1`, `P3.2`, `P3.3`, `P3.4`, `P3.5`, `P3.6`, `P3.7`, `P3.8`, `P3.9`, `P3.10`, `P3.11`, `P3.12`, `P3.13`, `P3.14`, `P3.15`, `P3.16`, `P3.17`, `P3.18`, `P3.19`, `P3.20`, `P1.1`, `P1.2`, `P1.3`, `P1.4`, `P1.5`, `P1.6`, `P1.7`, `P1.8`, `P1.9`, `P1.10`, `P1.11`, `P1.12`, `P1.13`, `P1.14`, `P1.15`, `P1.16`, `P1.17`, `P1.18`, `P1.19`, `P1.20`, `J1.1`, `J1.2`, `J3.1`, `J3.2`, `J3.3`, `J3.4`, `J3.5`, `J3.6`, `J3.7`, `J3.8`, `J3.9`, `J3.10`, `J4.1`, `J4.2`, `J4.3`, `J4.4`, `J4.5`, `J4.6`, `J4.7`, `J4.8`, `J4.9`, `J4.10`, `J5.1`, `J5.2`, `J5.3`, `J5.4`, `J5.5`, `J5.6`, `J5.7`, `J5.8`, `J5.9`, `J5.10`, `J6.1`, `J6.2`, `J6.3`, `J6.4`, `J6.5`, `J6.6`, `J6.7`, `J6.8`, `J6.9`, `J6.10`, `P2.1`, `P2.2`, `P2.3`, `P2.4`, `P2.5`, `P2.6`, `P2.7`, `P2.8`, `P2.9`, `P2.10`, `P2.11`, `P2.12`, `P2.13`, `P2.14`, `P2.15`, `P2.16`, `P2.17`, `P2.18` |
| `groveXiao` | Seeed 103020312 Grove Base for XIAO | 257 × 618 | 41 × 98 | compact | `XIAO.L.1`, `XIAO.L.2`, `XIAO.L.3`, `XIAO.L.4`, `XIAO.L.5`, `XIAO.L.6`, `XIAO.L.7`, `XIAO.R.1`, `XIAO.R.2`, `XIAO.R.3`, `XIAO.R.4`, `XIAO.R.5`, `XIAO.R.6`, `XIAO.R.7`, `J1.1`, `J1.2`, `J1.3`, `J1.4`, `J2.1`, `J2.2`, `J2.3`, `J2.4`, `J3.1`, `J3.2`, `J3.3`, `J3.4`, `J4.1`, `J4.2`, `J4.3`, `J4.4`, `J5.1`, `J5.2`, `J5.3`, `J5.4`, `J6.1`, `J6.2`, `J6.3`, `J6.4`, `J7.1`, `J7.2`, `J7.3`, `J7.4`, `J8.1`, `J8.2`, `J8.3`, `J8.4`, `J9.1`, `J9.2` |
| `xiaoExpansion` | Seeed 103030356 XIAO Expansion Board | 284 × 565 | 45 × 90 | compact | `XIAO.L.1`, `XIAO.L.2`, `XIAO.L.3`, `XIAO.L.4`, `XIAO.L.5`, `XIAO.L.6`, `XIAO.L.7`, `XIAO.R.1`, `XIAO.R.2`, `XIAO.R.3`, `XIAO.R.4`, `XIAO.R.5`, `XIAO.R.6`, `XIAO.R.7`, `J2.1`, `J2.2`, `J10.1`, `J10.2`, `J10.3`, `J10.4`, `J10.5`, `J10.6`, `J10.7`, `J11.1`, `J11.2`, `J11.3`, `J11.4`, `J11.5`, `J11.6`, `J11.7`, `J1.1`, `J1.2`, `J1.3`, `J1.4`, `J4.1`, `J4.2`, `J4.3`, `J4.4`, `J5.1`, `J5.3`, `J5.4`, `J6.1`, `J6.2`, `J6.3`, `J6.4`, `J7.1`, `J7.2`, `J7.3`, `J7.4`, `J7.5`, `J7.6`, `J7.7`, `J7.8` |
| `max17048` | Adafruit MAX17048 #5580 fuel gauge | 257 × 300 | 41 × 48 | compact | `VIN`, `BAT`, `GND`, `SCL`, `SDA`, `INT`, `QStart`, `QT1.1`, `QT1.2`, `QT1.3`, `QT1.4`, `QT2.1`, `QT2.2`, `QT2.3`, `QT2.4`, `BAT1.1`, `BAT1.2`, `BAT2.1`, `BAT2.2` |
| `pca9548` | Adafruit PCA9548 #5626 I²C multiplexer | 212 × 565 | 34 × 90 | compact | `VIN`, `GND`, `SDA`, `SCL`, `RST`, `IN.1`, `IN.2`, `IN.3`, `IN.4`, `QT0.1`, `QT0.2`, `QT0.3`, `QT0.4`, `QT1.1`, `QT1.2`, `QT1.3`, `QT1.4`, `QT2.1`, `QT2.2`, `QT2.3`, `QT2.4`, `QT3.1`, `QT3.2`, `QT3.3`, `QT3.4`, `QT4.1`, `QT4.2`, `QT4.3`, `QT4.4`, `QT5.1`, `QT5.2`, `QT5.3`, `QT5.4`, `QT6.1`, `QT6.2`, `QT6.3`, `QT6.4`, `QT7.1`, `QT7.2`, `QT7.3`, `QT7.4` |
| `sbcBuck02` | Joy-IT SBC-Buck02 DEBO DCDC DOWN 6 | 212 × 88 | 34 × 14 | compact | `VIN`, `GND`, `OUT` |
| `zy12pdg` | Joy-IT DEBO USB-PD 4 COM-ZY12PDG | 212 × 88 | 34 × 14 | compact | `TRIG`, `CC2`, `CC1`, `GND`, `VBUS` |
| `zy12pdn` | Joy-IT DEBO USB-PD 3 COM-ZY12PDN | 212 × 88 | 34 × 14 | compact | `USB`, `OUT+`, `GND` |
| `qtCable` | Adafruit 4210 STEMMA QT 100 mm | 260 × 143 | 41 × 23 | compact | `A.1`, `A.2`, `A.3`, `A.4`, `B.1`, `B.2`, `B.3`, `B.4` |
| `qtMale` | Adafruit 4209 STEMMA QT to male 150 mm | 260 × 143 | 41 × 23 | compact | `A.1`, `A.2`, `A.3`, `A.4`, `B.1`, `B.2`, `B.3`, `B.4` |
| `debugMale` | Adafruit 6375 JST-SH debug male 200 mm | 260 × 119 | 41 × 19 | compact | `A.1`, `A.2`, `A.3`, `B.1`, `B.2`, `B.3` |
| `debugFemale` | Adafruit 6376 JST-SH debug female 200 mm | 260 × 119 | 41 × 19 | compact | `A.1`, `A.2`, `A.3`, `B.1`, `B.2`, `B.3` |
| `litze4` | DONAU LITZE SWGNRTBL2 4 x 0.50 mm² 10 m | 260 × 143 | 41 × 23 | compact | `A.1`, `A.2`, `A.3`, `A.4`, `B.1`, `B.2`, `B.3`, `B.4` |
| `delock83043` | Delock 83043 USB-C 5 A 0.5 m | 260 × 71 | 41 × 11 | compact | `A.1`, `B.1` |
| `dfr0095` | DFRobot DFR0095 Gravity IR transmitter | 212 × 88 | 34 × 14 | compact | `GND`, `VCC`, `D` |
| `neoPixel24` | Adafruit NeoPixel Ring 24 #1586 | 412 × 412 | 65.5 × 65.5 | verified | `5V`, `GND`, `DIN`, `DOUT` |
| `bh18650w` | MPD BH-18650-W | 400 × 120 | 64 × 19 | compact | `cell+`, `cell-`, `+`, `-` |
| `miniFuse3A` | MINI 3 A · Littelfuse 0297003.WXT / FK1 3A | 84 × 100 | 13 × 16 | compact | `1`, `2` |
| `penglin` | Penglin Long Pins · 40 × 2.54 mm | 640 × 73 | 101.6 × 11.5 | estimated | `1a`, `1b`, `2a`, `2b`, `3a`, `3b`, `4a`, `4b`, `5a`, `5b`, `6a`, `6b`, `7a`, `7b`, `8a`, `8b`, `9a`, `9b`, `10a`, `10b`, `11a`, `11b`, `12a`, `12b`, `13a`, `13b`, `14a`, `14b`, `15a`, `15b`, `16a`, `16b`, `17a`, `17b`, `18a`, `18b`, `19a`, `19b`, `20a`, `20b`, `21a`, `21b`, `22a`, `22b`, `23a`, `23b`, `24a`, `24b`, `25a`, `25b`, `26a`, `26b`, `27a`, `27b`, `28a`, `28b`, `29a`, `29b`, `30a`, `30b`, `31a`, `31b`, `32a`, `32b`, `33a`, `33b`, `34a`, `34b`, `35a`, `35b`, `36a`, `36b`, `37a`, `37b`, `38a`, `38b`, `39a`, `39b`, `40a`, `40b` |

### Pin coordinates and signals

Only the pin ID goes after the colon. Coordinates and domains are catalog data for planning. A dash means no domain is declared. Module contacts are drawn on their connector in the order shown by manufacturer images. The order of loose leads is arbitrary. Check the markings on the actual unit.

| Type | Pin ID | Label | Local (u, v) | Signal | Domain |
| --- | --- | --- | --- | --- | --- |
| `esp` | `J1.1` | GND | 15, 42 | Logic GND | logic |
| `esp` | `J1.2` | 3V3 | 15, 66 | 3.3 V rail | logic |
| `esp` | `J1.3` | 3V3 | 15, 90 | 3.3 V rail | logic |
| `esp` | `J1.4` | IO2 | 15, 114 | GPIO2 · 3.3 V strap | logic |
| `esp` | `J1.5` | IO3 | 15, 138 | GPIO3 · 3.3 V I/O | logic |
| `esp` | `J1.6` | GND | 15, 162 | Logic GND | logic |
| `esp` | `J1.7` | RST | 15, 186 | Reset / EN | logic |
| `esp` | `J1.8` | GND | 15, 210 | Logic GND | logic |
| `esp` | `J1.9` | IO0 | 15, 234 | GPIO0 · 3.3 V I/O | logic |
| `esp` | `J1.10` | IO1 | 15, 258 | GPIO1 · 3.3 V I/O | logic |
| `esp` | `J1.11` | IO10 | 15, 282 | GPIO10 · 3.3 V I/O | logic |
| `esp` | `J1.12` | GND | 15, 306 | Logic GND | logic |
| `esp` | `J1.13` | 5V | 15, 330 | 5 V rail | logic |
| `esp` | `J1.14` | 5V | 15, 354 | 5 V rail | logic |
| `esp` | `J1.15` | GND | 15, 378 | Logic GND | logic |
| `esp` | `J3.1` | GND | 231, 42 | Logic GND | logic |
| `esp` | `J3.2` | TX | 231, 66 | GPIO21 · 3.3 V UART0 TX | logic |
| `esp` | `J3.3` | RX | 231, 90 | GPIO20 · 3.3 V UART0 RX | logic |
| `esp` | `J3.4` | GND | 231, 114 | Logic GND | logic |
| `esp` | `J3.5` | IO9 | 231, 138 | GPIO9 · 3.3 V strap / BOOT | logic |
| `esp` | `J3.6` | IO8 | 231, 162 | GPIO8 · 3.3 V strap / RGB | logic |
| `esp` | `J3.7` | GND | 231, 186 | Logic GND | logic |
| `esp` | `J3.8` | IO7 | 231, 210 | GPIO7 · 3.3 V I/O | logic |
| `esp` | `J3.9` | IO6 | 231, 234 | GPIO6 · 3.3 V I/O | logic |
| `esp` | `J3.10` | IO5 | 231, 258 | GPIO5 · 3.3 V ADC2 / MTDI | logic |
| `esp` | `J3.11` | IO4 | 231, 282 | GPIO4 · 3.3 V I/O | logic |
| `esp` | `J3.12` | GND | 231, 306 | Logic GND | logic |
| `esp` | `J3.13` | IO18 | 231, 330 | GPIO18 · 3.3 V USB D− | logic |
| `esp` | `J3.14` | IO19 | 231, 354 | GPIO19 · 3.3 V USB D+ | logic |
| `esp` | `J3.15` | GND | 231, 378 | Logic GND | logic |
| `esp` | `USB` | USB | 123, 394 | Micro-B · 5 V USB input | logic |
| `meter` | `10A` | 10A | 54.864, 294.31111111111113 | 10 A input | - |
| `meter` | `mA` | mA | 90.72, 294.31111111111113 | µA / mA input | - |
| `meter` | `COM` | COM | 126.576, 294.31111111111113 | Black lead | - |
| `meter` | `VΩ` | VΩ | 162.432, 294.31111111111113 | Red · voltage / Ω / continuity | - |
| `scope` | `CH1` | CH1 | 164, 169.04117647058823 | BNC input · shell to protective earth | - |
| `scope` | `CH2` | CH2 | 206.31316725978647, 169.04117647058823 | BNC input · shell to protective earth | - |
| `scope` | `CH3` | CH3 | 248.62633451957296, 169.04117647058823 | BNC input · shell to protective earth | - |
| `scope` | `CH4` | CH4 | 290.93950177935943, 169.04117647058823 | BNC input · shell to protective earth | - |
| `scope` | `COMP` | COMP | 316.3274021352313, 162.98235294117646 | Compensation signal output | - |
| `scope` | `GND` | GND | 316.3274021352313, 175.1 | Compensation ground | earth |
| `probe` | `BNC` | BNC | 4, 24 | To scope channel | - |
| `probe` | `tip` | tip | 188, 24 | Signal tip | - |
| `probe` | `clip` | clip | 152, 58 | Ground clip · check scope reference | probe |
| `resistor` | `1` | 1 | 21, 4 | Terminal 1 | - |
| `resistor` | `2` | 2 | 21, 116 | Terminal 2 | - |
| `usb` | `USB` | USB | 144, 22 | USB power + return (source) | - |
| `dfr0845` | `T` | T | 126, 242 | UART T · from controller TX | logic |
| `dfr0845` | `R` | R | 150, 242 | UART R · to controller RX | logic |
| `dfr0845` | `-` | - | 174, 242 | Logic GND | logic |
| `dfr0845` | `+` | + | 198, 242 | 3.3-5 V | logic |
| `dfr0845` | `12V` | 12V OUT | 243, 32 | 12 V out · 2 W (source) | isolated |
| `dfr0845` | `GND` | ISO GND | 210, 32 | RS485 GND | isolated |
| `dfr0845` | `A` | A | 177, 32 | 485 A | isolated |
| `dfr0845` | `B` | B | 143, 32 | 485 B | isolated |
| `dfr0845` | `IN+` | 12V IN | 110, 32 | 12 V IN | external |
| `dfr0845` | `IN-` | 12V IN GND | 77, 32 | Input return | external |
| `gravityCable` | `1` | 1 | 16, 12 | Plug position 1 | - |
| `gravityCable` | `green` | green | 16, 50 | Crimped conductor · green | - |
| `gravityCable` | `2` | 2 | 40, 12 | Plug position 2 | - |
| `gravityCable` | `blue` | blue | 40, 50 | Crimped conductor · blue | - |
| `gravityCable` | `3` | 3 | 64, 12 | Plug position 3 | - |
| `gravityCable` | `black` | black | 64, 50 | Crimped conductor · black | - |
| `gravityCable` | `4` | 4 | 88, 12 | Plug position 4 | - |
| `gravityCable` | `red` | red | 88, 50 | Crimped conductor · red | - |
| `sen0601` | `VCC` | VCC | 420, 23 | Brown · 5-30 V | sensor |
| `sen0601` | `GND` | GND | 420, 53 | Black · return | sensor |
| `sen0601` | `A` | A | 420, 83 | Yellow · 485 A | - |
| `sen0601` | `B` | B | 420, 113 | Blue · 485 B | - |
| `fit0737` | `A` | A+ | 507, 105 | 485 A | - |
| `fit0737` | `B` | B- | 507, 67 | 485 B | - |
| `fit0737` | `USB` | USB | 11, 86 | Host | - |
| `fit0737` | `GND` | GND | 507, 29 | RS485 ground · isolation unverified | pc |
| `fit0737` | `5V` | 5V | 507, 142 | 5 V from USB host (source) | pc |
| `dfr0523` | `D` | D | 69, 66 | PPM | - |
| `dfr0523` | `+` | + | 96, 66 | 5-6 V | pump |
| `dfr0523` | `-` | - | 123, 66 | Pump return | pump |
| `dfr0523` | `M+` | M+ | 30, 170 | Motor + | - |
| `dfr0523` | `M-` | M- | 162, 170 | Motor − | - |
| `dfr0457` | `VIN` | VIN | 13, 52 | 5-36 V | - |
| `dfr0457` | `GND` | GND | 13, 102 | Return | load |
| `dfr0457` | `VOUT` | VOUT | 13, 153 | Switched load | - |
| `dfr0457` | `control` | control | 264, 86 | 3.3-10 V | - |
| `dfr0457` | `signalVCC` | VCC | 264, 102 | Not connected on the board | - |
| `dfr0457` | `signalGND` | GND | 264, 119 | Control return | logic |
| `gravityCable3` | `1` | 1 | 8, 8 | Plug position 1 | - |
| `gravityCable3` | `green` | green | 56, 8 | Crimped conductor · green | - |
| `gravityCable3` | `2` | 2 | 8, 24 | Plug position 2 | - |
| `gravityCable3` | `red` | red | 56, 24 | Crimped conductor · red | - |
| `gravityCable3` | `3` | 3 | 8, 41 | Plug position 3 | - |
| `gravityCable3` | `black` | black | 56, 41 | Crimped conductor · black | - |
| `customCable` | `A.1` | A.1 | 8, 8 | End A · position 1 | - |
| `customCable` | `B.1` | B.1 | 64, 8 | Conductor 1 | - |
| `customCable` | `A.2` | A.2 | 8, 24 | End A · position 2 | - |
| `customCable` | `B.2` | B.2 | 64, 24 | Conductor 2 | - |
| `customCable` | `A.3` | A.3 | 8, 40 | End A · position 3 | - |
| `customCable` | `B.3` | B.3 | 64, 40 | Conductor 3 | - |
| `customCable` | `A.4` | A.4 | 8, 56 | End A · position 4 | - |
| `customCable` | `B.4` | B.4 | 64, 56 | Conductor 4 | - |
| `ina260` | `VCC` | VCC | 16, 138 | 2.7-5.5 V | logic |
| `ina260` | `GND` | GND | 32, 138 | Return | logic |
| `ina260` | `SDA` | SDA | 64, 138 | I²C data | - |
| `ina260` | `SCL` | SCL | 48, 138 | I²C clock | - |
| `ina260` | `VIN+` | VIN+ | 56, 9 | Source | - |
| `ina260` | `VIN-` | VIN- | 88, 9 | Load | - |
| `ina260` | `Alert` | Alert | 80, 138 | Interrupt output | - |
| `ina260` | `VBus` | VBus | 96, 138 | Bus sense · check VB | - |
| `ina260` | `VIN+2` | VIN+ | 112, 138 | Source | - |
| `ina260` | `VIN-2` | VIN- | 128, 138 | Load | - |
| `sh1106` | `VCC` | VCC | 88, 10 | Verify rating | - |
| `sh1106` | `GND` | GND | 104, 10 | Return | - |
| `sh1106` | `SCL` | SCK | 120, 10 | I²C clock | - |
| `sh1106` | `SDA` | SDA | 136, 10 | I²C data | - |
| `loose` | `test` | test | 9, 5 | Open contact | - |
| `dc12` | `+` | + | 806, 206 | 12 V nominal (source) | supply |
| `dc12` | `-` | - | 690, 206 | Return | supply |
| `dc12` | `plug` | plug | 838, 70 | 5.5 × 2.1 mm barrel plug | - |
| `dc595` | `+` | + | 938, 226 | 5.95 V nominal (source) | supply |
| `dc595` | `-` | - | 822, 226 | Return | supply |
| `dc595` | `plug` | plug | 970, 90 | 5.5 × 2.5 mm barrel plug | - |
| `dc5` | `+` | + | 504, 96 | 5 V nominal (source) | supply |
| `dc5` | `-` | - | 504, 156 | Return | supply |
| `dcJackScrew` | `jack` | jack | 10, 44 | 5.5 × 2.1 mm barrel jack | - |
| `dcJackScrew` | `+` | + | 228, 28 | Screw terminal + · jack center | - |
| `dcJackScrew` | `-` | - | 228, 60 | Screw terminal − · jack sleeve | - |
| `terminalBlock` | `1a` | 1a | 29, 14 | Screw terminal | - |
| `terminalBlock` | `1b` | 1b | 29, 94 | Screw terminal | - |
| `terminalBlock` | `2a` | 2a | 79, 14 | Screw terminal | - |
| `terminalBlock` | `2b` | 2b | 79, 94 | Screw terminal | - |
| `terminalBlock` | `3a` | 3a | 129, 14 | Screw terminal | - |
| `terminalBlock` | `3b` | 3b | 129, 94 | Screw terminal | - |
| `terminalBlock` | `4a` | 4a | 179, 14 | Screw terminal | - |
| `terminalBlock` | `4b` | 4b | 179, 94 | Screw terminal | - |
| `float` | `1` | 1 | 12, 50 | Contact | - |
| `float` | `2` | 2 | 12, 110 | Contact | - |
| `jumper` | `1` | 1 | 8, 18 | End A | - |
| `jumper` | `2` | 2 | 294, 18 | End B | - |
| `sen0454` | `V+` | V+ | 480, 60 | Red · 7-18 V | leak |
| `sen0454` | `GND` | GND | 480, 105 | Black · return | leak |
| `sen0454` | `COM` | COM | 480, 150 | Blue · unverified | relay |
| `sen0454` | `NO` | NO | 480, 195 | Green · unverified | relay |
| `sen0454` | `NC` | NC | 480, 240 | Yellow · unverified | relay |
| `tps63070` | `IN` | VIN | 17, 88 | 3-16 V | - |
| `tps63070` | `OUT` | VOUT | 183, 91 | 3.3 V, 5 V or custom · by switch | - |
| `tps63070` | `GND` | GND | 17, 111 | Return | converter |
| `tps63070` | `EN` | EN | 68, 11 | Enable · VIN pull-up | - |
| `tps63070` | `PG` | PG | 132, 11 | Power good · open drain | - |
| `tps63070` | `GND2` | GND | 183, 113 | Return | converter |
| `tps63070` | `IN2` | VIN | 52, 11 | 3-16 V | - |
| `tps63070` | `GND3` | GND | 84, 11 | Return | converter |
| `tps63070` | `PS` | PS | 100, 11 | Power save mode · VIN pull-up | - |
| `tps63070` | `GND4` | GND | 116, 11 | Return | converter |
| `tps63070` | `OUT2` | VOUT | 148, 11 | 3.3 V, 5 V or custom · by switch | - |
| `bq25185` | `DCIN` | DCIN | 181, 56 | 5-18 V | - |
| `bq25185` | `BATT` | BATT | 61, 161 | Cell port | - |
| `bq25185` | `LOAD` | LOAD | 122, 161 | 3.0-4.5 V · no 3.3 V regulation | - |
| `bq25185` | `GND` | GND | 181, 40 | Return | charger |
| `bq25185` | `USB` | USB | 102, 8 | USB-C · 5 V | - |
| `bq25185` | `BATT-` | BATT- | 81, 161 | Return | charger |
| `bq25185` | `LOAD-` | LOAD- | 142, 161 | Return | charger |
| `bq25185` | `GND2` | GND | 181, 72 | Return | charger |
| `bq25185` | `LOAD2` | LOAD | 181, 88 | 3.0-4.5 V · no 3.3 V regulation | - |
| `bq25185` | `GND3` | GND | 181, 104 | Return | charger |
| `bq25185` | `BATT2` | BATT | 181, 120 | Cell port | - |
| `bq25185` | `TH` | TH | 21, 40 | Cell temperature sensor | - |
| `bq25185` | `VS` | VS | 21, 56 | Charge voltage setting | - |
| `bq25185` | `IS` | IS | 21, 72 | Charge current setting | - |
| `bq25185` | `S1` | S1 | 21, 88 | Charger status · open drain | - |
| `bq25185` | `S2` | S2 | 21, 104 | Charger status · open drain | - |
| `bq25185` | `CE` | CE | 21, 120 | Charging on when low | - |
| `solar` | `+` | + | 882, 246 | Unregulated | - |
| `solar` | `-` | - | 782, 246 | Return | solar |
| `solar` | `plug` | plug | 906, 110 | 3.5 × 1.1 mm barrel plug | - |
| `pico` | `A` | A | 206, 531 | Analog input | - |
| `pico` | `B` | B | 447, 531 | Analog input | - |
| `pico` | `AWG` | AWG | 688, 531 | Generator | - |
| `pico` | `USB` | USB | 447, 33 | Host | - |
| `pico` | `GND` | GND | 282, 564 | BNC shells | pc |
| `xvf3800` | `USB` | USB | 218, 681 | USB-C · data + power | - |
| `xvf3800` | `AUX` | AUX | 338, 714 | 3.5 mm audio out | - |
| `xvf3800` | `SPK` | SPK | 556, 638 | JST speaker output | - |
| `usb3` | `A` | A | 10, 56 | USB-A plug | - |
| `usb3` | `MicroB3` | MicroB3 | 488, 56 | Wide Micro-B | - |
| `usbExtension` | `A` | A | 10, 56 | USB-A plug | - |
| `usbExtension` | `socket` | socket | 580, 56 | USB-A socket | - |
| `pinHeader` | `1a` | 1a | 8, 65 | Lower pin end | - |
| `pinHeader` | `1b` | 1b | 8, 8 | Upper pin end | - |
| `pinHeader` | `2a` | 2a | 24, 65 | Lower pin end | - |
| `pinHeader` | `2b` | 2b | 24, 8 | Upper pin end | - |
| `pinHeader` | `3a` | 3a | 40, 65 | Lower pin end | - |
| `pinHeader` | `3b` | 3b | 40, 8 | Upper pin end | - |
| `pinHeader` | `4a` | 4a | 56, 65 | Lower pin end | - |
| `pinHeader` | `4b` | 4b | 56, 8 | Upper pin end | - |
| `leverSplice` | `1` | 1 | 22, 106 | Lever clamp | - |
| `leverSplice` | `2` | 2 | 59, 106 | Lever clamp | - |
| `leverSplice` | `3` | 3 | 96, 106 | Lever clamp | - |
| `hookLead` | `banana` | banana | 8, 32 | Banana plug | - |
| `hookLead` | `hook` | hook | 632, 32 | Spring hook | - |
| `diode` | `K` | K | 8, 16 | Cathode · band | - |
| `diode` | `A` | A | 120, 16 | Anode | - |
| `tvs` | `K` | K | 8, 16 | Cathode · band | - |
| `tvs` | `A` | A | 120, 16 | Anode | - |
| `fuse` | `1` | 1 | 8, 38 | Terminal 1 | - |
| `fuse` | `2` | 2 | 372, 38 | Terminal 2 | - |
| `post` | `leg` | leg | 8, 28 | Inserted male end | - |
| `post` | `test` | test | 8, 4 | Exposed jumper end | - |
| `rp2350w` | `1` | GP0 | 10, 9 | GPIO0 · 3.3 V UART0 TX · Male header | logic |
| `rp2350w` | `2` | GP1 | 10, 25 | GPIO1 · 3.3 V UART0 RX · Male header | logic |
| `rp2350w` | `3` | GND | 10, 41 | Logic GND · Male header | logic |
| `rp2350w` | `4` | GP2 | 10, 57 | GPIO2 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `5` | GP3 | 10, 73 | GPIO3 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `6` | GP4 | 10, 89 | GPIO4 · 3.3 V I2C0 SDA · Male header | logic |
| `rp2350w` | `7` | GP5 | 10, 105 | GPIO5 · 3.3 V I2C0 SCL · Male header | logic |
| `rp2350w` | `8` | GND | 10, 121 | Logic GND · Male header | logic |
| `rp2350w` | `9` | GP6 | 10, 137 | GPIO6 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `10` | GP7 | 10, 153 | GPIO7 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `11` | GP8 | 10, 169 | GPIO8 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `12` | GP9 | 10, 185 | GPIO9 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `13` | GND | 10, 201 | Logic GND · Male header | logic |
| `rp2350w` | `14` | GP10 | 10, 217 | GPIO10 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `15` | GP11 | 10, 233 | GPIO11 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `16` | GP12 | 10, 249 | GPIO12 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `17` | GP13 | 10, 265 | GPIO13 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `18` | GND | 10, 281 | Logic GND · Male header | logic |
| `rp2350w` | `19` | GP14 | 10, 297 | GPIO14 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `20` | GP15 | 10, 313 | GPIO15 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `40` | VBUS | 122, 9 | 5 V rail · Male header | logic |
| `rp2350w` | `39` | VSYS | 122, 25 | 1.8-5.5 V supply input · Male header | logic |
| `rp2350w` | `38` | GND | 122, 41 | Logic GND · Male header | logic |
| `rp2350w` | `37` | 3V3_EN | 122, 57 | 3.3 V regulator on, low switches it off · Male header | - |
| `rp2350w` | `36` | 3V3(OUT) | 122, 73 | 3.3 V rail · Male header | logic |
| `rp2350w` | `35` | ADC_VREF | 122, 89 | ADC reference · filtered 3.3 V · Male header | - |
| `rp2350w` | `34` | GP28 | 122, 105 | GPIO28 · 3.3 V ADC2 · Male header | logic |
| `rp2350w` | `33` | AGND | 122, 121 | Analog GND of the ADC · Male header | logic |
| `rp2350w` | `32` | GP27 | 122, 137 | GPIO27 · 3.3 V ADC1 · Male header | logic |
| `rp2350w` | `31` | GP26 | 122, 153 | GPIO26 · 3.3 V ADC0 · Male header | logic |
| `rp2350w` | `30` | RUN | 122, 169 | Reset input · Male header | logic |
| `rp2350w` | `29` | GP22 | 122, 185 | GPIO22 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `28` | GND | 122, 201 | Logic GND · Male header | logic |
| `rp2350w` | `27` | GP21 | 122, 217 | GPIO21 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `26` | GP20 | 122, 233 | GPIO20 · 3.3 V I/O · Male header | logic |
| `rp2350w` | `25` | GP19 | 122, 249 | GPIO19 · 3.3 V SPI0 TX · Male header | logic |
| `rp2350w` | `24` | GP18 | 122, 265 | GPIO18 · 3.3 V SPI0 SCK · Male header | logic |
| `rp2350w` | `23` | GND | 122, 281 | Logic GND · Male header | logic |
| `rp2350w` | `22` | GP17 | 122, 297 | GPIO17 · 3.3 V SPI0 CSn · Male header | logic |
| `rp2350w` | `21` | GP16 | 122, 313 | GPIO16 · 3.3 V SPI0 RX · Male header | logic |
| `rp2350w` | `SWCLK` | SWCLK | 68, 193 | Debug clock · JST SH, 1.0 mm | logic |
| `rp2350w` | `SWGND` | GND | 84, 193 | Logic GND · JST SH, 1.0 mm | logic |
| `rp2350w` | `SWDIO` | SWDIO | 100, 193 | Debug data · JST SH, 1.0 mm | logic |
| `rp2350w` | `USB` | USB | 66, 8 | Micro-B · 5 V USB input | logic |
| `rp2350wBare` | `1` | GP0 | 10, 9 | GPIO0 · 3.3 V UART0 TX · Hole without header | logic |
| `rp2350wBare` | `2` | GP1 | 10, 25 | GPIO1 · 3.3 V UART0 RX · Hole without header | logic |
| `rp2350wBare` | `3` | GND | 10, 41 | Logic GND · Hole without header | logic |
| `rp2350wBare` | `4` | GP2 | 10, 57 | GPIO2 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `5` | GP3 | 10, 73 | GPIO3 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `6` | GP4 | 10, 89 | GPIO4 · 3.3 V I2C0 SDA · Hole without header | logic |
| `rp2350wBare` | `7` | GP5 | 10, 105 | GPIO5 · 3.3 V I2C0 SCL · Hole without header | logic |
| `rp2350wBare` | `8` | GND | 10, 121 | Logic GND · Hole without header | logic |
| `rp2350wBare` | `9` | GP6 | 10, 137 | GPIO6 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `10` | GP7 | 10, 153 | GPIO7 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `11` | GP8 | 10, 169 | GPIO8 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `12` | GP9 | 10, 185 | GPIO9 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `13` | GND | 10, 201 | Logic GND · Hole without header | logic |
| `rp2350wBare` | `14` | GP10 | 10, 217 | GPIO10 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `15` | GP11 | 10, 233 | GPIO11 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `16` | GP12 | 10, 249 | GPIO12 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `17` | GP13 | 10, 265 | GPIO13 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `18` | GND | 10, 281 | Logic GND · Hole without header | logic |
| `rp2350wBare` | `19` | GP14 | 10, 297 | GPIO14 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `20` | GP15 | 10, 313 | GPIO15 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `40` | VBUS | 122, 9 | 5 V rail · Hole without header | logic |
| `rp2350wBare` | `39` | VSYS | 122, 25 | 1.8-5.5 V supply input · Hole without header | logic |
| `rp2350wBare` | `38` | GND | 122, 41 | Logic GND · Hole without header | logic |
| `rp2350wBare` | `37` | 3V3_EN | 122, 57 | 3.3 V regulator on, low switches it off · Hole without header | - |
| `rp2350wBare` | `36` | 3V3(OUT) | 122, 73 | 3.3 V rail · Hole without header | logic |
| `rp2350wBare` | `35` | ADC_VREF | 122, 89 | ADC reference · filtered 3.3 V · Hole without header | - |
| `rp2350wBare` | `34` | GP28 | 122, 105 | GPIO28 · 3.3 V ADC2 · Hole without header | logic |
| `rp2350wBare` | `33` | AGND | 122, 121 | Analog GND of the ADC · Hole without header | logic |
| `rp2350wBare` | `32` | GP27 | 122, 137 | GPIO27 · 3.3 V ADC1 · Hole without header | logic |
| `rp2350wBare` | `31` | GP26 | 122, 153 | GPIO26 · 3.3 V ADC0 · Hole without header | logic |
| `rp2350wBare` | `30` | RUN | 122, 169 | Reset input · Hole without header | logic |
| `rp2350wBare` | `29` | GP22 | 122, 185 | GPIO22 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `28` | GND | 122, 201 | Logic GND · Hole without header | logic |
| `rp2350wBare` | `27` | GP21 | 122, 217 | GPIO21 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `26` | GP20 | 122, 233 | GPIO20 · 3.3 V I/O · Hole without header | logic |
| `rp2350wBare` | `25` | GP19 | 122, 249 | GPIO19 · 3.3 V SPI0 TX · Hole without header | logic |
| `rp2350wBare` | `24` | GP18 | 122, 265 | GPIO18 · 3.3 V SPI0 SCK · Hole without header | logic |
| `rp2350wBare` | `23` | GND | 122, 281 | Logic GND · Hole without header | logic |
| `rp2350wBare` | `22` | GP17 | 122, 297 | GPIO17 · 3.3 V SPI0 CSn · Hole without header | logic |
| `rp2350wBare` | `21` | GP16 | 122, 313 | GPIO16 · 3.3 V SPI0 RX · Hole without header | logic |
| `rp2350wBare` | `SWCLK` | SWCLK | 70, 197 | Debug clock · Hole without header | logic |
| `rp2350wBare` | `SWGND` | GND | 86, 197 | Logic GND · Hole without header | logic |
| `rp2350wBare` | `SWDIO` | SWDIO | 102, 197 | Debug data · Hole without header | logic |
| `rp2350wBare` | `USB` | USB | 66, 8 | Micro-B · 5 V USB input | logic |
| `debugCable` | `1` | 1 | 16, 12 | Plug position 1 | - |
| `debugCable` | `orange` | orange | 16, 50 | Crimped conductor · orange | - |
| `debugCable` | `2` | 2 | 32, 12 | Plug position 2 | - |
| `debugCable` | `black` | black | 32, 50 | Crimped conductor · black | - |
| `debugCable` | `3` | 3 | 48, 12 | Plug position 3 | - |
| `debugCable` | `yellow` | yellow | 48, 50 | Crimped conductor · yellow | - |
| `esp32c6firebeetle` | `P2.1` | RST | 8, 73 | Reset input · Hole without header | logic |
| `esp32c6firebeetle` | `P2.2` | 3V3 | 8, 89 | 3.3 V rail · Hole without header | logic |
| `esp32c6firebeetle` | `P2.3` | NC | 8, 105 | Not connected on the board · Hole without header | - |
| `esp32c6firebeetle` | `P2.4` | GND | 8, 121 | Logic GND · Hole without header | logic |
| `esp32c6firebeetle` | `P2.5` | NC | 8, 137 | Not connected on the board · Hole without header | - |
| `esp32c6firebeetle` | `P2.6` | 23/SCK | 8, 153 | GPIO23 · 3.3 V SPI SCK · Hole without header | logic |
| `esp32c6firebeetle` | `P2.7` | 22/MO | 8, 169 | GPIO22 · 3.3 V SPI MOSI · Hole without header | logic |
| `esp32c6firebeetle` | `P2.8` | 21/MI | 8, 185 | GPIO21 · 3.3 V SPI MISO · Hole without header | logic |
| `esp32c6firebeetle` | `P2.9` | 20/SCL | 8, 201 | GPIO20 · 3.3 V I2C SCL · Hole without header | logic |
| `esp32c6firebeetle` | `P2.10` | 19/SDA | 8, 217 | GPIO19 · 3.3 V I2C SDA · Hole without header | logic |
| `esp32c6firebeetle` | `P2.11` | 9/D9 | 8, 233 | GPIO9 · 3.3 V strap / BOOT · Hole without header | logic |
| `esp32c6firebeetle` | `P2.12` | 18/D7 | 8, 249 | GPIO18 · 3.3 V I/O · Hole without header | logic |
| `esp32c6firebeetle` | `P2.13` | 1/D6 | 8, 265 | GPIO1 · 3.3 V I/O · Hole without header | logic |
| `esp32c6firebeetle` | `P2.14` | NC | 8, 281 | Not connected on the board · Hole without header | - |
| `esp32c6firebeetle` | `P2.15` | 14/D3 | 8, 297 | GPIO14 · 3.3 V I/O · Hole without header | logic |
| `esp32c6firebeetle` | `P2.16` | 8/D2 | 8, 313 | GPIO8 · 3.3 V strap · Hole without header | logic |
| `esp32c6firebeetle` | `P2.17` | 16/TX | 8, 329 | GPIO16 · 3.3 V UART0 TX · Hole without header | logic |
| `esp32c6firebeetle` | `P2.18` | 17/RX | 8, 345 | GPIO17 · 3.3 V UART0 RX · Hole without header | logic |
| `esp32c6firebeetle` | `P1.1` | VIN | 152, 137 | 5 V supply or solar input · Hole without header | logic |
| `esp32c6firebeetle` | `P1.2` | 3V3 | 152, 153 | 3.3 V rail · Hole without header | logic |
| `esp32c6firebeetle` | `P1.3` | GND | 152, 169 | Logic GND · Hole without header | logic |
| `esp32c6firebeetle` | `P1.4` | SCL | 152, 185 | GPIO20 · 3.3 V I2C SCL · Hole without header | logic |
| `esp32c6firebeetle` | `P1.5` | SDA | 152, 201 | GPIO19 · 3.3 V I2C SDA · Hole without header | logic |
| `esp32c6firebeetle` | `P1.6` | 5/A4/LP_TX | 152, 217 | GPIO5 · 3.3 V strap / MTDI · Hole without header | logic |
| `esp32c6firebeetle` | `P1.7` | 4/A3/LP_RX | 152, 233 | GPIO4 · 3.3 V strap / MTMS · Hole without header | logic |
| `esp32c6firebeetle` | `P1.8` | 3/A2 | 152, 249 | GPIO3 · 3.3 V I/O · Hole without header | logic |
| `esp32c6firebeetle` | `P1.9` | 2/A1 | 152, 265 | GPIO2 · 3.3 V I/O · Hole without header | logic |
| `esp32c6firebeetle` | `P1.10` | NC | 152, 281 | Not connected on the board · Hole without header | - |
| `esp32c6firebeetle` | `P1.11` | 15/D13 | 152, 297 | GPIO15 · 3.3 V strap / LED · Hole without header | logic |
| `esp32c6firebeetle` | `P1.12` | 6/D12/LP_SDA | 152, 313 | GPIO6 · 3.3 V MTCK · Hole without header | logic |
| `esp32c6firebeetle` | `P1.13` | 7/D11/LP_SCL | 152, 329 | GPIO7 · 3.3 V MTDO · Hole without header | logic |
| `esp32c6firebeetle` | `P1.14` | NC | 152, 345 | Not connected on the board · Hole without header | - |
| `esp32c6firebeetle` | `P4.1` | BAT+ | 122, 100 | Battery + · JST type, 2.0 mm | - |
| `esp32c6firebeetle` | `P4.2` | BAT- | 122, 84 | Battery - · JST type, 2.0 mm | - |
| `esp32c6firebeetle` | `P3.1` | X2 | 38, 180 | Not connected on the board · FPC connector, 0.5 mm | - |
| `esp32c6firebeetle` | `P3.2` | X1 | 54, 180 | Not connected on the board · FPC connector, 0.5 mm | - |
| `esp32c6firebeetle` | `P3.3` | BUSY | 70, 180 | Not connected on the board · FPC connector, 0.5 mm | - |
| `esp32c6firebeetle` | `P3.4` | INT | 86, 180 | GPIO7 · 3.3 V MTDO · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.5` | SDA | 102, 180 | GPIO19 · 3.3 V I2C SDA · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.6` | SCL | 118, 180 | GPIO20 · 3.3 V I2C SCL · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.7` | TCS | 38, 196 | GPIO6 · 3.3 V MTCK · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.8` | FCS | 54, 196 | Not connected on the board · FPC connector, 0.5 mm | - |
| `esp32c6firebeetle` | `P3.9` | SD_CS | 70, 196 | GPIO18 · 3.3 V I/O · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.10` | LCD_CS | 86, 196 | GPIO1 · 3.3 V I/O · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.11` | LCD_RST | 102, 196 | GPIO14 · 3.3 V I/O · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.12` | LCD_DC | 118, 196 | GPIO8 · 3.3 V strap · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.13` | MISO | 38, 212 | GPIO21 · 3.3 V SPI MISO · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.14` | MOSI | 54, 212 | GPIO22 · 3.3 V SPI MOSI · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.15` | SCLK | 70, 212 | GPIO23 · 3.3 V SPI SCK · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.16` | GND | 86, 212 | Logic GND · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.17` | LCD_BL | 102, 212 | GPIO15 · 3.3 V strap / LED · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `P3.18` | VCC | 118, 212 | 3.3 V rail · FPC connector, 0.5 mm | logic |
| `esp32c6firebeetle` | `USB` | USB | 80, 8 | USB-C · 5 V input | logic |
| `esp32c6xiao` | `1` | D0 | 8, 18 | GPIO0 · 3.3 V I/O · Hole without header | logic |
| `esp32c6xiao` | `2` | D1 | 8, 34 | GPIO1 · 3.3 V I/O · Hole without header | logic |
| `esp32c6xiao` | `3` | D2 | 8, 50 | GPIO2 · 3.3 V I/O · Hole without header | logic |
| `esp32c6xiao` | `4` | D3 | 8, 66 | GPIO21 · 3.3 V I/O · Hole without header | logic |
| `esp32c6xiao` | `5` | D4 | 8, 82 | GPIO22 · 3.3 V I2C SDA · Hole without header | logic |
| `esp32c6xiao` | `6` | D5 | 8, 98 | GPIO23 · 3.3 V I2C SCL · Hole without header | logic |
| `esp32c6xiao` | `7` | D6 | 8, 114 | GPIO16 · 3.3 V UART0 TX · Hole without header | logic |
| `esp32c6xiao` | `14` | 5V | 104, 18 | 5 V rail · Hole without header | logic |
| `esp32c6xiao` | `13` | GND | 104, 34 | Logic GND · Hole without header | logic |
| `esp32c6xiao` | `12` | 3V3 | 104, 50 | 3.3 V rail · Hole without header | logic |
| `esp32c6xiao` | `11` | D10 | 104, 66 | GPIO18 · 3.3 V SPI MOSI · Hole without header | logic |
| `esp32c6xiao` | `10` | D9 | 104, 82 | GPIO20 · 3.3 V SPI MISO · Hole without header | logic |
| `esp32c6xiao` | `9` | D8 | 104, 98 | GPIO19 · 3.3 V SPI SCK · Hole without header | logic |
| `esp32c6xiao` | `8` | D7 | 104, 114 | GPIO17 · 3.3 V UART0 RX · Hole without header | logic |
| `esp32c6xiao` | `BAT+` | BAT+ | 45, 101 | Battery + · Solder pad | - |
| `esp32c6xiao` | `BAT-` | BAT- | 61, 101 | Battery - · Solder pad | - |
| `esp32c6xiao` | `B.MTDI` | MTDI | 48, 11 | GPIO5 · 3.3 V strap / MTDI · Solder pad | logic |
| `esp32c6xiao` | `B.MTDO` | MTDO | 64, 11 | GPIO7 · 3.3 V MTDO · Solder pad | logic |
| `esp32c6xiao` | `B.EN` | EN | 48, 27 | Reset input · Solder pad | logic |
| `esp32c6xiao` | `B.GND` | GND | 64, 27 | Logic GND · Solder pad | logic |
| `esp32c6xiao` | `B.MTMS` | MTMS | 48, 43 | GPIO4 · 3.3 V strap / MTMS · Solder pad | logic |
| `esp32c6xiao` | `B.MTCK` | MTCK | 64, 43 | GPIO6 · 3.3 V MTCK · Solder pad | logic |
| `esp32c6xiao` | `B.BOOT` | BOOT | 48, 59 | GPIO9 · 3.3 V strap / BOOT · Solder pad | logic |
| `esp32c6xiao` | `B.3V3` | 3V3 | 64, 59 | 3.3 V rail · Solder pad | logic |
| `esp32c6xiao` | `USB` | USB | 80, 8 | USB-C · 5 V input | logic |
| `esp32c6devkitlipo` | `EXT1.1` | +5V | 8, 168 | 5 V rail · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.2` | ESP_EN | 8, 152 | Reset input · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.3` | IO0 | 8, 136 | GPIO0 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.4` | IO1 | 8, 120 | GPIO1 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.5` | IO2 | 8, 104 | GPIO2 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.6` | IO3 | 8, 88 | GPIO3 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.7` | IO4 | 8, 72 | GPIO4 · 3.3 V strap / MTMS · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.8` | IO5 | 8, 56 | GPIO5 · 3.3 V strap / MTDI · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.9` | IO6 | 8, 40 | GPIO6 · 3.3 V MTCK · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.10` | IO7 | 8, 24 | GPIO7 · 3.3 V MTDO · Male header | logic |
| `esp32c6devkitlipo` | `EXT1.11` | IO8 | 8, 8 | GPIO8 · 3.3 V strap · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.1` | +3.3V | 152, 168 | 3.3 V rail · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.2` | GND | 152, 152 | Logic GND · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.3` | IO9 | 152, 136 | GPIO9 · 3.3 V strap / BOOT · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.4` | IO14 | 152, 120 | GPIO14 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.5` | IO15 | 152, 104 | GPIO15 · 3.3 V strap / LED · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.6` | IO18 | 152, 88 | GPIO18 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.7` | IO19 | 152, 72 | GPIO19 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.8` | IO20 | 152, 56 | GPIO20 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.9` | IO21 | 152, 40 | GPIO21 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.10` | IO22 | 152, 24 | GPIO22 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `EXT2.11` | IO23 | 152, 8 | GPIO23 · 3.3 V I/O · Male header | logic |
| `esp32c6devkitlipo` | `UEXT1.1` | 3.3V | 48, 136 | 3.3 V rail · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.2` | GND | 48, 120 | Logic GND · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.3` | TXD | 64, 136 | GPIO5 · 3.3 V strap / MTDI · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.4` | RXD | 64, 120 | GPIO4 · 3.3 V strap / MTMS · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.5` | SCL | 80, 136 | GPIO7 · 3.3 V MTDO · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.6` | SDA | 80, 120 | GPIO6 · 3.3 V MTCK · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.7` | MISO | 96, 136 | GPIO14 · 3.3 V I/O · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.8` | MOSI | 96, 120 | GPIO1 · 3.3 V I/O · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.9` | SCK | 112, 136 | GPIO0 · 3.3 V I/O · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `UEXT1.10` | CS | 112, 120 | GPIO8 · 3.3 V strap · Boxed header, 2.54 mm | logic |
| `esp32c6devkitlipo` | `BAT1.1` | BAT+ | 11, 206 | Battery + · JST type, 2.0 mm | - |
| `esp32c6devkitlipo` | `BAT1.2` | BAT- | 11, 190 | Battery - · JST type, 2.0 mm | - |
| `esp32c6devkitlipo` | `USB-UART1` | USB-UART1 | 120, 272 | USB-C · 5 V input · UART0 through CH340X | logic |
| `esp32c6devkitlipo` | `USB-JTAG1` | USB-JTAG1 | 40, 272 | USB-C · 5 V input · USB of the chip | logic |
| `usbCCable` | `USB` | USB | 144, 22 | USB power + return (source) | - |
| `usbCToC` | `USB` | USB | 144, 22 | USB power + return (source) | - |
| `esp32c3mini1` | `1` | GND | 14, 140 | Logic GND | logic |
| `esp32c3mini1` | `2` | GND | 14, 156 | Logic GND | logic |
| `esp32c3mini1` | `3` | 3V3 | 14, 172 | 3.3 V supply input | logic |
| `esp32c3mini1` | `4` | NC | 14, 188 | Not connected inside | - |
| `esp32c3mini1` | `5` | IO2 | 14, 204 | GPIO2 · 3.3 V strap | logic |
| `esp32c3mini1` | `6` | IO3 | 14, 220 | GPIO3 · 3.3 V I/O | logic |
| `esp32c3mini1` | `7` | NC | 14, 236 | Not connected inside | - |
| `esp32c3mini1` | `8` | EN | 14, 252 | Enable · must not float | logic |
| `esp32c3mini1` | `9` | NC | 14, 268 | Not connected inside | - |
| `esp32c3mini1` | `10` | NC | 14, 284 | Not connected inside | - |
| `esp32c3mini1` | `11` | GND | 14, 300 | Logic GND | logic |
| `esp32c3mini1` | `12` | IO0 | 36, 318 | GPIO0 · 3.3 V I/O | logic |
| `esp32c3mini1` | `13` | IO1 | 52, 318 | GPIO1 · 3.3 V I/O | logic |
| `esp32c3mini1` | `14` | GND | 68, 318 | Logic GND | logic |
| `esp32c3mini1` | `15` | NC | 84, 318 | Not connected inside | - |
| `esp32c3mini1` | `16` | IO10 | 100, 318 | GPIO10 · 3.3 V I/O | logic |
| `esp32c3mini1` | `17` | NC | 116, 318 | Not connected inside | - |
| `esp32c3mini1` | `18` | IO4 | 132, 318 | GPIO4 · 3.3 V I/O | logic |
| `esp32c3mini1` | `19` | IO5 | 148, 318 | GPIO5 · 3.3 V ADC2 / MTDI | logic |
| `esp32c3mini1` | `20` | IO6 | 164, 318 | GPIO6 · 3.3 V I/O | logic |
| `esp32c3mini1` | `21` | IO7 | 180, 318 | GPIO7 · 3.3 V I/O | logic |
| `esp32c3mini1` | `22` | IO8 | 196, 318 | GPIO8 · 3.3 V strap | logic |
| `esp32c3mini1` | `23` | IO9 | 212, 318 | GPIO9 · 3.3 V strap / BOOT | logic |
| `esp32c3mini1` | `24` | NC | 228, 318 | Not connected inside | - |
| `esp32c3mini1` | `25` | NC | 250, 300 | Not connected inside | - |
| `esp32c3mini1` | `26` | IO18 | 250, 284 | GPIO18 · 3.3 V USB D− | logic |
| `esp32c3mini1` | `27` | IO19 | 250, 268 | GPIO19 · 3.3 V USB D+ | logic |
| `esp32c3mini1` | `28` | NC | 250, 252 | Not connected inside | - |
| `esp32c3mini1` | `29` | NC | 250, 236 | Not connected inside | - |
| `esp32c3mini1` | `30` | RXD | 250, 220 | GPIO20 · 3.3 V UART0 RX | logic |
| `esp32c3mini1` | `31` | TXD | 250, 204 | GPIO21 · 3.3 V UART0 TX | logic |
| `esp32c3mini1` | `32` | NC | 250, 188 | Not connected inside | - |
| `esp32c3mini1` | `33` | NC | 250, 172 | Not connected inside | - |
| `esp32c3mini1` | `34` | NC | 250, 156 | Not connected inside | - |
| `esp32c3mini1` | `35` | NC | 250, 140 | Not connected inside | - |
| `esp32c3mini1` | `36` | GND | 228, 122 | Logic GND | logic |
| `esp32c3mini1` | `37` | GND | 212, 122 | Logic GND | logic |
| `esp32c3mini1` | `38` | GND | 196, 122 | Logic GND | logic |
| `esp32c3mini1` | `39` | GND | 180, 122 | Logic GND | logic |
| `esp32c3mini1` | `40` | GND | 164, 122 | Logic GND | logic |
| `esp32c3mini1` | `41` | GND | 148, 122 | Logic GND | logic |
| `esp32c3mini1` | `42` | GND | 132, 122 | Logic GND | logic |
| `esp32c3mini1` | `43` | GND | 116, 122 | Logic GND | logic |
| `esp32c3mini1` | `44` | GND | 100, 122 | Logic GND | logic |
| `esp32c3mini1` | `45` | GND | 84, 122 | Logic GND | logic |
| `esp32c3mini1` | `46` | GND | 68, 122 | Logic GND | logic |
| `esp32c3mini1` | `47` | GND | 52, 122 | Logic GND | logic |
| `esp32c3mini1` | `48` | GND | 36, 122 | Logic GND | logic |
| `esp32c3mini1` | `49` | GND | 132, 220 | Logic GND | logic |
| `esp32c3mini1` | `50` | GND | 251, 121 | Logic GND | logic |
| `esp32c3mini1` | `51` | GND | 251, 319 | Logic GND | logic |
| `esp32c3mini1` | `52` | GND | 13, 319 | Logic GND | logic |
| `esp32c3mini1` | `53` | GND | 13, 121 | Logic GND | logic |
| `esp32c3wroom02` | `1` | 3V3 | 15, 142 | 3.3 V supply input | logic |
| `esp32c3wroom02` | `2` | EN | 15, 172 | Enable · must not float | logic |
| `esp32c3wroom02` | `3` | IO4 | 15, 202 | GPIO4 · 3.3 V I/O | logic |
| `esp32c3wroom02` | `4` | IO5 | 15, 232 | GPIO5 · 3.3 V ADC2 / MTDI | logic |
| `esp32c3wroom02` | `5` | IO6 | 15, 262 | GPIO6 · 3.3 V I/O | logic |
| `esp32c3wroom02` | `6` | IO7 | 15, 292 | GPIO7 · 3.3 V I/O | logic |
| `esp32c3wroom02` | `7` | IO8 | 15, 322 | GPIO8 · 3.3 V strap | logic |
| `esp32c3wroom02` | `8` | IO9 | 15, 352 | GPIO9 · 3.3 V strap / BOOT | logic |
| `esp32c3wroom02` | `9` | GND | 15, 382 | Logic GND | logic |
| `esp32c3wroom02` | `10` | IO10 | 365, 382 | GPIO10 · 3.3 V I/O | logic |
| `esp32c3wroom02` | `11` | RXD | 365, 352 | GPIO20 · 3.3 V UART0 RX | logic |
| `esp32c3wroom02` | `12` | TXD | 365, 322 | GPIO21 · 3.3 V UART0 TX | logic |
| `esp32c3wroom02` | `13` | IO18 | 365, 292 | GPIO18 · 3.3 V USB D− | logic |
| `esp32c3wroom02` | `14` | IO19 | 365, 262 | GPIO19 · 3.3 V USB D+ | logic |
| `esp32c3wroom02` | `15` | IO3 | 365, 232 | GPIO3 · 3.3 V I/O | logic |
| `esp32c3wroom02` | `16` | IO2 | 365, 202 | GPIO2 · 3.3 V strap | logic |
| `esp32c3wroom02` | `17` | IO1 | 365, 172 | GPIO1 · 3.3 V I/O | logic |
| `esp32c3wroom02` | `18` | IO0 | 365, 142 | GPIO0 · 3.3 V I/O | logic |
| `esp32c3wroom02` | `19` | GND | 209.2, 266 | Logic GND | logic |
| `ldo33` | `VIN` | VIN | 23, 14 | Regulator input | - |
| `ldo33` | `GND` | GND | 42, 14 | Return | logic |
| `ldo33` | `EN` | EN | 61, 14 | Regulator enable | - |
| `ldo33` | `VOUT` | VOUT | 23, 66 | 3.3 V output (source) | logic |
| `smdCapacitor` | `1` | 1 | 14, 14 | Terminal 1 | - |
| `smdCapacitor` | `2` | 2 | 46, 14 | Terminal 2 | - |
| `smdResistor` | `1` | 1 | 14, 14 | Terminal 1 | - |
| `smdResistor` | `2` | 2 | 46, 14 | Terminal 2 | - |
| `tactSwitch` | `1` | 1 | 14, 40 | Button contact | - |
| `tactSwitch` | `2` | 2 | 114, 40 | Button contact | - |
| `progPads` | `3V3` | 3V3 | 30, 34 | Test pad · 3.3 V | - |
| `progPads` | `GND` | GND | 80.8, 34 | Test pad · ground | - |
| `progPads` | `TX` | TX | 131.6, 34 | Test pad · module TXD | - |
| `progPads` | `RX` | RX | 182.4, 34 | Test pad · module RXD | - |
| `progPads` | `EN` | EN | 233.2, 34 | Test pad · EN | - |
| `progPads` | `BOOT` | BOOT | 284, 34 | Test pad · IO9 | - |
| `usbC` | `SHIELD` | SHIELD | 20, 16 | Connector shield | - |
| `usbC` | `GND` | GND | 48, 16 | Return | logic |
| `usbC` | `CC1` | CC1 | 76, 16 | USB-C CC1 | - |
| `usbC` | `D+` | D+ | 104, 16 | USB D+ | - |
| `usbC` | `D-` | D- | 132, 16 | USB D− | - |
| `usbC` | `CC2` | CC2 | 160, 16 | USB-C CC2 | - |
| `usbC` | `VBUS` | VBUS | 188, 16 | USB 5 V input | logic |
| `usbEsd` | `1` | I/O1 | 14, 23 | ESD line 1 | - |
| `usbEsd` | `2` | GND | 14, 42 | Return | logic |
| `usbEsd` | `3` | I/O2 | 14, 61 | ESD line 2 | - |
| `usbEsd` | `4` | I/O2 | 66, 61 | ESD line 2 | - |
| `usbEsd` | `5` | VBUS | 66, 42 | ESD reference supply | - |
| `usbEsd` | `6` | I/O1 | 66, 23 | ESD line 1 | - |
| `pcbTerminal` | `P1` | P1 | 60, 40 | Board side | - |
| `pcbTerminal` | `1` | 1 | 60, 192 | Wire side | - |
| `pcbTerminal` | `P2` | P2 | 161.6, 40 | Board side | - |
| `pcbTerminal` | `2` | 2 | 161.6, 192 | Wire side | - |
| `pcbTerminal` | `P3` | P3 | 263.2, 40 | Board side | - |
| `pcbTerminal` | `3` | 3 | 263.2, 192 | Wire side | - |
| `pcbTerminal` | `P4` | P4 | 364.8, 40 | Board side | - |
| `pcbTerminal` | `4` | 4 | 364.8, 192 | Wire side | - |
| `smdFuse` | `1` | 1 | 14, 22 | Terminal 1 | - |
| `smdFuse` | `2` | 2 | 74, 22 | Terminal 2 | - |
| `smdDiode` | `K` | K | 14, 32 | Cathode · band | - |
| `smdDiode` | `A` | A | 94, 32 | Anode | - |
| `smdTvs` | `K` | K | 14, 32 | Cathode · band | - |
| `smdTvs` | `A` | A | 94, 32 | Anode | - |
| `socketStrip` | `1a` | 1a | 8, 32 | Solder pin | - |
| `socketStrip` | `1b` | 1b | 8, 10 | Socket contact | - |
| `socketStrip` | `2a` | 2a | 24, 32 | Solder pin | - |
| `socketStrip` | `2b` | 2b | 24, 10 | Socket contact | - |
| `socketStrip` | `3a` | 3a | 40, 32 | Solder pin | - |
| `socketStrip` | `3b` | 3b | 40, 10 | Socket contact | - |
| `socketStrip` | `4a` | 4a | 56, 32 | Solder pin | - |
| `socketStrip` | `4b` | 4b | 56, 10 | Socket contact | - |
| `terminal508` | `P1` | P1 | 16, 18 | Solder pin | - |
| `terminal508` | `P2` | P2 | 48, 18 | Solder pin | - |
| `terminal508` | `1` | 1 | 16, 44 | Wire side | - |
| `terminal508` | `2` | 2 | 48, 44 | Wire side | - |
| `terminal350` | `P1` | P1 | 11, 18 | Solder pin | - |
| `terminal350` | `P2` | P2 | 33.047, 18 | Solder pin | - |
| `terminal350` | `1` | 1 | 11, 44 | Wire side | - |
| `terminal350` | `2` | 2 | 33.047, 44 | Wire side | - |
| `terminal254` | `1a` | 1a | 8, 11 | Solder pin | - |
| `terminal254` | `1b` | 1b | 8, 34 | Wire side | - |
| `terminal254` | `2a` | 2a | 24, 11 | Solder pin | - |
| `terminal254` | `2b` | 2b | 24, 34 | Wire side | - |
| `sen0641` | `VCC` | VCC | 880, 207 | Brown · 5-30 V | sensor |
| `sen0641` | `GND` | GND | 880, 237 | Black · return | sensor |
| `sen0641` | `A` | A | 880, 267 | Yellow · 485 A | - |
| `sen0641` | `B` | B | 880, 297 | Blue · 485 B | - |
| `sht45` | `VIN` | VIN | 48, 96 | 3-5 V supply input · Hole without header | logic |
| `sht45` | `3Vo` | 3Vo | 64, 96 | 3.3 V regulator output · Hole without header | logic |
| `sht45` | `GND` | GND | 80, 96 | Return · Hole without header | logic |
| `sht45` | `SCL` | SCL | 96, 96 | I²C clock · Hole without header | logic |
| `sht45` | `SDA` | SDA | 112, 96 | I²C data · Hole without header | logic |
| `sht45` | `QT1.GND` | GND | 10, 32 | Return · JST SH, 1.0 mm | logic |
| `sht45` | `QT1.VIN` | VIN | 10, 48 | 3-5 V supply input · JST SH, 1.0 mm | logic |
| `sht45` | `QT1.SDA` | SDA | 10, 64 | I²C data · JST SH, 1.0 mm | logic |
| `sht45` | `QT1.SCL` | SCL | 10, 80 | I²C clock · JST SH, 1.0 mm | logic |
| `sht45` | `QT2.SCL` | SCL | 150, 32 | I²C clock · JST SH, 1.0 mm | logic |
| `sht45` | `QT2.SDA` | SDA | 150, 48 | I²C data · JST SH, 1.0 mm | logic |
| `sht45` | `QT2.VIN` | VIN | 150, 64 | 3-5 V supply input · JST SH, 1.0 mm | logic |
| `sht45` | `QT2.GND` | GND | 150, 80 | Return · JST SH, 1.0 mm | logic |
| `veml7700` | `VIN` | VIN | 48, 96 | 3-5 V supply input · Hole without header | logic |
| `veml7700` | `3Vo` | 3Vo | 64, 96 | 3.3 V regulator output · Hole without header | logic |
| `veml7700` | `GND` | GND | 80, 96 | Return · Hole without header | logic |
| `veml7700` | `SCL` | SCL | 96, 96 | I²C clock · Hole without header | logic |
| `veml7700` | `SDA` | SDA | 112, 96 | I²C data · Hole without header | logic |
| `veml7700` | `QT1.GND` | GND | 10, 32 | Return · JST SH, 1.0 mm | logic |
| `veml7700` | `QT1.VIN` | VIN | 10, 48 | 3-5 V supply input · JST SH, 1.0 mm | logic |
| `veml7700` | `QT1.SDA` | SDA | 10, 64 | I²C data · JST SH, 1.0 mm | logic |
| `veml7700` | `QT1.SCL` | SCL | 10, 80 | I²C clock · JST SH, 1.0 mm | logic |
| `veml7700` | `QT2.SCL` | SCL | 150, 32 | I²C clock · JST SH, 1.0 mm | logic |
| `veml7700` | `QT2.SDA` | SDA | 150, 48 | I²C data · JST SH, 1.0 mm | logic |
| `veml7700` | `QT2.VIN` | VIN | 150, 64 | 3-5 V supply input · JST SH, 1.0 mm | logic |
| `veml7700` | `QT2.GND` | GND | 150, 80 | Return · JST SH, 1.0 mm | logic |
| `sen0368` | `IO2` | IO2 | 432, 326 | Green · level signal · JST type, 2.0 mm | - |
| `sen0368` | `IO1` | IO1 | 456, 326 | Blue · output mode · JST type, 2.0 mm | - |
| `sen0368` | `GND` | GND | 480, 326 | Black · return · JST type, 2.0 mm | logic |
| `sen0368` | `VIN` | VIN | 504, 326 | Red · 5-12 V · JST type, 2.0 mm | - |
| `sen0368` | `S-IO2` | IO2 | 408, 112 | Yellow · sensor IO2 | - |
| `sen0368` | `S-IO1` | IO1 | 448, 112 | Black · sensor IO1 | - |
| `sen0368` | `S-GND` | GND | 488, 112 | Blue · sensor GND | - |
| `sen0368` | `S-VCC` | VOUT | 528, 112 | Brown · sensor supply | - |
| `cop20fs` | `jack` | jack | 14, 101 | DC socket for a 5.5 × 2.1 mm plug | - |
| `cop20fs` | `center` | center | 62, 52 | Center contact | - |
| `cop20fs` | `sleeve` | sleeve | 104, 52 | Sleeve contact | - |
| `com20` | `plug` | plug | 940, 76 | 5.5 × 2.1 mm barrel plug, 10 mm long | - |
| `com20` | `center` | center | 830, 216 | 24 V pair · polarity open | - |
| `com20` | `sleeve` | sleeve | 890, 216 | 24 V pair · polarity open | - |
| `dcPlug` | `plug` | plug | 162, 32 | 5.5 × 2.1 mm barrel plug | - |
| `dcPlug` | `center` | center | 14, 18 | Solder lug · plug center | - |
| `dcPlug` | `sleeve` | sleeve | 14, 46 | Solder lug · sleeve | - |
| `dcJack` | `jack` | jack | 12, 32 | 5.5 × 2.1 mm barrel jack | - |
| `dcJack` | `center` | center | 162, 18 | Solder lug · socket center | - |
| `dcJack` | `sleeve` | sleeve | 162, 46 | Solder lug · sleeve | - |
| `dcPlugScrew` | `plug` | plug | 270, 44 | 5.5 × 2.1 mm barrel plug | - |
| `dcPlugScrew` | `center` | center | 14, 28 | Screw terminal · plug center | - |
| `dcPlugScrew` | `sleeve` | sleeve | 14, 60 | Screw terminal · plug sleeve | - |
| `sen0575` | `SDA` | D/T | 480, 404 | Green · I²C SDA / UART TX · JST type, 2.0 mm | - |
| `sen0575` | `SCL` | C/R | 504, 404 | Blue · I²C SCL / UART RX · JST type, 2.0 mm | - |
| `sen0575` | `GND` | - | 528, 404 | Black · return · JST type, 2.0 mm | logic |
| `sen0575` | `VCC` | + | 552, 404 | Red · 3.3-5.5 V · JST type, 2.0 mm | - |
| `esp32s3firebeetle` | `P4.18` | RST | 8, 73 | Reset input · Hole without header | logic |
| `esp32s3firebeetle` | `P4.17` | 3V3 | 8, 89 | 3.3 V rail · Hole without header | logic |
| `esp32s3firebeetle` | `P4.16` | NC | 8, 105 | Not connected on the board · Hole without header | - |
| `esp32s3firebeetle` | `P4.15` | GND | 8, 121 | Logic GND · Hole without header | logic |
| `esp32s3firebeetle` | `P4.14` | NC | 8, 137 | Not connected on the board · Hole without header | - |
| `esp32s3firebeetle` | `P4.13` | 17/SCK | 8, 153 | GPIO17 · 3.3 V SPI SCK · Hole without header | logic |
| `esp32s3firebeetle` | `P4.12` | 15/MO | 8, 169 | GPIO15 · 3.3 V SPI MOSI · Hole without header | logic |
| `esp32s3firebeetle` | `P4.11` | 16/MI | 8, 185 | GPIO16 · 3.3 V SPI MISO · Hole without header | logic |
| `esp32s3firebeetle` | `P4.10` | 2/SCL | 8, 201 | GPIO2 · 3.3 V I2C SCL · Hole without header | logic |
| `esp32s3firebeetle` | `P4.9` | 1/SDA | 8, 217 | GPIO1 · 3.3 V I2C SDA · Hole without header | logic |
| `esp32s3firebeetle` | `P4.8` | 0/D9 | 8, 233 | GPIO0 · 3.3 V strap / BOOT · Hole without header | logic |
| `esp32s3firebeetle` | `P4.7` | 9/D7 | 8, 249 | GPIO9 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P4.6` | 18/D6 | 8, 265 | GPIO18 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P4.5` | 7/D5 | 8, 281 | GPIO7 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P4.4` | 38/D3 | 8, 297 | GPIO38 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P4.3` | 3/D2 | 8, 313 | GPIO3 · 3.3 V strap / JTAG source · Hole without header | logic |
| `esp32s3firebeetle` | `P4.2` | 43/TX | 8, 329 | GPIO43 · 3.3 V UART0 TX · Hole without header | logic |
| `esp32s3firebeetle` | `P4.1` | 44/RX | 8, 345 | GPIO44 · 3.3 V UART0 RX · Hole without header | logic |
| `esp32s3firebeetle` | `P3.1` | VCC | 152, 137 | 5 V from USB, battery voltage or 5 V input · Hole without header | logic |
| `esp32s3firebeetle` | `P3.2` | D+ | 152, 153 | GPIO20 · 3.3 V USB D+ · Hole without header | logic |
| `esp32s3firebeetle` | `P3.3` | D- | 152, 169 | GPIO19 · 3.3 V USB D− · Hole without header | logic |
| `esp32s3firebeetle` | `P3.4` | 47/D14 | 152, 185 | GPIO47 · 3.3 V button · Hole without header | logic |
| `esp32s3firebeetle` | `P3.5` | 11/A5 | 152, 201 | GPIO11 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P3.6` | 10/A4 | 152, 217 | GPIO10 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P3.7` | 8/A3 | 152, 233 | GPIO8 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P3.8` | 6/A2 | 152, 249 | GPIO6 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P3.9` | 5/A1 | 152, 265 | GPIO5 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P3.10` | 4/A0 | 152, 281 | GPIO4 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P3.11` | 21/D13 | 152, 297 | GPIO21 · 3.3 V LED · Hole without header | logic |
| `esp32s3firebeetle` | `P3.12` | 12/D12 | 152, 313 | GPIO12 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P3.13` | 13/D11 | 152, 329 | GPIO13 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `P3.14` | 14/D10 | 152, 345 | GPIO14 · 3.3 V I/O · Hole without header | logic |
| `esp32s3firebeetle` | `BAT+` | BAT+ | 122, 100 | Battery + · JST type, 2.0 mm | - |
| `esp32s3firebeetle` | `BAT-` | BAT- | 122, 84 | Battery - · JST type, 2.0 mm | - |
| `esp32s3firebeetle` | `CAM` | CAM | 80, 168 | Camera socket, 24 contacts · FPC connector, 0.5 mm | - |
| `esp32s3firebeetle` | `GDI` | GDI | 80, 200 | Display socket GDI, 18 contacts · FPC connector, 0.5 mm | - |
| `esp32s3firebeetle` | `USB` | USB | 80, 8 | USB-C · 5 V input | logic |
| `esp32s3xiao` | `1` | D0 | 8, 18 | GPIO1 · 3.3 V I/O · Hole without header | logic |
| `esp32s3xiao` | `2` | D1 | 8, 34 | GPIO2 · 3.3 V I/O · Hole without header | logic |
| `esp32s3xiao` | `3` | D2 | 8, 50 | GPIO3 · 3.3 V strap / JTAG source · Hole without header | logic |
| `esp32s3xiao` | `4` | D3 | 8, 66 | GPIO4 · 3.3 V I/O · Hole without header | logic |
| `esp32s3xiao` | `5` | D4 | 8, 82 | GPIO5 · 3.3 V I2C SDA · Hole without header | logic |
| `esp32s3xiao` | `6` | D5 | 8, 98 | GPIO6 · 3.3 V I2C SCL · Hole without header | logic |
| `esp32s3xiao` | `7` | D6 | 8, 114 | GPIO43 · 3.3 V UART0 TX · Hole without header | logic |
| `esp32s3xiao` | `14` | 5V | 104, 18 | 5 V rail · Hole without header | logic |
| `esp32s3xiao` | `13` | GND | 104, 34 | Logic GND · Hole without header | logic |
| `esp32s3xiao` | `12` | 3V3 | 104, 50 | 3.3 V rail · Hole without header | logic |
| `esp32s3xiao` | `11` | D10 | 104, 66 | GPIO9 · 3.3 V SPI MOSI · Hole without header | logic |
| `esp32s3xiao` | `10` | D9 | 104, 82 | GPIO8 · 3.3 V SPI MISO · Hole without header | logic |
| `esp32s3xiao` | `9` | D8 | 104, 98 | GPIO7 · 3.3 V SPI SCK · Hole without header | logic |
| `esp32s3xiao` | `8` | D7 | 104, 114 | GPIO44 · 3.3 V UART0 RX · Hole without header | logic |
| `esp32s3xiao` | `BAT+` | BAT+ | 28, 65 | Battery + · Solder pad | - |
| `esp32s3xiao` | `BAT-` | BAT- | 28, 49 | Battery - · Solder pad | - |
| `esp32s3xiao` | `B.MTDI` | MTDI | 48, 11 | GPIO41 · 3.3 V I/O · Solder pad | logic |
| `esp32s3xiao` | `B.MTDO` | MTDO | 64, 11 | GPIO40 · 3.3 V I/O · Solder pad | logic |
| `esp32s3xiao` | `B.EN` | EN | 48, 27 | Reset input · Solder pad | logic |
| `esp32s3xiao` | `B.GND` | GND | 64, 27 | Logic GND · Solder pad | logic |
| `esp32s3xiao` | `B.MTMS` | MTMS | 48, 43 | GPIO42 · 3.3 V I/O · Solder pad | logic |
| `esp32s3xiao` | `B.MTCK` | MTCK | 64, 43 | GPIO39 · 3.3 V I/O · Solder pad | logic |
| `esp32s3xiao` | `B.D-` | D- | 48, 59 | GPIO19 · 3.3 V USB D− · Solder pad | logic |
| `esp32s3xiao` | `B.D+` | D+ | 64, 59 | GPIO20 · 3.3 V USB D+ · Solder pad | logic |
| `esp32s3xiao` | `B2B` | B2B | 72, 121 | Connector of the Sense board, 30 contacts · Board-to-board connector | - |
| `esp32s3xiao` | `USB` | USB | 80, 8 | USB-C · 5 V input | logic |
| `xiaoSenseCamera` | `CAM` | CAM | 48, 24 | Camera socket, 24 contacts · FPC connector, 0.5 mm | - |
| `xiaoSenseCamera` | `B2B` | B2B | 48, 100 | Plug for the XIAO ESP32-S3, 30 contacts · Board-to-board connector | - |
| `xiaoSenseCamera` | `SD.CS` | CS | 24, 60 | SPI CS of the card | logic |
| `xiaoSenseCamera` | `SD.SCK` | SCK | 40, 60 | SPI SCK of the card | logic |
| `xiaoSenseCamera` | `SD.MISO` | DO | 56, 60 | SPI MISO of the card | logic |
| `xiaoSenseCamera` | `SD.MOSI` | DI | 72, 60 | SPI MOSI of the card | logic |
| `xiaoSenseCamera` | `D11` | D11 | 8, 88 | Pad D11 · microphone clock · Solder pad | - |
| `xiaoSenseCamera` | `D12` | D12 | 88, 88 | Pad D12 · microphone data · Solder pad | - |
| `arducamMini2mp` | `CS` | CS | 21, 197 | SPI CS · Male header | logic |
| `arducamMini2mp` | `MOSI` | MOSI | 37, 197 | SPI MOSI · Male header | logic |
| `arducamMini2mp` | `MISO` | MISO | 53, 197 | SPI MISO · Male header | logic |
| `arducamMini2mp` | `SCK` | SCK | 69, 197 | SPI SCK · Male header | logic |
| `arducamMini2mp` | `GND` | GND | 85, 197 | Return · Male header | logic |
| `arducamMini2mp` | `VCC` | VCC | 101, 197 | Camera supply · Male header | logic |
| `arducamMini2mp` | `SDA` | SDA | 117, 197 | I2C SDA, camera settings · Male header | logic |
| `arducamMini2mp` | `SCL` | SCL | 133, 197 | I2C SCL, camera settings · Male header | logic |
| `spiCameraGeneric` | `CS` | CS | 21, 197 | SPI CS · verify · Male header | logic |
| `spiCameraGeneric` | `MOSI` | MOSI | 37, 197 | SPI MOSI · verify · Male header | logic |
| `spiCameraGeneric` | `MISO` | MISO | 53, 197 | SPI MISO · verify · Male header | logic |
| `spiCameraGeneric` | `SCK` | SCK | 69, 197 | SPI SCK · verify · Male header | logic |
| `spiCameraGeneric` | `GND` | GND | 85, 197 | Return · Male header | logic |
| `spiCameraGeneric` | `VCC` | VCC | 101, 197 | Camera supply · verify · Male header | logic |
| `spiCameraGeneric` | `SDA` | SDA | 117, 197 | I2C SDA, camera settings · verify · Male header | logic |
| `spiCameraGeneric` | `SCL` | SCL | 133, 197 | I2C SCL, camera settings · verify · Male header | logic |
| `arducamMega3mp` | `VCC` | VCC | 64, 242 | 3.3 V or 5 V supply | logic |
| `arducamMega3mp` | `GND` | GND | 80, 242 | Return | logic |
| `arducamMega3mp` | `SCK` | SCK | 96, 242 | SPI SCK | logic |
| `arducamMega3mp` | `MISO` | MISO | 112, 242 | SPI MISO | logic |
| `arducamMega3mp` | `MOSI` | MOSI | 128, 242 | SPI MOSI | logic |
| `arducamMega3mp` | `CS` | CS | 144, 242 | SPI CS | logic |
| `arducamMega5mp` | `VCC` | VCC | 64, 242 | 3.3 V or 5 V supply | logic |
| `arducamMega5mp` | `GND` | GND | 80, 242 | Return | logic |
| `arducamMega5mp` | `SCK` | SCK | 96, 242 | SPI SCK | logic |
| `arducamMega5mp` | `MISO` | MISO | 112, 242 | SPI MISO | logic |
| `arducamMega5mp` | `MOSI` | MOSI | 128, 242 | SPI MOSI | logic |
| `arducamMega5mp` | `CS` | CS | 144, 242 | SPI CS | logic |
| `ov5640Breakout` | `3V` | 3V | 136, 216 | Regulated 3.3 V supply · Hole without header | logic |
| `ov5640Breakout` | `SCL` | SCL | 120, 216 | I2C SCL, camera settings · Hole without header | logic |
| `ov5640Breakout` | `VS` | VS | 104, 216 | Frame sync · Hole without header | logic |
| `ov5640Breakout` | `PC` | PC | 88, 216 | Pixel clock · Hole without header | logic |
| `ov5640Breakout` | `D9` | D9 | 72, 216 | Image data · Hole without header | logic |
| `ov5640Breakout` | `D7` | D7 | 56, 216 | Image data · Hole without header | logic |
| `ov5640Breakout` | `D5` | D5 | 40, 216 | Image data · Hole without header | logic |
| `ov5640Breakout` | `D3` | D3 | 24, 216 | Image data · Hole without header | logic |
| `ov5640Breakout` | `RT` | RT | 8, 216 | Reset, active low · Hole without header | logic |
| `ov5640Breakout` | `GND` | GND | 136, 168 | Return · Hole without header | logic |
| `ov5640Breakout` | `SDA` | SDA | 120, 168 | I2C SDA, camera settings · Hole without header | logic |
| `ov5640Breakout` | `HS` | HS | 104, 168 | Line sync · Hole without header | logic |
| `ov5640Breakout` | `XC` | XC | 88, 168 | Clock input, 24 MHz · Hole without header | logic |
| `ov5640Breakout` | `D8` | D8 | 72, 168 | Image data · Hole without header | logic |
| `ov5640Breakout` | `D6` | D6 | 56, 168 | Image data · Hole without header | logic |
| `ov5640Breakout` | `D4` | D4 | 40, 168 | Image data · Hole without header | logic |
| `ov5640Breakout` | `D2` | D2 | 24, 168 | Image data · Hole without header | logic |
| `ov5640Breakout` | `PD` | PD | 8, 168 | Power down, active high · Hole without header | logic |
| `ov5640Breakout` | `H.GND` | GND | 136, 200 | Return · Hole without header | logic |
| `ov5640Breakout` | `H.SDA` | SDA | 120, 200 | I2C SDA, camera settings · Hole without header | logic |
| `ov5640Breakout` | `H.HS` | HS | 104, 200 | Line sync · Hole without header | logic |
| `ov5640Breakout` | `H.XC` | XC | 88, 200 | Clock input, 24 MHz · Hole without header | logic |
| `ov5640Breakout` | `H.D8` | D8 | 72, 200 | Image data · Hole without header | logic |
| `ov5640Breakout` | `H.D6` | D6 | 56, 200 | Image data · Hole without header | logic |
| `ov5640Breakout` | `H.D4` | D4 | 40, 200 | Image data · Hole without header | logic |
| `ov5640Breakout` | `H.D2` | D2 | 24, 200 | Image data · Hole without header | logic |
| `ov5640Breakout` | `H.PD` | PD | 8, 200 | Power down, active high · Hole without header | logic |
| `olimexOv2640` | `GND` | GND | 21, 142 | Return · Male header | logic |
| `olimexOv2640` | `3.3V` | 3.3V | 21, 158 | 3.3 V supply · Male header | logic |
| `olimexOv2640` | `SCL` | SCL | 37, 142 | I2C SCL, camera settings · Male header | logic |
| `olimexOv2640` | `VSYNC` | VSYNC | 37, 158 | Frame sync · Male header | logic |
| `olimexOv2640` | `SDA` | SDA | 53, 142 | I2C SDA, camera settings · Male header | logic |
| `olimexOv2640` | `HREF` | HREF | 53, 158 | Line sync · Male header | logic |
| `olimexOv2640` | `D0` | D0 | 69, 142 | Image data · Male header | logic |
| `olimexOv2640` | `RST` | RST | 69, 158 | Reset, active low · Male header | logic |
| `olimexOv2640` | `D2` | D2 | 85, 142 | Image data · Male header | logic |
| `olimexOv2640` | `D1` | D1 | 85, 158 | Image data · Male header | logic |
| `olimexOv2640` | `D4` | D4 | 101, 142 | Image data · Male header | logic |
| `olimexOv2640` | `D3` | D3 | 101, 158 | Image data · Male header | logic |
| `olimexOv2640` | `D6` | D6 | 117, 142 | Image data · Male header | logic |
| `olimexOv2640` | `D5` | D5 | 117, 158 | Image data · Male header | logic |
| `olimexOv2640` | `DCLK` | DCLK | 133, 142 | Pixel clock · Male header | logic |
| `olimexOv2640` | `D7` | D7 | 133, 158 | Image data · Male header | logic |
| `olimexOv2640` | `PWDN` | PWDN | 149, 142 | Power down, active high · Male header | logic |
| `olimexOv2640` | `NC` | NC | 149, 158 | Not connected on the board · Male header | - |
| `dvpOv2640` | `FPC` | FPC | 200, 126 | Whole flat cable · FPC connector, 0.5 mm | - |
| `dvpOv2640` | `1` | NC | 16, 228 | Not connected inside · FPC connector, 0.5 mm | - |
| `dvpOv2640` | `AGND` | AGND | 32, 228 | Analog ground · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `SDA` | SDA | 48, 228 | I2C SDA, camera settings · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `AVDD` | AVDD | 64, 228 | Analog supply · FPC connector, 0.5 mm | - |
| `dvpOv2640` | `SCL` | SCL | 80, 228 | I2C SCL, camera settings · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `RESET` | RESET | 96, 228 | Reset, active low · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `VSYNC` | VSYNC | 112, 228 | Frame sync · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `PWDN` | PWDN | 128, 228 | Power down, active high · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `HREF` | HREF | 144, 228 | Line sync · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `DVDD` | DVDD | 160, 228 | Core supply · FPC connector, 0.5 mm | - |
| `dvpOv2640` | `DOVDD` | DOVDD | 176, 228 | Supply of the signal lines · FPC connector, 0.5 mm | - |
| `dvpOv2640` | `D9` | D9 | 192, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `XCLK` | XCLK | 208, 228 | Clock from the controller · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `D8` | D8 | 224, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `DGND` | DGND | 240, 228 | Digital ground · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `D7` | D7 | 256, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `PCLK` | PCLK | 272, 228 | Pixel clock · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `D6` | D6 | 288, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `D2` | D2 | 304, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `D5` | D5 | 320, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `D3` | D3 | 336, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `D4` | D4 | 352, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv2640` | `23` | NC | 368, 228 | Not connected inside · FPC connector, 0.5 mm | - |
| `dvpOv2640` | `24` | NC | 384, 228 | Not connected inside · FPC connector, 0.5 mm | - |
| `dvpOv3660` | `FPC` | FPC | 200, 128 | Whole flat cable · FPC connector, 0.5 mm | - |
| `dvpOv3660` | `1` | NC | 16, 230 | Not connected inside · FPC connector, 0.5 mm | - |
| `dvpOv3660` | `AGND` | AGND | 32, 230 | Analog ground · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `SDA` | SDA | 48, 230 | I2C SDA, camera settings · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `AVDD` | AVDD | 64, 230 | Analog supply · FPC connector, 0.5 mm | - |
| `dvpOv3660` | `SCL` | SCL | 80, 230 | I2C SCL, camera settings · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `RESET` | RESET | 96, 230 | Reset, active low · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `VSYNC` | VSYNC | 112, 230 | Frame sync · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `PWDN` | PWDN | 128, 230 | Power down, active high · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `HREF` | HREF | 144, 230 | Line sync · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `DVDD` | DVDD | 160, 230 | Core supply · FPC connector, 0.5 mm | - |
| `dvpOv3660` | `DOVDD` | DOVDD | 176, 230 | Supply of the signal lines · FPC connector, 0.5 mm | - |
| `dvpOv3660` | `D9` | D9 | 192, 230 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `XCLK` | XCLK | 208, 230 | Clock from the controller · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `D8` | D8 | 224, 230 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `DGND` | DGND | 240, 230 | Digital ground · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `D7` | D7 | 256, 230 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `PCLK` | PCLK | 272, 230 | Pixel clock · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `D6` | D6 | 288, 230 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `D2` | D2 | 304, 230 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `D5` | D5 | 320, 230 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `D3` | D3 | 336, 230 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `D4` | D4 | 352, 230 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv3660` | `23` | NC | 368, 230 | Not connected inside · FPC connector, 0.5 mm | - |
| `dvpOv3660` | `24` | NC | 384, 230 | Not connected inside · FPC connector, 0.5 mm | - |
| `dvpOv5640` | `FPC` | FPC | 200, 438 | Whole flat cable · FPC connector, 0.5 mm | - |
| `dvpOv5640` | `1` | STROBE | 16, 540 | Flash output, open on the boards here · FPC connector, 0.5 mm | - |
| `dvpOv5640` | `AGND` | AGND | 32, 540 | Analog ground · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `SDA` | SDA | 48, 540 | I2C SDA, camera settings · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `AVDD` | AVDD | 64, 540 | Analog supply · FPC connector, 0.5 mm | - |
| `dvpOv5640` | `SCL` | SCL | 80, 540 | I2C SCL, camera settings · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `RESET` | RESET | 96, 540 | Reset, active low · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `VSYNC` | VSYNC | 112, 540 | Frame sync · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `PWDN` | PWDN | 128, 540 | Power down, active high · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `HREF` | HREF | 144, 540 | Line sync · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `DVDD` | DVDD | 160, 540 | Core supply · FPC connector, 0.5 mm | - |
| `dvpOv5640` | `DOVDD` | DOVDD | 176, 540 | Supply of the signal lines · FPC connector, 0.5 mm | - |
| `dvpOv5640` | `D9` | D9 | 192, 540 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `XCLK` | XCLK | 208, 540 | Clock from the controller · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `D8` | D8 | 224, 540 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `DGND` | DGND | 240, 540 | Digital ground · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `D7` | D7 | 256, 540 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `PCLK` | PCLK | 272, 540 | Pixel clock · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `D6` | D6 | 288, 540 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `D2` | D2 | 304, 540 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `D5` | D5 | 320, 540 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `D3` | D3 | 336, 540 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `D4` | D4 | 352, 540 | Image data · FPC connector, 0.5 mm | logic |
| `dvpOv5640` | `23` | AF-GND | 368, 540 | Return of the focus motor · FPC connector, 0.5 mm | - |
| `dvpOv5640` | `24` | AF-VDD | 384, 540 | Supply of the focus motor, 2.8 V · FPC connector, 0.5 mm | - |
| `dvpGc2145` | `FPC` | FPC | 200, 126 | Whole flat cable · FPC connector, 0.5 mm | - |
| `dvpGc2145` | `1` | NC | 16, 228 | Function depends on the module · FPC connector, 0.5 mm | - |
| `dvpGc2145` | `AGND` | AGND | 32, 228 | Analog ground · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `SDA` | SDA | 48, 228 | I2C SDA, camera settings · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `AVDD` | AVDD | 64, 228 | Analog supply · FPC connector, 0.5 mm | - |
| `dvpGc2145` | `SCL` | SCL | 80, 228 | I2C SCL, camera settings · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `RESET` | RESET | 96, 228 | Reset, active low · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `VSYNC` | VSYNC | 112, 228 | Frame sync · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `PWDN` | PWDN | 128, 228 | Power down, active high · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `HREF` | HREF | 144, 228 | Line sync · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `DVDD` | DVDD | 160, 228 | Core supply · FPC connector, 0.5 mm | - |
| `dvpGc2145` | `DOVDD` | DOVDD | 176, 228 | Supply of the signal lines · FPC connector, 0.5 mm | - |
| `dvpGc2145` | `D9` | D9 | 192, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `XCLK` | XCLK | 208, 228 | Clock from the controller · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `D8` | D8 | 224, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `DGND` | DGND | 240, 228 | Digital ground · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `D7` | D7 | 256, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `PCLK` | PCLK | 272, 228 | Pixel clock · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `D6` | D6 | 288, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `D2` | D2 | 304, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `D5` | D5 | 320, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `D3` | D3 | 336, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `D4` | D4 | 352, 228 | Image data · FPC connector, 0.5 mm | logic |
| `dvpGc2145` | `23` | NC | 368, 228 | Function depends on the module · FPC connector, 0.5 mm | - |
| `dvpGc2145` | `24` | NC | 384, 228 | Function depends on the module · FPC connector, 0.5 mm | - |
| `husb238` | `USB` | USB | 8, 66 | USB-C sink · PD input | - |
| `husb238` | `V+` | V+ | 44, 118 | PD output · set by jumpers or I²C | - |
| `husb238` | `GND` | GND | 60, 118 | Return | supply |
| `husb238` | `SDA` | SDA | 76, 118 | I²C data | - |
| `husb238` | `SCL` | SCL | 92, 118 | I²C clock | - |
| `husb238` | `D+` | D+ | 44, 14 | USB data + | - |
| `husb238` | `D-` | D- | 60, 14 | USB data − | - |
| `husb238` | `+` | + | 156, 50 | PD output · set by jumpers or I²C | - |
| `husb238` | `-` | − | 156, 82 | Return | supply |
| `husb238Switch` | `USB` | USB | 98, 8 | USB-C sink · PD input | - |
| `husb238Switch` | `+` | + | 82, 142 | PD output · set by DIP switch or I²C | - |
| `husb238Switch` | `-` | − | 114, 142 | Return | supply |
| `husb238Switch` | `D+` | D+ | 140, 18 | USB data + | - |
| `husb238Switch` | `D-` | D- | 156, 18 | USB data − | - |
| `husb238Switch` | `OFF1` | OFF | 40, 18 | Off switch · closed turns the output off | - |
| `husb238Switch` | `OFF2` | OFF | 56, 18 | Off switch · closed turns the output off | - |
| `husb238Switch` | `QT.GND` | GND | 8, 50 | STEMMA QT · black · return · JST SH, 1.0 mm | supply |
| `husb238Switch` | `QT.V` | V | 8, 66 | STEMMA QT · red · voltage not documented · JST SH, 1.0 mm | - |
| `husb238Switch` | `QT.SDA` | SDA | 8, 82 | STEMMA QT · blue · I²C data · JST SH, 1.0 mm | - |
| `husb238Switch` | `QT.SCL` | SCL | 8, 98 | STEMMA QT · yellow · I²C clock · JST SH, 1.0 mm | - |
| `usbCBreakout` | `USB` | USB | 64, 8 | USB-C port · VBUS of the host | - |
| `usbCBreakout` | `CC2` | CC2 | 8, 72 | Configuration channel 2 · 5.1 kΩ to GND · Hole without header | - |
| `usbCBreakout` | `SBU1` | SBU1 | 24, 72 | Sideband use 1 · Hole without header | - |
| `usbCBreakout` | `D+` | D+ | 40, 72 | USB data + · Hole without header | - |
| `usbCBreakout` | `D-` | D- | 56, 72 | USB data − · Hole without header | - |
| `usbCBreakout` | `CC1` | CC1 | 72, 72 | Configuration channel 1 · 5.1 kΩ to GND · Hole without header | - |
| `usbCBreakout` | `SBU2` | SBU2 | 88, 72 | Sideband use 2 · Hole without header | - |
| `usbCBreakout` | `VBUS` | VBUS | 104, 72 | USB VBUS from the host · Hole without header | - |
| `usbCBreakout` | `GND` | GND | 120, 72 | Return · Hole without header | logic |
| `breadPower` | `DC` | DC | 60, 10 | 5.5 × 2.1 mm jack · 6-12 V input | - |
| `breadPower` | `USB` | USB | 224, 10 | USB-A · 5 V input, or output with the jack in use | - |
| `breadPower` | `MICRO` | MICRO | 386, 10 | Micro-USB · 5 V input | - |
| `breadPower` | `A+` | A+ | 16, 150 | Rail side A · 0, 3.3 or 5 V | - |
| `breadPower` | `A-` | A- | 16, 172 | Return | supply |
| `breadPower` | `B+` | B+ | 430, 150 | Rail side B · 0, 3.3 or 5 V | - |
| `breadPower` | `B-` | B- | 430, 172 | Return | supply |
| `breadPower` | `3V3` | 3V3 | 199, 120 | 3.3 V pin (source) | logic |
| `breadPower` | `5V` | 5V | 223, 120 | 5 V pin (source) | logic |
| `breadPower` | `GND` | GND | 247, 120 | Return | supply |
| `sbcBuck04` | `IN+` | IN+ | 12, 170 | Red · input 10-40 V | - |
| `sbcBuck04` | `GND` | GND | 12, 215 | Black · common return | supply |
| `sbcBuck04` | `OUT+` | OUT+ | 12, 260 | Yellow · 5 V output (source) | supply |
| `bladeFuseHolder` | `1` | 1 | 8, 38 | Terminal 1 | - |
| `bladeFuseHolder` | `2` | 2 | 372, 38 | Terminal 2 | - |
| `leverSplice2` | `1` | 1 | 22, 106 | Lever clamp | - |
| `leverSplice2` | `2` | 2 | 59, 106 | Lever clamp | - |
| `leverSplice5` | `1` | 1 | 22, 106 | Lever clamp | - |
| `leverSplice5` | `2` | 2 | 59, 106 | Lever clamp | - |
| `leverSplice5` | `3` | 3 | 96, 106 | Lever clamp | - |
| `leverSplice5` | `4` | 4 | 133, 106 | Lever clamp | - |
| `leverSplice5` | `5` | 5 | 170, 106 | Lever clamp | - |
| `dcPanelJack25` | `jack` | jack | 12, 38 | 5.5 × 2.5 mm barrel jack | - |
| `dcPanelJack25` | `center` | center | 162, 14 | Solder lug · socket center | - |
| `dcPanelJack25` | `sleeve` | sleeve | 162, 38 | Solder lug · sleeve | - |
| `dcPanelJack25` | `switch` | switch | 162, 62 | Solder lug · switch contact | - |
| `dcJackCable25` | `jack` | jack | 10, 48 | 5.5 × 2.5 mm barrel jack | - |
| `dcJackCable25` | `center` | center | 408, 30 | Red · socket center | - |
| `dcJackCable25` | `sleeve` | sleeve | 408, 66 | Black · sleeve | - |
| `battery` | `+` | + | 324, 51 | Positive button (source) | battery |
| `battery` | `-` | - | 14, 51 | Negative end | battery |
| `powerBank` | `C1` | C1 | 634, 150 | USB-C port 1 · 5 V output, often also the charging input (source) | - |
| `powerBank` | `C2` | C2 | 634, 220 | USB-C port 2 · 5 V output, often also the charging input (source) | - |
| `powerBank` | `A` | A | 634, 300 | USB-A port · 5 V output (source) | - |
| `dfr0528` | `P1` | 1 | 53, 30 | 3.3 V of the Raspberry Pi, passed through · not made by this board · Male header | - |
| `dfr0528` | `P2` | 2 | 53, 14 | 5 V output to the Raspberry Pi header · pin inferred (source) · Male header | logic |
| `dfr0528` | `SDA` | 3 | 69, 30 | I²C data of the board controller at 0x10 · pin inferred · Male header | - |
| `dfr0528` | `P4` | 4 | 69, 14 | 5 V output to the Raspberry Pi header · pin inferred · Male header | logic |
| `dfr0528` | `SCL` | 5 | 85, 30 | I²C clock of the board controller at 0x10 · pin inferred · Male header | - |
| `dfr0528` | `P6` | 6 | 85, 14 | Return · Male header | logic |
| `dfr0528` | `P7` | 7 | 101, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P8` | 8 | 101, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P9` | 9 | 117, 30 | Return · Male header | logic |
| `dfr0528` | `P10` | 10 | 117, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P11` | 11 | 133, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P12` | 12 | 133, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P13` | 13 | 149, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P14` | 14 | 149, 14 | Return · Male header | logic |
| `dfr0528` | `P15` | 15 | 165, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P16` | 16 | 165, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P17` | 17 | 181, 30 | 3.3 V of the Raspberry Pi, passed through · not made by this board · Male header | - |
| `dfr0528` | `P18` | 18 | 181, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P19` | 19 | 197, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P20` | 20 | 197, 14 | Return · Male header | logic |
| `dfr0528` | `P21` | 21 | 213, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P22` | 22 | 213, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P23` | 23 | 229, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P24` | 24 | 229, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P25` | 25 | 245, 30 | Return · Male header | logic |
| `dfr0528` | `P26` | 26 | 245, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P27` | 27 | 261, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P28` | 28 | 261, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P29` | 29 | 277, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P30` | 30 | 277, 14 | Return · Male header | logic |
| `dfr0528` | `P31` | 31 | 293, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P32` | 32 | 293, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P33` | 33 | 309, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P34` | 34 | 309, 14 | Return · Male header | logic |
| `dfr0528` | `P35` | 35 | 325, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P36` | 36 | 325, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P37` | 37 | 341, 30 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P38` | 38 | 341, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `P39` | 39 | 357, 30 | Return · Male header | logic |
| `dfr0528` | `P40` | 40 | 357, 14 | Raspberry Pi signal, passed through · Male header | - |
| `dfr0528` | `USB` | USB | 277, 181 | Micro-USB · 4.5-5.5 V charging input | - |
| `dfr0528` | `BAT+` | + | 8, 120 | PH2.0 battery socket + · polarity not documented · JST type, 2.0 mm | - |
| `dfr0528` | `BAT-` | - | 8, 138 | PH2.0 battery socket - · polarity not documented · JST type, 2.0 mm | battery |
| `dfr0528` | `PAD-` | - | 60, 164 | Battery solder contact - · Solder pad | battery |
| `dfr0528` | `PAD+` | + | 79, 164 | Battery solder contact + · Solder pad | - |
| `rechargeableBattery` | `+` | + | 472, 116 | Battery + · usually the red wire, check the plug (source) · JST type, 2.0 mm | battery |
| `rechargeableBattery` | `-` | - | 472, 136 | Battery - · usually the black wire, check the plug · JST type, 2.0 mm | battery |
| `nau7802` | `VIN` | VIN | 40, 128 | 2.7-5.5 V supply input | logic |
| `nau7802` | `AV` | AV | 56, 128 | Bridge excitation output | - |
| `nau7802` | `GND` | GND | 72, 128 | Return | logic |
| `nau7802` | `SCL` | SCL | 88, 128 | I²C clock | logic |
| `nau7802` | `SDA` | SDA | 104, 128 | I²C data | logic |
| `nau7802` | `DRDY` | DRDY | 120, 128 | Data ready output | - |
| `nau7802` | `B+` | B+ | 40, 14 | Channel 2 input + | - |
| `nau7802` | `B-` | B- | 56, 14 | Channel 2 input - | - |
| `nau7802` | `A+` | A+ | 72, 14 | Channel 1 input + | - |
| `nau7802` | `A-` | A- | 88, 14 | Channel 1 input - | - |
| `nau7802` | `E-` | E- | 104, 14 | Excitation return | logic |
| `nau7802` | `E+` | E+ | 120, 14 | Excitation output, AVDD | - |
| `nau7802` | `QT1.GND` | GND | 10, 48 | Return · JST SH, 1.0 mm | logic |
| `nau7802` | `QT1.VIN` | VIN | 10, 64 | 2.7-5.5 V supply input · JST SH, 1.0 mm | logic |
| `nau7802` | `QT1.SDA` | SDA | 10, 80 | I²C data · JST SH, 1.0 mm | logic |
| `nau7802` | `QT1.SCL` | SCL | 10, 96 | I²C clock · JST SH, 1.0 mm | logic |
| `nau7802` | `QT2.SCL` | SCL | 150, 48 | I²C clock · JST SH, 1.0 mm | logic |
| `nau7802` | `QT2.SDA` | SDA | 150, 64 | I²C data · JST SH, 1.0 mm | logic |
| `nau7802` | `QT2.VIN` | VIN | 150, 80 | 2.7-5.5 V supply input · JST SH, 1.0 mm | logic |
| `nau7802` | `QT2.GND` | GND | 150, 96 | Return · JST SH, 1.0 mm | logic |
| `kit0176` | `S+` | S+ | 84, 14 | Green · signal + | - |
| `kit0176` | `S-` | S- | 106, 14 | White · signal - | - |
| `kit0176` | `E-` | E- | 128, 14 | Black · excitation - | logic |
| `kit0176` | `E+` | E+ | 150, 14 | Red · excitation + | - |
| `kit0176` | `SDA` | SDA | 80, 181 | I²C data | - |
| `kit0176` | `SCL` | SCL | 104, 181 | I²C clock | - |
| `kit0176` | `GND` | GND | 128, 181 | Return | logic |
| `kit0176` | `VCC` | VCC | 152, 181 | 3.3-5 V supply input | logic |
| `loadCell4540` | `E+` | E+ | 674, 23 | Red · excitation + | - |
| `loadCell4540` | `E-` | E- | 674, 53 | Black · excitation - | - |
| `loadCell4540` | `S+` | S+ | 674, 83 | Green · signal + | - |
| `loadCell4540` | `S-` | S- | 674, 113 | White · signal - | - |
| `loadCell4541` | `E+` | E+ | 642, 23 | Red · excitation + | - |
| `loadCell4541` | `E-` | E- | 642, 53 | Black · excitation - | - |
| `loadCell4541` | `S+` | S+ | 642, 83 | Green · signal + | - |
| `loadCell4541` | `S-` | S- | 642, 113 | White · signal - | - |
| `tal220b` | `E+` | E+ | 516, 23 | Red · excitation + | - |
| `tal220b` | `E-` | E- | 516, 53 | Black · excitation - | - |
| `tal220b` | `S+` | S+ | 516, 83 | Green · signal + | - |
| `tal220b` | `S-` | S- | 516, 113 | White · signal - | - |
| `grovePico` | `Pico1.1` | GP0 | 74, 69 | GP0 | - |
| `grovePico` | `Pico1.2` | GP1 | 101, 69 | GP1 | - |
| `grovePico` | `Pico1.3` | GND | 128, 69 | GND | logic |
| `grovePico` | `Pico1.4` | GP2 | 155, 69 | GP2 | - |
| `grovePico` | `Pico1.5` | GP3 | 182, 69 | GP3 | - |
| `grovePico` | `Pico1.6` | GP4 | 209, 69 | GP4 | - |
| `grovePico` | `Pico1.7` | GP5 | 236, 69 | GP5 | - |
| `grovePico` | `Pico1.8` | GND | 263, 69 | GND | logic |
| `grovePico` | `Pico1.9` | GP6 | 290, 69 | GP6 | - |
| `grovePico` | `Pico1.10` | GP7 | 317, 69 | GP7 | - |
| `grovePico` | `Pico1.11` | GP8 | 344, 69 | GP8 | - |
| `grovePico` | `Pico1.12` | GP9 | 371, 69 | GP9 | - |
| `grovePico` | `Pico1.13` | GND | 398, 69 | GND | logic |
| `grovePico` | `Pico1.14` | GP10 | 425, 69 | GP10 | - |
| `grovePico` | `Pico1.15` | GP11 | 452, 69 | GP11 | - |
| `grovePico` | `Pico1.16` | GP12 | 479, 69 | GP12 | - |
| `grovePico` | `Pico1.17` | GP13 | 506, 69 | GP13 | - |
| `grovePico` | `Pico1.18` | GND | 533, 69 | GND | logic |
| `grovePico` | `Pico1.19` | GP14 | 560, 69 | GP14 | - |
| `grovePico` | `Pico1.20` | GP15 | 587, 69 | GP15 | - |
| `grovePico` | `Pico21.1` | GP16 | 74, 122 | GP16 | - |
| `grovePico` | `Pico21.2` | GP17 | 101, 122 | GP17 | - |
| `grovePico` | `Pico21.3` | GND | 128, 122 | GND | logic |
| `grovePico` | `Pico21.4` | GP18 | 155, 122 | GP18 | - |
| `grovePico` | `Pico21.5` | GP19 | 182, 122 | GP19 | - |
| `grovePico` | `Pico21.6` | GP20 | 209, 122 | GP20 | - |
| `grovePico` | `Pico21.7` | GP21 | 236, 122 | GP21 | - |
| `grovePico` | `Pico21.8` | GND | 263, 122 | GND | logic |
| `grovePico` | `Pico21.9` | GP22 | 290, 122 | GP22 | - |
| `grovePico` | `Pico21.10` | RUN | 317, 122 | RUN | - |
| `grovePico` | `Pico21.11` | GP26 | 344, 122 | GP26 | - |
| `grovePico` | `Pico21.12` | GP27 | 371, 122 | GP27 | - |
| `grovePico` | `Pico21.13` | AGND | 398, 122 | AGND | - |
| `grovePico` | `Pico21.14` | GP28 | 425, 122 | GP28 | - |
| `grovePico` | `Pico21.15` | VREF | 452, 122 | VREF | - |
| `grovePico` | `Pico21.16` | 3V3 | 479, 122 | 3V3 | - |
| `grovePico` | `Pico21.17` | EN | 506, 122 | EN | - |
| `grovePico` | `Pico21.18` | GND | 533, 122 | GND | logic |
| `grovePico` | `Pico21.19` | VSYS | 560, 122 | VSYS | - |
| `grovePico` | `Pico21.20` | VBUS | 587, 122 | VBUS | - |
| `grovePico` | `UART0.1` | GP1 | 74, 175 | GP1 | - |
| `grovePico` | `UART0.2` | GP0 | 101, 175 | GP0 | - |
| `grovePico` | `UART0.3` | VCC | 128, 175 | VCC | - |
| `grovePico` | `UART0.4` | GND | 155, 175 | GND | logic |
| `grovePico` | `UART1.1` | GP5 | 74, 228 | GP5 | - |
| `grovePico` | `UART1.2` | GP4 | 101, 228 | GP4 | - |
| `grovePico` | `UART1.3` | VCC | 128, 228 | VCC | - |
| `grovePico` | `UART1.4` | GND | 155, 228 | GND | logic |
| `grovePico` | `I2C0.1` | GP9 | 74, 281 | GP9 | - |
| `grovePico` | `I2C0.2` | GP8 | 101, 281 | GP8 | - |
| `grovePico` | `I2C0.3` | VCC | 128, 281 | VCC | - |
| `grovePico` | `I2C0.4` | GND | 155, 281 | GND | logic |
| `grovePico` | `I2C1.1` | GP7 | 74, 334 | GP7 | - |
| `grovePico` | `I2C1.2` | GP6 | 101, 334 | GP6 | - |
| `grovePico` | `I2C1.3` | VCC | 128, 334 | VCC | - |
| `grovePico` | `I2C1.4` | GND | 155, 334 | GND | logic |
| `grovePico` | `D16.1` | GP16 | 74, 387 | GP16 | - |
| `grovePico` | `D16.2` | GP17 | 101, 387 | GP17 | - |
| `grovePico` | `D16.3` | VCC | 128, 387 | VCC | - |
| `grovePico` | `D16.4` | GND | 155, 387 | GND | logic |
| `grovePico` | `D18.1` | GP18 | 74, 440 | GP18 | - |
| `grovePico` | `D18.2` | GP19 | 101, 440 | GP19 | - |
| `grovePico` | `D18.3` | VCC | 128, 440 | VCC | - |
| `grovePico` | `D18.4` | GND | 155, 440 | GND | logic |
| `grovePico` | `D20.1` | GP20 | 74, 493 | GP20 | - |
| `grovePico` | `D20.2` | GP21 | 101, 493 | GP21 | - |
| `grovePico` | `D20.3` | VCC | 128, 493 | VCC | - |
| `grovePico` | `D20.4` | GND | 155, 493 | GND | logic |
| `grovePico` | `A0.1` | GP26 | 74, 546 | GP26 | - |
| `grovePico` | `A0.3` | 3V3 | 128, 546 | 3V3 | - |
| `grovePico` | `A0.4` | GND | 155, 546 | GND | logic |
| `grovePico` | `A1.1` | GP27 | 74, 599 | GP27 | - |
| `grovePico` | `A1.3` | 3V3 | 128, 599 | 3V3 | - |
| `grovePico` | `A1.4` | GND | 155, 599 | GND | logic |
| `grovePico` | `A2.1` | GP28 | 74, 652 | GP28 | - |
| `grovePico` | `A2.2` | GP27 | 101, 652 | GP27 | - |
| `grovePico` | `A2.3` | 3V3 | 128, 652 | 3V3 | - |
| `grovePico` | `A2.4` | GND | 155, 652 | GND | logic |
| `grovePico` | `J14.1` | GND | 74, 705 | GND | logic |
| `grovePico` | `J14.2` | 3V3 | 101, 705 | 3V3 | - |
| `grovePico` | `J14.3` | GP5 | 128, 705 | GP5 | - |
| `grovePico` | `J14.4` | GP4 | 155, 705 | GP4 | - |
| `grovePico` | `J14.5` | GP3 | 182, 705 | GP3 | - |
| `grovePico` | `J14.6` | GP2 | 209, 705 | GP2 | - |
| `grovePico` | `SWD.1` | SWCLK | 74, 758 | SWCLK | - |
| `grovePico` | `SWD.2` | GND | 101, 758 | GND | logic |
| `grovePico` | `SWD.3` | SWDIO | 128, 758 | SWDIO | - |
| `dfr0848` | `P4.1` | GP0 | 74, 69 | GP0 | - |
| `dfr0848` | `P4.2` | GP1 | 101, 69 | GP1 | - |
| `dfr0848` | `P4.3` | GND | 128, 69 | GND | logic |
| `dfr0848` | `P4.4` | GP2 | 155, 69 | GP2 | - |
| `dfr0848` | `P4.5` | GP3 | 182, 69 | GP3 | - |
| `dfr0848` | `P4.6` | GP4 | 209, 69 | GP4 | - |
| `dfr0848` | `P4.7` | GP5 | 236, 69 | GP5 | - |
| `dfr0848` | `P4.8` | GND | 263, 69 | GND | logic |
| `dfr0848` | `P4.9` | GP6 | 290, 69 | GP6 | - |
| `dfr0848` | `P4.10` | GP7 | 317, 69 | GP7 | - |
| `dfr0848` | `P4.11` | GP8 | 344, 69 | GP8 | - |
| `dfr0848` | `P4.12` | GP9 | 371, 69 | GP9 | - |
| `dfr0848` | `P4.13` | GND | 398, 69 | GND | logic |
| `dfr0848` | `P4.14` | GP10 | 425, 69 | GP10 | - |
| `dfr0848` | `P4.15` | GP11 | 452, 69 | GP11 | - |
| `dfr0848` | `P4.16` | GP12 | 479, 69 | GP12 | - |
| `dfr0848` | `P4.17` | GP13 | 506, 69 | GP13 | - |
| `dfr0848` | `P4.18` | GND | 533, 69 | GND | logic |
| `dfr0848` | `P4.19` | GP14 | 560, 69 | GP14 | - |
| `dfr0848` | `P4.20` | GP15 | 587, 69 | GP15 | - |
| `dfr0848` | `P5.1` | GP0 | 74, 122 | GP0 | - |
| `dfr0848` | `P5.2` | GP1 | 101, 122 | GP1 | - |
| `dfr0848` | `P5.3` | GND | 128, 122 | GND | logic |
| `dfr0848` | `P5.4` | GP2 | 155, 122 | GP2 | - |
| `dfr0848` | `P5.5` | GP3 | 182, 122 | GP3 | - |
| `dfr0848` | `P5.6` | GP4 | 209, 122 | GP4 | - |
| `dfr0848` | `P5.7` | GP5 | 236, 122 | GP5 | - |
| `dfr0848` | `P5.8` | GND | 263, 122 | GND | logic |
| `dfr0848` | `P5.9` | GP6 | 290, 122 | GP6 | - |
| `dfr0848` | `P5.10` | GP7 | 317, 122 | GP7 | - |
| `dfr0848` | `P5.11` | GP8 | 344, 122 | GP8 | - |
| `dfr0848` | `P5.12` | GP9 | 371, 122 | GP9 | - |
| `dfr0848` | `P5.13` | GND | 398, 122 | GND | logic |
| `dfr0848` | `P5.14` | GP10 | 425, 122 | GP10 | - |
| `dfr0848` | `P5.15` | GP11 | 452, 122 | GP11 | - |
| `dfr0848` | `P5.16` | GP12 | 479, 122 | GP12 | - |
| `dfr0848` | `P5.17` | GP13 | 506, 122 | GP13 | - |
| `dfr0848` | `P5.18` | GND | 533, 122 | GND | logic |
| `dfr0848` | `P5.19` | GP14 | 560, 122 | GP14 | - |
| `dfr0848` | `P5.20` | GP15 | 587, 122 | GP15 | - |
| `dfr0848` | `P6.1` | VBUS | 74, 175 | VBUS | - |
| `dfr0848` | `P6.2` | VSYS | 101, 175 | VSYS | - |
| `dfr0848` | `P6.3` | GND | 128, 175 | GND | logic |
| `dfr0848` | `P6.4` | EN | 155, 175 | EN | - |
| `dfr0848` | `P6.5` | 3V3 | 182, 175 | 3V3 | - |
| `dfr0848` | `P6.6` | VREF | 209, 175 | VREF | - |
| `dfr0848` | `P6.7` | GP28 | 236, 175 | GP28 | - |
| `dfr0848` | `P6.8` | AGND | 263, 175 | AGND | analog |
| `dfr0848` | `P6.9` | GP27 | 290, 175 | GP27 | - |
| `dfr0848` | `P6.10` | GP26 | 317, 175 | GP26 | - |
| `dfr0848` | `P6.11` | RUN | 344, 175 | RUN | - |
| `dfr0848` | `P6.12` | GP22 | 371, 175 | GP22 | - |
| `dfr0848` | `P6.13` | GND | 398, 175 | GND | logic |
| `dfr0848` | `P6.14` | GP21 | 425, 175 | GP21 | - |
| `dfr0848` | `P6.15` | GP20 | 452, 175 | GP20 | - |
| `dfr0848` | `P6.16` | GP19 | 479, 175 | GP19 | - |
| `dfr0848` | `P6.17` | GP18 | 506, 175 | GP18 | - |
| `dfr0848` | `P6.18` | GND | 533, 175 | GND | logic |
| `dfr0848` | `P6.19` | GP17 | 560, 175 | GP17 | - |
| `dfr0848` | `P6.20` | GP16 | 587, 175 | GP16 | - |
| `dfr0848` | `P7.1` | VBUS | 74, 228 | VBUS | - |
| `dfr0848` | `P7.2` | VSYS | 101, 228 | VSYS | - |
| `dfr0848` | `P7.3` | GND | 128, 228 | GND | logic |
| `dfr0848` | `P7.4` | EN | 155, 228 | EN | - |
| `dfr0848` | `P7.5` | 3V3 | 182, 228 | 3V3 | - |
| `dfr0848` | `P7.6` | VREF | 209, 228 | VREF | - |
| `dfr0848` | `P7.7` | GP28 | 236, 228 | GP28 | - |
| `dfr0848` | `P7.8` | AGND | 263, 228 | AGND | analog |
| `dfr0848` | `P7.9` | GP27 | 290, 228 | GP27 | - |
| `dfr0848` | `P7.10` | GP26 | 317, 228 | GP26 | - |
| `dfr0848` | `P7.11` | RUN | 344, 228 | RUN | - |
| `dfr0848` | `P7.12` | GP22 | 371, 228 | GP22 | - |
| `dfr0848` | `P7.13` | GND | 398, 228 | GND | logic |
| `dfr0848` | `P7.14` | GP21 | 425, 228 | GP21 | - |
| `dfr0848` | `P7.15` | GP20 | 452, 228 | GP20 | - |
| `dfr0848` | `P7.16` | GP19 | 479, 228 | GP19 | - |
| `dfr0848` | `P7.17` | GP18 | 506, 228 | GP18 | - |
| `dfr0848` | `P7.18` | GND | 533, 228 | GND | logic |
| `dfr0848` | `P7.19` | GP17 | 560, 228 | GP17 | - |
| `dfr0848` | `P7.20` | GP16 | 587, 228 | GP16 | - |
| `dfr0848` | `P1.1` | GP2 | 74, 281 | GP2 | - |
| `dfr0848` | `P1.2` | GP3 | 101, 281 | GP3 | - |
| `dfr0848` | `P1.3` | GP12 | 128, 281 | GP12 | - |
| `dfr0848` | `P1.4` | GP13 | 155, 281 | GP13 | - |
| `dfr0848` | `P1.5` | GP14 | 182, 281 | GP14 | - |
| `dfr0848` | `P1.6` | GP15 | 209, 281 | GP15 | - |
| `dfr0848` | `P1.7` | GP16 | 236, 281 | GP16 | - |
| `dfr0848` | `P1.8` | GP17 | 263, 281 | GP17 | - |
| `dfr0848` | `P1.9` | GP18 | 290, 281 | GP18 | - |
| `dfr0848` | `P1.10` | GP19 | 317, 281 | GP19 | - |
| `dfr0848` | `P1.11` | GP20 | 344, 281 | GP20 | - |
| `dfr0848` | `P1.12` | GP21 | 371, 281 | GP21 | - |
| `dfr0848` | `P1.13` | GP22 | 398, 281 | GP22 | - |
| `dfr0848` | `P2.1` | 3V3 | 74, 334 | 3V3 | - |
| `dfr0848` | `P2.2` | 3V3 | 101, 334 | 3V3 | - |
| `dfr0848` | `P2.3` | 3V3 | 128, 334 | 3V3 | - |
| `dfr0848` | `P2.4` | 3V3 | 155, 334 | 3V3 | - |
| `dfr0848` | `P2.5` | 3V3 | 182, 334 | 3V3 | - |
| `dfr0848` | `P2.6` | 3V3 | 209, 334 | 3V3 | - |
| `dfr0848` | `P2.7` | 3V3 | 236, 334 | 3V3 | - |
| `dfr0848` | `P2.8` | 3V3 | 263, 334 | 3V3 | - |
| `dfr0848` | `P2.9` | 3V3 | 290, 334 | 3V3 | - |
| `dfr0848` | `P2.10` | 3V3 | 317, 334 | 3V3 | - |
| `dfr0848` | `P2.11` | 3V3 | 344, 334 | 3V3 | - |
| `dfr0848` | `P2.12` | 3V3 | 371, 334 | 3V3 | - |
| `dfr0848` | `P2.13` | 3V3 | 398, 334 | 3V3 | - |
| `dfr0848` | `P3.1` | GND | 74, 387 | GND | logic |
| `dfr0848` | `P3.2` | GND | 101, 387 | GND | logic |
| `dfr0848` | `P3.3` | GND | 128, 387 | GND | logic |
| `dfr0848` | `P3.4` | GND | 155, 387 | GND | logic |
| `dfr0848` | `P3.5` | GND | 182, 387 | GND | logic |
| `dfr0848` | `P3.6` | GND | 209, 387 | GND | logic |
| `dfr0848` | `P3.7` | GND | 236, 387 | GND | logic |
| `dfr0848` | `P3.8` | GND | 263, 387 | GND | logic |
| `dfr0848` | `P3.9` | GND | 290, 387 | GND | logic |
| `dfr0848` | `P3.10` | GND | 317, 387 | GND | logic |
| `dfr0848` | `P3.11` | GND | 344, 387 | GND | logic |
| `dfr0848` | `P3.12` | GND | 371, 387 | GND | logic |
| `dfr0848` | `P3.13` | GND | 398, 387 | GND | logic |
| `dfr0848` | `P8.1` | GP26 | 74, 440 | GP26 | - |
| `dfr0848` | `P8.2` | GP27 | 101, 440 | GP27 | - |
| `dfr0848` | `P8.3` | GP28 | 128, 440 | GP28 | - |
| `dfr0848` | `P9.1` | 3V3 | 74, 493 | 3V3 | - |
| `dfr0848` | `P9.2` | 3V3 | 101, 493 | 3V3 | - |
| `dfr0848` | `P9.3` | 3V3 | 128, 493 | 3V3 | - |
| `dfr0848` | `P10.1` | GND | 74, 546 | GND | logic |
| `dfr0848` | `P10.2` | GND | 101, 546 | GND | logic |
| `dfr0848` | `P10.3` | GND | 128, 546 | GND | logic |
| `dfr0848` | `P14.1` | GP1 | 74, 599 | GP1 | - |
| `dfr0848` | `P14.2` | GP0 | 101, 599 | GP0 | - |
| `dfr0848` | `P14.3` | GND | 128, 599 | GND | logic |
| `dfr0848` | `P14.4` | 3V3 | 155, 599 | 3V3 | - |
| `dfr0848` | `P24.1` | GP9 | 74, 652 | GP9 | - |
| `dfr0848` | `P24.2` | GP8 | 101, 652 | GP8 | - |
| `dfr0848` | `P24.3` | GND | 128, 652 | GND | logic |
| `dfr0848` | `P24.4` | 3V3 | 155, 652 | 3V3 | - |
| `dfr0848` | `P12.1` | GP16 | 74, 705 | GP16 | - |
| `dfr0848` | `P12.2` | GP18 | 101, 705 | GP18 | - |
| `dfr0848` | `P12.3` | GP17 | 128, 705 | GP17 | - |
| `dfr0848` | `P12.4` | GP19 | 155, 705 | GP19 | - |
| `dfr0848` | `P12.5` | GND | 182, 705 | GND | logic |
| `dfr0848` | `P12.6` | 3V3 | 209, 705 | 3V3 | - |
| `dfr0848` | `P13.1` | GP12 | 74, 758 | GP12 | - |
| `dfr0848` | `P13.2` | GP14 | 101, 758 | GP14 | - |
| `dfr0848` | `P13.3` | GP13 | 128, 758 | GP13 | - |
| `dfr0848` | `P13.4` | GP15 | 155, 758 | GP15 | - |
| `dfr0848` | `P13.5` | GND | 182, 758 | GND | logic |
| `dfr0848` | `P13.6` | 3V3 | 209, 758 | 3V3 | - |
| `dfr0848` | `P19.1` | GP5 | 74, 811 | GP5 | - |
| `dfr0848` | `P19.2` | GP5 | 101, 811 | GP5 | - |
| `dfr0848` | `P19.3` | GP5 | 128, 811 | GP5 | - |
| `dfr0848` | `P19.4` | GP5 | 155, 811 | GP5 | - |
| `dfr0848` | `P20.1` | GP4 | 74, 864 | GP4 | - |
| `dfr0848` | `P20.2` | GP4 | 101, 864 | GP4 | - |
| `dfr0848` | `P20.3` | GP4 | 128, 864 | GP4 | - |
| `dfr0848` | `P20.4` | GP4 | 155, 864 | GP4 | - |
| `dfr0848` | `P21.1` | 3V3 | 74, 917 | 3V3 | - |
| `dfr0848` | `P21.2` | 3V3 | 101, 917 | 3V3 | - |
| `dfr0848` | `P21.3` | 3V3 | 128, 917 | 3V3 | - |
| `dfr0848` | `P21.4` | 3V3 | 155, 917 | 3V3 | - |
| `dfr0848` | `P23.1` | GND | 74, 970 | GND | logic |
| `dfr0848` | `P23.2` | GND | 101, 970 | GND | logic |
| `dfr0848` | `P23.3` | GND | 128, 970 | GND | logic |
| `dfr0848` | `P23.4` | GND | 155, 970 | GND | logic |
| `dfr0848` | `P15.1` | GP27 | 74, 1023 | GP27 | - |
| `dfr0848` | `P15.2` | GP27 | 101, 1023 | GP27 | - |
| `dfr0848` | `P15.3` | GP27 | 128, 1023 | GP27 | - |
| `dfr0848` | `P15.4` | GP27 | 155, 1023 | GP27 | - |
| `dfr0848` | `P16.1` | GP26 | 74, 1076 | GP26 | - |
| `dfr0848` | `P16.2` | GP26 | 101, 1076 | GP26 | - |
| `dfr0848` | `P16.3` | GP26 | 128, 1076 | GP26 | - |
| `dfr0848` | `P16.4` | GP26 | 155, 1076 | GP26 | - |
| `dfr0848` | `P22.1` | 3V3 | 74, 1129 | 3V3 | - |
| `dfr0848` | `P22.2` | 3V3 | 101, 1129 | 3V3 | - |
| `dfr0848` | `P22.3` | 3V3 | 128, 1129 | 3V3 | - |
| `dfr0848` | `P22.4` | 3V3 | 155, 1129 | 3V3 | - |
| `dfr0848` | `P17.1` | GND | 74, 1182 | GND | logic |
| `dfr0848` | `P17.2` | GND | 101, 1182 | GND | logic |
| `dfr0848` | `P17.3` | GND | 128, 1182 | GND | logic |
| `dfr0848` | `P17.4` | GND | 155, 1182 | GND | logic |
| `dfr0848` | `P18.1` | VIN | 74, 1235 | VIN | - |
| `dfr0848` | `P18.2` | GND | 101, 1235 | GND | logic |
| `dfr0848` | `P11.2` | GP22 | 101, 1288 | GP22 | - |
| `dfr0848` | `P11.3` | GP21 | 128, 1288 | GP21 | - |
| `dfr0848` | `P11.4` | GP20 | 155, 1288 | GP20 | - |
| `dfr0848` | `P11.5` | GP4 | 182, 1288 | GP4 | - |
| `dfr0848` | `P11.6` | GP5 | 209, 1288 | GP5 | - |
| `dfr0848` | `P11.7` | GP11 | 236, 1288 | GP11 | - |
| `dfr0848` | `P11.8` | GP10 | 263, 1288 | GP10 | - |
| `dfr0848` | `P11.9` | GP7 | 290, 1288 | GP7 | - |
| `dfr0848` | `P11.10` | GP17 | 317, 1288 | GP17 | - |
| `dfr0848` | `P11.11` | GP6 | 344, 1288 | GP6 | - |
| `dfr0848` | `P11.12` | GP3 | 371, 1288 | GP3 | - |
| `dfr0848` | `P11.13` | GP16 | 398, 1288 | GP16 | - |
| `dfr0848` | `P11.14` | GP19 | 425, 1288 | GP19 | - |
| `dfr0848` | `P11.15` | GP18 | 452, 1288 | GP18 | - |
| `dfr0848` | `P11.16` | GND | 479, 1288 | GND | logic |
| `dfr0848` | `P11.17` | GP2 | 506, 1288 | GP2 | - |
| `dfr0848` | `P11.18` | 3V3 | 533, 1288 | 3V3 | - |
| `dfr0924` | `P3.1` | GP0 | 74, 69 | GP0 | - |
| `dfr0924` | `P3.2` | GP1 | 101, 69 | GP1 | - |
| `dfr0924` | `P3.3` | GND | 128, 69 | GND | logic |
| `dfr0924` | `P3.4` | GP2 | 155, 69 | GP2 | - |
| `dfr0924` | `P3.5` | GP3 | 182, 69 | GP3 | - |
| `dfr0924` | `P3.6` | GP4 | 209, 69 | GP4 | - |
| `dfr0924` | `P3.7` | GP5 | 236, 69 | GP5 | - |
| `dfr0924` | `P3.8` | GND | 263, 69 | GND | logic |
| `dfr0924` | `P3.9` | GP6 | 290, 69 | GP6 | - |
| `dfr0924` | `P3.10` | GP7 | 317, 69 | GP7 | - |
| `dfr0924` | `P3.11` | GP8 | 344, 69 | GP8 | - |
| `dfr0924` | `P3.12` | GP9 | 371, 69 | GP9 | - |
| `dfr0924` | `P3.13` | GND | 398, 69 | GND | logic |
| `dfr0924` | `P3.14` | GP10 | 425, 69 | GP10 | - |
| `dfr0924` | `P3.15` | GP11 | 452, 69 | GP11 | - |
| `dfr0924` | `P3.16` | GP12 | 479, 69 | GP12 | - |
| `dfr0924` | `P3.17` | GP13 | 506, 69 | GP13 | - |
| `dfr0924` | `P3.18` | GND | 533, 69 | GND | logic |
| `dfr0924` | `P3.19` | GP14 | 560, 69 | GP14 | - |
| `dfr0924` | `P3.20` | GP15 | 587, 69 | GP15 | - |
| `dfr0924` | `P1.1` | VBUS | 74, 122 | VBUS | - |
| `dfr0924` | `P1.2` | VSYS | 101, 122 | VSYS | - |
| `dfr0924` | `P1.3` | GND | 128, 122 | GND | logic |
| `dfr0924` | `P1.4` | EN | 155, 122 | EN | - |
| `dfr0924` | `P1.5` | 3V3 | 182, 122 | 3V3 | - |
| `dfr0924` | `P1.6` | VREF | 209, 122 | VREF | - |
| `dfr0924` | `P1.7` | GP28 | 236, 122 | GP28 | - |
| `dfr0924` | `P1.8` | AGND | 263, 122 | AGND | analog |
| `dfr0924` | `P1.9` | GP27 | 290, 122 | GP27 | - |
| `dfr0924` | `P1.10` | GP26 | 317, 122 | GP26 | - |
| `dfr0924` | `P1.11` | RUN | 344, 122 | RUN | - |
| `dfr0924` | `P1.12` | GP22 | 371, 122 | GP22 | - |
| `dfr0924` | `P1.13` | GND | 398, 122 | GND | logic |
| `dfr0924` | `P1.14` | GP21 | 425, 122 | GP21 | - |
| `dfr0924` | `P1.15` | GP20 | 452, 122 | GP20 | - |
| `dfr0924` | `P1.16` | GP19 | 479, 122 | GP19 | - |
| `dfr0924` | `P1.17` | GP18 | 506, 122 | GP18 | - |
| `dfr0924` | `P1.18` | GND | 533, 122 | GND | logic |
| `dfr0924` | `P1.19` | GP17 | 560, 122 | GP17 | - |
| `dfr0924` | `P1.20` | GP16 | 587, 122 | GP16 | - |
| `dfr0924` | `J1.1` | VIN | 74, 175 | VIN | - |
| `dfr0924` | `J1.2` | GND | 101, 175 | GND | logic |
| `dfr0924` | `J3.1` | 5V | 74, 228 | 5V | - |
| `dfr0924` | `J3.2` | GND | 101, 228 | GND | logic |
| `dfr0924` | `J3.3` | GP0 | 128, 228 | GP0 | - |
| `dfr0924` | `J3.4` | GP1 | 155, 228 | GP1 | - |
| `dfr0924` | `J3.5` | GP2 | 182, 228 | GP2 | - |
| `dfr0924` | `J3.6` | GP3 | 209, 228 | GP3 | - |
| `dfr0924` | `J3.7` | GP4 | 236, 228 | GP4 | - |
| `dfr0924` | `J3.8` | GP5 | 263, 228 | GP5 | - |
| `dfr0924` | `J3.9` | GP6 | 290, 228 | GP6 | - |
| `dfr0924` | `J3.10` | GP7 | 317, 228 | GP7 | - |
| `dfr0924` | `J4.1` | 5V | 74, 281 | 5V | - |
| `dfr0924` | `J4.2` | GND | 101, 281 | GND | logic |
| `dfr0924` | `J4.3` | GP8 | 128, 281 | GP8 | - |
| `dfr0924` | `J4.4` | GP9 | 155, 281 | GP9 | - |
| `dfr0924` | `J4.5` | GP10 | 182, 281 | GP10 | - |
| `dfr0924` | `J4.6` | GP11 | 209, 281 | GP11 | - |
| `dfr0924` | `J4.7` | GP12 | 236, 281 | GP12 | - |
| `dfr0924` | `J4.8` | GP13 | 263, 281 | GP13 | - |
| `dfr0924` | `J4.9` | GP14 | 290, 281 | GP14 | - |
| `dfr0924` | `J4.10` | GP15 | 317, 281 | GP15 | - |
| `dfr0924` | `J5.1` | 3V3 | 74, 334 | 3V3 | - |
| `dfr0924` | `J5.2` | GND | 101, 334 | GND | logic |
| `dfr0924` | `J5.3` | GP16 | 128, 334 | GP16 | - |
| `dfr0924` | `J5.4` | GP17 | 155, 334 | GP17 | - |
| `dfr0924` | `J5.5` | GP18 | 182, 334 | GP18 | - |
| `dfr0924` | `J5.6` | GP19 | 209, 334 | GP19 | - |
| `dfr0924` | `J5.7` | GP20 | 236, 334 | GP20 | - |
| `dfr0924` | `J5.8` | GP21 | 263, 334 | GP21 | - |
| `dfr0924` | `J5.9` | GP22 | 290, 334 | GP22 | - |
| `dfr0924` | `J5.10` | RUN | 317, 334 | RUN | - |
| `dfr0924` | `J6.1` | 3V3 | 74, 387 | 3V3 | - |
| `dfr0924` | `J6.2` | GND | 101, 387 | GND | logic |
| `dfr0924` | `J6.3` | GP26 | 128, 387 | GP26 | - |
| `dfr0924` | `J6.4` | GP27 | 155, 387 | GP27 | - |
| `dfr0924` | `J6.5` | GP28 | 182, 387 | GP28 | - |
| `dfr0924` | `J6.6` | AGND | 209, 387 | AGND | analog |
| `dfr0924` | `J6.7` | VREF | 236, 387 | VREF | - |
| `dfr0924` | `J6.8` | EN | 263, 387 | EN | - |
| `dfr0924` | `J6.9` | VSYS | 290, 387 | VSYS | - |
| `dfr0924` | `J6.10` | VBUS | 317, 387 | VBUS | - |
| `dfr0924` | `P2.1` | GP20 | 74, 440 | GP20 | - |
| `dfr0924` | `P2.2` | GP19 | 101, 440 | GP19 | - |
| `dfr0924` | `P2.3` | GP18 | 128, 440 | GP18 | - |
| `dfr0924` | `P2.4` | GP16 | 155, 440 | GP16 | - |
| `dfr0924` | `P2.5` | GP8 | 182, 440 | GP8 | - |
| `dfr0924` | `P2.6` | GP9 | 209, 440 | GP9 | - |
| `dfr0924` | `P2.7` | GP15 | 236, 440 | GP15 | - |
| `dfr0924` | `P2.8` | GP14 | 263, 440 | GP14 | - |
| `dfr0924` | `P2.9` | GP2 | 290, 440 | GP2 | - |
| `dfr0924` | `P2.10` | GP5 | 317, 440 | GP5 | - |
| `dfr0924` | `P2.11` | GP17 | 344, 440 | GP17 | - |
| `dfr0924` | `P2.12` | GP13 | 371, 440 | GP13 | - |
| `dfr0924` | `P2.13` | GP4 | 398, 440 | GP4 | - |
| `dfr0924` | `P2.14` | GP7 | 425, 440 | GP7 | - |
| `dfr0924` | `P2.15` | GP6 | 452, 440 | GP6 | - |
| `dfr0924` | `P2.16` | GND | 479, 440 | GND | logic |
| `dfr0924` | `P2.17` | GP12 | 506, 440 | GP12 | - |
| `dfr0924` | `P2.18` | 3V3 | 533, 440 | 3V3 | - |
| `groveXiao` | `XIAO.L.1` | D0 | 74, 69 | D0 | - |
| `groveXiao` | `XIAO.L.2` | D1 | 101, 69 | D1 | - |
| `groveXiao` | `XIAO.L.3` | D2 | 128, 69 | D2 | - |
| `groveXiao` | `XIAO.L.4` | D3 | 155, 69 | D3 | - |
| `groveXiao` | `XIAO.L.5` | D4 | 182, 69 | D4 | - |
| `groveXiao` | `XIAO.L.6` | D5 | 209, 69 | D5 | - |
| `groveXiao` | `XIAO.L.7` | D6 | 236, 69 | D6 | - |
| `groveXiao` | `XIAO.R.1` | VBUS | 74, 122 | VBUS | - |
| `groveXiao` | `XIAO.R.2` | GND | 101, 122 | GND | logic |
| `groveXiao` | `XIAO.R.3` | 3V3 | 128, 122 | 3V3 | - |
| `groveXiao` | `XIAO.R.4` | D10 | 155, 122 | D10 | - |
| `groveXiao` | `XIAO.R.5` | D9 | 182, 122 | D9 | - |
| `groveXiao` | `XIAO.R.6` | D8 | 209, 122 | D8 | - |
| `groveXiao` | `XIAO.R.7` | D7 | 236, 122 | D7 | - |
| `groveXiao` | `J1.1` | D0 | 74, 175 | D0 | - |
| `groveXiao` | `J1.2` | D1 | 101, 175 | D1 | - |
| `groveXiao` | `J1.3` | 3V3 | 128, 175 | 3V3 | - |
| `groveXiao` | `J1.4` | GND | 155, 175 | GND | logic |
| `groveXiao` | `J2.1` | D1 | 74, 228 | D1 | - |
| `groveXiao` | `J2.2` | D2 | 101, 228 | D2 | - |
| `groveXiao` | `J2.3` | 3V3 | 128, 228 | 3V3 | - |
| `groveXiao` | `J2.4` | GND | 155, 228 | GND | logic |
| `groveXiao` | `J3.1` | D2 | 74, 281 | D2 | - |
| `groveXiao` | `J3.2` | D3 | 101, 281 | D3 | - |
| `groveXiao` | `J3.3` | 3V3 | 128, 281 | 3V3 | - |
| `groveXiao` | `J3.4` | GND | 155, 281 | GND | logic |
| `groveXiao` | `J4.1` | D5 | 74, 334 | D5 | - |
| `groveXiao` | `J4.2` | D4 | 101, 334 | D4 | - |
| `groveXiao` | `J4.3` | 3V3 | 128, 334 | 3V3 | - |
| `groveXiao` | `J4.4` | GND | 155, 334 | GND | logic |
| `groveXiao` | `J5.1` | D5 | 74, 387 | D5 | - |
| `groveXiao` | `J5.2` | D4 | 101, 387 | D4 | - |
| `groveXiao` | `J5.3` | 3V3 | 128, 387 | 3V3 | - |
| `groveXiao` | `J5.4` | GND | 155, 387 | GND | logic |
| `groveXiao` | `J6.1` | D7 | 74, 440 | D7 | - |
| `groveXiao` | `J6.2` | D6 | 101, 440 | D6 | - |
| `groveXiao` | `J6.3` | 3V3 | 128, 440 | 3V3 | - |
| `groveXiao` | `J6.4` | GND | 155, 440 | GND | logic |
| `groveXiao` | `J7.1` | D8 | 74, 493 | D8 | - |
| `groveXiao` | `J7.2` | D9 | 101, 493 | D9 | - |
| `groveXiao` | `J7.3` | 3V3 | 128, 493 | 3V3 | - |
| `groveXiao` | `J7.4` | GND | 155, 493 | GND | logic |
| `groveXiao` | `J8.1` | D9 | 74, 546 | D9 | - |
| `groveXiao` | `J8.2` | D10 | 101, 546 | D10 | - |
| `groveXiao` | `J8.3` | 3V3 | 128, 546 | 3V3 | - |
| `groveXiao` | `J8.4` | GND | 155, 546 | GND | logic |
| `groveXiao` | `J9.1` | BAT+ | 74, 599 | BAT+ | - |
| `groveXiao` | `J9.2` | GND | 101, 599 | GND | logic |
| `xiaoExpansion` | `XIAO.L.1` | D0 | 74, 69 | D0 | - |
| `xiaoExpansion` | `XIAO.L.2` | D1 | 101, 69 | D1 | - |
| `xiaoExpansion` | `XIAO.L.3` | D2 | 128, 69 | D2 | - |
| `xiaoExpansion` | `XIAO.L.4` | D3 | 155, 69 | D3 | - |
| `xiaoExpansion` | `XIAO.L.5` | D4 | 182, 69 | D4 | - |
| `xiaoExpansion` | `XIAO.L.6` | D5 | 209, 69 | D5 | - |
| `xiaoExpansion` | `XIAO.L.7` | D6 | 236, 69 | D6 | - |
| `xiaoExpansion` | `XIAO.R.1` | VBUS | 74, 122 | VBUS | - |
| `xiaoExpansion` | `XIAO.R.2` | GND | 101, 122 | GND | logic |
| `xiaoExpansion` | `XIAO.R.3` | 3V3 | 128, 122 | 3V3 | - |
| `xiaoExpansion` | `XIAO.R.4` | D10 | 155, 122 | D10 | - |
| `xiaoExpansion` | `XIAO.R.5` | D9 | 182, 122 | D9 | - |
| `xiaoExpansion` | `XIAO.R.6` | D8 | 209, 122 | D8 | - |
| `xiaoExpansion` | `XIAO.R.7` | D7 | 236, 122 | D7 | - |
| `xiaoExpansion` | `J2.1` | BAT+ | 74, 175 | BAT+ | - |
| `xiaoExpansion` | `J2.2` | GND | 101, 175 | GND | logic |
| `xiaoExpansion` | `J10.1` | D0 | 74, 228 | D0 | - |
| `xiaoExpansion` | `J10.2` | D1 | 101, 228 | D1 | - |
| `xiaoExpansion` | `J10.3` | D2 | 128, 228 | D2 | - |
| `xiaoExpansion` | `J10.4` | D3 | 155, 228 | D3 | - |
| `xiaoExpansion` | `J10.5` | D4 | 182, 228 | D4 | - |
| `xiaoExpansion` | `J10.6` | D5 | 209, 228 | D5 | - |
| `xiaoExpansion` | `J10.7` | D6 | 236, 228 | D6 | - |
| `xiaoExpansion` | `J11.1` | VBUS | 74, 281 | VBUS | - |
| `xiaoExpansion` | `J11.2` | GND | 101, 281 | GND | logic |
| `xiaoExpansion` | `J11.3` | 3V3 | 128, 281 | 3V3 | - |
| `xiaoExpansion` | `J11.4` | D10 | 155, 281 | D10 | - |
| `xiaoExpansion` | `J11.5` | D9 | 182, 281 | D9 | - |
| `xiaoExpansion` | `J11.6` | D8 | 209, 281 | D8 | - |
| `xiaoExpansion` | `J11.7` | D7 | 236, 281 | D7 | - |
| `xiaoExpansion` | `J1.1` | D5 | 74, 334 | D5 | - |
| `xiaoExpansion` | `J1.2` | D4 | 101, 334 | D4 | - |
| `xiaoExpansion` | `J1.3` | 3V3 | 128, 334 | 3V3 | - |
| `xiaoExpansion` | `J1.4` | GND | 155, 334 | GND | logic |
| `xiaoExpansion` | `J4.1` | D5 | 74, 387 | D5 | - |
| `xiaoExpansion` | `J4.2` | D4 | 101, 387 | D4 | - |
| `xiaoExpansion` | `J4.3` | 3V3 | 128, 387 | 3V3 | - |
| `xiaoExpansion` | `J4.4` | GND | 155, 387 | GND | logic |
| `xiaoExpansion` | `J5.1` | D0 | 74, 440 | D0 | - |
| `xiaoExpansion` | `J5.3` | 3V3 | 128, 440 | 3V3 | - |
| `xiaoExpansion` | `J5.4` | GND | 155, 440 | GND | logic |
| `xiaoExpansion` | `J6.1` | D7 | 74, 493 | D7 | - |
| `xiaoExpansion` | `J6.2` | D6 | 101, 493 | D6 | - |
| `xiaoExpansion` | `J6.3` | 3V3 | 128, 493 | 3V3 | - |
| `xiaoExpansion` | `J6.4` | GND | 155, 493 | GND | logic |
| `xiaoExpansion` | `J7.1` | SWCLK | 74, 546 | SWCLK | - |
| `xiaoExpansion` | `J7.2` | SWDIO | 101, 546 | SWDIO | - |
| `xiaoExpansion` | `J7.3` | 3V3 | 128, 546 | 3V3 | - |
| `xiaoExpansion` | `J7.4` | GND | 155, 546 | GND | logic |
| `xiaoExpansion` | `J7.5` | GND | 182, 546 | GND | logic |
| `xiaoExpansion` | `J7.6` | BOOST | 209, 546 | BOOST | - |
| `xiaoExpansion` | `J7.7` | D6 | 236, 546 | D6 | - |
| `xiaoExpansion` | `J7.8` | D7 | 263, 546 | D7 | - |
| `max17048` | `VIN` | VIN | 74, 69 | VIN | - |
| `max17048` | `BAT` | BAT | 101, 69 | BAT | - |
| `max17048` | `GND` | GND | 128, 69 | GND | logic |
| `max17048` | `SCL` | SCL | 155, 69 | SCL | - |
| `max17048` | `SDA` | SDA | 182, 69 | SDA | - |
| `max17048` | `INT` | INT | 209, 69 | INT | - |
| `max17048` | `QStart` | QStart | 236, 69 | QStart | - |
| `max17048` | `QT1.1` | GND | 74, 122 | GND · JST SH, 1.0 mm | logic |
| `max17048` | `QT1.2` | VIN | 101, 122 | VIN · JST SH, 1.0 mm | - |
| `max17048` | `QT1.3` | SDA | 128, 122 | SDA · JST SH, 1.0 mm | - |
| `max17048` | `QT1.4` | SCL | 155, 122 | SCL · JST SH, 1.0 mm | - |
| `max17048` | `QT2.1` | GND | 74, 175 | GND · JST SH, 1.0 mm | logic |
| `max17048` | `QT2.2` | VIN | 101, 175 | VIN · JST SH, 1.0 mm | - |
| `max17048` | `QT2.3` | SDA | 128, 175 | SDA · JST SH, 1.0 mm | - |
| `max17048` | `QT2.4` | SCL | 155, 175 | SCL · JST SH, 1.0 mm | - |
| `max17048` | `BAT1.1` | BAT | 74, 228 | BAT · JST type, 2.0 mm | - |
| `max17048` | `BAT1.2` | GND | 101, 228 | GND · JST type, 2.0 mm | logic |
| `max17048` | `BAT2.1` | BAT | 74, 281 | BAT · JST type, 2.0 mm | - |
| `max17048` | `BAT2.2` | GND | 101, 281 | GND · JST type, 2.0 mm | logic |
| `pca9548` | `VIN` | VIN | 74, 69 | VIN | - |
| `pca9548` | `GND` | GND | 101, 69 | GND | logic |
| `pca9548` | `SDA` | SDA | 128, 69 | SDA | - |
| `pca9548` | `SCL` | SCL | 155, 69 | SCL | - |
| `pca9548` | `RST` | RST | 182, 69 | RST | - |
| `pca9548` | `IN.1` | GND | 74, 122 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `IN.2` | VIN | 101, 122 | VIN · JST SH, 1.0 mm | - |
| `pca9548` | `IN.3` | SDA | 128, 122 | SDA · JST SH, 1.0 mm | - |
| `pca9548` | `IN.4` | SCL | 155, 122 | SCL · JST SH, 1.0 mm | - |
| `pca9548` | `QT0.1` | GND | 74, 175 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `QT0.2` | VQ | 101, 175 | VQ · JST SH, 1.0 mm | - |
| `pca9548` | `QT0.3` | SD0 | 128, 175 | SD0 · JST SH, 1.0 mm | - |
| `pca9548` | `QT0.4` | SC0 | 155, 175 | SC0 · JST SH, 1.0 mm | - |
| `pca9548` | `QT1.1` | GND | 74, 228 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `QT1.2` | VQ | 101, 228 | VQ · JST SH, 1.0 mm | - |
| `pca9548` | `QT1.3` | SD1 | 128, 228 | SD1 · JST SH, 1.0 mm | - |
| `pca9548` | `QT1.4` | SC1 | 155, 228 | SC1 · JST SH, 1.0 mm | - |
| `pca9548` | `QT2.1` | GND | 74, 281 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `QT2.2` | VQ | 101, 281 | VQ · JST SH, 1.0 mm | - |
| `pca9548` | `QT2.3` | SD2 | 128, 281 | SD2 · JST SH, 1.0 mm | - |
| `pca9548` | `QT2.4` | SC2 | 155, 281 | SC2 · JST SH, 1.0 mm | - |
| `pca9548` | `QT3.1` | GND | 74, 334 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `QT3.2` | VQ | 101, 334 | VQ · JST SH, 1.0 mm | - |
| `pca9548` | `QT3.3` | SD3 | 128, 334 | SD3 · JST SH, 1.0 mm | - |
| `pca9548` | `QT3.4` | SC3 | 155, 334 | SC3 · JST SH, 1.0 mm | - |
| `pca9548` | `QT4.1` | GND | 74, 387 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `QT4.2` | VQ | 101, 387 | VQ · JST SH, 1.0 mm | - |
| `pca9548` | `QT4.3` | SD4 | 128, 387 | SD4 · JST SH, 1.0 mm | - |
| `pca9548` | `QT4.4` | SC4 | 155, 387 | SC4 · JST SH, 1.0 mm | - |
| `pca9548` | `QT5.1` | GND | 74, 440 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `QT5.2` | VQ | 101, 440 | VQ · JST SH, 1.0 mm | - |
| `pca9548` | `QT5.3` | SD5 | 128, 440 | SD5 · JST SH, 1.0 mm | - |
| `pca9548` | `QT5.4` | SC5 | 155, 440 | SC5 · JST SH, 1.0 mm | - |
| `pca9548` | `QT6.1` | GND | 74, 493 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `QT6.2` | VQ | 101, 493 | VQ · JST SH, 1.0 mm | - |
| `pca9548` | `QT6.3` | SD6 | 128, 493 | SD6 · JST SH, 1.0 mm | - |
| `pca9548` | `QT6.4` | SC6 | 155, 493 | SC6 · JST SH, 1.0 mm | - |
| `pca9548` | `QT7.1` | GND | 74, 546 | GND · JST SH, 1.0 mm | logic |
| `pca9548` | `QT7.2` | VQ | 101, 546 | VQ · JST SH, 1.0 mm | - |
| `pca9548` | `QT7.3` | SD7 | 128, 546 | SD7 · JST SH, 1.0 mm | - |
| `pca9548` | `QT7.4` | SC7 | 155, 546 | SC7 · JST SH, 1.0 mm | - |
| `sbcBuck02` | `VIN` | VIN | 74, 69 | VIN | - |
| `sbcBuck02` | `GND` | GND | 101, 69 | GND | logic |
| `sbcBuck02` | `OUT` | OUT | 128, 69 | OUT (source) | - |
| `zy12pdg` | `TRIG` | TRIG | 74, 69 | TRIG | - |
| `zy12pdg` | `CC2` | CC2 | 101, 69 | CC2 | - |
| `zy12pdg` | `CC1` | CC1 | 128, 69 | CC1 | - |
| `zy12pdg` | `GND` | GND | 155, 69 | GND | logic |
| `zy12pdg` | `VBUS` | VBUS | 182, 69 | VBUS | - |
| `zy12pdn` | `USB` | USB | 74, 69 | USB | - |
| `zy12pdn` | `OUT+` | OUT+ | 101, 69 | OUT+ | - |
| `zy12pdn` | `GND` | GND | 128, 69 | GND | logic |
| `qtCable` | `A.1` | GND | 12, 49 | GND · JST SH, 1.0 mm | - |
| `qtCable` | `A.2` | VIN | 12, 73 | VIN · JST SH, 1.0 mm | - |
| `qtCable` | `A.3` | SDA | 12, 97 | SDA · JST SH, 1.0 mm | - |
| `qtCable` | `A.4` | SCL | 12, 121 | SCL · JST SH, 1.0 mm | - |
| `qtCable` | `B.1` | GND | 248, 49 | GND · JST SH, 1.0 mm | - |
| `qtCable` | `B.2` | VIN | 248, 73 | VIN · JST SH, 1.0 mm | - |
| `qtCable` | `B.3` | SDA | 248, 97 | SDA · JST SH, 1.0 mm | - |
| `qtCable` | `B.4` | SCL | 248, 121 | SCL · JST SH, 1.0 mm | - |
| `qtMale` | `A.1` | GND | 12, 49 | GND · JST SH, 1.0 mm | - |
| `qtMale` | `A.2` | VIN | 12, 73 | VIN · JST SH, 1.0 mm | - |
| `qtMale` | `A.3` | SDA | 12, 97 | SDA · JST SH, 1.0 mm | - |
| `qtMale` | `A.4` | SCL | 12, 121 | SCL · JST SH, 1.0 mm | - |
| `qtMale` | `B.1` | GND | 248, 49 | GND | - |
| `qtMale` | `B.2` | VIN | 248, 73 | VIN | - |
| `qtMale` | `B.3` | SDA | 248, 97 | SDA | - |
| `qtMale` | `B.4` | SCL | 248, 121 | SCL | - |
| `debugMale` | `A.1` | CLK/TX | 12, 49 | CLK/TX · JST SH, 1.0 mm | - |
| `debugMale` | `A.2` | GND | 12, 73 | GND · JST SH, 1.0 mm | - |
| `debugMale` | `A.3` | DIO/RX | 12, 97 | DIO/RX · JST SH, 1.0 mm | - |
| `debugMale` | `B.1` | CLK/TX | 248, 49 | CLK/TX | - |
| `debugMale` | `B.2` | GND | 248, 73 | GND | - |
| `debugMale` | `B.3` | DIO/RX | 248, 97 | DIO/RX | - |
| `debugFemale` | `A.1` | CLK/TX | 12, 49 | CLK/TX · JST SH, 1.0 mm | - |
| `debugFemale` | `A.2` | GND | 12, 73 | GND · JST SH, 1.0 mm | - |
| `debugFemale` | `A.3` | DIO/RX | 12, 97 | DIO/RX · JST SH, 1.0 mm | - |
| `debugFemale` | `B.1` | CLK/TX | 248, 49 | CLK/TX | - |
| `debugFemale` | `B.2` | GND | 248, 73 | GND | - |
| `debugFemale` | `B.3` | DIO/RX | 248, 97 | DIO/RX | - |
| `litze4` | `A.1` | Black | 12, 49 | Black | - |
| `litze4` | `A.2` | Green | 12, 73 | Green | - |
| `litze4` | `A.3` | Red | 12, 97 | Red | - |
| `litze4` | `A.4` | Blue | 12, 121 | Blue | - |
| `litze4` | `B.1` | Black | 248, 49 | Black | - |
| `litze4` | `B.2` | Green | 248, 73 | Green | - |
| `litze4` | `B.3` | Red | 248, 97 | Red | - |
| `litze4` | `B.4` | Blue | 248, 121 | Blue | - |
| `delock83043` | `A.1` | USB | 12, 49 | USB | - |
| `delock83043` | `B.1` | USB | 248, 49 | USB | - |
| `dfr0095` | `GND` | GND | 74, 69 | GND · JST type, 2.0 mm | logic |
| `dfr0095` | `VCC` | VCC | 101, 69 | VCC · JST type, 2.0 mm | - |
| `dfr0095` | `D` | D | 128, 69 | D · JST type, 2.0 mm | - |
| `neoPixel24` | `5V` | 5V | 206, 45 | Supply | - |
| `neoPixel24` | `GND` | GND | 206, 367 | Return | logic |
| `neoPixel24` | `DIN` | DIN | 45, 206 | Data input | - |
| `neoPixel24` | `DOUT` | DOUT | 367, 206 | Data output | - |
| `bh18650w` | `cell+` | cell+ | 330, 60 | Positive cell contact | - |
| `bh18650w` | `cell-` | cell- | 55, 60 | Negative cell contact | - |
| `bh18650w` | `+` | + | 390, 34 | Positive lead | - |
| `bh18650w` | `-` | - | 390, 86 | Negative lead | - |
| `miniFuse3A` | `1` | 1 | 18, 89 | Blade | - |
| `miniFuse3A` | `2` | 2 | 66, 89 | Blade | - |
| `penglin` | `1a` | 1a | 8, 65 | Lower pin end | - |
| `penglin` | `1b` | 1b | 8, 8 | Upper pin end | - |
| `penglin` | `2a` | 2a | 24, 65 | Lower pin end | - |
| `penglin` | `2b` | 2b | 24, 8 | Upper pin end | - |
| `penglin` | `3a` | 3a | 40, 65 | Lower pin end | - |
| `penglin` | `3b` | 3b | 40, 8 | Upper pin end | - |
| `penglin` | `4a` | 4a | 56, 65 | Lower pin end | - |
| `penglin` | `4b` | 4b | 56, 8 | Upper pin end | - |
| `penglin` | `5a` | 5a | 72, 65 | Lower pin end | - |
| `penglin` | `5b` | 5b | 72, 8 | Upper pin end | - |
| `penglin` | `6a` | 6a | 88, 65 | Lower pin end | - |
| `penglin` | `6b` | 6b | 88, 8 | Upper pin end | - |
| `penglin` | `7a` | 7a | 104, 65 | Lower pin end | - |
| `penglin` | `7b` | 7b | 104, 8 | Upper pin end | - |
| `penglin` | `8a` | 8a | 120, 65 | Lower pin end | - |
| `penglin` | `8b` | 8b | 120, 8 | Upper pin end | - |
| `penglin` | `9a` | 9a | 136, 65 | Lower pin end | - |
| `penglin` | `9b` | 9b | 136, 8 | Upper pin end | - |
| `penglin` | `10a` | 10a | 152, 65 | Lower pin end | - |
| `penglin` | `10b` | 10b | 152, 8 | Upper pin end | - |
| `penglin` | `11a` | 11a | 168, 65 | Lower pin end | - |
| `penglin` | `11b` | 11b | 168, 8 | Upper pin end | - |
| `penglin` | `12a` | 12a | 184, 65 | Lower pin end | - |
| `penglin` | `12b` | 12b | 184, 8 | Upper pin end | - |
| `penglin` | `13a` | 13a | 200, 65 | Lower pin end | - |
| `penglin` | `13b` | 13b | 200, 8 | Upper pin end | - |
| `penglin` | `14a` | 14a | 216, 65 | Lower pin end | - |
| `penglin` | `14b` | 14b | 216, 8 | Upper pin end | - |
| `penglin` | `15a` | 15a | 232, 65 | Lower pin end | - |
| `penglin` | `15b` | 15b | 232, 8 | Upper pin end | - |
| `penglin` | `16a` | 16a | 248, 65 | Lower pin end | - |
| `penglin` | `16b` | 16b | 248, 8 | Upper pin end | - |
| `penglin` | `17a` | 17a | 264, 65 | Lower pin end | - |
| `penglin` | `17b` | 17b | 264, 8 | Upper pin end | - |
| `penglin` | `18a` | 18a | 280, 65 | Lower pin end | - |
| `penglin` | `18b` | 18b | 280, 8 | Upper pin end | - |
| `penglin` | `19a` | 19a | 296, 65 | Lower pin end | - |
| `penglin` | `19b` | 19b | 296, 8 | Upper pin end | - |
| `penglin` | `20a` | 20a | 312, 65 | Lower pin end | - |
| `penglin` | `20b` | 20b | 312, 8 | Upper pin end | - |
| `penglin` | `21a` | 21a | 328, 65 | Lower pin end | - |
| `penglin` | `21b` | 21b | 328, 8 | Upper pin end | - |
| `penglin` | `22a` | 22a | 344, 65 | Lower pin end | - |
| `penglin` | `22b` | 22b | 344, 8 | Upper pin end | - |
| `penglin` | `23a` | 23a | 360, 65 | Lower pin end | - |
| `penglin` | `23b` | 23b | 360, 8 | Upper pin end | - |
| `penglin` | `24a` | 24a | 376, 65 | Lower pin end | - |
| `penglin` | `24b` | 24b | 376, 8 | Upper pin end | - |
| `penglin` | `25a` | 25a | 392, 65 | Lower pin end | - |
| `penglin` | `25b` | 25b | 392, 8 | Upper pin end | - |
| `penglin` | `26a` | 26a | 408, 65 | Lower pin end | - |
| `penglin` | `26b` | 26b | 408, 8 | Upper pin end | - |
| `penglin` | `27a` | 27a | 424, 65 | Lower pin end | - |
| `penglin` | `27b` | 27b | 424, 8 | Upper pin end | - |
| `penglin` | `28a` | 28a | 440, 65 | Lower pin end | - |
| `penglin` | `28b` | 28b | 440, 8 | Upper pin end | - |
| `penglin` | `29a` | 29a | 456, 65 | Lower pin end | - |
| `penglin` | `29b` | 29b | 456, 8 | Upper pin end | - |
| `penglin` | `30a` | 30a | 472, 65 | Lower pin end | - |
| `penglin` | `30b` | 30b | 472, 8 | Upper pin end | - |
| `penglin` | `31a` | 31a | 488, 65 | Lower pin end | - |
| `penglin` | `31b` | 31b | 488, 8 | Upper pin end | - |
| `penglin` | `32a` | 32a | 504, 65 | Lower pin end | - |
| `penglin` | `32b` | 32b | 504, 8 | Upper pin end | - |
| `penglin` | `33a` | 33a | 520, 65 | Lower pin end | - |
| `penglin` | `33b` | 33b | 520, 8 | Upper pin end | - |
| `penglin` | `34a` | 34a | 536, 65 | Lower pin end | - |
| `penglin` | `34b` | 34b | 536, 8 | Upper pin end | - |
| `penglin` | `35a` | 35a | 552, 65 | Lower pin end | - |
| `penglin` | `35b` | 35b | 552, 8 | Upper pin end | - |
| `penglin` | `36a` | 36a | 568, 65 | Lower pin end | - |
| `penglin` | `36b` | 36b | 568, 8 | Upper pin end | - |
| `penglin` | `37a` | 37a | 584, 65 | Lower pin end | - |
| `penglin` | `37b` | 37b | 584, 8 | Upper pin end | - |
| `penglin` | `38a` | 38a | 600, 65 | Lower pin end | - |
| `penglin` | `38b` | 38b | 600, 8 | Upper pin end | - |
| `penglin` | `39a` | 39a | 616, 65 | Lower pin end | - |
| `penglin` | `39b` | 39b | 616, 8 | Upper pin end | - |
| `penglin` | `40a` | 40a | 632, 65 | Lower pin end | - |
| `penglin` | `40b` | 40b | 632, 8 | Upper pin end | - |

### Instrument control IDs

| Type | Control ID | Target | Allowed value strings |
| --- | --- | --- | --- |
| `meter` | `display` | LCD · expected reading | Free text |
| `meter` | `hold` | Hold / Light | Free text |
| `meter` | `duty` | Hz / Duty | Free text |
| `meter` | `rel` | Rel / USB | Free text |
| `meter` | `max` | Max / Min | Free text |
| `meter` | `range` | Range | `auto`, `600 mV`, `6 V`, `60 V`, `600 V`, `600 Ω`, `6 kΩ`, `60 kΩ`, `600 kΩ`, `6 MΩ`, `60 MΩ`, `40 nF`, `400 nF`, `4 µF`, `40 µF`, `400 µF`, `1000 µF`, `600 µA`, `6000 µA`, `60 mA`, `600 mA`, `6 A`, `10 A` |
| `meter` | `select` | Select | Free text |
| `meter` | `dial` | Function selector | `off`, `ac`, `dc`, `temp`, `ohms`, `cap`, `continuity`, `hz`, `uA`, `mA`, `10A`, `bottomOff` |
| `meter` | `10A` | 10A current input | `plugged`, `empty` |
| `meter` | `mA` | µA / mA current input | `plugged`, `empty` |
| `meter` | `COM` | COM · black lead | `plugged`, `empty` |
| `meter` | `VΩ` | VΩHz · red lead | `plugged`, `empty` |
| `meter` | `dial.off` | Selector · OFF | Free text |
| `meter` | `dial.ac` | Selector · V∿ | Free text |
| `meter` | `dial.dc` | Selector · V⎓ | Free text |
| `meter` | `dial.temp` | Selector · TEMP | Free text |
| `meter` | `dial.ohms` | Selector · Ω | Free text |
| `meter` | `dial.cap` | Selector · ⊣⊢ | Free text |
| `meter` | `dial.continuity` | Selector · •))) ▷│ | Free text |
| `meter` | `dial.hz` | Selector · Hz / Duty | Free text |
| `meter` | `dial.uA` | Selector · µA | Free text |
| `meter` | `dial.mA` | Selector · mA | Free text |
| `meter` | `dial.10A` | Selector · 10A | Free text |
| `meter` | `dial.bottomOff` | Selector · OFF | Free text |
| `scope` | `screen` | Touchscreen · expected trace | `none`, `square` |
| `scope` | `multi1` | Multipurpose 1 · Intensity | Free text |
| `scope` | `multi2` | Multipurpose 2 | Free text |
| `scope` | `measure` | Measure | Free text |
| `scope` | `cursor` | Cursor | Free text |
| `scope` | `analyse` | Analyse | Free text |
| `scope` | `single` | SINGLE | Free text |
| `scope` | `auto` | AUTO | Free text |
| `scope` | `runStop` | RUN / STOP | `stopped`, `running`, `armed` |
| `scope` | `default` | DEFAULT | Free text |
| `scope` | `clear` | CLEAR | Free text |
| `scope` | `lock` | Touch Lock | Free text |
| `scope` | `quick` | Quick | Free text |
| `scope` | `verticalPosition` | Vertical POSITION | Free text |
| `scope` | `verticalScale` | Vertical SCALE | Free text |
| `scope` | `math` | Math | Free text |
| `scope` | `ref` | Ref | Free text |
| `scope` | `horizontalPosition` | Horizontal POSITION | Free text |
| `scope` | `timebase` | Horizontal SCALE · time/div | Free text |
| `scope` | `menu` | Horizontal Menu | Free text |
| `scope` | `navigate` | Navigate | Free text |
| `scope` | `left` | Navigate left | Free text |
| `scope` | `stop` | Navigation stop | Free text |
| `scope` | `right` | Navigate right | Free text |
| `scope` | `trigger` | Trigger · Source | `CH1`, `CH2`, `CH3`, `CH4` |
| `scope` | `level` | Trigger LEVEL | Free text |
| `scope` | `slope` | Slope · Edge trigger | `rising`, `falling`, `either` |
| `scope` | `force` | Force | Free text |
| `scope` | `power` | Power | Free text |
| `scope` | `COMP` | Compensation signal output | Free text |
| `scope` | `GND` | Compensation ground | Free text |
| `scope` | `CH1` | CH1 BNC input | Free text |
| `scope` | `channel1` | CH1 channel key | `on`, `off` |
| `scope` | `ratio1` | CH1 status → Probe → Attenuation | `1X`, `10X` |
| `scope` | `scale1` | CH1 · Vertical SCALE | Free text |
| `scope` | `CH2` | CH2 BNC input | Free text |
| `scope` | `channel2` | CH2 channel key | `on`, `off` |
| `scope` | `ratio2` | CH2 status → Probe → Attenuation | `1X`, `10X` |
| `scope` | `scale2` | CH2 · Vertical SCALE | Free text |
| `scope` | `CH3` | CH3 BNC input | Free text |
| `scope` | `channel3` | CH3 channel key | `on`, `off` |
| `scope` | `ratio3` | CH3 status → Probe → Attenuation | `1X`, `10X` |
| `scope` | `scale3` | CH3 · Vertical SCALE | Free text |
| `scope` | `CH4` | CH4 BNC input | Free text |
| `scope` | `channel4` | CH4 channel key | `on`, `off` |
| `scope` | `ratio4` | CH4 status → Probe → Attenuation | `1X`, `10X` |
| `scope` | `scale4` | CH4 · Vertical SCALE | Free text |
| `probe` | `BNC` | BNC plug | Free text |
| `probe` | `tip` | Probe tip | Free text |
| `probe` | `clip` | Ground clip | Free text |
| `probe` | `ratio` | Physical attenuation switch | `1X`, `10X` |

### Electrical rules

Returned by `POST /api/diagnostics` and shown under Electrical check. Severity can change with the case, as the text says. Highest certainty is what the rule can reach when every link involved is electrically verified.

| Code | Severity | Highest certainty | Finds | Source |
| --- | --- | --- | --- | --- |
| `mount-misaligned` | error | certain | A mounted part does not line up with its holes | - |
| `hole-conflict` | error | certain | Two leads use one breadboard hole | - |
| `blocked-hole` | error | certain | A lead uses a hole covered by the controller board or its plug | - |
| `not-on-board` | error | drawn | A required part is not on the breadboard | - |
| `inserted-pin` | error | certain | A wire ends on a pin that is already inserted | - |
| `connector-fit` | risk | drawn | A wire goes to a hole, pad, JST or FPC connector and its end is not stated | - |
| `headers-missing` | risk | drawn | A board that comes without soldered headers is plugged in and nobody recorded that they were soldered | - |
| `antenna-near` | note | drawn | A part stands in the free space recommended around a controller antenna | [antenna-near reference](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32c6/pcb-layout-design.html) |
| `connector-gender` | error | certain | A Dupont end does not fit its contact | - |
| `housing-split` | error | certain | The ends of a cable that sit in one housing are drawn on pins that are not side by side | - |
| `cord-overlap` | error | certain | Two pieces of one cut cable hold the same stretch of a conductor | - |
| `cut-end-insulated` | error | certain | A wire or lead goes to a cut conductor end that is not stripped yet | - |
| `barrel-mismatch` | error | certain | Barrel plug and jack differ or a single wire uses a barrel contact | - |
| `ribbon-mismatch` | error | certain | A flat FPC cable or board-to-board plug goes to a socket of another kind, or a single wire uses such a connector | - |
| `ribbon-supply` | risk | unknown | The socket puts a voltage on a ribbon line outside the documented range of the module | - |
| `usb-plug` | error | certain | A USB plug does not fit the port of a controller board | [usb-plug reference](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `joint-missing` | risk | drawn | A lead or wire is in a hole of a soldered board without a joint | - |
| `solder-short` | error | certain | Two nets that the intended circuit keeps apart are joined on a soldered board | - |
| `bridge-gap` | error | drawn | A solder bridge is drawn between holes that are not neighbours | - |
| `bare-contact` | risk | drawn | A bare wire crosses copper or another bare wire of a different net | - |
| `pin-spacing` | error | drawn | The pins of a part do not match the 2.54 mm holes of the soldered board | - |
| `no-pad` | error | drawn | A lead, wire or joint uses a hole whose copper was cut or drilled away | - |
| `no-copper` | error | drawn | A solder bridge lies on the side of the board without copper | - |
| `mounting-hole` | risk | drawn | A part or a link covers a mounting hole of the board | - |
| `cut-unchecked` | risk | certain | A recorded cut is not verified, so the strip still counts as joined | - |
| `required-net-open` | error | drawn | Contacts that must be connected are not | - |
| `required-net-swapped` | error | drawn | Two required connections are exchanged | - |
| `rail-short` | error | certain | Contacts with different supply voltages share a net | - |
| `gpio-overvoltage` | error | certain | More than 3.3 V on a controller GPIO | - |
| `signal-level` | risk | drawn | An output or pull-up of a part can follow a supply above 3.3 V and reaches a controller GPIO | - |
| `isolation-bypass` | error | certain | The isolated RS485 side is joined to logic, earth or PC ground | - |
| `multiple-sources` | error | certain | Two sources feed one net | - |
| `supply-range` | error | certain | A supply input gets a voltage outside its documented range | - |
| `supply-unknown` | unknown | unknown | A supply input is wired but its voltage is not in the data | - |
| `output-conflict` | error | certain | Two outputs drive one net | - |
| `power-budget` | error | certain | The documented currents on a supply add up to more than it can give | - |
| `power-unknown` | unknown | unknown | A supply has a documented limit, but a part on it has no recorded current | - |
| `battery-reversed` | error | drawn | A battery is drawn or recorded with + and - swapped against its charger | - |
| `battery-polarity` | unknown | unknown | Nobody checked the plug polarity of a battery against its charger | - |
| `battery-facts` | unknown | unknown | Chemistry, cells or charge current of a battery on a charger are not recorded | - |
| `battery-chemistry` | error | unknown | A charger is not made for the chemistry or number of cells of its battery | - |
| `battery-charge-voltage` | error | unknown | A charger ends above the charge voltage of its battery | - |
| `battery-charge-current` | risk | unknown | A charger can give more current than its battery takes | - |
| `battery-discharge` | risk | unknown | On battery a converter gives less than its rating, because of the battery's current limit | - |
| `usb-power-state` | risk | drawn | USB is marked on while the diagram requires power off | - |
| `esp-inputs` | error | certain | The board has more than one active power input | [esp-inputs reference](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `esp-second-supply` | risk | certain | Another supply is wired to a supply pin while the USB cable is attached. Error when USB is on | [esp-second-supply reference](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `supply-direction` | risk | certain | A supply contact is used against the direction its maker states, or while it has no voltage | - |
| `usb-charge-only` | note | drawn | A USB cable without data lines is attached to a controller | - |
| `gpio-joined` | risk | unknown | Two GPIOs are joined. Firmware decides whether both drive | [gpio-joined reference](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/peripherals/gpio.html) |
| `gpio-shared` | error | certain | One GPIO has two jobs that exclude each other, for example a camera line and a pump control | - |
| `gpio-onboard` | note | drawn | A GPIO also serves an LED or button of the controller board | - |
| `strap-low` | risk | certain | A pin that selects the boot mode is pulled low at reset. Which one matters depends on the chip | [strap-low reference](https://docs.espressif.com/projects/esptool/en/latest/esp32c3/advanced-topics/boot-mode-selection.html) |
| `strap-load` | risk | unknown | A pin that selects the boot mode is wired to another part | [strap-load reference](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `native-usb` | risk | unknown | A native USB pin is used. It belongs to USB-JTAG until firmware changes them | [native-usb reference](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/peripherals/gpio.html) |
| `nc-pad` | risk | drawn | A pad that the module maker marks as not connected is wired | [nc-pad reference](https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf) |
| `protection-reversed` | error | certain | A diode or unidirectional TVS conducts in normal operation, or blocks the supply it feeds | [protection-reversed reference](https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf) |
| `rating-exceeded` | error | certain | The voltage across a diode, TVS or fuse is above its entered rating | - |
| `rating-unknown` | unknown | unknown | A connected diode, TVS or fuse has no entered rating | - |
| `address-conflict` | error | certain | Two parts on one I²C or RS485 bus have the same address | - |
| `address-unknown` | unknown | unknown | Two parts on one bus share the address from the factory and nobody recorded another one | - |
| `baud-mismatch` | error | certain | Two RS485 devices on one bus have different recorded baud rates | - |
| `baud-unknown` | unknown | unknown | Two RS485 devices on one bus differ in baud rate unless somebody changed the factory setting | - |
| `pullup-strong` | risk | drawn | The pull-ups of all parts on an I²C bus together are stronger than the 3 mA that a standard output can sink | [pullup-strong reference](https://www.nxp.com/docs/en/user-guide/UM10204.pdf) |
| `pullup-unknown` | unknown | unknown | No pull-up is recorded on an I²C bus | [pullup-unknown reference](https://www.nxp.com/docs/en/user-guide/UM10204.pdf) |
| `factory-jumper` | risk | unknown | A contact is wired against a jumper that is closed when the board is delivered | - |
| `logic-supply` | error | certain | DFR0845 logic runs above 3.3 V with 3.3 V UART pins | [logic-supply reference](https://wiki.dfrobot.com/dfr0845/) |
| `uart-swapped` | risk | unknown | DFR0845 T is on U0RXD or R is on U0TXD. Firmware can move UART pins | [uart-swapped reference](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `uart-direction` | unknown | unknown | Firmware must send on the GPIO at T and receive on the GPIO at R | [uart-direction reference](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/peripherals/gpio.html) |
| `bus-swapped` | error | certain | RS485 A of one part meets B of another | [bus-swapped reference](https://wiki.dfrobot.com/dfr0845/) |
| `bus-short` | error | certain | RS485 A and B of one part are joined | [bus-short reference](https://wiki.dfrobot.com/dfr0845/) |
| `bus-open` | risk | drawn | Only one of the two RS485 lines is connected | - |
| `bus-reference` | risk | drawn | Sensor and transceiver have no common ground on the bus side | [bus-reference reference](https://wiki.dfrobot.com/dfr0845/) |
| `sensor-supply` | risk | drawn | A sensor is on the bus without a drawn supply | [sensor-supply reference](https://wiki.dfrobot.com/sen0601/) |
| `sensor-ground` | error | certain | Sensor ground is on the logic side of the isolated transceiver | [sensor-ground reference](https://wiki.dfrobot.com/dfr0845/) |
| `dual-feed` | note | certain | External and internal 12 V feed the same DFR0845 rail through its diode | [dual-feed reference](https://wiki.dfrobot.com/dfr0845/) |
| `termination-unknown` | unknown | unknown | Position of the 120 Ω switch is not stored | [termination-unknown reference](https://wiki.dfrobot.com/dfr0845/) |
| `pump-supply` | error | certain | DFR0523 supply is outside 5 to 6 V | [pump-supply reference](https://wiki.dfrobot.com/dfr0523/) |
| `pump-path` | error | certain | Pump or load current runs through a breadboard, jumper or the controller | - |
| `control-floating` | risk | drawn | A driver input on a GPIO has no pull-down, so its level at reset is open | - |
| `control-open` | risk | drawn | A supplied driver has no drawn control signal or pull-down | - |
| `pulldown-unknown` | unknown | unknown | Resistance of the control pull-down is not recorded | - |
| `control-reference` | risk | drawn | Driver and controller have no common ground | - |
| `load-rating` | unknown | unknown | Current ratings of supply, wiring and load are not in the data | - |
| `clip-open` | risk | drawn | A probe ground clip has no ground path | - |
| `clip-ground` | risk | certain | A probe ground clip is on a contact that is not a safe ground | - |
| `compensation-short` | error | certain | The scope compensation output is joined to earth | - |
| `meter-powered` | error | drawn | Resistance or continuity test with power on | - |
| `meter-power-elsewhere` | risk | drawn | Resistance or continuity test while power is on, with no drawn path from the probes to a supply | - |
| `meter-sockets` | error | drawn | Meter mode and the sockets of its drawn leads do not match | - |
| `meter-short` | error | certain | A current input is connected between two different voltages | - |
| `meter-current` | risk | unknown | A current test needs a rated input in series | - |
| `author-warning` | note | unknown | Warning written by the diagram author | - |
| `part-note` | note | unknown | Standing caution of a catalog part | - |

### Built-in module cautions

- `dfr0845` - Contact order follows manufacturer images. Verify labels and polarity on your unit.
- `gravityCable` - Functions follow the socket position, not the wire color. Connect with power off.
- `sen0601` - Loose stripped conductors. Verify each color before wiring.
- `fit0737` - Contact order follows manufacturer images. Verify labels and polarity on your unit.
- `dfr0523` - Verify driver labels. Keep pump disconnected until startup safety is proven. Never use breadboard power.
- `dfr0457` - Contact order follows manufacturer images. Verify labels and polarity on your unit.
- `gravityCable3` - Functions follow the socket position, not the wire color. Connect with power off.
- `customCable` - Built from its ends and colors. Functions follow the position, not the color. Check the real cable.
- `ina260` - Contact order follows manufacturer images. Verify labels and polarity on your unit.
- `sh1106` - Unverified PCB. Read labels and check supply and pull-ups.
- `dc12` - Unverified plug. Measure voltage and polarity before use.
- `dc595` - Unverified plug. Measure voltage and polarity before use.
- `dc5` - Unverified plug. Measure voltage and polarity before use.
- `dcJackScrew` - Markings assume a center-positive plug. Measure polarity at the screws before connecting a load.
- `terminalBlock` - Generic splice. Check wire size, current rating and continuity.
- `float` - Verify contact state and orientation.
- `jumper` - Verify continuity. Signal only.
- `sen0454` - Published relay wire colors disagree. Find COM, NO and NC with a meter, dry and wet, before wiring.
- `tps63070` - Regulated 3.3 V, 5 V or custom output, set by the switch. Check the switch and measure VOUT before connecting a load.
- `bq25185` - LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Verify cell compatibility and JST polarity with a meter.
- `solar` - Verify plug and open-circuit voltage. No direct GPIO connection.
- `pico` - Verify common PC ground. Logical ports only.
- `xvf3800` - Check revision, firmware and accessible ports.
- `usb3` - Wide USB 3.0 Micro-B only.
- `usbExtension` - Verify cable type and rating.
- `pinHeader` - Each pin is separate. The strip breaks at any pin.
- `leverSplice` - All three clamps are joined. Strip 11 mm and pull each wire gently.
- `hookLead` - Check the voltage rating printed on the lead. Attach and remove it with power off.
- `cableGland` - Mechanical part without contacts.
- `diode` - Read the printed type. The band marks the cathode.
- `tvs` - Check whether the type is bidirectional. It limits short pulses, not a wrong supply.
- `fuse` - Drawn as an intact fuse. Place it close to the supply and check the rating printed on the fuse.
- `debugCable` - Functions follow the plug position: 1 SWCLK, 2 GND, 3 SWDIO. Connect with power off.
- `pcbOutline` - Outline for planning. Connections on it are not routed traces.
- `esp32c3mini1` - Bare SMD module. It needs a custom PCB with supply, reset and programming access.
- `esp32c3wroom02` - Bare SMD module. It needs a custom PCB with supply, reset and programming access.
- `ldo33` - Placeholder. Choose a real regulator, check its pinout and enter its limits.
- `usbC` - Placeholder. Contacts are grouped by function and are not a footprint.
- `pcbTerminal` - Placeholder. Choose a connector for your wires, current and housing.
- `smdFuse` - Placeholder for a chosen fuse, drawn intact.
- `smdDiode` - Placeholder for a chosen diode. The band marks the cathode.
- `smdTvs` - Placeholder for a chosen TVS. Check whether the type is bidirectional.
- `terminal508` - Check pitch, current and wire size of your part. Thick pins may need a wider hole.
- `terminal350` - Check pitch, current and wire size of your part. Thick pins may need a wider hole.
- `terminal254` - The maker asks for 1.3 mm holes. Test the fit in a 1.2 mm Perma-Proto hole first.
- `sen0641` - Loose stripped conductors. A maker picture shows orange instead of brown for VCC. Check the label on the housing.
- `sht45` - Supply and signals share one level. Use 3.3 V at VIN with a 3.3 V controller.
- `veml7700` - Measures lux, not plant light in PPFD. Use 3.3 V at VIN with a 3.3 V controller.
- `sen0368` - Runs on 5-12 V. Measure IO2 before it goes to a 3.3 V controller, use a divider or level shifter if it is higher.
- `cop20fs` - The maker states no plug polarity. Measure it on the original supply before you connect anything else.
- `com20` - 24 V output. The maker states no plug polarity. Measure it without a load and record it.
- `dcPlug` - Generic part. The polarity depends on the supply. Center and sleeve are only names of the contacts.
- `dcJack` - Generic part. The polarity depends on the supply. Center and sleeve are only names of the contacts.
- `dcPlugScrew` - Generic part. The print + and - on a real adapter assumes a polarity. Measure which screw goes to the center.
- `lampClamp` - Mechanical part without contacts.
- `lampPole` - Mechanical part without contacts.
- `poleElbow` - Mechanical part without contacts.
- `lampClip` - Mechanical part without contacts.
- `sen0575` - Tipping-bucket rain gauge with a Gravity adapter. The adapter is not waterproof: keep it in a closed box. Mount the gauge level with free drainage.
- `xiaoSenseCamera` - Sits on the back of a XIAO ESP32-S3 and is drawn beside it. It does not fit the XIAO ESP32-S3 Plus or the ESP32-C6.
- `arducamMini2mp` - Supply it with 3.3 V beside a 3.3 V controller.
- `spiCameraGeneric` - Copy of unknown make. Pin order, voltages and commands are not confirmed. Read the printing and measure before wiring.
- `arducamMega3mp` - Contacts are the six wires of its cable. Read the names on the case before you connect them.
- `arducamMega5mp` - Contacts are the six wires of its cable. Read the names on the case before you connect them.
- `ov5640Breakout` - Give it a clean 3.3 V only. It has parallel data and does not work on SPI.
- `olimexOv2640` - Parallel data on a 2x9 header. The two rows are too close for a breadboard, use female jumper wires.
- `dvpOv2640` - Flat cable with 24 contacts, 0.5 mm apart. Compare contact 1 and the contact side with the socket before you insert it. The same sensor is also sold with other cables.
- `dvpOv3660` - Flat cable with 24 contacts, 0.5 mm apart. Compare contact 1 and the contact side with the socket before you insert it. The same sensor is also sold with other cables.
- `dvpOv5640` - Flat cable with 24 contacts, 0.5 mm apart. Compare contact 1 and the contact side with the socket before you insert it. The same sensor is also sold with other cables.
- `dvpGc2145` - Flat cable with 24 contacts, 0.5 mm apart. Compare contact 1 and the contact side with the socket before you insert it. The same sensor is also sold with other cables.
- `husb238` - Measure V+ without a load before connecting a board, pump or GPIO. Pad order is drawn for clarity: read the silkscreen.
- `husb238Switch` - With every DIP switch off it requests up to 20 V. Set one switch and measure + without a load before connecting a board, pump or GPIO.
- `usbCBreakout` - Passes VBUS of the host through without a regulator or fuse. The 5.1 kΩ resistors ask for 5 V only.
- `breadPower` - Set each rail side to 0, 3.3 or 5 V and measure it before anything goes on the breadboard. Pin positions are drawn for clarity.
- `sbcBuck04` - Fixed 5 V from 10-40 V on three leads: red in, yellow out, black common. Measure yellow to black without a load before connecting a board.
- `bladeFuseHolder` - Drawn as an intact fuse. Takes mini blade fuses such as the FK1 3 A, not standard ATO blades. Enter the rating printed on the inserted fuse.
- `leverSplice2` - Both clamps are joined. Strip 11 mm and pull each wire gently.
- `leverSplice5` - All five clamps are joined. Strip 11 mm and pull each wire gently.
- `dcPanelJack25` - Takes 5.5 × 2.5 mm plugs only, not the 5.5 × 2.1 mm plugs of the lamps. Find center, sleeve and switch lugs with a meter before soldering.
- `dcJackCable25` - A jack, not a plug: it takes a 5.5 × 2.5 mm plug and does not mate with the FC681493 socket. Red goes to the center, black to the sleeve.
- `battery` - Measure the cell before use. Alkaline reads about 1.5 V when new, NiMH about 1.2 V.
- `powerBank` - Generic power bank. Record the model, capacity and energy from its label. Many banks switch off at a low load, so a sleeping board may lose power.
- `dfr0528` - Measure the battery plug polarity against the - and + print before plugging in. The 40-pin assignment is inferred from the Raspberry Pi header, not documented.
- `rechargeableBattery` - Measure the plug polarity against the board's + and - before plugging in. Charge it only with a charger made for its chemistry and number of cells.
- `nau7802` - VIN sets the I²C level. Use 3.3 V at VIN with a 3.3 V controller.
- `kit0176` - Contacts after the DFRobot board drawing. Check the printing on your board.
- `loadCell4540` - Wire colors are not documented by the maker. Verify each conductor before wiring.
- `loadCell4541` - Wire colors are not documented by the maker. Verify each conductor before wiring.
- `tal220b` - Loose stripped conductors. Verify each color before wiring.
- `neoPixel24` - Contact order follows manufacturer images. Verify labels and polarity on your unit.
- `bh18650w` - Contact order follows manufacturer images. Verify labels and polarity on your unit.
- `miniFuse3A` - Contact order follows manufacturer images. Verify labels and polarity on your unit.
- `penglin` - Contact order follows manufacturer images. Verify labels and polarity on your unit.

<!-- catalog:end -->

## Breadboard models and physical IDs

### FREI STECKBOARD 3K5V

Use `steckboard3k5v` with the posts at the top at rotation 0. The [Reichelt photos](https://www.reichelt.de/de/de/shop/produkt/experimentier-steckboard_1920_500_kontakte-67681) show an E-CALL EIC-406 on a 235 x 185 mm plate. L, M and R are editor labels for the left, middle and right sections. Use the catalog coordinates for placement. The 2.54 mm pitch is fixed, gaps and post positions are photographic estimates.

- Use a lowercase letter a-j, section L/M/R and number 1-64 downwards. For example `board:aM12` shares a strip with `board:eM12`, separate from `board:fM12` and `board:aR12`. A header along the numbers runs vertically. The same IDs work in `leadHoles`.
- D1-D4 are vertical pairs from left to right, + on the left. D5 runs across the top with + above. Count 1-50 from the top or left, skipping spaces. For example `board:D2+25` and `board:D2+26` share a rail unless `splitRails` is true.
- The [contact drawing](https://static.chipdip.ru/lib/494/DOC006494180.pdf) shows continuous bus strips, consistent with the uninterrupted markings. It covers related models. With power off verify 1-25, 25-26 and 26-50 on each rail before relying on this default. The split option affects all ten rails together. Mixed splits cannot be represented.
- The [loose posts](https://cdn-reichelt.de/bilder/web/xxl_ws/X400%2FSTECKBOARD_3K5V_04.png?type=ProductXxl) are independent wire endpoints `Va`, `Vb`, `Vc`, `GND`. No source, earth or automatic rail link is implied. Check isolation from each other, the plate and rails. Keep pump current off the board.

### Single-section boards

Each of the following three models has 830 contacts. A lowercase row letter and a 1-based position identify a socket. Rotation transforms its coordinates and the printed face together. **Never renumber endpoints, rail prefixes or lead holes when rotating.** A socket on another board needs that board's own instance ID even if the labels match.

| Type | Published length × width × height (mm) | Face and numbering | Default electrical rails |
| --- | --- | --- | --- |
| `bb830` | 165.1 × 54.6 × 8.5 | [BusBoard drawing, page 2](https://www.busboard.com/documents/datasheets/BPS-DAT-%28BB830%29-Datasheet.pdf#page=2) and [top photo](https://www.busboard.com/images/products/BPS-BB830_Top.jpg). Readable view has A-J on the right, 63 at the left, 1 at the right. Only 1 and multiples of five through 60 are printed. Red + above black − on each edge. | Four continuous conductors of 50 contacts. |
| `prt12615` | 165.1 × 54.29 × 9.68 | [SparkFun specifications](https://www.sparkfun.com/breadboard-full-size-bare.html) and [top photo](https://www.sparkfun.com/media/catalog/product/1/2/12615-02.jpg). A-J on the left. The right letters and lower scale face the opposite reader. Red + and blue −. | Each of the four conductors breaks at the middle, giving eight segments of 25. |
| `mb102` | 165 × 55 × 10 | [Representative MB-102 photo and dimensions](https://images.100y.com.tw/pdf_file/26-MB-102.pdf). Lowercase a-j at both ends. With rotation 270 the lettering is upright, position 1 at the top. In local landscape coordinates 1 is on the right. Both scales mark 1 and multiples of five through 60. Red + and blue −. | Four continuous 50-contact conductors in this profile. Verify the specimen. |

**SparkFun scales.** The top scale increases left to right and the bottom decreases. Both show 0, 5, …, 60. Count physical positions 1-63 from the left with A at upper left. Position 32 aligns with 30 on both scales. The artwork centers ticks on positions 2, 7, …, 62, an interpretation of the photograph. Positions 1 and 63 have no number. For example, the top 5 is at `a7`, the lower 5 at `j57`. There is no `a0`. Use the editor's exact hole ID when connecting wires. The printed scale does not number rail contacts.

**MB-102 variants.** The generic name does not specify a single design. The [ME080 kit sheet, page 2](https://cdn-reichelt.de/documents/datenblatt/A300/ME080.pdf#page=2) describes 167 × 57 × 10 mm with 126 five-contact strips and four 50-contact buses. [Another MB-102 sheet](https://cdn-reichelt.de/documents/datenblatt/A300/ST1184.pdf) shows a different rail color order. The editor uses the first photo in the table for the case and lettering and the ME080 topology as a representative choice. Check rail continuity with power removed. If all four rails break at the midpoint set `splitRails:true`. A different print, asymmetric breaks or a different contact count require separate review. No supplier's drawing establishes the wiring of an unidentified board.

**Placement formulas.** Use the catalog box center (W/2,H/2) before rotation. The case outline uses the published metric dimensions at 16 units per 2.54 mm. Boxes are rounded for placement and the BB830 retains its original v1 pivot. Rail offsets and print alignment are drawing conventions based on photographs. These are not manufacturing tolerances.

- For `prt12615` use W = 1040, H = 342 and x = 24 + 16(n − 1). For `mb102` use W = 1040, H = 346 and x = 1016 − 16(n − 1). For both, a-j have y offsets from H/2 of −88, −72, −56, −40, −24, 24, 40, 56, 72, 88. The e-f gap spans three pitches.
- For both, T+, T−, B+, B− have y offsets from H/2 of −146, −130, 130, 146. Use ASCII minus in IDs. Rail positions count from local left even on MB-102. With j = n − 1, start at x = 56 + 16 × (j + floor(j / 5)). For SparkFun only subtract 8 for n ≤ 25 and add 8 for n ≥ 26. This leaves three pitches between 25 and 26. An electrical override never moves sockets.
- Center a 90° ESP across b and i with x = X + 397 and y = Y − 39 on SparkFun or Y − 37 on MB-102. J1.1 is at b39 on SparkFun and b25 on MB-102. The same transform and evidence rules below apply to headers, test posts, carriers and resistor legs.

## BB830 ranges and connectivity

`bb830` has 830 contacts. Use the formulas below to enumerate every valid pin ID. Do not write brackets, leading zeroes, spaces or literal range notation in an endpoint.

| Location | Pin ID rule | Local x | Local y |
| --- | --- | --- | --- |
| Upper strip | One lowercase letter `a` through `e` followed by 1 through 63 | 32 + 16(n − 1) | a 78, b 94, c 110, d 126, e 142 |
| Lower strip | One lowercase letter `f` through `j` followed by 1 through 63 | 32 + 16(n − 1) | f 190, g 206, h 222, i 238, j 254 |
| Top rails | `T+` or `T-` followed by 1 through 50 | Rail formula below | T+ 20, T- 36 |
| Bottom rails | `B+` or `B-` followed by 1 through 50 | Rail formula below | B+ 296, B- 312 |

The table and BB830 placement recipes use the original v1 marking. New BB830 placements from the library set `reversedMarkings:true` and `rotation:180` for the manufacturer view. Import never adds these fields. With `"reversedMarkings":true`, local y becomes 332 − y for letters. J is at 78 and A at 254. Each rail pair instead swaps signs in place, so T− is at 20, T+ at 36, B− at 296 and B+ at 312 (use ASCII minus in IDs). Column order, numbering, gap and net grouping stay the same. Apply this mapping before board rotation. The catalog exposes default coordinates. With an unrotated board at (0,360) and a 90° ESP at (21,316), GPIO5 is still `esp:J3.10`. It seats at `board:b6` next to `board:a6` in the reversed convention.

In shared editing, select the board and choose **BB830 markings · top to bottom**. This changes identifiers in wires, required nets, resistor tips and step overrides to preserve socket positions. The pairs are a↔j, b↔i, c↔h, d↔g, e↔f and +↔− on each rail pair. The editor leaves prose and evidence unchanged. Review those manually. Import uses the IDs as supplied. Changing just the flag in JSON can move contacts. Never infer continuity from a marking.

For BB830 strips, n is the physical column, including numbers omitted from the print. For a rail contact numbered n, let j = n − 1. Its local x is `64 + 16 × (j + floor(j / 5))`. The spaces every five holes are visual gaps. Do not treat them as five-hole electrical groups.

- `board:a30` through `board:e30` share one net. `board:f30` through `board:j30` share another. The gap between e and f separates them. Adjacent columns are independent. There are 63 × 2 strips of five holes.
- The four rail prefixes name separate conductors. `board:T+1` and `board:T+50` ordinarily share a net. With `splitRails: true`, each of the four rails has two independent segments, contacts 1-25 and 26-50. There is no per-rail split setting. Verify the actual board with power removed. A rail marking does not supply power or select a voltage.
- Each physical hole should have only one inserted lead at a time. Avoid holes under a module body even if the validator accepts them. The editor warns on double use and direct wiring to inserted pins. A meter lead is exempt: its tip touches exposed metal instead of being inserted. It cannot verify mechanical clearance.
- Each ESP instance internally groups all its GND pins, its two 3V3 pins, and its two 5V pins as three distinct nets. USB is a whole connector, not an alias for a header pin. A `post` joins `leg` to `test`. A `jumper` joins `1` to `2`. Resistor terminals stay on distinct nets unless externally shorted. No resistance, switch state, relay action or voltage conversion is simulated. Same labels or domain names on different devices do not connect them automatically.
- `requiredNets` is checked after internal groups, mounts and circuit wires, **before temporary leads**. A pair means "these endpoints must already be on the same conductor." Never assert continuity across the resistor itself. To check a pull-down, pair the GPIO with one resistor end and logic GND with the other. The app does not assert that the two nets remain distinct.

## Positioning and physical mounting

### Readable BB830 with column 63 on the left

Use `"reversedMarkings":true,"rotation":180` on the board. The alternate physical print is upside down at zero rotation. After turning, A is above J and the plus rail is above minus. Keep the actual IDs. For board origin (0,360), column n is at x = 32 + 16 × (63 − n). A, B, I and J are at y = 438, 454, 598 and 614. An ESP at (101,316), rotation 90, mounted across columns 58-44 has USB left, J3.10 at i53, J3.7 at i50 and J1.2 at b45. An OLED seated with VCC at b10 continues through b9, b8 and b7.

**ESP markings.** The front silkscreen prints GPIO numbers without the IO prefix. For instance, printed `5` is catalog label `IO5` and endpoint `esp:J3.10`. Use the header ID in JSON. With antenna up and USB down, J1 is left and J3 right, both starting at the antenna. See the [Espressif header tables](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html).

**Mechanical clearance.** The ESP pivot and all 30 electrical header pins stay fixed. For the BB830 placement above:

| Occupancy or clearance | Hole IDs |
| --- | --- |
| Inserted header pins | b44-b58 and i44-i58 |
| PCB interior | c through h at 44-58 |
| Antenna overhang | d through g at 41-43 |
| Additional clearance with plug present | e/f at 59-63 |

With the cable fitted, a59-d59, g59-j59, d60-d63 and g60-g63 remain accessible to the model. Check g59 against the actual plug housing. The grip estimate is specific to the photographed cable. A visible wire with either endpoint at `esp:USB` (substitute the actual instance ID) implies a plug, including observed or unpowered cables. Omitting that wire from an active step removes its additional clearance. A USB device alone does not insert a plug.

For other placements use the inverse pin transform on each hole center. The catalog exposes `placement.clearance` in ESP local coordinates. The PCB spans x = 0…246, y = 25…392. The antenna spans x = 59…187, y = −35…25. There are no fixed edge keepouts. Without the cable, e59 and f59 are available if otherwise free. With a cable include the neck x = 84…162, y = 395…412 and grip x = 75…171, y = 412…512. These are drawing estimates. Do not infer blocked sockets from the bounding box or an arbitrary wire route. Resolve `blocked-hole` diagnostics before suggesting a placement. Covered sockets retain their electrical groups.

### General coordinate rule

Canvas x increases rightward and y downward. Given the catalog width W, height H, pin coordinates (u,v), and instance (x,y), compute the center `C = (x + W/2, y + H/2)`. Set `q = (u − W/2, v − H/2)`. Rotate q using the table. The world pin position is `C + scale × rotated(q)`. Multiply the catalog scale (2/3 for `esp`, otherwise 1) by `(sizePercent ?? 100) / 100` to get the drawing scale. Boards, parts with mounts or carriers and modules with keyed cable sockets keep their catalog scale. The ESP reference box scales to 164 × 280 before rotation. Its pivot uses 246 × 420. Artwork and clearance extend beyond that box.

| Rotation | Rotated vector for (a,b) |
| --- | --- |
| 0 | (a,b) |
| 90 | (−b,a) |
| 180 | (−a,−b) |
| 270 | (b,−a) |

To place a pin on a world hole H₀, solve `(x,y) = H₀ − (W/2,H/2) − scale × rotated(q)`. For a rotated breadboard, transform the hole with the same rule first. Check every other inserted pin using the forward rule. Use literal resulting numbers in JSON.

**Fixed footprints require both `mount` and alignment.** A child stores absolute coordinates even when mounted. Import does not run drag snapping. The analyzer compares each world coordinate after rounding 100 times the coordinate to an integer. If any footprint pin misses a hole, the entire footprint is disconnected. A structurally valid `mount` alone is insufficient. Conversely, overlapping holes without `mount` do not create contacts.

### Physical scale and drawn extent

Sixteen units equal 2.54 mm. Catalog `size` gives the real dimensions, their basis and `at`, the drawn rectangle `[x, y, w, h]` in local coordinates. A body can reach outside the box. `sen0601` extends from local x −682 to 430 and `usb` from −322 to 148. Origin, rotation pivot and contacts still use the box, so older diagrams keep their connections. Plan free space with `at`. Scope, meter, probe, jumper ends and the Gravity plug are not to scale.

The editor's **Tidy** button previews shorter parallel routes and can move parts that are not on a board. It never changes a contact, a hole, a mount, evidence or a probe position. For generated JSON prefer square routes with one lane of 16 units between wires of the same bundle.

### Exact recipes for an unrotated BB830

Let the board origin be (X,Y). The breadboard examples use (0,360).

- **ESP**. Front view at 0° has Micro-B down, J1 on the left and J3 on the right, numbered from the top. Mounted at 90° USB faces left. Use `x = X + 405` and `y = Y − 44`. The center is (X + 528, Y + 166). J1.1 through J1.15 occupy b39 down to b25. J3.1 through J3.15 occupy i39 down to i25. Pin number k maps to column 40 − k. At 270° with the same center, J1 occupies i25 through i39 and J3 occupies b25 through b39. Shift the device by 16 units per column and adjust wiring and test posts accordingly. Keep all columns within 1-63. The drag editor seats the ESP across b and i, leaving a and j exposed. USB is never inserted as a header pin.
- **Other controller boards**. `rp2350w` (`rp2350wBare` has the same places), `esp32c6firebeetle`, `esp32c6xiao` and `esp32c6devkitlipo` are drawn at scale 1. At 90° the first contact lies in the upper half and at 270° in the lower half. For a BB830 at (X, Y) with the first contact in column 30, use x = X + dx and y = Y + dy from the table. Shift x by 16 units per column. Choose the seat with a free hole beside every pin, as the editor does.

| Type | First contact | Upper row at 90° | dx, dy | Lower row at 270° | dx, dy |
| --- | --- | --- | --- | --- | --- |
| `rp2350w` | `1` | b, c or d30 | 278, -11 for b | g, h or i30 | 582, -11 for g |
| `esp32c6firebeetle` | `P2.1` | b30 | 300, -23 | i30 | 532, -23 |
| `esp32c6xiao` | `1` | b, c, d or e30 | 392, 76 for b | f, g, h or i30 | 488, 76 for f |
| `esp32c6devkitlipo` | `EXT1.1` | b30 | 444, 26 | i30 | 388, 26 |

  Each next row letter adds 16 to dy. Battery, UEXT, GDI, debug and underside contacts are not inserted. They have their own connector, named after the signal in the table above. A wire without a stated end on a JST, FPC or bare contact raises `connector-fit`, a Dupont end that does not fit `connector-gender`. Solder the wires of the XIAO underside pads before the board is seated. `rp2350w` is the Pico 2 WH with factory headers, `rp2350wBare` the Pico 2 W without them. Both take the Micro-B cable `usb`, the three ESP32-C6 boards `usbCCable` or `usbCToC`. Any other USB plug on their port raises `usb-plug`.

- **Resistor without explicit holes**. The default shape has tips seven pitches apart (112 units). This is only the legacy geometry when no explicit tips are given. At 270° terminal 1 is left, terminal 2 right. For terminal 1 at world (U,V), use `x = U + 35`, `y = V − 60`. At h44, (U,V) = (720,582), giving (755,522). Terminal 2 lands at h51. At 0° terminal 1 is the upper lead. To place it at (U,V) use `x = U − 21`, `y = V − 4`. Check the center gap before assuming which row the other lead reaches.
- **Independent axial leads** (SparkFun COM-10969, PROTO-02). For a horizontal resistor above h21 and h25 on a BB830 named `board` at (0,360), use this device object within `devices`: `{"id":"R1","type":"resistor","ohms":10000,"x":363,"y":490,"rotation":270,"mount":"board","leadHoles":["h21","h25"],"leadVia":[[[352,550]],[[416,550]]],"evidence":"unverified"}`. Body center is (x + 21, y + 60). The short axial stubs end at local (21,34) and (21,86), then each lead passes through its bends and ends at its tip. For one floating tip use `"leadHoles":["h21",[427,571]]`. For two floating tips use `"leadHoles":[[352,582],[427,571]]` and omit `mount`. Coordinates alone never seat a lead, even over a hole. Each inserted terminal joins only its own strip under the usual evidence rules. The resistor never shorts the two terminals internally.
- Select the body in Edit wiring. Drag numbered tips to available holes on one board or release in empty space. Teal midpoints add bends, white nodes move them, double-click removes one. Blank hole fields leave that tip free. Moving or rotating the body preserves explicit tips and bends. Moving the carrier transforms the attached assembly. Changing a seat resets mount evidence to unverified. A path over ten board pitches including bends triggers an advisory. This is a drawing heuristic, not a measured length or a guaranteed fit. No automatic shortening or relocation.
- **Test point**. Only `leg` is inserted. For a top-facing `post` at world hole (U,V), use rotation 0 and `(x,y) = (U − 8,V − 28)`. For a bottom-facing post use 180 and `(U − 8,V − 4)`. `test` is the accessible free end 24 units above or below the hole. Use `postID:test` for a measurement wire. Keep neighboring exposed ends physically separated.
- **SH1106**. For a hypothetical BB830 at (0,360), `{"id":"oled","type":"sh1106","mount":"board","x":744,"y":396,"rotation":180,"evidence":"unverified"}` seats VCC, GND, SCL, SDA in i54, i53, i52, i51. Each wire can occupy the corresponding j54, j53, j52, j51 on the same f-j strip. These are distinct contacts. Row j appears below i in the default view. Rotate the board 180° for j above i. The editor orients the body inward on f-j (180°) and a-e (0°) relative to the board. No rail mounting. For a standalone module omit `mount` and attach a female end directly, for example `{"id":"clock","kind":"circuit","from":"oled:SCL","fromConnector":"socket","to":"board:j52","toConnector":"pin","color":"#ef9931","evidence":"unverified"}`. Only use direct header connections on an unseated module.
- **Other types**. Headers and modules on [soldered boards](SOLDERED_BOARDS.md) follow the same rule: every footprint pin must meet a hole. Use explicit wiring to labeled contacts. Never model a module card as a physical connector layout. Moving a board normally carries mounted parts. Alt-drag detaches them. A seated controller board rotates 180° in the editor.

### Worked signal paths

For the common placement in the examples, follow the path across the strip before choosing each wire endpoint.

| Target | Inserted contact | Free hole or jumper route |
| --- | --- | --- |
| GPIO5 | `esp:J3.10` at i30 | j30 → g44. R1 terminal 1 is at h44. IO5 test post can use j44. |
| Pull-down return | `esp:J3.12` at i28 | j28 → g51. R1 terminal 2 is at h51. |
| Meter reference | `esp:J3.15` at i25 | COM post at j25 |
| CH1 ground | `esp:J3.7` at i33 | GND1 post at j33 |
| CH2 ground | `esp:J1.1` at b39 | GND2 post at a39 |
| Supply sense | `esp:J1.2` at b38 | 3V3 post at a38 |
| Reset sense | `esp:J1.7` at b33 | Optional RST post at a33 |

The names IO5, COM, GND1, GND2, 3V3 and RST here are **post instance IDs**. The suffix for each instrument destination is `:test`. The example `DMM:COM` → `COM:test` connects two different devices.

### Layout for readable diagrams

These are defaults for planned procedures. For photographs preserve the observed arrangement and use the Photo-to-JSON Reconstruction section above.

1. Start with the shared board geometry. Reserve roughly 1056 × 332 units for the BB830. Keep 40-80 units of clearance for labels and cable turns. Place the scope above the board, meter below or beside it, and probes near their destinations. The view auto-fits all device boxes and all stored bends, even those for other steps. A distant unused bend can make everything tiny.
2. Use short IDs. Route leads around equipment and through distinct lanes. A vertical-then-horizontal path from (x₁,y₁) to (x₂,y₂) needs a single bend at (x₁,y₂). Long wires going around an edge can use two bends with a shared outside x or y. Keep bends away from hole centers and labels. Keep actual scope ground leads short regardless of the schematic path.
3. Translating a group in JSON requires adding the same offset to its devices, mounted parts and associated absolute bends. Rotation does not rewrite bend coordinates on import. Avoid changing board and instrument scale to fit a page. No `zoom`, `viewport`, `scale` or per-device size field exists. The UI offers Fit, Board and 100% controls.

## Actions

### Reveal one wire at a time

Start with the actual connections in step 1. Group related wires in a later unpowered step. Give each wire its own card so the person can see which connection to add without tracing a finished bundle. Name the colour, both endpoints and the way to attach the wire.

For example, declare two circuit wires with IDs `return` and `signal`. In the preceding step put both in `layout.removed`. In the wiring step omit both from that list. Put `"targets": ["return"]` on the first action and `"targets": ["signal"]` on the second.

| Action | Visible additions |
| --- | --- |
| Connect the return | Return only |
| Connect the signal | Return and signal |
| Back to the first card | Return only |

The first mention of a **wire ID** in the step's action targets reveals that wire. Naming only a part or a pin cannot stage a wire. Keep both IDs out of any introduction card. Earlier connections stay visible. Highlighting is optional. Electrical checks use the complete step. For temporary probes set the action's `leads` instead.

### Writing action cards

An action is **one physical operation that can be done and checked alone**. Wiring, probing and instrument settings are all actions.

1. One jumper, one conductor or one probe pair is one action. Never put several pairs into one text.
2. A change of the power state starts a new step. `power`, `meter` and `mode` belong to the step and never change inside it.
3. Waiting for another person or for an armed instrument is its own action, in a step before the power change.
4. A measurement names the quantity, the power state and how 0 V was proven, the dial position **and** the SELECT state, the sockets of the leads, the black and the red contact, the expected value with its unit or the tone, and the stop condition.
5. When something is plugged together, name both connectors, for example a female Dupont end onto the male end of a jumper.

| Key | Required | Meaning |
| --- | --- | --- |
| `instruction` | Yes | The operation in one or two sentences. Put prerequisites before it. |
| `title` | No | Short name, shown as heading and in the action selector. Recommended. |
| `expected`, `stop` | No | What should happen and when to stop. Replace the texts of the step during this action. |
| `leads` | No | Lead wire IDs shown during this action instead of the `leads` of the step. Give each probe pair its own two leads. |
| `targets` | No | IDs of parts, wires or contacts this action is about, such as `"tx:leg"` or `"cable-green"`. Controls highlighting and when new wires appear in Guide. Does not create connections. |
| `cut`, `strip` | No | Pieces that this action cuts off and devices whose cut ends it strips. See [Cut cables](#cut-cables). Drawing only. |
| `id` | Yes | Stable step or action ID, unique throughout the document. Use letters, digits, hyphens and underscores. Marks belong to runs. |
| `completableBy` | No | `"any"`, `"person"` or `"agent"`, as on the step, for this action alone. Without it the value of the step. |
| `preview`, `min`, `max`, `unit` | No | As on the step, for the result of this action. A preview here has no `fromAction`. |
| `device`, `control` | Together or neither | Instrument setting, see below. `value`, `wire` and `focus` need them. |

```text
{"title":{"en":"3V3 to GND","ru":"3V3 и GND"},"instruction":{"en":"Black on j58, red on a46.","ru":"Чёрный на j58, красный на a46."},"expected":{"en":"No steady tone","ru":"Нет постоянного сигнала"},"leads":["m-com-gnd","m-v-33"]}
```

**Highlight current action** in Guide dims everything that the action does not name. It uses `targets`, `leads`, `wire` and `device`, and otherwise the leads of the step. Leads that the step lists too, such as scope probes that stay connected, remain visible in the background. In a step whose actions name no contacts it adds the leads at the instrument. It is one switch for the whole guide and stays in the browser. A complete example is the [guide fixture](../tools/bench-wiring/fixtures/guide-actions.json). Review the targets of every action.

## Instrument actions

Optional version 2 extensions let the author show an intended front-panel state and walk through individual controls. The highlights and screens are illustrations. Nothing contacts hardware, reads a trace, senses a switch or sends SCPI. A captured record must come from the physical scope.

Use the exact **Instrument control IDs** table above. A device's optional `settings` supplies baseline targets, for example `{"channel1":"on","channel2":"on","scale1":"500 mV/div","ratio1":"10X","trigger":"CH2","level":"1.5 V","timebase":"100 ms/div","runStop":"armed"}` on a scope. Values are strings, including `"10X"`. The existing top-level probe property `ratio` remains numeric. Keep them consistent if both are supplied. A control key describes an operating target and only doubles as a wire endpoint if it also appears in the device pin table.

An action with `device` and `control` points at one control of an instrument.

| Key | Required | Meaning |
| --- | --- | --- |
| `device` | With `control` | Exact instance ID of a scope, probe or meter. |
| `control` | With `device` | One case-sensitive control ID for that device. Use `CH1` for the BNC, `channel1` for the physical key, `ratio1` for the bottom touchscreen channel label and `scale1` for the shared vertical knob targeting CH1. |
| `instruction` | Yes | Nonempty text stating the physical operation and what to confirm. Put prerequisites before actions. |
| `value` | No | Intended nonblank string from the table. Omit for a location-only action. Free text on a button is a note, not a simulated operation. |
| `wire` | No | ID of an existing circuit wire or a lead shown in this action. It must touch the named device. Highlights both endpoints. |
| `focus` | No | `"detail"` (default) or `"panel"` for initial close-up or full instrument. Both preserve the diagram viewport. |

**Sequence.** Back, Next and the arrow keys walk through the actions and then to the next step. Completed marks the whole step. With several actions, Action done marks the current one and the last of them marks the step. The first step shows its whole circuit. In later steps Guide reveals a newly added circuit wire at the first action naming its ID in `targets`. Existing and untargeted wires stay visible. Checks and comparison use the complete step. Test leads can change with each action. Selecting a later step replays earlier scope and probe targets for display. Explicit meter socket targets persist until changed. Use `empty` when unplugging a lead. Other meter actions apply only within their own step. The current action's value overlays the baseline and earlier values. The user can preview steps out of order. Target states do not establish that any action actually occurred.

**DHO814.** Use `channel1` through `channel4` to show enabled channels, `ratio1` through `ratio4` for displayed probe settings and `scale1` through `scale4` for channel scale text. The physical knob is shared. Select the correct channel first. To change ratio, tap the corresponding channel label at the bottom, then Probe → Attenuation. On the separate probe, target `ratio` for the switch. Its shape is generic. Verify the actual probe. For edge triggering use `trigger` with an enabled source, instruct Trigger → Type → Edge → Source, then set `slope` and `level`. Pressing LEVEL selects the waveform midpoint. Use `single` to highlight SINGLE and preview the armed state, then `runStop` to illustrate the expected acquisition status. Set `measure` to short target text such as `Vavg 3.3 V` to annotate the display. AUTO can replace scale, timebase and trigger choices. `screen: "square"` shows an illustrative CH1 reference waveform with no calibrated timing or amplitude. Use a step preview for scaled traces.

**P4390.** Use `dial` with a listed value for a baseline pointer. A `dial.ohms` or `dial.continuity` action automatically points to that detent. Set matching `meter` and `mode` in the same step. The corresponding modes are resistance for ohms, continuity for continuity, voltage for dc/ac, frequency for hz, and current for uA/mA/10A. Other markings are visual targets without dedicated electrical modes. Do not use off as a substitute for a live test. A step mode overrides the baseline. Voltage defaults to DC. For current explicitly select the verified input and range. A shared continuity/diode position needs a second action on `select` until the sound symbol appears. **Range.** The 4390 autoranges at power-up and the LCD shows `AUTO` (09/2021 manual). Target `range` with `auto` or a manual range of the selector position: `dc` 600 mV/6 V/60 V/600 V, `ac` 6/60/600 V, `ohms` 600 Ω/6 kΩ/60 kΩ/600 kΩ/6 MΩ/60 MΩ, `cap` 40 nF…1000 µF, `uA` 600/6000 µA, `mA` 60/600 mA, `10A` 6/10 A. One RANGE press keeps the current range as manual, further presses step through the ranges and holding about 2 s returns to AUTO. Hz/Duty autoranges; continuity and diode have a fixed range. The step's last `range` action, else a step override, else the device setting, applies; absent means AUTO. The LCD shows `AUTO` or `MANUAL` with the range. A preview value at or above a manual range's full scale (5999 counts) is rejected because the meter would show `OL`, and so is a range that does not exist at the selector position. With AUTO, a near-zero DC voltage reads in mV and about 9.6 kΩ reads on the 60 kΩ range as `9.60 kΩ`. Use `display` for short expected text only. `plugged` and `empty` are visual socket targets. Actual lead wires determine connectivity and show plugs when present. Put all numerical criteria and units in `expected` as well.

Free text settings without a dedicated readout appear in the control tooltip. Use the instruction to explain them. An orange outline locates the current action. Controls can be selected in Edit mode to change device targets. Author the action sequence in JSON.

## Expected instrument displays

Use one optional `preview` per step. The instrument, its close-up and **Enlarge** show the same **EXPECTED · NOT LIVE** reference. Step previews do not carry into later steps. Without a preview the original instrument settings and action handling apply. Omit a preview for setup, arming and unknown results. In a step with actions the result appears on the final action by default. Optional `fromAction` is a one-based integer in that step's action list. The result remains visible from that action onward. Without actions the result appears immediately and `fromAction` must be omitted.

Both kinds accept optional nonempty `note` text for settling, provenance or assumptions. Keep the required step `expected` as the success description and `stop` as the actual investigation or failure instruction. State which criteria are required and which values are examples. Use step `min`, `max`, `unit` for explicitly defined limits when known. Neither a displayed value, a colored band nor a checked step evaluates real data. In particular, investigate any unexpected GPIO5 HIGH pulse and confirm actual acquisition coverage. A clean illustration proves nothing about boot safety.

### Meter preview

Use `kind: "meter"` and the step's existing `meter` instance ID. Choose one `dial` matching the step `mode` and every selector action. The pointer uses this detent throughout the step. The reading appears only at the specified stage. Before that stage the canvas LCD keeps the mode and adds `Expected ≈` the reading with its pass criterion. With `range` the criterion reads `OK min-max · else STOP`. `continuity` adds `OK: tone · silence = STOP` and `noTone` adds `OK: no tone · steady tone = STOP`. These are illustrations; `expected` and `stop` stay authoritative. Include the active black COM lead and the correct red lead together. For a display-only illustration both may be absent. Do not mix active red sockets.

| Step mode | Preview dial | Numeric unit | Red socket |
| --- | --- | --- | --- |
| `voltage` | `dc` or `ac` | `V` or `mV` | `VΩ` |
| `resistance` | `ohms` | `Ω`, `kΩ`, `MΩ` | `VΩ` |
| `continuity` | `continuity` | `Ω`, or `V` with `function: "diode"` | `VΩ` |
| `frequency` | `hz` | `Hz`, `kHz`, `MHz` | `VΩ` |
| `current` | `uA`, `mA`, `10A` | respectively `µA`, `mA`, `A` | respectively `mA`, `mA`, `10A` |

Choose exactly one form.

- Numeric readings require finite `value` and `unit`. Optional integer `precision` selects 0-6 fractional digits, default 2. Optional `range: [minimum, maximum]` uses the display unit and must contain the example value. No unit conversions occur. Choose digits appropriate to the instrument range. For example `{"kind":"meter","dial":"dc","value":3.3,"unit":"V","precision":3}` displays 3.300 V as an illustration.
- State-only readings require `state` instead of all numeric fields. Use `OL`, `overload` or `blank` (dash for no reading). For continuity, `continuity` shows the sound symbol and `noTone` indicates no sustained tone. Never invent a resistance for a capacitor charging or a rail of unknown impedance.

- The `continuity` dial is the shared •))) ▷│ position. SELECT chooses the function there, so name it: optional `function` is `continuity` (default) or `diode`. A diode result shows ▷│ above the digits and V on the right, a continuity result •))) and Ω. `continuity` and `noTone` states need the continuity function. Example: `{"kind":"meter","dial":"continuity","function":"diode","state":"OL"}`.
- Optional `annunciators` lists the LCD symbols lit by keys rather than by the selector: `USB` (hold REL/USB about 2 s), `HOLD` (H), `REL` (Δ), and `MAX` or `MIN`, not both. The LCD derives AUTO or the manual range, DC or AC and the unit itself. They show what the display should light; they do not reproduce every segment, and the bar graph is not drawn.

### Scope preview

Use `kind: "scope"`, `device` (the scope instance ID), positive `timeDiv` in **seconds per division**, and `channels` with one to four unique entries. The preview sets the visible channels and their scales. Keep setup instructions, channel settings and attenuation actions consistent with these values. Voltages are already corrected for probe attenuation.

The optional `trigger` object requires `source` (visible channel number 1-4), `level` (volts), `edge` (`rising` or `falling`) and `position` (fraction from 0 to 1 across the ten horizontal divisions). The marker is at time zero. With position 0.1 and timeDiv 0.1 the visible interval is −0.1 to +0.9 seconds. Without a trigger, time zero is the left edge. Trigger level must fit the screen and cross the source levels. A threshold locates an edge and is independent of pass criteria.

Each channel requires integer `channel` from 1 to 4, positive `vDiv` in volts per division and `wave` from the table. Optional `zeroDiv` places 0 V in divisions above the bottom of the eight-division grid (default 2). Optional `label` annotates the trace, with up to ten characters shown on the instrument. Optional `color` is six-digit hex with #. Defaults follow the physical channel colors. Optional `range: [minV,maxV]` shades a horizontal voltage band. Times are seconds relative to the trigger. `low` and `high` are volts, with high greater than low for two-level traces.

| Wave | Required data and timing |
| --- | --- |
| `low`, `high` | Only the corresponding level is required. Flat over the whole view. |
| `rising`, `falling` | Both levels. Instant transition at `start`, default 0. |
| `ramp` | Both levels and positive `duration` for a linear rise. On the trigger channel the ramp crosses the trigger level at zero by default. |
| `reset`, `pulse` | Both levels and positive `duration`. Reset is active LOW and pulse active HIGH. The rising edge defaults to time zero unless falling is selected on the source. |
| `square`, `train` | Both levels. Exactly one of positive `frequency` (Hz) or `period` (seconds). Optional `duty` strictly between 0 and 1 (default 0.5), or positive HIGH `duration` shorter than one period. The source edge aligns with the marker. |
| `uart` | Both levels. Use `frequency` as bit rate or `period` as bit time. Fixed illustrative activity with idle HIGH, no protocol decoding. |
| `custom` | `points` with at least two finite [seconds, volts] pairs in nondecreasing time order. Repeated times create vertical edges. Example `[[-0.001,0],[0,0],[0,3.3],[0.001,3.3]]`. No extrapolation. |

Use `start` to specify the beginning of a transition, pulse, reset interval, UART burst or periodic HIGH phase. Otherwise non-triggered ramps start at zero. Explicit starts and custom points are drawn as supplied. Align them with the trigger yourself. At most 500 periods or bit times may fit in the viewport. Only supply fields relevant to the selected wave. Traces are ideal sketches clipped to the display. They do not predict noise, edge shape or timing.

Example 2 shows the two-channel boot reference. Examples 3-5 show meter values and nonnumeric checks. Example 6 uses earlier compensation observations (approximately −0.020 V and 3.002 V plateaus, 1.49 V threshold and 1.000 ms period), rounded to equal 500 µs halves. Its scales are illustrative. No new acquisition is performed. The REST schema exposes these fields under `definitions.step.properties.preview`. POST the complete version 2 document as before.

## Instruments and step sequencing

### PeakTech P4390

Use one `meter` with a stable ID such as `DMM`. Black goes from `DMM:COM` to the reference. Red uses `DMM:VΩ` for `resistance`, `continuity` and `voltage`. Each destination needs a distinct temporary wire ID. Reuse black where appropriate. Select just one red route in a step. Meter leads are handheld tips: point them at exposed metal such as the top of a seated header pin, a jumper end or a ground clip. They do not occupy holes, so an inserted pin or occupied hole is a valid target, while a hole under a module body is still reported. The canvas draws each meter lead leaving its socket downward and around the meter body, so the display and selector stay visible. That exit is drawing only. Stored `via` points start after it. A selector action's close-up frames the whole dial with every detent label. The artwork follows the PeakTech 4390 front (09/2021 manual and the bench unit): cyan holster, grey plate, grey-green LCD with bar graph, blue and black detent labels and the red VΩHz marking. `V/Ohm`, `VΩ` (ohm sign U+2126) and `V` are not the catalog ID. A JSON escape for the correct socket is `"DMM:V\u03A9"`.

Before resistance or continuity, remove USB and all other power, discharge stored energy safely and verify absence of voltage. Use `power: "off"` throughout. A steady near-zero reading may indicate a short. Capacitors can cause a transient indication. Never treat a generic beep threshold as universal. For voltage, specify AC/DC, range and reference in the instruction. For current the catalog has `mA` and `10A`. Use only a verified rated, protected input and a series path with the circuit opened under power-off conditions. Never put a current-configured meter across a supply. Return red to VΩ after the test. The mode field alone cannot verify actual socket selection or ratings.

### RIGOL DHO814

Choose one `scope` and one `probe` per channel. Model each probe with **three** temporary wires. For CH1 these are `rigol:CH1` → `P1:BNC`, `P1:tip` → signal test end, and `P1:clip` → verified compatible logic ground. CH2 uses a different probe. There are four channel IDs. The additional `COMP` (upper) and `GND` (lower) tabs beside CH4 are the built-in compensation signal and earth reference. Use them only for the scope reference exercise. Never wire COMP to an ESP pin. The BNC connection does not replace the tip and clip. The model does not join BNC directly to the signal tip.

Set each probe's numeric `ratio`, match the physical switch and channel ratio, and verify probe condition and compensation. Coupling, vertical range, timebase, trigger source, slope, threshold and capture coverage go into step text. Use instrument settings and actions below for the modeled subset. Write touchscreen navigation and remaining settings in prose. Connected probe clips share a protective-earth reference in the analyzer. Check each ground path separately with the circuit unpowered. Never connect a clip to a positive rail or bridge isolated returns. For a meter check of a single clip, leave BNCs disconnected and other clips free so a shared earth path cannot mask the result.

### Building a walkthrough

1. Put stable jumpers in `circuit`. Create each selectable meter lead, BNC, tip, clip and temporary USB cable once as `lead`. A cable from `pc:USB` to `esp:USB` represents the whole USB connection. It is not a GPIO wire. Use exactly one intended ESP power source.
2. Each step is a **complete snapshot**. The guide shows all devices, every circuit wire, and exactly the temporary wires named in that step's `leads`. It highlights the endpoint nets of these leads. It does not carry over any previous lead. The Connections list follows diagram wire order. A step with `leads: []` shows no temporary wiring. An action can show its own leads instead and highlight what it uses.
3. Separate power-off setup, arming and power-on capture. Remove meter routes before powering. Repeat both BNCs, clips and tips for every scope step. Add the USB lead only when it should be connected. The power badge describes the required state and does not change connections by itself. Include an explicit instruction to wait for the real instrument to arm.
4. To move CH2 from 3V3 to reset, make a new tip wire to `RST:test`. Replace the old tip ID in each subsequent step. Remove power and verify zero voltage before changing the probe. Do not include both destinations at once. The existing breadboard coordinate for RST is given above.
5. Text must state when to proceed or stop. Numeric bounds are descriptive metadata. The 9.2-10 kΩ range below is the requested in-circuit bench criterion, not a universal resistor tolerance. The 1.5 V rising trigger is an example capture setting, not a GPIO safety limit.
6. In Edit mode, **Circuit only** omits leads and **All test leads** overlays even mutually exclusive routes. Interpret a measurement in Guide. In the all-leads view, warnings for guided diagrams are computed per step with unassigned leads added to each. Keep no orphan leads.

### What the analyzer can miss

The analyzer can flag misaligned mounts, occupied holes, missing required nets, known rail conflicts, GPIO overvoltage from modeled rails, some isolation bridges, scope ground issues, powered Ω or continuity modes, current socket conflicts and some competing sources. A catalog signal string that mentions a voltage range does not imply a modeled supply or enforce that range. Independent supply returns, USB earth paths, hidden circuitry, shorts through real components and actual physical contact cannot be inferred. For DFR0845, keep logic `-` separate from isolated `GND` and distinguish `12V` output from `IN+` input. Unknown or unverified devices must not be energized on the strength of the drawing.

## Troubleshooting a generated diagram

| Message or symptom | What to check first |
| --- | --- |
| Invalid version or metadata | Numeric version, nonempty title and verification strings, lowercase power and warnings array. |
| Invalid or duplicate device | Separate the instance ID from the catalog type. Check for duplicate IDs and quoted coordinates. |
| Invalid wire or endpoint | Verify both instance IDs, exact pin spellings and case. Check for a duplicate wire ID or identical endpoints. |
| Invalid wire style or route | Check kind, six-digit hex color and numeric bend pairs. |
| Invalid step or lead reference | List only existing lead IDs and include every required text field, power and leads. |
| Invalid meter or mode | Set both fields together and use the meter instance ID. Remove both on a scope-only step. |
| Missing highlights | Check Guide mode, step membership and the route endpoint. An unlisted lead is hidden. |
| Disconnected after import | Check mount ID, rotation, offsets and every pin-to-hole match. A valid ID cannot fix a misaligned footprint. |
| Two warnings about a hole | Check both physical mounts and active wires. Move the extra connection to a different free hole on the same strip. |
| Diagram appears very small | Check all device coordinates and all via points, including inactive leads. Fit includes all of them. |

### Optional hardware cross-checks

No external reference is needed to construct the JSON. For real assembly, compare the actual equipment with the [Espressif pinout](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html), [mechanical dimensions](https://dl.espressif.com/dl/schematics/PCB_ESP32-C3-DEVKITM-1_V1_20200915AA.pdf#page=6), [BB830 datasheet](https://www.busboard.com/documents/datasheets/BPS-DAT-%28BB830%29-Datasheet.pdf), [RIGOL DHO800 user guide](https://au.rigol.com/Images/DHO800_UserGuide_EN_tcm7-5920.pdf) and [PeakTech 4390 manual](https://www.peaktech.de/media/fd/42/8d/1688116234/PeakTech_4390_06-2023_PL.pdf). Follow the instrument manufacturers’ safety limits and verify the actual probe ratings.

## Composing equipment diagrams

Discover `equipment` on `GET /api/catalog` for the count, categories, support levels, inventory summary and type IDs. Read one type on `GET /api/catalog/components/{type}`, or all in `devices` on `GET /api/catalog`. Use the exact `pins[].id` for a terminal, including a whole connector like USB. The label may differ. Only `mountPins` have electrical breadboard geometry. `capabilities.geometry` describes artwork and `panel.controls` names interactive controls. Never put these catalog properties on a diagram device.

Start with separate device IDs, even for identical units. For three SEN0601 instances use IDs like `soil1`, `soil2`, `soil3`. Resolve Modbus addresses individually before sharing a bus. Distinct instance IDs do not change a sensor address. Add a single power source per intended rail, trace the return explicitly and keep isolation barriers intact. DC adapter + and − represent logical outputs, never a guess at center polarity. Never assume a cable or battery is available just because the port exists.

For the backup `pico`, use A or B with a probe BNC. GND represents common shell reference. AWG is an output. Neither input is modeled as a differential channel. The primary RIGOL and PeakTech are shown together in Example 4. Use diagram steps with text instructions for equipment lacking interactive controls. All examples below are proposals or illustrations, never records of an actual connection.

## Complete importable examples

Each fenced block below contains a separate complete document. Copy the contents without the fence. The common board placement is proposed, not physically verified. Colors identify routes, not guaranteed wire insulation.

### Example 1 · GPIO5 pull-down on BB830

A board, a mounted 10 kΩ resistor and two physical jumpers. The inspection step keeps the circuit unpowered.

```json
{
  "version": 2,
  "title": {
    "en": "GPIO5 pull-down on BB830",
    "ru": "Подтяжка GPIO5 к земле на BB830"
  },
  "verification": {
    "en": "Proposed · verify physical wiring",
    "ru": "Предлагаемая схема · проверьте реальные соединения"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Keep actuators disconnected. Verify jumper positions and polarity before power.",
      "ru": "Не подключайте исполнительные устройства. Перед подачей питания проверьте положение перемычек и полярность."
    }
  ],
  "devices": [
    {
      "id": "esp",
      "type": "esp",
      "x": 405,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "R1",
      "type": "resistor",
      "x": 755,
      "y": 522,
      "ohms": 10000,
      "rotation": 270,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    }
  ],
  "wires": [
    {
      "id": "pull",
      "from": "board:j30",
      "to": "board:g44",
      "color": "#40dc9a",
      "kind": "circuit",
      "via": [
        [
          496,
          630
        ],
        [
          692,
          630
        ],
        [
          692,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "return",
      "from": "board:j28",
      "to": "board:g51",
      "color": "#161c27",
      "kind": "circuit",
      "via": [
        [
          464,
          696
        ],
        [
          858,
          696
        ],
        [
          858,
          566
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "esp:J3.10",
      "R1:1"
    ],
    [
      "esp:J3.12",
      "R1:2"
    ]
  ],
  "steps": [
    {
      "title": {
        "en": "Inspect the unpowered circuit",
        "ru": "Осмотрите обесточенную схему"
      },
      "power": "off",
      "leads": [],
      "instruction": {
        "en": "Unplug USB and all other power. Keep actuators disconnected. Confirm zero voltage. Verify USB faces left, J1 spans b39 to b25 and J3 spans i39 to i25. Check R1 at h44 and h51 and the two jumpers.",
        "ru": "Отключите USB и остальные источники питания. Не подключайте исполнительные устройства. Убедитесь в отсутствии напряжения. Проверьте, что USB слева, J1 занимает b39-b25, а J3 - i39-i25. Проверьте R1 в h44 и h51 и обе перемычки."
      },
      "expected": {
        "en": "IO5 reaches h44 via j30 to g44. GND reaches h51 via j28 to g51. R1 is 10 kΩ.",
        "ru": "IO5 соединён с h44 через j30-g44. GND соединён с h51 через j28-g51. R1 имеет сопротивление 10 kΩ."
      },
      "stop": {
        "en": "Keep power off if any label, placement or value differs. Inspect for shorts before proceeding.",
        "ru": "Если маркировка, расположение или номинал отличаются, не подавайте питание. Перед продолжением исключите короткие замыкания."
      },
      "id": "1a97550cd62e73746ae3f4f6f365aeed"
    }
  ],
  "kind": "procedure"
}
```

### Example 2 · GPIO5 boot capture with DHO814

Use only after the independent pre-power checks have passed. The first two steps keep USB out of the picture electrically. The cable remains visible as a device.

```json
{
  "version": 2,
  "title": {
    "en": "GPIO5 boot capture with DHO814",
    "ru": "Запись запуска GPIO5 с DHO814"
  },
  "verification": {
    "en": "Proposed · verify physical wiring",
    "ru": "Предлагаемая схема · проверьте реальные соединения"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Keep actuators disconnected. Verify jumper positions and polarity before power.",
      "ru": "Не подключайте исполнительные устройства. Перед подачей питания проверьте положение перемычек и полярность."
    }
  ],
  "devices": [
    {
      "id": "esp",
      "type": "esp",
      "x": 405,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "R1",
      "type": "resistor",
      "x": 755,
      "y": 522,
      "ohms": 10000,
      "rotation": 270,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "rigol",
      "type": "scope",
      "x": 166,
      "y": 40
    },
    {
      "id": "P1",
      "type": "probe",
      "x": 141,
      "y": 773,
      "ratio": 10
    },
    {
      "id": "P2",
      "type": "probe",
      "x": 537,
      "y": 161,
      "ratio": 10
    },
    {
      "id": "pc",
      "type": "usb",
      "x": 22,
      "y": 287
    },
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "GND1",
      "type": "post",
      "x": 536,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "GND2",
      "type": "post",
      "x": 632,
      "y": 410,
      "rotation": 0,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "IO5",
      "type": "post",
      "x": 712,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "3V3",
      "type": "post",
      "x": 616,
      "y": 410,
      "rotation": 0,
      "mount": "board",
      "evidence": "planned"
    }
  ],
  "wires": [
    {
      "id": "pull",
      "from": "board:j30",
      "to": "board:g44",
      "color": "#40dc9a",
      "kind": "circuit",
      "via": [
        [
          496,
          630
        ],
        [
          692,
          630
        ],
        [
          692,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "return",
      "from": "board:j28",
      "to": "board:g51",
      "color": "#161c27",
      "kind": "circuit",
      "via": [
        [
          464,
          696
        ],
        [
          858,
          696
        ],
        [
          858,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "bnc1",
      "from": "rigol:CH1",
      "to": "P1:BNC",
      "color": "#ffcd3c",
      "kind": "lead",
      "via": [
        [
          206,
          256
        ],
        [
          -48,
          256
        ],
        [
          -48,
          797
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "bnc2",
      "from": "rigol:CH2",
      "to": "P2:BNC",
      "color": "#33cdf2",
      "kind": "lead",
      "via": [
        [
          264,
          304
        ],
        [
          517,
          304
        ],
        [
          517,
          185
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "clip1",
      "from": "P1:clip",
      "to": "GND1:test",
      "color": "#161c27",
      "kind": "lead",
      "via": [
        [
          293,
          880
        ],
        [
          544,
          880
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "clip2",
      "from": "P2:clip",
      "to": "GND2:test",
      "color": "#161c27",
      "kind": "lead",
      "via": [
        [
          689,
          327
        ],
        [
          640,
          327
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "tip1",
      "from": "P1:tip",
      "to": "IO5:test",
      "color": "#ffcd3c",
      "kind": "lead",
      "via": [
        [
          357,
          797
        ],
        [
          357,
          728
        ],
        [
          720,
          728
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "tip2",
      "from": "P2:tip",
      "to": "3V3:test",
      "color": "#33cdf2",
      "kind": "lead",
      "via": [
        [
          760,
          185
        ],
        [
          760,
          300
        ],
        [
          624,
          300
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "usb",
      "from": "pc:USB",
      "to": "esp:USB",
      "color": "#44dba1",
      "kind": "lead",
      "via": [
        [
          187,
          309
        ],
        [
          187,
          504
        ],
        [
          380,
          504
        ],
        [
          380,
          526
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "esp:J3.10",
      "R1:1"
    ],
    [
      "esp:J3.12",
      "R1:2"
    ],
    [
      "esp:J3.7",
      "GND1:test"
    ],
    [
      "esp:J1.1",
      "GND2:test"
    ],
    [
      "esp:J3.10",
      "IO5:test"
    ],
    [
      "esp:J1.2",
      "3V3:test"
    ]
  ],
  "steps": [
    {
      "title": {
        "en": "Attach both probes",
        "ru": "Подключите оба щупа"
      },
      "instruction": {
        "en": "Proceed only after power-off pull-down, rail short and clip checks pass. Remove the meter. Confirm logic GND may share earth. Verify compensated 10× probes and 10× channels. Connect BNCs, GND clips, then tips.",
        "ru": "Продолжайте только после успешной проверки подтяжки, отсутствия короткого замыкания шины и контактов зажимов при отключённом питании. Уберите мультиметр. Проверьте допустимость соединения GND логической части с защитным заземлением. Проверьте компенсацию щупов и установки 10× на щупах и каналах. Подключите BNC, зажимы GND и затем наконечники."
      },
      "expected": {
        "en": "CH1 on IO5 and CH2 on 3V3. Both clips secure on logic GND.",
        "ru": "CH1 на IO5, CH2 на 3V3. Оба зажима надёжно подключены к GND логической части."
      },
      "stop": {
        "en": "Stop if ground compatibility is uncertain or a grabber bridges pins.",
        "ru": "Остановитесь, если не уверены в совместимости заземлений или захват замыкает соседние выводы."
      },
      "leads": [
        "bnc1",
        "bnc2",
        "clip1",
        "clip2",
        "tip1",
        "tip2"
      ],
      "power": "off",
      "id": "31cc33fa1a5f77344381023817264c23"
    },
    {
      "title": {
        "en": "Arm the capture",
        "ru": "Подготовьте осциллограф к захвату"
      },
      "instruction": {
        "en": "With USB unplugged, select DC coupling, 1 V/div, 100 ms/div and a CH2 rising edge at 1.5 V. Use single acquisition with pre-trigger history. Arm the scope and confirm it is waiting.",
        "ru": "При отключённом USB выберите связь DC, 1 V/дел., развёртку 100 ms/дел. и запуск по нарастающему фронту CH2 на уровне 1,5 V. Выберите одиночный захват с предысторией. Переведите осциллограф в режим ожидания и убедитесь, что он ждёт запуска."
      },
      "expected": {
        "en": "The scope is armed and waiting for the supply ramp.",
        "ru": "Осциллограф готов к захвату и ожидает нарастания напряжения питания."
      },
      "stop": {
        "en": "Leave power off if the trigger is already satisfied or acquisition fails to arm.",
        "ru": "Не подавайте питание, если условие запуска уже выполнено или прибор не переходит в режим ожидания."
      },
      "leads": [
        "bnc1",
        "bnc2",
        "clip1",
        "clip2",
        "tip1",
        "tip2"
      ],
      "power": "off",
      "id": "b94554b3caf6fa53debc605fa3e6aa57"
    },
    {
      "title": {
        "en": "Apply USB power",
        "ru": "Подайте питание по USB"
      },
      "preview": {
        "kind": "scope",
        "device": "rigol",
        "timeDiv": 0.1,
        "trigger": {
          "source": 2,
          "level": 1.5,
          "position": 0.1,
          "edge": "rising"
        },
        "channels": [
          {
            "channel": 2,
            "label": {
              "en": "3V3",
              "ru": "3V3"
            },
            "wave": "ramp",
            "low": 0,
            "high": 3.3,
            "vDiv": 1,
            "duration": 0.024
          },
          {
            "channel": 1,
            "label": {
              "en": "GPIO5",
              "ru": "GPIO5"
            },
            "wave": "low",
            "vDiv": 1,
            "low": 0
          }
        ],
        "note": {
          "en": "Illustrative timing only. Investigate any GPIO5 HIGH pulse. Review the real capture and its coverage before proceeding. This sketch cannot establish a pass.",
          "ru": "Временные интервалы условны. Выясните причину любого импульса высокого уровня на GPIO5. Перед продолжением проверьте реальную запись и охваченный ею интервал. По рисунку нельзя засчитать проверку."
        }
      },
      "instruction": {
        "en": "Only while armed, connect Micro-B USB as the sole supply. Review CH1 and CH2 through the captured startup interval and verify time coverage. Disconnect USB afterward.",
        "ru": "Только в режиме ожидания запуска подключите Micro-B USB как единственный источник питания. Просмотрите CH1 и CH2 за записанный интервал запуска и проверьте полноту охвата. Затем отключите USB."
      },
      "expected": {
        "en": "CH2 rises toward 3.3 V. Inspect CH1 for unexpected HIGH pulses throughout the record.",
        "ru": "CH2 поднимается примерно до 3,3 V. Просмотрите всю запись CH1 на наличие неожиданных импульсов высокого уровня."
      },
      "stop": {
        "en": "Disconnect USB on abnormal behavior. Stop on any excursion or incomplete capture. One trace cannot prove startup safety.",
        "ru": "При отклонениях отключите USB. Остановитесь при любом выбросе или неполной записи. Одна осциллограмма не доказывает безопасность запуска."
      },
      "leads": [
        "bnc1",
        "bnc2",
        "clip1",
        "clip2",
        "tip1",
        "tip2",
        "usb"
      ],
      "power": "on",
      "id": "db62e435693885acec1f93f678068e09"
    }
  ],
  "kind": "procedure"
}
```

### Example 3 · GPIO5 and 3V3 checks with P4390

The meter uses the same black reference in both steps. The red destination and the selected mode change. The board remains off.

```json
{
  "version": 2,
  "title": {
    "en": "GPIO5 and 3V3 checks with P4390",
    "ru": "Проверка GPIO5 и 3V3 с P4390"
  },
  "verification": {
    "en": "Proposed · verify physical wiring",
    "ru": "Предлагаемая схема · проверьте реальные соединения"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Keep actuators disconnected. Verify jumper positions and polarity before power.",
      "ru": "Не подключайте исполнительные устройства. Перед подачей питания проверьте положение перемычек и полярность."
    }
  ],
  "devices": [
    {
      "id": "esp",
      "type": "esp",
      "x": 405,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "R1",
      "type": "resistor",
      "x": 755,
      "y": 522,
      "ohms": 10000,
      "rotation": 270,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "DMM",
      "type": "meter",
      "x": 828,
      "y": 754,
      "mode": "off"
    },
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "COM",
      "type": "post",
      "x": 408,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "IO5",
      "type": "post",
      "x": 712,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "3V3",
      "type": "post",
      "x": 616,
      "y": 410,
      "rotation": 0,
      "mount": "board",
      "evidence": "planned"
    }
  ],
  "wires": [
    {
      "id": "pull",
      "from": "board:j30",
      "to": "board:g44",
      "color": "#40dc9a",
      "kind": "circuit",
      "via": [
        [
          496,
          630
        ],
        [
          692,
          630
        ],
        [
          692,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "return",
      "from": "board:j28",
      "to": "board:g51",
      "color": "#161c27",
      "kind": "circuit",
      "via": [
        [
          464,
          696
        ],
        [
          858,
          696
        ],
        [
          858,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "black",
      "from": "DMM:COM",
      "to": "COM:test",
      "color": "#161c27",
      "kind": "lead",
      "via": [
        [
          961,
          1155
        ],
        [
          416,
          1155
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "red",
      "from": "DMM:VΩ",
      "to": "IO5:test",
      "color": "#ff4e59",
      "kind": "lead",
      "via": [
        [
          1011,
          1130
        ],
        [
          772,
          1130
        ],
        [
          772,
          714
        ],
        [
          720,
          714
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "supply",
      "from": "DMM:VΩ",
      "to": "3V3:test",
      "color": "#ff4e59",
      "kind": "lead",
      "via": [
        [
          1011,
          1140
        ],
        [
          1084,
          1140
        ],
        [
          1084,
          294
        ],
        [
          624,
          294
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "esp:J3.10",
      "R1:1"
    ],
    [
      "esp:J3.12",
      "R1:2"
    ],
    [
      "esp:J3.15",
      "COM:test"
    ],
    [
      "esp:J3.10",
      "IO5:test"
    ],
    [
      "esp:J1.2",
      "3V3:test"
    ]
  ],
  "steps": [
    {
      "title": {
        "en": "Check the pull-down",
        "ru": "Проверьте подтяжку к земле"
      },
      "preview": {
        "kind": "meter",
        "dial": "ohms",
        "value": 9.6,
        "unit": "kΩ",
        "precision": 2,
        "range": [
          9.2,
          10
        ],
        "note": {
          "en": "9.60 kΩ is an example within the bench range. Allow for settling and parallel paths in circuit.",
          "ru": "9,60 kΩ - пример в пределах диапазона для стенда. Дождитесь стабилизации и учитывайте параллельные цепи на плате."
        }
      },
      "instruction": {
        "en": "Remove all power, discharge safely and verify zero voltage. Keep actuators disconnected. Select Ω. Black COM to the GND post at j25, red VΩ to the IO5 post at j44.",
        "ru": "Отключите все источники питания, безопасно разрядите цепь и убедитесь в отсутствии напряжения. Не подключайте исполнительные устройства. Выберите Ω. Подключите чёрный COM к точке GND на j25, красный VΩ - к точке IO5 на j44."
      },
      "expected": {
        "en": "9.2-10 kΩ after settling",
        "ru": "9,2-10 kΩ после стабилизации показаний"
      },
      "stop": {
        "en": "Stop on OL, near zero or outside the bench range. Inspect R1 and its contacts.",
        "ru": "Если отображается OL, значение близко к нулю или выходит за пределы диапазона для этого стенда, остановитесь. Проверьте R1 и его контакты."
      },
      "leads": [
        "black",
        "red"
      ],
      "mode": "resistance",
      "meter": "DMM",
      "power": "off",
      "min": 9.2,
      "max": 10,
      "unit": "kΩ",
      "id": "dfab06ee57a1c6da2b20c34d3efd0700"
    },
    {
      "title": {
        "en": "Rule out a rail short",
        "ru": "Исключите короткое замыкание шины"
      },
      "preview": {
        "kind": "meter",
        "dial": "continuity",
        "state": "noTone",
        "note": {
          "en": "A brief charging tone may occur. The settled resistance is unknown. Silence alone cannot verify safe wiring.",
          "ru": "При заряде конденсаторов возможен краткий сигнал. Установившееся сопротивление неизвестно. Отсутствие звука само по себе не подтверждает безопасность подключения."
        }
      },
      "instruction": {
        "en": "Leave all supplies and probes disconnected. Confirm zero voltage. Lift both leads before selecting continuity. Black COM to j25 GND post, red VΩ to a38 3V3 post. Allow capacitors to settle. Remove both leads afterward.",
        "ru": "Оставьте все источники питания и щупы осциллографа отключёнными. Убедитесь в отсутствии напряжения. Отведите оба щупа перед выбором прозвонки. Чёрный COM подключите к GND на j25, красный VΩ к 3V3 на a38. Дождитесь стабилизации и затем уберите оба щупа."
      },
      "expected": {
        "en": "No sustained beep or persistent near-zero resistance",
        "ru": "Нет непрерывного сигнала или устойчивого сопротивления, близкого к нулю"
      },
      "stop": {
        "en": "Stop on sustained continuity or an uncertain result. Inspect the rails.",
        "ru": "При непрерывном сигнале или сомнительном результате остановитесь. Проверьте шины."
      },
      "leads": [
        "black",
        "supply"
      ],
      "mode": "continuity",
      "meter": "DMM",
      "power": "off",
      "id": "5538527935eb7f1fd73f2f935554ca63"
    }
  ],
  "kind": "procedure"
}
```

### Example 4 · GPIO5 boot with P4390 and DHO814

Use this complete seven-step sequence for a combined task. The two clip tests use disconnected BNCs. The final step adds USB only after arming.

```json
{
  "version": 2,
  "title": {
    "en": "GPIO5 boot with P4390 and DHO814",
    "ru": "Запуск GPIO5 с P4390 и DHO814"
  },
  "verification": {
    "en": "Proposed · verify physical wiring",
    "ru": "Предлагаемая схема · проверьте реальные соединения"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Keep actuators disconnected. Verify jumper positions and polarity before power.",
      "ru": "Не подключайте исполнительные устройства. Перед подачей питания проверьте положение перемычек и полярность."
    }
  ],
  "devices": [
    {
      "id": "esp",
      "type": "esp",
      "x": 405,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "R1",
      "type": "resistor",
      "x": 755,
      "y": 522,
      "ohms": 10000,
      "rotation": 270,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "DMM",
      "type": "meter",
      "x": 828,
      "y": 754,
      "mode": "off"
    },
    {
      "id": "rigol",
      "type": "scope",
      "x": 166,
      "y": 40
    },
    {
      "id": "P1",
      "type": "probe",
      "x": 141,
      "y": 773,
      "ratio": 10
    },
    {
      "id": "P2",
      "type": "probe",
      "x": 537,
      "y": 161,
      "ratio": 10
    },
    {
      "id": "pc",
      "type": "usb",
      "x": 22,
      "y": 287
    },
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "GND1",
      "type": "post",
      "x": 536,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "GND2",
      "type": "post",
      "x": 632,
      "y": 410,
      "rotation": 0,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "COM",
      "type": "post",
      "x": 408,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "IO5",
      "type": "post",
      "x": 712,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "3V3",
      "type": "post",
      "x": 616,
      "y": 410,
      "rotation": 0,
      "mount": "board",
      "evidence": "planned"
    }
  ],
  "wires": [
    {
      "id": "pull",
      "from": "board:j30",
      "to": "board:g44",
      "color": "#40dc9a",
      "kind": "circuit",
      "via": [
        [
          496,
          630
        ],
        [
          692,
          630
        ],
        [
          692,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "return",
      "from": "board:j28",
      "to": "board:g51",
      "color": "#161c27",
      "kind": "circuit",
      "via": [
        [
          464,
          696
        ],
        [
          858,
          696
        ],
        [
          858,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "black",
      "from": "DMM:COM",
      "to": "COM:test",
      "color": "#161c27",
      "kind": "lead",
      "via": [
        [
          961,
          1155
        ],
        [
          416,
          1155
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "red",
      "from": "DMM:VΩ",
      "to": "IO5:test",
      "color": "#ff4e59",
      "kind": "lead",
      "via": [
        [
          1011,
          1130
        ],
        [
          772,
          1130
        ],
        [
          772,
          714
        ],
        [
          720,
          714
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "supply",
      "from": "DMM:VΩ",
      "to": "3V3:test",
      "color": "#ff4e59",
      "kind": "lead",
      "via": [
        [
          1011,
          1140
        ],
        [
          1084,
          1140
        ],
        [
          1084,
          294
        ],
        [
          624,
          294
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "bnc1",
      "from": "rigol:CH1",
      "to": "P1:BNC",
      "color": "#ffcd3c",
      "kind": "lead",
      "via": [
        [
          206,
          256
        ],
        [
          -48,
          256
        ],
        [
          -48,
          797
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "bnc2",
      "from": "rigol:CH2",
      "to": "P2:BNC",
      "color": "#33cdf2",
      "kind": "lead",
      "via": [
        [
          264,
          304
        ],
        [
          517,
          304
        ],
        [
          517,
          185
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "clip1",
      "from": "P1:clip",
      "to": "GND1:test",
      "color": "#161c27",
      "kind": "lead",
      "via": [
        [
          293,
          880
        ],
        [
          544,
          880
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "clip2",
      "from": "P2:clip",
      "to": "GND2:test",
      "color": "#161c27",
      "kind": "lead",
      "via": [
        [
          689,
          327
        ],
        [
          640,
          327
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "test1",
      "from": "DMM:VΩ",
      "to": "P1:clip",
      "color": "#ff4e59",
      "kind": "lead",
      "via": [
        [
          1011,
          1155
        ],
        [
          293,
          1155
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "test2",
      "from": "DMM:VΩ",
      "to": "P2:clip",
      "color": "#ff4e59",
      "kind": "lead",
      "via": [
        [
          1011,
          1155
        ],
        [
          1084,
          1155
        ],
        [
          1084,
          219
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "tip1",
      "from": "P1:tip",
      "to": "IO5:test",
      "color": "#ffcd3c",
      "kind": "lead",
      "via": [
        [
          357,
          797
        ],
        [
          357,
          728
        ],
        [
          720,
          728
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "tip2",
      "from": "P2:tip",
      "to": "3V3:test",
      "color": "#33cdf2",
      "kind": "lead",
      "via": [
        [
          760,
          185
        ],
        [
          760,
          300
        ],
        [
          624,
          300
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "usb",
      "from": "pc:USB",
      "to": "esp:USB",
      "color": "#44dba1",
      "kind": "lead",
      "via": [
        [
          187,
          309
        ],
        [
          187,
          504
        ],
        [
          380,
          504
        ],
        [
          380,
          526
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "esp:J3.10",
      "R1:1"
    ],
    [
      "esp:J3.12",
      "R1:2"
    ],
    [
      "esp:J3.7",
      "GND1:test"
    ],
    [
      "esp:J1.1",
      "GND2:test"
    ],
    [
      "esp:J3.15",
      "COM:test"
    ],
    [
      "esp:J3.10",
      "IO5:test"
    ],
    [
      "esp:J1.2",
      "3V3:test"
    ]
  ],
  "steps": [
    {
      "title": {
        "en": "Check the pull-down",
        "ru": "Проверьте подтяжку к земле"
      },
      "preview": {
        "kind": "meter",
        "dial": "ohms",
        "value": 9.6,
        "unit": "kΩ",
        "precision": 2,
        "range": [
          9.2,
          10
        ],
        "note": {
          "en": "9.60 kΩ is an example within the bench range. Allow for settling and parallel paths in circuit.",
          "ru": "9,60 kΩ - пример в пределах диапазона для стенда. Дождитесь стабилизации и учитывайте параллельные цепи на плате."
        }
      },
      "instruction": {
        "en": "Remove all power, discharge safely and verify zero voltage. Keep actuators disconnected. Select Ω. Black COM to the GND post at j25, red VΩ to the IO5 post at j44.",
        "ru": "Отключите все источники питания, безопасно разрядите цепь и убедитесь в отсутствии напряжения. Не подключайте исполнительные устройства. Выберите Ω. Подключите чёрный COM к точке GND на j25, красный VΩ - к точке IO5 на j44."
      },
      "expected": {
        "en": "9.2-10 kΩ after settling",
        "ru": "9,2-10 kΩ после стабилизации показаний"
      },
      "stop": {
        "en": "Stop on OL, near zero or outside the bench range. Inspect R1 and its contacts.",
        "ru": "Если отображается OL, значение близко к нулю или выходит за пределы диапазона для этого стенда, остановитесь. Проверьте R1 и его контакты."
      },
      "leads": [
        "black",
        "red"
      ],
      "mode": "resistance",
      "meter": "DMM",
      "power": "off",
      "min": 9.2,
      "max": 10,
      "unit": "kΩ",
      "id": "5027aaa0f316bfb9ee4656238b47d20a"
    },
    {
      "title": {
        "en": "Check CH1 ground",
        "ru": "Проверьте заземление щупа CH1"
      },
      "preview": {
        "kind": "meter",
        "dial": "continuity",
        "state": "continuity",
        "note": {
          "en": "Listen for a steady tone. Compare with the resistance of the leads together.",
          "ru": "Сигнал должен быть непрерывным. Сравните показание с сопротивлением замкнутых между собой щупов."
        }
      },
      "instruction": {
        "en": "With tips free and BNCs unplugged, attach only the CH1 clip to the indicated board GND. Select continuity. Touch red to exposed clip metal, black to board GND.",
        "ru": "Отведите измерительные щупы и отсоедините разъёмы BNC. Подключите к указанному GND платы только зажим CH1. Включите прозвонку. Коснитесь красным щупом открытой металлической части зажима, чёрным - GND платы."
      },
      "expected": {
        "en": "Steady beep and near lead resistance",
        "ru": "Непрерывный звуковой сигнал и сопротивление, близкое к сопротивлению измерительных проводов"
      },
      "stop": {
        "en": "Stop if intermittent or open. Remove the clip after checking.",
        "ru": "Если контакт пропадает или цепь разомкнута, остановитесь. После проверки снимите зажим."
      },
      "leads": [
        "black",
        "clip1",
        "test1"
      ],
      "mode": "continuity",
      "meter": "DMM",
      "power": "off",
      "id": "badfa33bf6a8d9917bad700c9b7e9050"
    },
    {
      "title": {
        "en": "Check CH2 ground",
        "ru": "Проверьте заземление щупа CH2"
      },
      "preview": {
        "kind": "meter",
        "dial": "continuity",
        "state": "continuity",
        "note": {
          "en": "Listen for a steady tone. Compare with the resistance of the leads together.",
          "ru": "Сигнал должен быть непрерывным. Сравните показание с сопротивлением замкнутых между собой щупов."
        }
      },
      "instruction": {
        "en": "With tips free and BNCs unplugged, attach only the CH2 clip to the indicated board GND. Select continuity. Touch red to exposed clip metal, black to board GND.",
        "ru": "Отведите измерительные щупы и отсоедините разъёмы BNC. Подключите к указанному GND платы только зажим CH2. Включите прозвонку. Коснитесь красным щупом открытой металлической части зажима, чёрным - GND платы."
      },
      "expected": {
        "en": "Steady beep and near lead resistance",
        "ru": "Непрерывный звуковой сигнал и сопротивление, близкое к сопротивлению измерительных проводов"
      },
      "stop": {
        "en": "Stop if intermittent or open. Remove the clip after checking.",
        "ru": "Если контакт пропадает или цепь разомкнута, остановитесь. После проверки снимите зажим."
      },
      "leads": [
        "black",
        "clip2",
        "test2"
      ],
      "mode": "continuity",
      "meter": "DMM",
      "power": "off",
      "id": "ee2982f8925cdf2285eb6a4387112d59"
    },
    {
      "title": {
        "en": "Rule out a rail short",
        "ru": "Исключите короткое замыкание шины"
      },
      "preview": {
        "kind": "meter",
        "dial": "continuity",
        "state": "noTone",
        "note": {
          "en": "A brief charging tone may occur. The settled resistance is unknown. Silence alone cannot verify safe wiring.",
          "ru": "При заряде конденсаторов возможен краткий сигнал. Установившееся сопротивление неизвестно. Отсутствие звука само по себе не подтверждает безопасность подключения."
        }
      },
      "instruction": {
        "en": "Leave all supplies and probes disconnected. Confirm zero voltage. Lift both leads before selecting continuity. Black COM to j25 GND post, red VΩ to a38 3V3 post. Allow capacitors to settle. Remove both leads afterward.",
        "ru": "Оставьте все источники питания и щупы осциллографа отключёнными. Убедитесь в отсутствии напряжения. Отведите оба щупа перед выбором прозвонки. Чёрный COM подключите к GND на j25, красный VΩ к 3V3 на a38. Дождитесь стабилизации и затем уберите оба щупа."
      },
      "expected": {
        "en": "No sustained beep or persistent near-zero resistance",
        "ru": "Нет непрерывного сигнала или устойчивого сопротивления, близкого к нулю"
      },
      "stop": {
        "en": "Stop on sustained continuity or an uncertain result. Inspect the rails.",
        "ru": "При непрерывном сигнале или сомнительном результате остановитесь. Проверьте шины."
      },
      "leads": [
        "black",
        "supply"
      ],
      "mode": "continuity",
      "meter": "DMM",
      "power": "off",
      "id": "d6e8451b4ff480ca8edef439fb6072c6"
    },
    {
      "title": {
        "en": "Attach both probes",
        "ru": "Подключите оба щупа"
      },
      "instruction": {
        "en": "Proceed only after power-off pull-down, rail short and clip checks pass. Remove the meter. Confirm logic GND may share earth. Verify compensated 10× probes and 10× channels. Connect BNCs, GND clips, then tips.",
        "ru": "Продолжайте только после успешной проверки подтяжки, отсутствия короткого замыкания шины и контактов зажимов при отключённом питании. Уберите мультиметр. Проверьте допустимость соединения GND логической части с защитным заземлением. Проверьте компенсацию щупов и установки 10× на щупах и каналах. Подключите BNC, зажимы GND и затем наконечники."
      },
      "expected": {
        "en": "CH1 on IO5 and CH2 on 3V3. Both clips secure on logic GND.",
        "ru": "CH1 на IO5, CH2 на 3V3. Оба зажима надёжно подключены к GND логической части."
      },
      "stop": {
        "en": "Stop if ground compatibility is uncertain or a grabber bridges pins.",
        "ru": "Остановитесь, если не уверены в совместимости заземлений или захват замыкает соседние выводы."
      },
      "leads": [
        "bnc1",
        "bnc2",
        "clip1",
        "clip2",
        "tip1",
        "tip2"
      ],
      "power": "off",
      "id": "3951b0125298ab01ec2abbd4e51e86cd"
    },
    {
      "title": {
        "en": "Arm the capture",
        "ru": "Подготовьте осциллограф к захвату"
      },
      "instruction": {
        "en": "With USB unplugged, select DC coupling, 1 V/div, 100 ms/div and a CH2 rising edge at 1.5 V. Use single acquisition with pre-trigger history. Arm the scope and confirm it is waiting.",
        "ru": "При отключённом USB выберите связь DC, 1 V/дел., развёртку 100 ms/дел. и запуск по нарастающему фронту CH2 на уровне 1,5 V. Выберите одиночный захват с предысторией. Переведите осциллограф в режим ожидания и убедитесь, что он ждёт запуска."
      },
      "expected": {
        "en": "The scope is armed and waiting for the supply ramp.",
        "ru": "Осциллограф готов к захвату и ожидает нарастания напряжения питания."
      },
      "stop": {
        "en": "Leave power off if the trigger is already satisfied or acquisition fails to arm.",
        "ru": "Не подавайте питание, если условие запуска уже выполнено или прибор не переходит в режим ожидания."
      },
      "leads": [
        "bnc1",
        "bnc2",
        "clip1",
        "clip2",
        "tip1",
        "tip2"
      ],
      "power": "off",
      "id": "eb9dd631672285552d8f0140b13a8387"
    },
    {
      "title": {
        "en": "Apply USB power",
        "ru": "Подайте питание по USB"
      },
      "preview": {
        "kind": "scope",
        "device": "rigol",
        "timeDiv": 0.1,
        "trigger": {
          "source": 2,
          "level": 1.5,
          "position": 0.1,
          "edge": "rising"
        },
        "channels": [
          {
            "channel": 2,
            "label": {
              "en": "3V3",
              "ru": "3V3"
            },
            "wave": "ramp",
            "low": 0,
            "high": 3.3,
            "vDiv": 1,
            "duration": 0.024
          },
          {
            "channel": 1,
            "label": {
              "en": "GPIO5",
              "ru": "GPIO5"
            },
            "wave": "low",
            "vDiv": 1,
            "low": 0
          }
        ],
        "note": {
          "en": "Illustrative timing only. Investigate any GPIO5 HIGH pulse. Review the real capture and its coverage before proceeding. This sketch cannot establish a pass.",
          "ru": "Временные интервалы условны. Выясните причину любого импульса высокого уровня на GPIO5. Перед продолжением проверьте реальную запись и охваченный ею интервал. По рисунку нельзя засчитать проверку."
        }
      },
      "instruction": {
        "en": "Only while armed, connect Micro-B USB as the sole supply. Review CH1 and CH2 through the captured startup interval and verify time coverage. Disconnect USB afterward.",
        "ru": "Только в режиме ожидания запуска подключите Micro-B USB как единственный источник питания. Просмотрите CH1 и CH2 за записанный интервал запуска и проверьте полноту охвата. Затем отключите USB."
      },
      "expected": {
        "en": "CH2 rises toward 3.3 V. Inspect CH1 for unexpected HIGH pulses throughout the record.",
        "ru": "CH2 поднимается примерно до 3,3 V. Просмотрите всю запись CH1 на наличие неожиданных импульсов высокого уровня."
      },
      "stop": {
        "en": "Disconnect USB on abnormal behavior. Stop on any excursion or incomplete capture. One trace cannot prove startup safety.",
        "ru": "При отклонениях отключите USB. Остановитесь при любом выбросе или неполной записи. Одна осциллограмма не доказывает безопасность запуска."
      },
      "leads": [
        "bnc1",
        "bnc2",
        "clip1",
        "clip2",
        "tip1",
        "tip2",
        "usb"
      ],
      "power": "on",
      "id": "17acd2c2d85222f56db46fc79eb48f65"
    }
  ],
  "kind": "procedure"
}
```

### Example 5 · P4390 · GPIO5 pull-down with ordered actions

```json
{
  "version": 2,
  "title": {
    "en": "P4390 · GPIO5 pull-down",
    "ru": "P4390 · подтяжка GPIO5 к земле"
  },
  "verification": {
    "en": "Proposed · illustrated settings only",
    "ru": "Предлагаемая схема · настройки показаны для примера"
  },
  "warnings": [],
  "power": "off",
  "devices": [
    {
      "id": "esp",
      "type": "esp",
      "x": 405,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "R1",
      "type": "resistor",
      "x": 755,
      "y": 522,
      "ohms": 10000,
      "rotation": 270,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "DMM",
      "type": "meter",
      "x": 828,
      "y": 754,
      "mode": "off"
    },
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "COM",
      "type": "post",
      "x": 408,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "IO5",
      "type": "post",
      "x": 712,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "3V3",
      "type": "post",
      "x": 616,
      "y": 410,
      "rotation": 0,
      "mount": "board",
      "evidence": "planned"
    }
  ],
  "wires": [
    {
      "id": "pull",
      "from": "board:j30",
      "to": "board:g44",
      "color": "#40dc9a",
      "kind": "circuit",
      "via": [
        [
          496,
          630
        ],
        [
          692,
          630
        ],
        [
          692,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "return",
      "from": "board:j28",
      "to": "board:g51",
      "color": "#161c27",
      "kind": "circuit",
      "via": [
        [
          464,
          696
        ],
        [
          858,
          696
        ],
        [
          858,
          566
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "black",
      "from": "DMM:COM",
      "to": "COM:test",
      "color": "#161c27",
      "kind": "lead",
      "via": [
        [
          961,
          1155
        ],
        [
          416,
          1155
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "red",
      "from": "DMM:VΩ",
      "to": "IO5:test",
      "color": "#ff4e59",
      "kind": "lead",
      "via": [
        [
          1011,
          1130
        ],
        [
          772,
          1130
        ],
        [
          772,
          714
        ],
        [
          720,
          714
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "supply",
      "from": "DMM:VΩ",
      "to": "3V3:test",
      "color": "#ff4e59",
      "kind": "lead",
      "via": [
        [
          1011,
          1140
        ],
        [
          1084,
          1140
        ],
        [
          1084,
          294
        ],
        [
          624,
          294
        ]
      ],
      "evidence": "planned"
    }
  ],
  "steps": [
    {
      "title": {
        "en": "Prepare the meter",
        "ru": "Подготовьте мультиметр"
      },
      "instruction": {
        "en": "Unplug USB and every other supply. Keep actuators disconnected. Confirm zero voltage and discharge safely before Ω. Keep tips clear.",
        "ru": "Отключите USB и все остальные источники питания. Не подключайте исполнительные устройства. Перед измерением сопротивления убедитесь в отсутствии напряжения и безопасно разрядите цепь. Не касайтесь щупами контактов."
      },
      "expected": {
        "en": "Both plugs seated with leads clear of current jacks.",
        "ru": "Оба штекера вставлены до упора, токовые входы свободны."
      },
      "stop": {
        "en": "Stop if power is present, leads are damaged or the jacks differ.",
        "ru": "Остановитесь, если есть напряжение, провода повреждены или гнёзда отличаются."
      },
      "leads": [],
      "power": "off",
      "actions": [
        {
          "device": "DMM",
          "control": "COM",
          "instruction": {
            "en": "Disconnect all supplies and verify zero volts. With the selector OFF, insert black into COM, third jack from the left.",
            "ru": "Отключите все источники питания и проверьте отсутствие напряжения. Установите переключатель в OFF и вставьте чёрный провод в COM, третье гнездо слева."
          },
          "value": "plugged",
          "id": "8555ffea9f4aa254fde4e253ef363e47"
        },
        {
          "device": "DMM",
          "control": "VΩ",
          "instruction": {
            "en": "Insert red into the rightmost VΩHz jack. Leave both current inputs empty.",
            "ru": "Вставьте красный провод в крайнее правое гнездо VΩHz. Оставьте оба токовых входа свободными."
          },
          "value": "plugged",
          "id": "4d7607d2229581d3b1f88a977e939e8c"
        }
      ],
      "meter": "DMM",
      "mode": "off",
      "id": "dc5aee999884dcf9a38e4c8876840b18"
    },
    {
      "title": {
        "en": "Select resistance",
        "ru": "Выберите измерение сопротивления"
      },
      "instruction": {
        "en": "With tips free, check that the board is still unpowered.",
        "ru": "Отведите щупы и убедитесь, что плата по-прежнему обесточена."
      },
      "expected": {
        "en": "Resistance units on the real LCD. An open circuit indication is normal with free tips.",
        "ru": "На дисплее прибора видны единицы сопротивления. При разомкнутых щупах индикация обрыва нормальна."
      },
      "stop": {
        "en": "Stop if diode, continuity or current is selected.",
        "ru": "Не продолжайте, если выбран режим проверки диодов, прозвонки или измерения тока."
      },
      "leads": [],
      "power": "off",
      "actions": [
        {
          "device": "DMM",
          "control": "dial.ohms",
          "instruction": {
            "en": "Turn the pointer to Ω between TEMP and capacitance. Check the Ω annunciator.",
            "ru": "Поверните указатель к Ω между TEMP и символом ёмкости. Убедитесь, что на дисплее виден символ Ω."
          },
          "id": "8c8b93086254930abf80ad68134a8bae"
        }
      ],
      "meter": "DMM",
      "mode": "resistance",
      "id": "f2dc5f5fcaf69cfb9cfb86cbd57adfd8"
    },
    {
      "title": {
        "en": "Measure the pull-down",
        "ru": "Измерьте сопротивление подтяжки"
      },
      "instruction": {
        "en": "Verify R1 at h44-h51. IO5 reaches h44 through j30-g44. GND reaches h51 through j28-g51.",
        "ru": "Проверьте R1 в h44-h51. IO5 соединён с h44 через j30-g44, GND с h51 через j28-g51."
      },
      "expected": {
        "en": "9.2-10 kΩ after settling for this bench check.",
        "ru": "Для этого стенда после стабилизации ожидается 9,2-10 kΩ."
      },
      "stop": {
        "en": "Stop on OL, near zero or outside the proposed range. Lift both tips before moving the dial.",
        "ru": "При OL, показании вблизи нуля или за пределами указанного диапазона остановитесь. Перед поворотом переключателя отведите оба щупа."
      },
      "leads": [
        "black",
        "red"
      ],
      "power": "off",
      "actions": [
        {
          "device": "DMM",
          "control": "COM",
          "instruction": {
            "en": "Touch the black tip to the exposed GND jumper at j25 (J3.15).",
            "ru": "Коснитесь чёрным щупом открытого контакта перемычки GND на j25 (J3.15)."
          },
          "wire": "black",
          "id": "6b4bed1a908a84a6043dd52aecc11c2a"
        },
        {
          "device": "DMM",
          "control": "VΩ",
          "instruction": {
            "en": "Touch red to the exposed IO5 jumper at j44 (J3.10). Keep the conductors apart.",
            "ru": "Коснитесь красным щупом открытого контакта перемычки IO5 на j44 (J3.10). Не допускайте соприкосновения проводников."
          },
          "wire": "red",
          "id": "b146f671ad984dc83fb248636235f14f"
        },
        {
          "device": "DMM",
          "control": "display",
          "instruction": {
            "en": "Compare the settled reading with the target. An installed resistor can read differently from an isolated part.",
            "ru": "Сравните установившееся показание с ожидаемым. Сопротивление в схеме может отличаться от сопротивления отдельного резистора."
          },
          "id": "788058c21e1234a16487bea15e69a899"
        }
      ],
      "meter": "DMM",
      "mode": "resistance",
      "min": 9.2,
      "max": 10,
      "unit": "kΩ",
      "preview": {
        "kind": "meter",
        "dial": "ohms",
        "value": 9.6,
        "unit": "kΩ",
        "precision": 2,
        "range": [
          9.2,
          10
        ],
        "note": {
          "en": "9.60 kΩ is an example within the bench range. Allow for settling and parallel paths in circuit.",
          "ru": "9,60 kΩ - пример в пределах диапазона для стенда. Дождитесь стабилизации и учитывайте параллельные цепи на плате."
        }
      },
      "id": "c3610e8f6609365c56aff1dd6fc33be4"
    },
    {
      "title": {
        "en": "Select continuity",
        "ru": "Выберите прозвонку"
      },
      "instruction": {
        "en": "Lift both tips before changing modes. Keep all power disconnected.",
        "ru": "Перед сменой режима отведите оба щупа. Все источники питания должны оставаться отключёнными."
      },
      "expected": {
        "en": "The continuity sound symbol appears.",
        "ru": "Появится значок звукового сигнала прозвонки."
      },
      "stop": {
        "en": "Do not proceed in diode mode or with voltage present.",
        "ru": "Не продолжайте в режиме проверки диодов или при наличии напряжения."
      },
      "leads": [],
      "power": "off",
      "actions": [
        {
          "device": "DMM",
          "control": "dial.continuity",
          "instruction": {
            "en": "Lift both tips with power still disconnected. Turn to the shared sound / diode mark above Hz / Duty.",
            "ru": "Не подавая питание, отведите оба щупа. Поверните переключатель к общему значку звука и диода над Hz / Duty."
          },
          "id": "c44f9f47249b5d3b87d0575a445d9302"
        },
        {
          "device": "DMM",
          "control": "select",
          "instruction": {
            "en": "Press orange Select until the sound symbol appears. Do not rely on the number of presses.",
            "ru": "Нажимайте оранжевую кнопку Select, пока не появится значок звука. Ориентируйтесь на значок, а не на число нажатий."
          },
          "id": "4aee203b0ead602828c91f8caccf17cd"
        }
      ],
      "meter": "DMM",
      "mode": "continuity",
      "id": "8a6b238d14d156e3f3080c28bad581db"
    },
    {
      "title": {
        "en": "Check 3V3 to GND",
        "ru": "Проверьте цепь между 3V3 и GND"
      },
      "instruction": {
        "en": "Check only with USB removed and voltage absent. Allow capacitors to settle. Lift the tips and turn OFF afterward.",
        "ru": "Проверяйте только при отключённом USB и отсутствии напряжения. Дождитесь стабилизации показаний. Затем отведите щупы и установите OFF."
      },
      "expected": {
        "en": "No sustained beep or persistent near-zero reading.",
        "ru": "Нет непрерывного сигнала или устойчивого показания около нуля."
      },
      "stop": {
        "en": "Stop on sustained continuity. Leave the board unpowered.",
        "ru": "При непрерывном сигнале остановитесь. Не подавайте питание на плату."
      },
      "leads": [
        "black",
        "supply"
      ],
      "power": "off",
      "actions": [
        {
          "device": "DMM",
          "control": "COM",
          "instruction": {
            "en": "Black to the GND jumper at j25.",
            "ru": "Чёрным щупом коснитесь перемычки GND на j25."
          },
          "wire": "black",
          "id": "33ed9dc550f828f6fc0491554caf977c"
        },
        {
          "device": "DMM",
          "control": "VΩ",
          "instruction": {
            "en": "Red to the 3V3 jumper at a38. Listen for sustained continuity.",
            "ru": "Красным щупом коснитесь перемычки 3V3 на a38. Проверьте, нет ли непрерывного сигнала."
          },
          "wire": "supply",
          "id": "9c32047a1d1d3919b32d52638bdb4ef8"
        }
      ],
      "meter": "DMM",
      "mode": "continuity",
      "preview": {
        "kind": "meter",
        "dial": "continuity",
        "state": "noTone",
        "note": {
          "en": "A brief charging tone may occur. The settled resistance is unknown. Silence alone cannot verify safe wiring.",
          "ru": "При заряде конденсаторов возможен краткий сигнал. Установившееся сопротивление неизвестно. Отсутствие звука само по себе не подтверждает безопасность подключения."
        }
      },
      "id": "36b2a861a5fe1ca570c0f52088e2fb28"
    }
  ],
  "requiredNets": [
    [
      "esp:J3.10",
      "R1:1"
    ],
    [
      "esp:J3.12",
      "R1:2"
    ],
    [
      "esp:J3.15",
      "COM:test"
    ],
    [
      "esp:J3.10",
      "IO5:test"
    ],
    [
      "esp:J1.2",
      "3V3:test"
    ]
  ],
  "kind": "procedure"
}
```

### Example 6 · DHO814 · probe check with ordered actions

```json
{
  "version": 2,
  "title": {
    "en": "DHO814 · probe check",
    "ru": "DHO814 · проверка щупа"
  },
  "verification": {
    "en": "Proposed · illustrated settings only",
    "ru": "Предлагаемая схема · настройки показаны для примера"
  },
  "warnings": [],
  "power": "off",
  "devices": [
    {
      "id": "DHO814",
      "type": "scope",
      "x": 44,
      "y": 65,
      "settings": {
        "channel1": "on",
        "channel2": "off",
        "channel3": "off",
        "channel4": "off"
      }
    },
    {
      "id": "P1",
      "type": "probe",
      "x": 463,
      "y": 198,
      "ratio": 10
    }
  ],
  "wires": [
    {
      "id": "cable",
      "kind": "lead",
      "color": "#ffcf36",
      "from": "DHO814:CH1",
      "to": "P1:BNC",
      "via": [
        [
          208,
          323
        ],
        [
          420,
          323
        ],
        [
          420,
          222
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "ground",
      "kind": "lead",
      "color": "#161c27",
      "from": "P1:clip",
      "to": "DHO814:GND",
      "via": [
        [
          615,
          287
        ],
        [
          395,
          287
        ],
        [
          395,
          240
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "signal",
      "kind": "lead",
      "color": "#ffcf36",
      "from": "P1:tip",
      "to": "DHO814:COMP",
      "via": [
        [
          687,
          222
        ],
        [
          687,
          124
        ],
        [
          394,
          124
        ],
        [
          394,
          228
        ]
      ],
      "evidence": "planned"
    }
  ],
  "steps": [
    {
      "title": {
        "en": "Connect CH1",
        "ru": "Подключите CH1"
      },
      "instruction": {
        "en": "DUT power refers to the external circuit. Use the powered scope’s built-in compensation contacts. Disconnect all external circuits. Inspect the probe insulation and confirm protective grounding.",
        "ru": "Индикатор питания относится к внешней проверяемой цепи. Используйте встроенные контакты компенсации включённого осциллографа. Отключите все внешние цепи. Осмотрите изоляцию щупа и проверьте защитное заземление."
      },
      "expected": {
        "en": "Probe locked to the yellow CH1 BNC.",
        "ru": "Щуп зафиксирован в жёлтом разъёме BNC канала CH1."
      },
      "stop": {
        "en": "Stop if grounding or probe condition is uncertain.",
        "ru": "Если есть сомнения в заземлении или исправности щупа, остановитесь."
      },
      "leads": [
        "cable"
      ],
      "power": "off",
      "actions": [
        {
          "device": "DHO814",
          "control": "CH1",
          "instruction": {
            "en": "With the external circuit disconnected and scope correctly grounded and on, align the BNC slots, push on and twist to lock at input 1.",
            "ru": "При отключённой внешней цепи и включённом заземлённом осциллографе совместите пазы BNC, наденьте разъём на вход 1 и поверните до фиксации."
          },
          "wire": "cable",
          "focus": "panel",
          "id": "077c8089fff8a7354bca52f2a5d0ac34"
        },
        {
          "device": "P1",
          "control": "ratio",
          "instruction": {
            "en": "Set the physical probe switch to 10×. Verify its markings. The switch drawing is representative.",
            "ru": "Установите переключатель на самом щупе в положение 10×. Сверьтесь с его маркировкой. Переключатель изображён условно."
          },
          "value": "10X",
          "id": "24d991b1fef6fba543e41d849af29200"
        }
      ],
      "id": "3073d25098e3d063cffe68464c1654a5"
    },
    {
      "title": {
        "en": "Match attenuation",
        "ru": "Согласуйте коэффициенты ослабления"
      },
      "instruction": {
        "en": "Use the bottom channel status label on the touchscreen.",
        "ru": "Используйте поле состояния канала внизу сенсорного экрана."
      },
      "expected": {
        "en": "CH1 enabled and the scope and probe both set to 10×.",
        "ru": "CH1 включён. На осциллографе и на щупе выбрано 10×."
      },
      "stop": {
        "en": "Stop on a ratio mismatch or incompatible probe.",
        "ru": "При несовпадении коэффициентов или несовместимости щупа остановитесь."
      },
      "leads": [
        "cable"
      ],
      "power": "off",
      "actions": [
        {
          "device": "DHO814",
          "control": "channel1",
          "instruction": {
            "en": "Verify channel 1 is active. Press 1 only if it is disabled.",
            "ru": "Убедитесь, что канал 1 активен. Нажмите 1, только если он выключен."
          },
          "value": "on",
          "id": "81d91060f2b0b6ccacd9823a328033b6"
        },
        {
          "device": "DHO814",
          "control": "ratio1",
          "instruction": {
            "en": "Tap CH1 at the bottom of the display. Open Probe and choose Attenuation → 10X.",
            "ru": "Коснитесь CH1 внизу экрана. Откройте Probe и выберите Attenuation → 10X."
          },
          "value": "10X",
          "id": "ca42c44386692ce095fda8780de8cc30"
        }
      ],
      "id": "5abb3ce0aaf378b74ca36c9550187633"
    },
    {
      "title": {
        "en": "Connect the reference",
        "ru": "Подключите опорный сигнал"
      },
      "instruction": {
        "en": "Keep the probe off every external circuit. Use the two front contacts at the far right.",
        "ru": "Не подключайте щуп к внешним цепям. Используйте два контакта справа на передней панели."
      },
      "expected": {
        "en": "Clip on lower ground, tip on upper square-wave output.",
        "ru": "Зажим на нижнем контакте земли, наконечник на верхнем выходе прямоугольного сигнала."
      },
      "stop": {
        "en": "Stop if the tip bridges both contacts.",
        "ru": "Если наконечник замыкает оба контакта, остановитесь."
      },
      "leads": [
        "cable",
        "ground"
      ],
      "power": "off",
      "actions": [
        {
          "device": "P1",
          "control": "clip",
          "instruction": {
            "en": "Locate the probe ground clip. Keep the tip clear.",
            "ru": "Найдите зажим заземления щупа. Не допускайте касания наконечником контактов."
          },
          "wire": "ground",
          "id": "0041527d5e7617894282f7e9c1984f12"
        },
        {
          "device": "DHO814",
          "control": "GND",
          "instruction": {
            "en": "Attach the clip to the lower ground tab beside CH4.",
            "ru": "Подключите зажим к нижнему контакту земли рядом с CH4."
          },
          "wire": "ground",
          "id": "ec363434a40c852738d50248c96233f2"
        }
      ],
      "id": "ba8fca70282e866936f7acfe4080c579"
    },
    {
      "title": {
        "en": "Find the square wave",
        "ru": "Найдите прямоугольный сигнал"
      },
      "instruction": {
        "en": "The upper contact is the compensation signal. AUTO can replace scale, timebase and trigger settings.",
        "ru": "Верхний контакт выдаёт сигнал компенсации. AUTO может изменить масштаб, развёртку и настройки запуска."
      },
      "expected": {
        "en": "A repetitive square wave is visible.",
        "ru": "Виден периодический прямоугольный сигнал."
      },
      "stop": {
        "en": "If absent, check the contacts, CH1 and both attenuation settings.",
        "ru": "Если сигнала нет, проверьте контакты, CH1 и оба коэффициента ослабления."
      },
      "leads": [
        "cable",
        "ground",
        "signal"
      ],
      "power": "off",
      "actions": [
        {
          "device": "DHO814",
          "control": "COMP",
          "instruction": {
            "en": "Attach the probe tip to the upper tab marked with a square wave.",
            "ru": "Подключите наконечник щупа к верхнему контакту с символом прямоугольного сигнала."
          },
          "wire": "signal",
          "id": "66d02dea7736cbaa51ca61a7d70091c2"
        },
        {
          "device": "DHO814",
          "control": "auto",
          "instruction": {
            "en": "Press AUTO once. Let the scope find a stable display.",
            "ru": "Один раз нажмите AUTO. Дождитесь устойчивого изображения."
          },
          "id": "8ecea9358245c803931cf7d9a51e240d"
        },
        {
          "device": "DHO814",
          "control": "runStop",
          "instruction": {
            "en": "Check acquisition is running. Use RUN/STOP only if stopped.",
            "ru": "Убедитесь, что идёт сбор данных. Нажимайте RUN/STOP, только если сбор остановлен."
          },
          "value": "running",
          "id": "f772dd9394bc14dd7c06db0ebffea1f3"
        }
      ],
      "preview": {
        "kind": "scope",
        "device": "DHO814",
        "timeDiv": 0.0002,
        "trigger": {
          "source": 1,
          "level": 1.49,
          "position": 0.25,
          "edge": "rising"
        },
        "channels": [
          {
            "channel": 1,
            "wave": "square",
            "low": -0.02,
            "high": 3.002,
            "vDiv": 0.5,
            "zeroDiv": 1,
            "frequency": 1000,
            "duty": 0.5
          }
        ],
        "note": {
          "en": "Approximate 0-3 V, 1 kHz reference based on the earlier compensation check. The view uses example scales. AUTO may choose others.",
          "ru": "Пример сигнала 0-3 V, 1 kHz по результатам предыдущей проверки компенсации. Масштабы условные. AUTO может выбрать другие."
        }
      },
      "id": "3c4d5bd72345569cd74c07869c794ace"
    },
    {
      "title": {
        "en": "Set an edge trigger",
        "ru": "Настройте запуск по фронту"
      },
      "instruction": {
        "en": "Use the observed waveform to choose the level. Retain the scales found by AUTO if they show several complete cycles.",
        "ru": "Выберите уровень по наблюдаемой осциллограмме. Сохраните масштабы AUTO, если видно несколько полных периодов."
      },
      "expected": {
        "en": "A steady rising-edge trigger on CH1.",
        "ru": "Устойчивый запуск по нарастающему фронту CH1."
      },
      "stop": {
        "en": "Stop if the chosen source has no waveform.",
        "ru": "Остановитесь, если на выбранном источнике нет сигнала."
      },
      "leads": [
        "cable",
        "ground",
        "signal"
      ],
      "power": "off",
      "actions": [
        {
          "device": "DHO814",
          "control": "trigger",
          "instruction": {
            "en": "Press Trigger. In the touchscreen menu set Type → Edge, then Source → CH1.",
            "ru": "Нажмите Trigger. В меню на экране выберите Type → Edge, затем Source → CH1."
          },
          "value": "CH1",
          "id": "c3ebbafeda2401e8114f244a8b197ac4"
        },
        {
          "device": "DHO814",
          "control": "slope",
          "instruction": {
            "en": "Choose rising under Slope. Alternatively press Slope until the rising symbol appears.",
            "ru": "В разделе Slope выберите нарастающий фронт или нажимайте Slope, пока не появится его символ."
          },
          "value": "rising",
          "id": "a827fb66f887cde5c93426425d0f9673"
        },
        {
          "device": "DHO814",
          "control": "level",
          "instruction": {
            "en": "Press LEVEL to place the threshold midway between the observed low and high levels.",
            "ru": "Нажмите LEVEL, чтобы установить порог посередине между наблюдаемыми нижним и верхним уровнями."
          },
          "value": "50%",
          "id": "1528e1cbe6e29bb09d5b9c6b26c59ab7"
        }
      ],
      "preview": {
        "kind": "scope",
        "device": "DHO814",
        "timeDiv": 0.0002,
        "trigger": {
          "source": 1,
          "level": 1.49,
          "position": 0.25,
          "edge": "rising"
        },
        "channels": [
          {
            "channel": 1,
            "wave": "square",
            "low": -0.02,
            "high": 3.002,
            "vDiv": 0.5,
            "zeroDiv": 1,
            "frequency": 1000,
            "duty": 0.5
          }
        ],
        "note": {
          "en": "Approximate 0-3 V, 1 kHz reference based on the earlier compensation check. The view uses example scales. AUTO may choose others.",
          "ru": "Пример сигнала 0-3 V, 1 kHz по результатам предыдущей проверки компенсации. Масштабы условные. AUTO может выбрать другие."
        }
      },
      "id": "279a886a50f08e7726cb29e65baf1802"
    },
    {
      "title": {
        "en": "Capture one record",
        "ru": "Выполните одиночный захват"
      },
      "instruction": {
        "en": "SINGLE can complete immediately on this repetitive signal. Check the actual acquisition status.",
        "ru": "На периодическом сигнале SINGLE может завершиться сразу. Проверьте фактическое состояние сбора данных."
      },
      "expected": {
        "en": "A stopped record showing a square wave with flat tops and clean edges.",
        "ru": "Сбор остановлен, на записи виден прямоугольный сигнал с плоскими вершинами и чёткими фронтами."
      },
      "stop": {
        "en": "If there is no trigger, stop and check the setup. Rounded or peaked edges require a probe compensation check.",
        "ru": "Если запуска нет, остановитесь и проверьте настройки. При скруглениях или выбросах на фронтах проверьте компенсацию щупа."
      },
      "leads": [
        "cable",
        "ground",
        "signal"
      ],
      "power": "off",
      "actions": [
        {
          "device": "DHO814",
          "control": "single",
          "instruction": {
            "en": "Press SINGLE once for one triggered acquisition.",
            "ru": "Один раз нажмите SINGLE для одиночного захвата по условию запуска."
          },
          "id": "8471b2b1577ec62b1d015906ed37ed48"
        },
        {
          "device": "DHO814",
          "control": "runStop",
          "instruction": {
            "en": "Confirm acquisition stopped after the trigger. Do not press RUN/STOP to restart it.",
            "ru": "Убедитесь, что после запуска сбор данных остановился. Не нажимайте RUN/STOP для возобновления сбора."
          },
          "value": "stopped",
          "id": "d4e54d41e2db70ff498bc1a87fa04b50"
        },
        {
          "device": "DHO814",
          "control": "screen",
          "instruction": {
            "en": "Compare flat tops, clean edges and roughly equal high and low intervals. Disconnect the tip before the ground clip.",
            "ru": "Сравните форму вершин и фронтов. Длительности высокого и низкого уровней должны быть примерно равны. Сначала снимите наконечник, затем зажим земли."
          },
          "id": "179ef13665cc1a63fe7d332d02602f14"
        }
      ],
      "preview": {
        "kind": "scope",
        "device": "DHO814",
        "timeDiv": 0.0002,
        "trigger": {
          "source": 1,
          "level": 1.49,
          "position": 0.25,
          "edge": "rising"
        },
        "channels": [
          {
            "channel": 1,
            "wave": "square",
            "low": -0.02,
            "high": 3.002,
            "vDiv": 0.5,
            "zeroDiv": 1,
            "frequency": 1000,
            "duty": 0.5
          }
        ],
        "note": {
          "en": "Approximate 0-3 V, 1 kHz reference based on the earlier compensation check. The view uses example scales. AUTO may choose others.",
          "ru": "Пример сигнала 0-3 V, 1 kHz по результатам предыдущей проверки компенсации. Масштабы условные. AUTO может выбрать другие."
        }
      },
      "id": "b0b323eb2a02cd1d7fd7bc0a401e9fa1"
    }
  ],
  "requiredNets": [],
  "kind": "procedure"
}
```

### Example 7 · Visual OLED placement, loose Dupont end and estimated resistor leads

This is an illustrative placement. The OLED generates its normal module verification warning. The drawn cable and estimated legs establish no electrical continuity.

```json
{
  "version": 2,
  "kind": "state",
  "title": {
    "en": "Display and loose lead",
    "ru": "Дисплей и свободный провод"
  },
  "verification": {
    "en": "Visual estimate only",
    "ru": "Только визуальная оценка"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Check actual header markings and contacts before use.",
      "ru": "Перед использованием сверьте маркировку выводов и контакты."
    }
  ],
  "devices": [
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "oled",
      "type": "sh1106",
      "carrier": "board",
      "x": 771,
      "y": 412
    },
    {
      "id": "free",
      "type": "loose",
      "connector": "socket",
      "x": 810,
      "y": 270,
      "rotation": 180
    },
    {
      "id": "R1",
      "type": "resistor",
      "ohms": 10000,
      "x": 339,
      "y": 522,
      "rotation": 270,
      "mount": "board",
      "leadHoles": [
        "g17",
        "h25"
      ],
      "evidence": "inferred"
    }
  ],
  "wires": [
    {
      "id": "clock",
      "kind": "circuit",
      "from": "oled:SCL",
      "to": "free:test",
      "color": "#f59e0b",
      "via": [
        [
          891,
          370
        ],
        [
          819,
          340
        ]
      ],
      "evidence": "observed"
    }
  ],
  "steps": [],
  "scope": "whole"
}
```

### Example 8 · Isolated soil sensor · UART1

The electrical check asks which GPIO the firmware uses as TX and RX and where the 120 Ω switch stands. Neither is in the drawing.

The reference assignment uses J3.13 GPIO18 TX to T and J3.14 GPIO19 RX from R. The V1.0 schematic routes T to the transceiver input and R from its output, so equal names connect. These pins also have native USB functions. Check the firmware configuration. The single sensor here uses the isolated output as a design option. Leave external IN+ and IN- open. No automatic supply switching is implied.

```json
{
  "version": 2,
  "kind": "state",
  "title": {
    "en": "Isolated soil sensor · UART1",
    "ru": "Изолированный датчик почвы · UART1"
  },
  "verification": {
    "en": "Proposed only · power removed",
    "ru": "Только проект · питание отключено"
  },
  "power": "off",
  "warnings": [
    {
      "en": "All power removed. Check 3.3 V UART logic, A/B, isolation and the 12 V / 2 W budget before use. No hot plug.",
      "ru": "Обесточьте схему. Сверьте логику UART 3, 3 В, A/B, развязку и предел 12 В / 2 Вт. Не подключайте под напряжением."
    }
  ],
  "devices": [
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "esp",
      "type": "esp",
      "x": 21,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "iso",
      "type": "dfr0845",
      "x": 22,
      "y": 4
    },
    {
      "id": "soil1",
      "type": "sen0601",
      "x": -468,
      "y": -47
    }
  ],
  "wires": [
    {
      "id": "tx",
      "kind": "circuit",
      "from": "board:j3",
      "to": "iso:T",
      "color": "#46afcf",
      "via": [
        [
          -24,
          614
        ],
        [
          -24,
          286
        ],
        [
          148,
          286
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "rx",
      "kind": "circuit",
      "from": "iso:R",
      "to": "board:j2",
      "color": "#ba88ed",
      "via": [
        [
          172,
          302
        ],
        [
          -40,
          302
        ],
        [
          -40,
          638
        ],
        [
          48,
          638
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "logic",
      "kind": "circuit",
      "from": "board:a14",
      "to": "iso:+",
      "color": "#da4652",
      "via": [
        [
          240,
          286
        ],
        [
          220,
          286
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "return",
      "kind": "circuit",
      "from": "board:a15",
      "to": "iso:-",
      "color": "#161c27",
      "via": [
        [
          256,
          302
        ],
        [
          196,
          302
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "isolated",
      "kind": "circuit",
      "from": "iso:12V",
      "to": "soil1:VCC",
      "color": "#d0554d",
      "via": [
        [
          265,
          -66
        ],
        [
          -24,
          -66
        ],
        [
          -24,
          -24
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "field",
      "kind": "circuit",
      "from": "iso:GND",
      "to": "soil1:GND",
      "color": "#222d41",
      "via": [
        [
          232,
          -50
        ],
        [
          8,
          -50
        ],
        [
          8,
          6
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "busA",
      "kind": "circuit",
      "from": "iso:A",
      "to": "soil1:A",
      "color": "#e3bc45",
      "via": [
        [
          199,
          -34
        ],
        [
          -8,
          -34
        ],
        [
          -8,
          36
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "busB",
      "kind": "circuit",
      "from": "iso:B",
      "to": "soil1:B",
      "color": "#347dca",
      "via": [
        [
          165,
          -18
        ],
        [
          -24,
          -18
        ],
        [
          -24,
          66
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "esp:J3.13",
      "iso:T"
    ],
    [
      "esp:J3.14",
      "iso:R"
    ],
    [
      "esp:J1.2",
      "iso:+"
    ],
    [
      "esp:J1.1",
      "iso:-"
    ]
  ],
  "steps": [],
  "scope": "partial"
}
```

### Example 9 · DFR0523 control review · unpowered

The electrical check looks for a control pull-down and a common ground. It does not judge whether a pump may be powered.

GPIO5 is J3.10. The D line and signal reference below describe a proposed interface only. The driver + and both motor terminals are open. M+ denotes the motor positive function. Inspect the marking on the actual driver. The documented 500 Hz and 2500 µs maximum pulse do not fit one period. No timing command is implied.

```json
{
  "version": 2,
  "kind": "state",
  "title": {
    "en": "DFR0523 control review · unpowered",
    "ru": "Проверка управления DFR0523 без питания"
  },
  "verification": {
    "en": "Proposed only · power removed",
    "ru": "Только проект · питание отключено"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Do not energize. Confirm logic thresholds, idle and reset behavior before attaching the driver. No pump current through BB830 or jumpers.",
      "ru": "Не подавайте питание. До подключения драйвера проверьте пороги, сигнал в покое и при сбросе. Не пропускайте ток насоса через BB830 или перемычки."
    }
  ],
  "devices": [
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "esp",
      "type": "esp",
      "x": 21,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "R1",
      "type": "resistor",
      "x": 387,
      "y": 522,
      "rotation": 270,
      "mount": "board",
      "ohms": 10000,
      "evidence": "planned"
    },
    {
      "id": "pump",
      "type": "dfr0523",
      "x": 341,
      "y": 746
    }
  ],
  "wires": [
    {
      "id": "pull",
      "kind": "circuit",
      "from": "board:j6",
      "to": "board:j21",
      "color": "#45bc8c",
      "via": [
        [
          112,
          720
        ],
        [
          352,
          720
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "low",
      "kind": "circuit",
      "from": "board:j9",
      "to": "board:j28",
      "color": "#161c27",
      "via": [
        [
          160,
          736
        ],
        [
          464,
          736
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "ppm",
      "kind": "circuit",
      "from": "board:g21",
      "to": "pump:D",
      "color": "#d39738",
      "via": [
        [
          328,
          566
        ],
        [
          328,
          812
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "ref",
      "kind": "circuit",
      "from": "board:g28",
      "to": "pump:-",
      "color": "#161c27",
      "via": [
        [
          488,
          566
        ],
        [
          488,
          734
        ],
        [
          464,
          734
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "esp:J3.10",
      "pump:D"
    ],
    [
      "esp:J3.10",
      "R1:1"
    ],
    [
      "esp:J3.12",
      "R1:2"
    ],
    [
      "esp:J3.12",
      "pump:-"
    ]
  ],
  "steps": [],
  "scope": "partial"
}
```

### Example 10 · OLED on a BB830 · GPIO3 and GPIO2

J1.5 GPIO3 is SDA and J1.4 GPIO2 is SCL. Leave GPIO5 for the pump. The module marking SCK uses pin ID SCL. All four conductors are explicit, independent of the visual carrier.

```json
{
  "version": 2,
  "kind": "state",
  "title": {
    "en": "OLED on a BB830 · GPIO3 and GPIO2",
    "ru": "OLED на BB830 · GPIO3 и GPIO2"
  },
  "verification": {
    "en": "Proposed only · power removed",
    "ru": "Только проект · питание отключено"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Keep power off. Confirm VCC order, 3.3 V compatibility, pull-ups and GPIO2 boot strap behavior.",
      "ru": "Не подавайте питание. Проверьте порядок выводов, совместимость с 3,3 В, подтяжки и влияние GPIO2 на загрузку."
    }
  ],
  "devices": [
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "esp",
      "type": "esp",
      "x": 21,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "oled",
      "type": "sh1106",
      "x": 730,
      "y": 412,
      "carrier": "board"
    }
  ],
  "wires": [
    {
      "id": "vcc",
      "kind": "circuit",
      "from": "board:a14",
      "to": "oled:VCC",
      "color": "#dc4352",
      "via": [
        [
          240,
          304
        ],
        [
          818,
          304
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "gnd",
      "kind": "circuit",
      "from": "board:a15",
      "to": "oled:GND",
      "color": "#24334a",
      "via": [
        [
          256,
          322
        ],
        [
          834,
          322
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "clock",
      "kind": "circuit",
      "from": "board:a12",
      "to": "oled:SCL",
      "color": "#e49524",
      "via": [
        [
          208,
          286
        ],
        [
          850,
          286
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "data",
      "kind": "circuit",
      "from": "board:a11",
      "to": "oled:SDA",
      "color": "#43ae85",
      "via": [
        [
          192,
          268
        ],
        [
          866,
          268
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "esp:J1.5",
      "oled:SDA"
    ],
    [
      "esp:J1.4",
      "oled:SCL"
    ],
    [
      "esp:J1.2",
      "oled:VCC"
    ],
    [
      "esp:J1.1",
      "oled:GND"
    ]
  ],
  "steps": [],
  "scope": "partial"
}
```

### Example 11 · Fictional photo reconstruction

Use the full drawing below as a coordinate example only. It does not represent the owner’s bench. In the [review screenshot](photo-reconstruction.png), check the gap above the violet pin, the clearance below CH4 and the black lead ending near R1. The nine colored jumper wires and two striped probe cables are all visible in a single view.

```json
{
  "version": 2,
  "kind": "state",
  "title": {
    "en": "Photo reconstruction · practice board",
    "ru": "Реконструкция по фото · учебный стенд"
  },
  "verification": {
    "en": "Fictional layout · no electrical verification",
    "ru": "Учебный пример · электрические соединения не проверены"
  },
  "description": {
    "en": "Illustrative only. The black wire disappears near the resistor. Both scope tips and ground clips are free.",
    "ru": "Учебный пример. Чёрный провод теряется возле резистора. Оба наконечника и оба зажима земли осциллографа свободны."
  },
  "warnings": [
    {
      "en": "No electrical tests. Power is unknown in a photograph. Do not energize this layout.",
      "ru": "Электрических проверок не было. По фотографии нельзя определить наличие питания. Не подавайте питание на эту схему."
    }
  ],
  "power": "off",
  "steps": [],
  "devices": [
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 340
    },
    {
      "id": "esp",
      "type": "esp",
      "x": 181,
      "y": 296,
      "rotation": 90,
      "mount": "board",
      "evidence": "observed"
    },
    {
      "id": "oled",
      "type": "sh1106",
      "x": 768,
      "y": 398,
      "carrier": "board"
    },
    {
      "id": "R1",
      "type": "resistor",
      "x": 547,
      "y": 502,
      "mount": "board",
      "rotation": 270,
      "leadHoles": [
        "h31",
        "i38"
      ],
      "evidence": "inferred",
      "ohms": 10000,
      "description": {
        "en": "Body centered above h34-h35. The second hole is an estimate.",
        "ru": "Корпус над h34-h35. Положение второго вывода приблизительное."
      }
    },
    {
      "id": "rigol",
      "type": "scope",
      "x": 20,
      "y": 20
    },
    {
      "id": "P1",
      "type": "probe",
      "x": 440,
      "y": 164,
      "ratio": 10
    },
    {
      "id": "P2",
      "type": "probe",
      "x": 440,
      "y": 54,
      "ratio": 10
    },
    {
      "id": "violet",
      "type": "loose",
      "x": 241,
      "y": 283,
      "connector": "pin",
      "rotation": 180
    },
    {
      "id": "white",
      "type": "loose",
      "x": 437,
      "y": 242,
      "connector": "socket",
      "rotation": 180
    },
    {
      "id": "hidden",
      "type": "loose",
      "x": 645,
      "y": 504,
      "connector": "unknown",
      "rotation": 0
    },
    {
      "id": "black",
      "type": "loose",
      "x": 696,
      "y": 679,
      "connector": "bare",
      "rotation": 0
    },
    {
      "id": "brown",
      "type": "loose",
      "x": 783,
      "y": 200,
      "connector": "socket",
      "rotation": 180
    },
    {
      "id": "red",
      "type": "loose",
      "x": 843,
      "y": 175,
      "connector": "socket",
      "rotation": 180
    },
    {
      "id": "orange",
      "type": "loose",
      "x": 905,
      "y": 186,
      "connector": "socket",
      "rotation": 180
    },
    {
      "id": "yellow",
      "type": "loose",
      "x": 968,
      "y": 220,
      "connector": "socket",
      "rotation": 180
    }
  ],
  "wires": [
    {
      "id": "green",
      "kind": "circuit",
      "from": "board:j16",
      "to": "board:j31",
      "color": "#18ad69",
      "via": [
        [
          310,
          645
        ],
        [
          458,
          645
        ]
      ],
      "evidence": "observed"
    },
    {
      "id": "blue",
      "kind": "circuit",
      "from": "board:j19",
      "to": "board:j38",
      "color": "#2865db",
      "via": [
        [
          374,
          621
        ],
        [
          579,
          621
        ]
      ],
      "evidence": "observed"
    },
    {
      "id": "violetLead",
      "kind": "circuit",
      "from": "board:a24",
      "to": "violet:test",
      "color": "#9e60ee",
      "via": [],
      "evidence": "observed"
    },
    {
      "id": "whiteLead",
      "kind": "circuit",
      "from": "board:g31",
      "to": "white:test",
      "color": "#e4e9f4",
      "via": [
        [
          438,
          370
        ],
        [
          463,
          463
        ]
      ],
      "evidence": "observed"
    },
    {
      "id": "blackLead",
      "kind": "circuit",
      "from": "hidden:test",
      "to": "black:test",
      "color": "#161c27",
      "via": [
        [
          694,
          593
        ]
      ],
      "evidence": "inferred",
      "label": {
        "en": "Last visible point near R1. Hole unknown.",
        "ru": "Последняя видимая точка рядом с R1. Отверстие неизвестно."
      }
    },
    {
      "id": "oledBrown",
      "kind": "circuit",
      "from": "oled:VCC",
      "to": "brown:test",
      "color": "#af6948",
      "via": [
        [
          842,
          345
        ]
      ],
      "evidence": "observed"
    },
    {
      "id": "oledRed",
      "kind": "circuit",
      "from": "oled:GND",
      "to": "red:test",
      "color": "#e14e58",
      "via": [
        [
          875,
          318
        ]
      ],
      "evidence": "observed"
    },
    {
      "id": "oledOrange",
      "kind": "circuit",
      "from": "oled:SCL",
      "to": "orange:test",
      "color": "#ff9228",
      "via": [],
      "evidence": "observed"
    },
    {
      "id": "oledYellow",
      "kind": "circuit",
      "from": "oled:SDA",
      "to": "yellow:test",
      "color": "#f6c630",
      "via": [],
      "evidence": "observed"
    },
    {
      "id": "ch1",
      "kind": "lead",
      "from": "rigol:CH1",
      "to": "P1:BNC",
      "color": "#ffca36",
      "via": [
        [
          210,
          268
        ],
        [
          391,
          268
        ]
      ],
      "evidence": "observed"
    },
    {
      "id": "ch2",
      "kind": "lead",
      "from": "rigol:CH2",
      "to": "P2:BNC",
      "color": "#35cdf0",
      "via": [
        [
          251,
          233
        ],
        [
          367,
          233
        ]
      ],
      "evidence": "observed"
    }
  ],
  "scope": "partial"
}
```

### Example 12 · SEN0601 through screw terminals

Each stripped sensor conductor enters its own way of the block. The 12 V plug mates with the jack adapter through one wire. Red and black continue from the adapter screws. A and B go to the FIT0737 screw block. USB, 5V and GND on the FIT0737 stay open.

```json
{
  "version": 2,
  "kind": "state",
  "title": {
    "en": "SEN0601 through screw terminals",
    "ru": "SEN0601 через винтовые клеммы"
  },
  "verification": {
    "en": "Proposed only · power removed",
    "ru": "Только проект · питание отключено"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Keep the adapter out of the wall socket and the USB stick unplugged. Measure 12 V polarity at the adapter screws before connecting the sensor. FIT0737 GND is open here. Check the RS485 reference and isolation first.",
      "ru": "Не включайте адаптер в розетку и не вставляйте USB-модуль. До подключения датчика измерьте полярность 12 В на винтах переходника. GND модуля FIT0737 здесь не подключён. Сначала проверьте общий провод RS485 и развязку."
    }
  ],
  "devices": [
    {
      "id": "supply",
      "type": "dc12",
      "x": 0,
      "y": 0
    },
    {
      "id": "adapter",
      "type": "dcJackScrew",
      "x": 896,
      "y": 26
    },
    {
      "id": "soil",
      "type": "sen0601",
      "x": 512,
      "y": 398
    },
    {
      "id": "splice",
      "type": "terminalBlock",
      "x": 956,
      "y": 228,
      "rotation": 270
    },
    {
      "id": "dongle",
      "type": "fit0737",
      "x": 568,
      "y": 652
    }
  ],
  "wires": [
    {
      "id": "mate",
      "kind": "circuit",
      "from": "supply:plug",
      "to": "adapter:jack",
      "color": "#c7cdd2",
      "evidence": "planned"
    },
    {
      "id": "brown",
      "kind": "circuit",
      "from": "soil:VCC",
      "to": "splice:4a",
      "color": "#8a5630",
      "via": [
        [
          984,
          421
        ],
        [
          984,
          207
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "black",
      "kind": "circuit",
      "from": "soil:GND",
      "to": "splice:3a",
      "color": "#161c27",
      "via": [
        [
          968,
          451
        ],
        [
          968,
          257
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "yellow",
      "kind": "circuit",
      "from": "soil:A",
      "to": "splice:2a",
      "color": "#f2cf2c",
      "via": [
        [
          1000,
          481
        ],
        [
          1000,
          307
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "blue",
      "kind": "circuit",
      "from": "soil:B",
      "to": "splice:1a",
      "color": "#2b6fd6",
      "via": [
        [
          1020,
          511
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "plus",
      "kind": "circuit",
      "from": "adapter:+",
      "to": "splice:4b",
      "color": "#d73b3b",
      "via": [
        [
          1176,
          54
        ],
        [
          1176,
          207
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "minus",
      "kind": "circuit",
      "from": "adapter:-",
      "to": "splice:3b",
      "color": "#161c27",
      "via": [
        [
          1160,
          86
        ],
        [
          1160,
          257
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "busA",
      "kind": "circuit",
      "from": "splice:2b",
      "to": "dongle:A",
      "color": "#f2cf2c",
      "via": [
        [
          1128,
          307
        ],
        [
          1128,
          757
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "busB",
      "kind": "circuit",
      "from": "splice:1b",
      "to": "dongle:B",
      "color": "#2b6fd6",
      "via": [
        [
          1100,
          719
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "supply:+",
      "soil:VCC"
    ],
    [
      "supply:-",
      "soil:GND"
    ],
    [
      "soil:A",
      "dongle:A"
    ],
    [
      "soil:B",
      "dongle:B"
    ]
  ],
  "steps": [],
  "scope": "partial"
}
```

### Example 13 · DFR0845 with the supplied cable

`requiredNets` names the intended UART pairs, so the electrical check reports exchanged T and R as `required-net-swapped`.

The plug sits in the Gravity socket. Each female Dupont end goes onto the exposed male end of a jumper, shown as a `post`. Remove `mount` from the cable to represent it unplugged.

```json
{
  "version": 2,
  "kind": "state",
  "title": {
    "en": "DFR0845 with the supplied cable",
    "ru": "DFR0845 с кабелем из комплекта"
  },
  "verification": {
    "en": "Proposed only · power removed",
    "ru": "Только проект · питание отключено"
  },
  "power": "off",
  "warnings": [
    {
      "en": "Keep all power off while plugging the cable. Read T, R, - and + on the board. Wire color alone does not set the function. Use 3.3 V at + with the ESP32.",
      "ru": "Подключайте кабель только без питания. Сверьте T, R, - и + на плате. Цвет провода не определяет функцию. Для ESP32 подавайте на + 3, 3 В."
    }
  ],
  "devices": [
    {
      "id": "board",
      "type": "bb830",
      "x": 0,
      "y": 360
    },
    {
      "id": "esp",
      "type": "esp",
      "x": 21,
      "y": 316,
      "rotation": 90,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "tx",
      "type": "post",
      "x": 56,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "rx",
      "type": "post",
      "x": 40,
      "y": 610,
      "rotation": 180,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "v33",
      "type": "post",
      "x": 232,
      "y": 410,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "gnd",
      "type": "post",
      "x": 248,
      "y": 410,
      "mount": "board",
      "evidence": "planned"
    },
    {
      "id": "iso",
      "type": "dfr0845",
      "x": 22,
      "y": -28
    },
    {
      "id": "cable",
      "type": "gravityCable",
      "x": 132,
      "y": 202,
      "mount": "iso",
      "rotation": 0,
      "evidence": "planned"
    }
  ],
  "wires": [
    {
      "id": "cable-green",
      "kind": "circuit",
      "from": "cable:green",
      "to": "tx:test",
      "toConnector": "socket",
      "color": "#1c9b5e",
      "via": [
        [
          148,
          334
        ],
        [
          -40,
          334
        ],
        [
          -40,
          654
        ],
        [
          64,
          654
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "cable-blue",
      "kind": "circuit",
      "from": "cable:blue",
      "to": "rx:test",
      "toConnector": "socket",
      "color": "#2450a4",
      "via": [
        [
          172,
          350
        ],
        [
          -24,
          350
        ],
        [
          -24,
          638
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "cable-black",
      "kind": "circuit",
      "from": "cable:black",
      "to": "gnd:test",
      "toConnector": "socket",
      "color": "#161c27",
      "via": [
        [
          196,
          350
        ],
        [
          256,
          350
        ]
      ],
      "evidence": "planned"
    },
    {
      "id": "cable-red",
      "kind": "circuit",
      "from": "cable:red",
      "to": "v33:test",
      "toConnector": "socket",
      "color": "#d9302c",
      "via": [
        [
          220,
          334
        ],
        [
          240,
          334
        ]
      ],
      "evidence": "planned"
    }
  ],
  "requiredNets": [
    [
      "esp:J3.13",
      "iso:T"
    ],
    [
      "esp:J3.14",
      "iso:R"
    ],
    [
      "esp:J1.1",
      "iso:-"
    ],
    [
      "esp:J1.2",
      "iso:+"
    ]
  ],
  "steps": [],
  "scope": "partial"
}
```
