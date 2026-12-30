<!-- markdownlint-disable MD033 MD041 -->
<p align="center">
  <img src="preview.png" alt="Bench Wiring preview" />
</p>

# Bench Wiring

Bench Wiring is a local visual editor for electronics workbenches. Record which breadboard holes each wire uses, trace a connection, then turn a layout into a step-by-step guide with probe positions, instrument controls and expected readings.

<table>
  <tr>
    <th width="34%">Physical bench</th>
    <th width="66%">Saved layout exported as PNG</th>
  </tr>
  <tr>
    <td><a href="docs/images/bench.jpg"><img src="docs/images/bench.jpg" alt="RIGOL oscilloscope above an ESP32 and OLED on a breadboard" /></a></td>
    <td><a href="docs/images/diagram.png"><img src="docs/images/diagram.png" alt="BB830 with ESP32 at left, resistor in the middle, OLED at right and two scope probes below" /></a></td>
  </tr>
</table>

<!-- markdownlint-enable MD033 MD041 -->

Follow the purple and white jumpers from the breadboard to the probe tips. The drawing separates the cables so you can follow each channel back to the oscilloscope. Open either image for a closer look. The layout shows the bench as it was in the photo. The saved layout records reported connections. It cannot confirm continuity or tell you whether the bench is powered.

## Quick start

Open [Bench Wiring at localhost:8765](http://localhost:8765/) after starting one of the following options. You can explore the examples without hardware, firmware, a broker or a Rhizo Edge installation.

### Run the published image

The public image needs no sign-in or source checkout. It is built for Linux/amd64.

```sh
docker pull ghcr.io/wivernz/benchwiring:latest
docker run -d --name bench-wiring -p 127.0.0.1:8765:8765 -v bench-wiring-diagrams:/app/diagrams -v bench-wiring-previews:/var/lib/bench-wiring/previews ghcr.io/wivernz/benchwiring:latest
```

Keep the port as shown. The app answers only on `localhost:8765`. The two volumes keep your diagrams and previews when the container is replaced. To update, run `docker rm -f bench-wiring` and then both commands again.

With Compose, save [compose.ghcr.yml](compose.ghcr.yml) in a dedicated directory and run this command there to start or update. It uses its own volumes.

```sh
docker compose -f compose.ghcr.yml up -d --pull always
```

`latest` is the newest release. To stay on one released version, set for example `BENCH_WIRING_TAG=1.1.0` in the directory's `.env` file. An older version can reject diagrams that use newer parts or fields.

The first run starts with a blank bench. Docker volumes store diagrams and previews separately from the source checkout. With Compose, keep using the same directory and Compose project to reuse them. Stop with `docker compose -f compose.ghcr.yml down`. Adding `-v` deletes both volumes, including saved diagrams.

### Build from source

To use the repository's `tools/bench-wiring/diagrams` directory and local authoring guide, run from the repository root.

```sh
docker compose -f tools/bench-wiring/compose.yml up -d --build
```

To keep diagrams in another project, set `DIAGRAMS_DIR` in `tools/bench-wiring/.env` to an absolute path and run the same command again. Git ignores this file.

```sh
DIAGRAMS_DIR=/path/to/your-project/docs/wiring
```

The app then reads and writes everything there, including the current bench state, its rolling backup and measurement records. Existing diagrams are not moved, so copy them first. Without the variable the app uses `tools/bench-wiring/diagrams`. The published image does not read this setting.

Stop with `docker compose -f tools/bench-wiring/compose.yml down`. All options use the same local port. Stop one before starting another.

### Explore the wiring

The app opens **Current bench state** in **Edit wiring**. Choose **Board** to zoom in on the breadboard or **Fit** to see all the instruments. Hover over a hole to read its ID. Select a wire to inspect its endpoints in the right panel. Select a part to read below the canvas what it does and why it is used. **More** adds how it works, typical uses and limits. Select a pin or control to open its own explanation.

![Light theme wiring editor with a BB830, labeled wires, the electrical check, a list of 14 connections and the Control help panel](docs/images/editor.png)

### Try a walkthrough

Download the raw [GPIO5 boot and reset example](tools/bench-wiring/fixtures/gpio5-boot-check.json) and choose **Import**. It opens as a separate draft with its own board layout. Importing leaves the recorded bench untouched.

In **Guide**, jump to **Step 7 of 9**. The canvas shows the leads for that step. The right panel shows the expected traces and when to stop. Choose **Enlarge** to inspect the traces. These are illustrated examples. Bench Wiring never reads an instrument or executes commands from a diagram.

![Dark theme Guide showing the labeled probe layout, expected GPIO5 and 3V3 traces and stop condition for step 7](docs/images/scope.png)

### Follow an action and save progress

Import the [PeakTech P4390 example](tools/bench-wiring/fixtures/peaktech-gpio5.json) and select **Step 4 of 5**. **Next** and **Back** move through the actions of a step and then to the neighbouring step. **Action 1 of 2** opens a list to jump to any of them. **Highlight current action** dims everything else on the canvas and labels the black and red probe points.

| Action 1 of 2 | Action 2 of 2 |
| --- | --- |
| ![Guide highlights the rotary selector on the meter](docs/images/dial.png) | ![Guide highlights Select, shows the expected sound symbol and displays the completed step checkmark](docs/images/select.png) |

**Completed** marks the entire step. A leading `*` in the browser tab and diagram selector indicates unsaved changes. It clears after saving or returning to the saved version. Use **Save as** to keep an imported draft as a new diagram, then **Save** for later changes. Reopening a saved guide resumes at the first unchecked step. **Export → JSON** also carries the checkmarks, including unsaved ones.

### Trace a sensor and switch to the schematic

Import the [soil sensor example](tools/bench-wiring/fixtures/screw-terminal-flow.json) and select the sensor. Its signal chain lights up from the 12 V supply to the USB adapter, and the panel lists the parts in order. Choose **Schematic** in the toolbar to see the same connections as nets. The selection stays.

| Wiring | Schematic |
| --- | --- |
| ![Soil sensor selected, with its supply and RS485 wires highlighted through a screw terminal block to a USB adapter](docs/images/chain.png) | ![The same parts as schematic blocks with dashed nets, which mark links without an electrical test](docs/images/schematic.png) |

## Current bench state

Open [Current bench state](http://localhost:8765/diagrams/current-bench-state) from **Current state** in the selector. This single permanent diagram records the intended or last reported wiring without guide steps. If the file is absent, the server supplies a blank state. The power setting and diagram alone cannot establish the real condition of the bench.

- Edit the state directly and choose **Save**, or open a walkthrough or preview, select the step that matches the final layout, choose **Set as current state**, review the power and optional leads and confirm **Replace current state**. This replaces the entire state. Check for unrelated equipment you need to keep. Shared wiring in a walkthrough copies only circuit wires.
- Before replacing an existing state the server keeps one rolling backup in `.current-bench-state.previous.json` in the diagrams directory (`/app/diagrams` inside the container). Import it, review and promote it to restore.
- The source stays unchanged. Steps, actions and expected results are omitted. A promoted preview can expire normally after seven days without affecting the state.
- To share the state, open it and choose **Export → JSON**. Give the downloaded JSON and [authoring guide](docs/JSON_AUTHORING_GUIDE.md) to ChatGPT, Claude or Codex. **Import** opens a separate copy. **Save as** creates a regular permanent diagram.

Before writing wiring or measurement instructions, read [the current bench state](http://localhost:8765/api/state/current) or its local copy at `tools/bench-wiring/diagrams/current-bench-state.json`, or in your `DIAGRAMS_DIR`. Use the recorded layout as the default starting point. An empty state means the wiring is unknown. Author the procedure separately. Only after the user confirms the final wiring and approves replacement may you update the permanent state with a complete step-free PUT to `/api/state/current` using the GET ETag in `If-Match`. Preserve unrelated wiring, review conflicts and never infer verification from a completed guide.

## Exporting a diagram

**Export** opens a preview of the entire layout independent of zoom, panning and selection. In a walkthrough the image shows the selected step and its leads. Outside a step it includes all wires. Choose a dark, white or transparent background and download standalone **SVG**, **PNG** (1×, 2× or 3×), or copy the PNG to the clipboard. Clipboard access requires browser permission on localhost or HTTPS. For images above 64 megapixels or 32,767 pixels per side, reduce the scale or use SVG.

**AI review** downloads a ZIP with `diagram.png`, the complete editable `diagram.json` including unsaved edits, and `metadata.json` with the source revision, unsaved flag, title, verification text, step and export timestamp. Review the full contents before sharing. Neither visual evidence nor personal confirmation establishes electrical continuity. Exporting never saves a diagram.

## Reconstructing a photographed bench

**Schematic** in the toolbar shows the same connections as symbols and nets. Breadboards, jumpers and plain cables are left out. It is read-only, and a selected part or net stays selected when you switch back. A dashed line has at least one link without an electrical test. In **Export** choose **Content → Schematic** for SVG or PNG. The ZIP holds both pictures.

**Compare with the bench** in the toolbar marks every difference to the recorded bench state: a rectangle with **+** for added, a pointed shape with **−** for removed and an oval with **≠** for changed. Select an entry to highlight it. **Create assembly guide** makes a temporary step-by-step guide with power off. Both compare with the record, so check the real bench first. The record itself is never changed.

**Soldered prototype.** Open a breadboard diagram and choose **Soldered board** in the side panel. It starts a plan on a perfboard, a stripboard or an Adafruit Perma-Proto with the same nets. Place the parts, then use **Both sides** to draw links, cut strips and set solder joints from the component side or the mirrored solder side. Export gives pictures of both sides, a component list and a checklist. Try the [Perma-Proto example](tools/bench-wiring/fixtures/soldered-gravity.json) or the [stripboard example](tools/bench-wiring/fixtures/soldered-strip.json) and read [soldered boards](docs/SOLDERED_BOARDS.md).

**Custom PCB.** Add a **Custom PCB outline** and place a bare ESP32-C3 module with its supporting parts on it. **Production check** shows what is still missing and which GPIO changed compared with the recorded bench. Dashed lines on the board are nets, not traces. Read [from prototype to production](docs/PRODUCTION_HARDWARE.md) first and try the [example](tools/bench-wiring/fixtures/production-esp32c3-mini.json).

**Electrical check** in the side panel lists errors, risks and open questions. Select one to see it on the diagram. **Mark as reviewed** stores your reason in the diagram. The line **Not checked** counts untested links, contacts without data and parts without rules. Agents get the same result from `POST /api/diagnostics/electrical`.

Follow the [photo checklist and routing examples](docs/JSON_AUTHORING_GUIDE.md#photo-to-json-reconstruction). From `tools/bench-wiring`, run `node review-photo.mjs draft.json` or send the JSON to `POST /api/diagnostics/layout` for advisory checks without saving. With the local app running and [Chromium installed](#verification-and-limits), run `npm run review:photo -- draft.json review-01.png`. Compare the screenshot with each photo before publishing. See the [fictional practice diagram](tools/bench-wiring/fixtures/photo-reconstruction.json) and its [review screenshot](docs/photo-reconstruction.png).

## Local API for agents

See [hardware coverage](docs/HARDWARE_COVERAGE.md) for inventoried models, support levels and exclusions. The [hardware reference](docs/HARDWARE_REFERENCE.md) lists manuals, drawings and open questions of the Rhizo Edge parts. Discover types and limitations through `GET /api/info` → `equipment` and `GET /api/catalog` → `devices`. `GET /api/catalog/components` is the short list for agents, `/api/catalog/components/{type}` describes one part, see [find hardware](docs/AGENT_GUIDE.md#find-hardware). Run `node authoring-guide.mjs --write` in `tools/bench-wiring` after reviewing catalog or inventory changes.

Choose English, Русский, Deutsch or Español in the header. The choice stays in this browser. In **Edit wiring → Translations**, select a field to edit or add a language. A missing translation falls back to English, then the original text. Legacy strings remain readable. Use `GET /api/catalog?lang=ru` for translated descriptions. PATCH merges supplied language entries. Use GET and the latest revision before replacing arrays or submitting a full PUT.

Agents follow the [agent guide](docs/AGENT_GUIDE.md), from reading the bench to recording a result. `POST /api/proposals` stores a preview and returns the changes from the bench and the electrical findings with it. For a plain preview, discover [the local API](http://localhost:8765/api/info), fetch its schema and catalog, then POST the complete native JSON to `/api/diagrams`. Return the response’s `browserUrl`. Update an existing preview via PUT or PATCH with its revision in If-Match. Previews expire after 168 hours from creation. For project documentation, reusable procedures or explicit permanent saves, update `tools/bench-wiring/diagrams/<slug>.json` and link to `http://localhost:8765/diagrams/<slug>`. Reuse existing diagrams.

From the repository root, try the following commands.

```sh
curl -fsS http://localhost:8765/api/info
curl -fsS http://localhost:8765/api/schema
curl -fsS http://localhost:8765/api/catalog
curl -fsS 'http://localhost:8765/api/catalog/components?interface=I2C'
curl -fsS http://localhost:8765/api/catalog/components/ina260
curl -fsS -H 'Content-Type: application/json' --data-binary @tools/bench-wiring/fixtures/peaktech-gpio5.json http://localhost:8765/api/diagrams
```

Select a part, contact or wire to highlight its signal chain. **Focus** fades everything else and **Labels** shows what each wire carries. **Tidy** previews shorter, parallel routes and a better place for parts beside the breadboard. Apply it or cancel. It never changes holes or connections. Parts are drawn to scale except the oscilloscope, meter, probes and small plugs. See [sizes and sources](docs/HARDWARE_COVERAGE.md#physical-size).

**Measured results** in a guide step, or in the editor with nothing selected, stores what you actually read, with contacts, power state, time and note. Results stay tied to the saved diagram revision and are marked when the wiring changes later. Add photos or screenshots, or import an existing DHO814 capture folder by selecting its `metadata.json` and sample files. They live in `tools/bench-wiring/diagrams/measurements`, outside Git. Include that folder in your own backups. **All results of this diagram** lists them by contact across revisions and opens the diagram of that time as an unsaved copy. The ZIP export contains the results, images and matching diagram revisions.

Use **Diagrams** to see every permanent and temporary diagram with its creation and last save dates, open one or delete a temporary one. The server sets both dates in the JSON. A ✓ before a name means that all steps are completed. **Save permanently** creates a separate file. Normal Compose restarts, rebuilds and down/up retain the named `previews` volume mounted at `/var/lib/bench-wiring/previews`. Removing volumes with `down -v` destroys preview data. Native Node uses `~/.local/share/bench-wiring/previews` by default. See the [complete API example](docs/JSON_AUTHORING_GUIDE.md#publish-through-the-local-api).

## Use

- Opening or importing a guide starts at the first unchecked step. If all steps are complete, it opens at step 1 with all marks intact. In **Guide**, use the step selector to jump directly to a step. The framed block shows the current action with its expected result. **Highlight current action** above it is one switch for the whole guide. **Action done** for the current action of a step with several actions, **Completed** (or **Step done**) for the step, **Back** and **Next** stay below the scrolling instructions. New circuit wires appear at their first named action, even with highlighting off. Checks use the full step. Expand **Wiring details** for connections and placement, and **Warnings** for all notes of the author. The stop condition is always visible.
- Hover over the amber clock beside a temporary diagram for its expiration date. Select it to open preview management.
- In Guide, the power badge describes the **required board state**. Disconnect all actuator loads throughout the GPIO5 checks. Check physical labels and earth compatibility first. The meter preview shows a mode or expected reading. Read the actual instrument. The 9.2-10 kΩ range is specific to this bench procedure. Stop on uncertainty.
- Saved marks are shared with everyone opening the same preview or file. In a saved diagram without other edits a mark is stored at once, and marks set by an agent through the progress route appear within two seconds. The step selector shows done actions as 1/3. A step or action with `completableBy: "agent"` shows a robot, and you cannot set its mark but can always remove it. One with `"person"` is never marked by an agent. Editing the procedure resets its checklist. Step navigation allows preview at any time.
- Files open fitted to the canvas. Drag the divider to resize the guide. Use the wheel to zoom at the cursor, drag empty space with the left mouse button to pan and choose **Fit**, **Board** or **100%** to recenter. The app remembers the panel width locally and keeps manual zoom and pan while switching steps or modes.
- Guide displays each step’s layout. Select a step to show its active leads, click a wire or pin to trace a net, or open **Wiring details** → **Physical placement** for the hole list. Hover for contact IDs. Crossings without a terminal are separate.
- **Edit wiring** opens the current guide step. Use **Edit scope** to switch steps, append a draft with **＋ New step**, or choose **Shared wiring** to add and remove devices. Shared values apply unless overridden. In a step, moving devices, editing wires, setting power and selecting meter modes affects that step alone. The layer selector sets the type of new wire. Use **Translations** to edit the instructions. Review text, thresholds and connection points after any edit.
- Drag a device, then use Rotate or Delete in shared wiring. Drag a breadboard by its edge or center gap to carry seated parts. Alt-drag moves it independently and disconnects those parts. Rotate an unseated ESP across the gap before dragging it into position. A seated ESP rotates 180°. Shifted headers use their new strips. Check disconnect warnings before proceeding.
- Choose BusBoard BB830, SparkFun PRT-12615 or Generic MB-102 under **Breadboards**. New BB830s use the factory 63 → 1 view. SparkFun uses opposing 0-60 scales. Count its 63 physical positions from the left. Rotate MB-102 to 270° for upright lowercase labels. See [model references and ID rules](docs/JSON_AUTHORING_GUIDE.md#breadboard-models-and-physical-ids).
- Select a BB830 in shared wiring to choose A → J or J → A markings from top to bottom. The editor remaps hole IDs in place. Review instructions and rail signs before saving.
- Choose **Add component** to search and drag a part, or click a card and click again on the canvas. Select a controller board and choose its first header hole for exact placement. Enter each resistor lead hole independently. Valid field edits take effect immediately in the diagram. Use **Save** to persist them. See the [manual workflow](docs/JSON_AUTHORING_GUIDE.md#manual-editing-and-json-round-trips).
- Choose **Add wire**, pick a layer and color, then click two exposed contacts. In shared wiring, click blank space for a loose end. Manual contacts start unverified and stay outside continuity checks. Choose **Planned circuit** on a walkthrough to include a proposed wire or mount in topology checks. Select a circuit jumper to set each Dupont end above **Wire color**. A probe tip can grip a jumper pin. The probe cable and ground clip have no Dupont selectors. Open **From** or **To** to choose a test post, pin or free breadboard contact by name. Mounted parts list holes on the same strip. Verify physical access. Alternatively drag a white endpoint or click its caption and pick on the canvas. Drag a teal midpoint to add a bend, drag a white bend to move it, or double-click it to remove it. In shared wiring, select a temporary lead to edit its guide membership. The all-leads layer overlays different tests for editing only. Use Guide for actual measurements.
- In **Edit wiring**, select a component and enter a **Name** and multiline **Description** in its properties. Both are optional and shared across steps. Clear the name to restore the usual caption. The description stays in the inspector and tooltip. Use **Translations** for other languages and **Save** to keep your changes. See [device fields and Rhizo Edge examples](docs/JSON_AUTHORING_GUIDE.md#device-objects).
- Check the guide text and actual labels after every wiring change.
- Choose **New temporary diagram** in the top selector to start a blank draft. Add steps to turn it into a guide. **Save** creates a temporary URL on the first save and updates the same preview on later saves. To work from an open diagram, choose **Save temporary copy** in the selector or the diagrams dialog. The original stays unchanged. Previews expire seven days after creation. **Save permanently** keeps a separate file.
- **Save as** accepts uppercase letters and an optional `.json` suffix. For example, `FREI-STECKBOARD-3K5V` becomes `frei-steckboard-3k5v.json`. This preserves the diagram title and never overwrites an existing file.
- Use the top selector for existing files or a blank diagram. Import creates an unsaved copy. Save as creates a new file. **Export → JSON** downloads native JSON. A stale browser save is rejected if the disk revision changed. Keep diagrams local and trusted. The unauthenticated service publishes only on IPv4 loopback.

## Keyboard shortcuts

Press **?** or choose the keyboard icon in the toolbar. Use **Tab** to focus the canvas or a control. Text fields, selectors and dialogs keep their own keys. Space activates a focused button or checkbox. On macOS use Cmd for keyboard combinations.

| Context | Keys | Effect |
| --- | --- | --- |
| Guide | Left / Right | Move by one action. Across a step boundary, go to the last action of the previous step or the first of the next. A step without actions is a single stop. |
| Guide | Home / End | First / last action in this step |
| Guide | Space | Mark the current action done (a step with one action at most as a whole) and go to the next, on release, wherever the focus is except text fields. A done action only goes on. Navigation alone leaves every checkmark unchanged. |
| Guide | Shift+Space | Remove the mark of the current action |
| Edit wiring | Delete / Backspace, Esc | Delete the selection with the usual checks, or cancel the tool and clear the selection with Esc |
| Edit wiring | Ctrl+Z, Ctrl+Y or Ctrl+Shift+Z | Undo, redo |
| Focused canvas | W / A / S / D | Pan up / left / down / right in either mode. Hold Shift to move faster. |
| Focused canvas in Edit | Arrows, Shift+arrows | Pan, or pan faster |
| Focused canvas | Ctrl+Plus, Ctrl+Minus, Ctrl+0 | Zoom in, zoom out, fit the layout |
| Canvas | Wheel | Zoom at the cursor. Hold Ctrl for faster zoom. Outside the canvas, scrolling works as usual. |
| Canvas | Left drag on empty space | Pan while keeping the selection |
| Canvas | Middle drag or Space + drag | Pan over a component without moving it or marking a step |
| General | Ctrl+S | Save pending edits. A draft needs a filename. Replacing the current state still requires confirmation. |

## Workspace appearance

Open **Appearance** (palette icon in the top toolbar) to choose **Light**, **Dark** or **System**. System follows changes to your device theme and is the initial setting. Pick a canvas color or one of six swatches. The grid adjusts automatically. **Reset to default** restores the background for the active theme. Components and wires keep their colors. PNG and SVG have their own export background.

Use **Help** (bottom-panel icon beside the palette) to hide or reopen the documentation panel with no selection required. Hiding it expands the workspace. These settings persist in this browser across diagrams and reloads. They stay out of diagram JSON and the current bench state.

## Control help

Select a control, socket or board pin in Guide or Edit wiring to see its purpose below the diagram. You can also use the enlarged instrument panel or the selector in the sidebar. On the ESP32, RST and BOOT open help without adding wiring endpoints. The physical header pin J1.7 has a separate entry. The descriptions work offline in all four languages. Opening the linked manual requires internet access. Help only explains the real controls and never operates hardware.

## Instrument panels

Try the [PeakTech P4390 pull-down check](tools/bench-wiring/fixtures/peaktech-gpio5.json) and [RIGOL DHO814 compensation check](tools/bench-wiring/fixtures/rigol-compensation.json). Use the action arrows to walk through the instrument controls. **Enlarge** opens a larger view of the highlighted control. Toggle **Full panel** and **Magnify** without moving the wiring. In **Edit wiring**, click a control or choose one in the inspector to set its intended value. Edit ordered step actions in JSON. These illustrations never read or operate real instruments.

Panel references include the [DHO814 front photo](https://www.rigolna.com/images/products/DHO800.jpg), [DHO800 user guide](https://rigoltechnologies.com/wp-content/uploads/2026/07/DHO800_UserGuide_EN.pdf), [P4390 front photo](https://media.pt-cdn.de/production/public/media/eb/8e/0b/1614947889/4390_Front.jpg) and [P4390 manual](https://media.pt-cdn.de/production/public/media/2d/35/cc/1631104109/PeakTech_4390_09-2021_DE-EN.pdf). Screen layouts and the passive probe are schematic. Confirm markings, probe compatibility and menu choices on your own hardware.

### Live multimeter

A real PeakTech P 4390 can feed Bench Wiring: the Rhizo Edge tool `bench-dmm bridge` (started with `python scripts/bench-dmm.py start`) reads the meter on its Windows COM port and posts each frame to `POST /api/instruments/p4390/readings`. Each post is also its heartbeat; after 10 s of silence the meter shows as disconnected with "bench-dmm bridge is not running". Bench Wiring itself never opens a port or operates an instrument. A small panel above **Measured results** shows the value, function, range, connection state, HOLD/REL/MIN/MAX/low battery and the last minute as a line. A reading older than 3 s is shown as the last value, never as current.

**Record a series** binds a run of readings to the open walkthrough step. While an agent records one through the API, the panel says **Recording by an agent** with its label, step and frames, and offers no second series. Once the agent saves it, the panel shows **Saved as result of step N** for 30 minutes. A series and its record keep `by`: `person` from the editor, `agent` otherwise. The drawing suggests the contacts. They are sent only after you tick that the leads are on them. A stopped series can be downloaded as JSON or CSV, or saved as a measurement record with its statistics and raw frames. It gets a value (the average) or the state overload only when it is clean: one function, no invalid frame, no qualifier, no interruption and both contacts named. Power is the bench (a board may stay on USB); **Voltage at the probed contacts** is what you checked under the probes. Resistance, continuity, diode and capacitance series start only with "None, checked". A series ends as complete (stopped by you), interrupted (meter connection or Bench Wiring lost) or truncated (frame limit); only a complete one can carry a value. Series and their frames are kept on disk beside the measurements, so a restart loses none, and each series can be saved as a measurement once. The meter's range is not transmitted: the panel shows it as derived. `GET /api/instruments` lists the instruments: the P 4390 live and the DHO814 through capture import. API details: `GET /api` and the Rhizo Edge runbook `docs/hardware/peaktech-p4390.md`.

### Expected results

The [GPIO5 boot and reset walkthrough](tools/bench-wiring/fixtures/gpio5-boot-check.json) shows two traces on a shared time axis. **Enlarge** opens the reference without changing canvas zoom. These idealized displays cannot verify a physical result. Inspect the actual instrument and the step’s stop conditions.

Use **Expected result → Edit** in a step to edit illustrative readings, traces and trigger settings. Choose a meter mode first for meter readings. Edit custom point arrays in JSON using the [expected display reference](docs/JSON_AUTHORING_GUIDE.md#expected-instrument-displays) or [REST schema](http://localhost:8765/api/schema). A multi-action step defaults to showing a preview on its last action. Use `fromAction` to choose another starting action.

## GPIO5 example

The [GPIO5 boot and reset example](tools/bench-wiring/fixtures/gpio5-boot-check.json) uses a separate proposed layout. The optional capture command runs separately from the Rhizo Edge repo. Review it before running. The board position, jumpers, resistor lead spacing and measurement points are proposed. Verify the actual BB830 orientation and contacts before use. The coordinates follow the [Espressif header guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html), [mechanical drawing, page 6](https://dl.espressif.com/dl/schematics/PCB_ESP32-C3-DEVKITM-1_V1_20200915AA.pdf#page=6) and [BB830 datasheet](https://www.busboard.com/documents/datasheets/BPS-DAT-%28BB830%29-Datasheet.pdf).

With the ESP USB connector facing left, J1 runs from b39 to b25 and J3 from i39 to i25. Header pitch is 2.54 mm and the two headers are 22.86 mm apart. IO5 at J3.10 shares a strip with j30. The green jumper runs to g44. R1 spans h44 and h51. The return runs from g51 to j28 on J3.12 GND. Test points represent exposed jumper ends with their other ends inserted in the indicated holes. Check for clearance and accidental contact. Equipment and lead lengths are schematic.

## File format v1

Write every new diagram with English and Russian translations for all human-readable content, including instructions, actions, warnings, expected results and preview notes. Use language maps such as `{"en":"Power off","ru":"Отключите питание"}`. Keep IDs, settings, endpoints, units and numeric values unchanged. Preserve all translations when editing.

Upload the [standalone JSON authoring guide](docs/JSON_AUTHORING_GUIDE.md) to ChatGPT or another assistant to generate importable diagrams. It includes the catalog, mounting formulas, examples and a reusable prompt.

Write UTF-8 JSON with LF to `tools/bench-wiring/diagrams/<slug>.json`, or to your `DIAGRAMS_DIR`. Use lowercase letters, digits, hyphens and underscores, beginning with a letter or digit, up to 81 characters. Prefer atomic replacement. Files are polled about every 1.6 seconds. Open `http://localhost:8765/diagrams/<slug>`. No restart, plugin or API call required. Copy [the complete example](tools/bench-wiring/fixtures/gpio5-boot-check.json) or start with this minimal document.

```json
{
  "version": 1,
  "title": {"en":"GPIO5 pull-down","ru":"Подтяжка GPIO5 к земле"},
  "verification": {"en":"Proposed","ru":"Предлагаемая схема"},
  "warnings": [{"en":"Verify R1 before use.","ru":"Перед использованием проверьте R1."}],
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

All top-level fields above are required. [API validation](tools/bench-wiring/schema.mjs) runs JSON Schema checks followed by [semantic validation](tools/bench-wiring/src/model.ts). Use [catalog.ts](tools/bench-wiring/src/catalog.ts) for exact lowercase type keys, signal descriptions, logical domains, optional manufacturer links, and local contact coordinates. To list pins from tools/bench-wiring with Node 24, run:

```sh
node --input-type=module -e 'import {catalog} from "./src/catalog.ts"; for(const [type,m] of Object.entries(catalog)) console.log(type,m.pins.map(p=>p.id).join(" "))'
```

- Device and wire IDs are unique within each collection and use ASCII letters, numbers, underscores, dots or hyphens. Device x/y specify the unrotated catalog box origin in canvas units. Optional rotation is clockwise 0, 90, 180 or 270 degrees around its center. The ESP artwork scales about the center by 2/3 for 16 units per pitch. Optional settings include ohms, probe ratio (1 or 10), and meter mode (off, resistance, continuity, voltage, frequency or current).
- Wires reference device:pin IDs. Use six-digit hex colors. Optional via is an ordered array of absolute [x,y] pairs. Solid circuit wires are permanent. Striped lead wires are temporary, including power applied only for a given step. Probe BNC denotes a cable connection. Ground clips are separate contacts. USB denotes a complete cable connection.
- Each ordered step requires title, instruction, expected and stop text (language maps or legacy strings), power (on/off), and leads (array of lead IDs). Optional fields include meter (device ID) paired with mode, numeric min/max inclusive bounds and string unit, and command (display only). Checking **Completed** stores `steps[].completed` as `true`. Clearing the mark removes the field. Describe tolerances and pass criteria in expected. Edit verification and warnings explicitly when evidence changes.
- Each breadboard has 63 independent groups on each side (a1-e1, f1-j1 and so on). Four independent rails T+, T-, B+, B- have contacts numbered 1-50. Verify continuity on the actual board. The SparkFun model defaults to a split after contact 25 on all rails. BB830 and the representative MB-102 default to continuous rails. Set `splitRails` explicitly to override the default.
- A breadboard `mount` requires matching contacts and eligible evidence for continuity. ESP and OLED headers align as a unit. A post links its leg and test point. An OLED `carrier` is visual only. Resistor `leadHoles` allow independent inserted or free tips and `leadVia` allows bends. Legacy fixed spacing remains supported. See [mounting](docs/JSON_AUTHORING_GUIDE.md#positioning-and-physical-mounting).
- Diagram-level requiredNets is an optional array of endpoint pairs that should remain connected through permanent wiring. Missing continuity produces a warning. The optional reviewRequired flag reminds the editor to review guide text after edits. These additions retain version 1. Old files without mounts keep explicit connections.
- Wokwi import maps board-esp32-c3-devkitm-1 GPIO labels and numbers and wokwi-resistor terminals 1/2. Unrecognized parts and terminals become flagged placeholders. Original input remains in original. Routing, rotation, virtual behavior, unsupported colors and exact duplicate rail positions may differ. Unknown device references are rejected.

## Verification and limits

Use Node 24 from a fresh checkout. The default checks need no browser.

```sh
cd tools/bench-wiring
npm ci
npm test
npm run check:docs
npm run build
```

For optional Chromium checks, stay in the same directory. Run the installer once and again after Playwright upgrades. On supported Linux hosts missing system libraries, use `npm run browser:install -- --with-deps` with permission to install OS packages.

```sh
npm run browser:install
npm run test:browser
```

The smoke test rebuilds the client and runs it against synthetic data with all HTTP requests intercepted. It checks blocked drops and JSON, SVG and PNG downloads. No server or Docker is required. For interactive testing after building, `npm start` listens on 127.0.0.1. Rebuild Compose after source changes.

Checks follow wires, common ESP rails, jumper links, breadboard strips and attached probe grounds. They cannot establish actual potential, correct jack selection, lead compensation, firmware behavior, wiring quality, or safe operation. There is no simulation, automatic pass decision or physical verification. Generic terminal lists do not imply connector order. Check actual probe markings, supply polarity and accessories. Low-voltage DC only.

## For developers and AI coding agents

Pushes and pull requests run the [checks](.github/workflows/checks.yml): tests, documentation and the build. No image is made for them. A `vX.Y.Z` tag starts the [release workflow](.github/workflows/docker.yml), which repeats the checks, tests the standalone container and publishes the image as `X.Y.Z` and `latest` to GitHub Container Registry. See [how to make a release](docs/DEVELOPMENT_GUIDE.md#releases).

Start with the [architecture map](docs/ARCHITECTURE.md), [invariants](docs/INVARIANTS.md) and [development guide](docs/DEVELOPMENT_GUIDE.md). Use the [decision record](docs/DECISIONS.md) for trade-offs and the [regression checklist](docs/REGRESSION_CHECKLIST.md) for targeted checks. The [JSON authoring guide](docs/JSON_AUTHORING_GUIDE.md) and [hardware coverage](docs/HARDWARE_COVERAGE.md) document supported data and equipment.

## Third-party assets

Drawings that follow open board files of others are listed in [Third-party assets](docs/THIRD_PARTY_ASSETS.md).
