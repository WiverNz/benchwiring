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

### Build from source

From the repository root run `docker compose -f tools/bench-wiring/compose.yml up -d --build` for a **new installation**. Open <http://localhost:8765>. Both Compose definitions use a library volume. Use a matching v2 image for a published deployment. Keep the port local. A v1 diagrams directory is an import source only. See the [rehearsal and rollback instructions](docs/LIBRARY_RELEASE.md) before upgrading.

For Node 24, run `npm ci`, `npm run build` and `npm start` in `tools/bench-wiring`. Set `LIBRARY_DIR` to an isolated directory for development. It contains library.sqlite. The default is ~/.local/share/bench-wiring/library.

### Explore the wiring

The library opens on startup. Press Ctrl+K to search, create a bench, or filter by status and type. Choose **Board** to zoom in on the breadboard or **Fit** to see all the instruments. Hover over a hole to read its ID. Select a wire to inspect its endpoints in the right panel. Select a part to read below the canvas what it does and why it is used. **More** adds how it works, typical uses and limits. Select a pin or control to open its own explanation.

![Light theme wiring editor with a BB830, labeled wires, the electrical check, a list of 14 connections and the Control help panel](docs/images/editor.png)

### Try a walkthrough

Save a [v2 example](docs/JSON_AUTHORING_GUIDE.md#complete-importable-examples) and choose **Import**. It opens as a separate draft with its own board layout. Importing leaves the recorded bench untouched.

In **Guide**, jump to **Step 7 of 9**. The canvas shows the leads for that step. The right panel shows the expected traces and when to stop. Choose **Enlarge** to inspect the traces. These are illustrated examples. Bench Wiring never reads an instrument or executes commands from a diagram.

![Dark theme Guide showing the labeled probe layout, expected GPIO5 and 3V3 traces and stop condition for step 7](docs/images/scope.png)

### Follow an action and save progress

Import the PeakTech example, save it and choose **New run**. Select **Step 4 of 5**. **Next** and **Back** move through the actions of a step and then to the neighbouring step. **Action 1 of 2** opens a list to jump to any of them. **Highlight current action** dims everything else on the canvas and labels the black and red probe points.

| Action 1 of 2 | Action 2 of 2 |
| --- | --- |
| ![Guide highlights the rotary selector on the meter](docs/images/dial.png) | ![Guide highlights Select, shows the expected sound symbol and displays the completed step checkmark](docs/images/select.png) |

**Completed** marks the entire step. A leading `*` in the browser tab and diagram selector indicates unsaved changes. It clears after saving or returning to the saved version. Use **Save as** to keep an imported draft as a new diagram, then **Save** for later changes. Choose **Resume** to continue a run. JSON export includes the drawing and procedure. Back up the library for run history and results.

### Trace a sensor and switch to the schematic

Import the [soil sensor example](docs/JSON_AUTHORING_GUIDE.md#complete-importable-examples) and select the sensor. Its signal chain lights up from the 12 V supply to the USB adapter, and the panel lists the parts in order. Choose **Schematic** in the toolbar to see the same connections as nets. The selection stays.

| Wiring | Schematic |
| --- | --- |
| ![Soil sensor selected, with its supply and RS485 wires highlighted through a screw terminal block to a USB adapter](docs/images/chain.png) | ![The same parts as schematic blocks with dashed nets, which mark links without an electrical test](docs/images/schematic.png) |

## Preparing equipment

Open the library with **Ctrl+K**, select a bench and choose **Preparation** beside **New run**. Each row gives the total required, the quantity matched to the bench record and how many more to collect. Expand a row to see instance IDs and the steps that use them. Check the whole additional quantity before ticking a row. **New run** inside the panel saves the checks. Starting directly from the library skips the checklist.

During a run, open the clipboard button in the header. Switch between **Entire procedure** and **Current step**, then choose a use to locate it in the guide. The counter always covers the entire procedure. Use **Reload list** to check for bench changes. **Compare latest** is read-only. Start a new run to use the latest record.

**Check on bench** means the available data cannot establish the quantity to collect. This includes missing or empty bench drawings. Check these rows manually. Inventory identifies a model only. Verify the actual equipment, connections and ratings separately. See the [preparation task](docs/issues/M8/001-equipment-preparation.md) for calculation examples and limits.

## Building a cable

Place **Custom cable** from the library and choose end A, end B, the number of conductors and their colors, or start from a preset such as the Gravity cables of the DFR0845 and DFR0457. A keyed plug goes into any module socket of its kind. Dupont ends go on pins, one housing at a time if you choose it. See [custom cables](docs/JSON_AUTHORING_GUIDE.md#custom-cables).

## Cutting a cable

Select a supply cable, a Dupont lead, a multicore cable or a spool in **Edit wiring**. **Cable** in the inspector cuts it, splits off a conductor or joins a piece back. Each piece stays the same part: the supply side keeps the output contacts, the plug side keeps the original plug. Mark a cut end stripped before wiring it. A wire on an insulated end connects nothing. A cut made in a step leaves the earlier steps whole. In Guide the cut and the stripping appear with their own actions. See [cut cables](docs/JSON_AUTHORING_GUIDE.md#cut-cables).

## Current bench state

Choose a bench and open its recorded revision. Saving edits creates a new revision. Publish a whole state belonging to this bench, compare it with the installed revision and confirm the actual wiring before assigning it. The same operation restores a previous revision. A blank record means wiring is unknown.

## Exporting a diagram

**Export** opens a preview of the entire layout independent of zoom, panning and selection. In a walkthrough the image shows the selected step and its leads. Outside a step it includes all wires. Choose a dark, white or transparent background and download standalone **SVG**, **PNG** (1×, 2× or 3×), or copy the PNG to the clipboard. Clipboard access requires browser permission on localhost or HTTPS. For images above 64 megapixels or 32,767 pixels per side, reduce the scale or use SVG.

**AI review** downloads a ZIP with `diagram.png`, the complete editable `diagram.json` including unsaved edits, and `metadata.json` with the source revision, unsaved flag, title, verification text, step and export timestamp. Review the full contents before sharing. Neither visual evidence nor personal confirmation establishes electrical continuity. Exporting never saves a diagram.

## Reconstructing a photographed bench

**Schematic** in the toolbar shows the same connections as symbols and nets. Breadboards, jumpers and plain cables are left out. It is read-only, and a selected part or net stays selected when you switch back. A dashed line has at least one link without an electrical test. In **Export** choose **Content → Schematic** for SVG or PNG. The ZIP holds both pictures.

**Compare with the bench** in the toolbar marks every difference to the recorded bench state: a rectangle with **+** for added, a pointed shape with **−** for removed and an oval with **≠** for changed. Select an entry to highlight it. **Create assembly guide** makes a procedure draft with power off. Both compare with the record, so check the real bench first. The record itself is never changed.

**Soldered prototype.** Open a breadboard diagram and choose **Soldered board** in the side panel. It starts a plan on a perfboard, a stripboard or an Adafruit Perma-Proto with the same nets. Place the parts, then use **Both sides** to draw links, cut strips and set solder joints from the component side or the mirrored solder side. Export gives pictures of both sides, a component list and a checklist. Read [soldered boards](docs/SOLDERED_BOARDS.md).

**Custom PCB.** Add a **Custom PCB outline** and place a bare ESP32-C3 module with its supporting parts on it. **Production check** shows what is still missing and which GPIO changed compared with the recorded bench. Dashed lines on the board are nets, not traces. Read [from prototype to production](docs/PRODUCTION_HARDWARE.md) first.

**Electrical check** in the side panel lists errors, risks and open questions. Select one to see it on the diagram. **Mark as reviewed** stores your reason in the diagram. The line **Not checked** counts untested links, contacts without data and parts without rules. Agents get the same result from `POST /api/diagnostics`.

Follow the [photo checklist and routing examples](docs/JSON_AUTHORING_GUIDE.md#photo-to-json-reconstruction). From `tools/bench-wiring`, run `node review-photo.mjs draft.json` or send `{diagram}` to `POST /api/diagnostics` for advisory checks without saving. With the local app running and [Chromium installed](#verification-and-limits), run `npm run review:photo -- draft.json review-01.png`. Compare the screenshot with each photo before publishing. See the [fictional practice diagram](docs/JSON_AUTHORING_GUIDE.md#complete-importable-examples) and its [review screenshot](docs/photo-reconstruction.png).

## Local API for agents

Read the [agent guide](docs/AGENT_GUIDE.md) and [content contract](docs/JSON_AUTHORING_GUIDE.md). Discover the library at <http://localhost:8765/api/info>.

## Use

- Opening or importing a guide starts at the first unchecked step. If all steps are complete, it opens at step 1 with all marks intact. In **Guide**, use the step selector to jump directly to a step. The framed block shows the current action with its expected result. **Highlight current action** above it is one switch for the whole guide. **Action done** for the current action of a step with several actions, **Completed** (or **Step done**) for the step, **Back** and **Next** stay below the scrolling instructions. New circuit wires appear at their first named action, even with highlighting off. Checks use the full step. Expand **Wiring details** for connections and placement, and **Warnings** for all notes of the author. The stop condition is always visible.
- Drafts are durable by default. Choose an expiry from the row menu. Keep clears it. Publish keeps the same ID. Archive hides a document from normal search.
- In Guide, the power badge describes the **required board state**. Disconnect all actuator loads throughout the GPIO5 checks. Check physical labels and earth compatibility first. The meter preview shows a mode or expected reading. Read the actual instrument. The 9.2-10 kΩ range is specific to this bench procedure. Stop on uncertainty.
- Every run has independent marks pinned to its original revision.
- Files open fitted to the canvas. Drag the divider to resize the guide. Use the wheel to zoom at the cursor, drag empty space with the left mouse button to pan and choose **Fit**, **Board** or **100%** to recenter. The app remembers the panel width locally and keeps manual zoom and pan while switching steps or modes.
- Guide displays each step’s layout. Select a step to show its active leads, click a wire or pin to trace a net, or open **Wiring details** → **Physical placement** for the hole list. Hover for contact IDs. Crossings without a terminal are separate.
- **Edit wiring** opens the current guide step. Use **Edit scope** to switch steps, append a draft with **＋ New step**, or choose **Shared wiring** to add and remove devices. Shared values apply unless overridden. In a step, moving devices, editing wires, setting power and selecting meter modes affects that step alone. The layer selector sets the type of new wire. Use **Translations** to edit the instructions. Review text, thresholds and connection points after any edit.
- Select a component in **Edit wiring** and use **Size on diagram** to set its drawing size to 10-150%. Try 25% for a long lamp or 150% for a small sensor. The reset button restores 100%. Choose **Shared wiring** for the whole diagram or select a single step. Boards and parts with fixed mounting geometry keep their original scale.
- Drag a device, then use Rotate or Delete in shared wiring. Drag a breadboard by its edge or center gap to carry seated parts. Alt-drag moves it independently and disconnects those parts. Rotate an unseated ESP across the gap before dragging it into position. A seated ESP rotates 180°. Shifted headers use their new strips. Check disconnect warnings before proceeding.
- Choose BusBoard BB830, SparkFun PRT-12615 or Generic MB-102 under **Breadboards**. New BB830s use the factory 63 → 1 view. SparkFun uses opposing 0-60 scales. Count its 63 physical positions from the left. Rotate MB-102 to 270° for upright lowercase labels. See [model references and ID rules](docs/JSON_AUTHORING_GUIDE.md#breadboard-models-and-physical-ids).
- Select a BB830 in shared wiring to choose A → J or J → A markings from top to bottom. The editor remaps hole IDs in place. Review instructions and rail signs before saving.
- Choose **Add component** to search and drag a part, or click a card and click again on the canvas. Select a controller board and choose its first header hole for exact placement. Enter each resistor lead hole independently. Valid field edits take effect immediately in the diagram. Use **Save** to persist them. See the [manual workflow](docs/JSON_AUTHORING_GUIDE.md#manual-editing-and-json-round-trips).
- Choose **Add wire**, pick a layer and color, then click two exposed contacts. In shared wiring, click blank space for a loose end. Manual contacts start unverified and stay outside continuity checks. Choose **Planned circuit** on a walkthrough to include a proposed wire or mount in topology checks. Select a circuit jumper to set each Dupont end above **Wire color**. A probe tip can grip a jumper pin. The probe cable and ground clip have no Dupont selectors. Open **From** or **To** to choose a test post, pin or free breadboard contact by name. Mounted parts list holes on the same strip. Verify physical access. Alternatively drag a white endpoint or click its caption and pick on the canvas. Drag a teal midpoint to add a bend, drag a white bend to move it, or double-click it to remove it. In shared wiring, select a temporary lead to edit its guide membership. The all-leads layer overlays different tests for editing only. Use Guide for actual measurements.
- In **Edit wiring**, select a component and enter a **Name** and multiline **Description** in its properties. Both are optional and shared across steps. Clear the name to restore the usual caption. The description stays in the inspector and tooltip. Use **Translations** for other languages and **Save** to keep your changes. See [device fields and Rhizo Edge examples](docs/JSON_AUTHORING_GUIDE.md#device-objects).
- Check the guide text and actual labels after every wiring change.
- Create a state or procedure in the library. Save as creates an independent draft.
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

Try the [PeakTech P4390 pull-down check](docs/JSON_AUTHORING_GUIDE.md#complete-importable-examples) and [RIGOL DHO814 compensation check](docs/JSON_AUTHORING_GUIDE.md#complete-importable-examples). Use the action arrows to walk through the instrument controls. **Enlarge** opens a larger view of the highlighted control. Toggle **Full panel** and **Magnify** without moving the wiring. In **Edit wiring**, click a control or choose one in the inspector to set its intended value. Edit ordered step actions in JSON. These illustrations never read or operate real instruments.

Panel references include the [DHO814 front photo](https://www.rigolna.com/images/products/DHO800.jpg), [DHO800 user guide](https://rigoltechnologies.com/wp-content/uploads/2026/07/DHO800_UserGuide_EN.pdf), [P4390 front photo](https://media.pt-cdn.de/production/public/media/eb/8e/0b/1614947889/4390_Front.jpg) and [P4390 manual](https://media.pt-cdn.de/production/public/media/2d/35/cc/1631104109/PeakTech_4390_09-2021_DE-EN.pdf). Screen layouts and the passive probe are schematic. Confirm markings, probe compatibility and menu choices on your own hardware.

### Live multimeter

A real PeakTech P 4390 can feed Bench Wiring: a local reader reads the meter on its Windows COM port and posts each frame to `POST /api/instruments/p4390/readings`. Each post is also its heartbeat; after 10 s of silence the meter shows as disconnected with "bench-dmm bridge is not running". Bench Wiring itself never opens a port or operates an instrument. A small panel above **Measured results** shows the value, function, range, connection state, HOLD/REL/MIN/MAX/low battery and the last minute as a line. A reading older than 3 s is shown as the last value, never as current.

**Record a series** binds a run of readings to the open walkthrough step. While an agent records one through the API, the panel says **Recording by an agent** with its label, step and frames, and offers no second series. Once the agent saves it, the panel shows **Saved as result of step N** for 30 minutes. A series and its record keep `by`: `person` from the editor, `agent` otherwise. The drawing suggests the contacts. They are sent only after you tick that the leads are on them. A stopped series can be downloaded as JSON or CSV, or saved as a measurement record with its statistics and raw frames. It gets a value (the average) or the state overload only when it is clean: one function, no invalid frame, no qualifier, no interruption and both contacts named. Power is the bench (a board may stay on USB); **Voltage at the probed contacts** is what you checked under the probes. Resistance, continuity, diode and capacitance series start only with "None, checked". A series ends as complete (stopped by you), interrupted (meter connection or Bench Wiring lost) or truncated (frame limit); only a complete one can carry a value. Series and their frames are kept on disk beside the measurements, so a restart loses none, and each series can be saved as a measurement once. The meter's range is not transmitted: the panel shows it as derived. `GET /api/instruments` lists the instruments: the P 4390 live and the DHO814 through capture import. See `GET /api/info` for discovery.

### Expected results

The [GPIO5 boot and reset walkthrough](docs/JSON_AUTHORING_GUIDE.md#complete-importable-examples) shows two traces on a shared time axis. **Enlarge** opens the reference without changing canvas zoom. These idealized displays cannot verify a physical result. Inspect the actual instrument and the step’s stop conditions.

Use **Expected result → Edit** in a step to edit illustrative readings, traces and trigger settings. Choose a meter mode first for meter readings. Edit custom point arrays in JSON using the [expected display reference](docs/JSON_AUTHORING_GUIDE.md#expected-instrument-displays) or [REST schema](http://localhost:8765/api/schema). A multi-action step defaults to showing a preview on its last action. Use `fromAction` to choose another starting action.

## GPIO5 example

The [GPIO5 boot and reset example](docs/JSON_AUTHORING_GUIDE.md#complete-importable-examples) uses a separate proposed layout. The optional capture command runs separately from the Rhizo Edge repo. Review it before running. The board position, jumpers, resistor lead spacing and measurement points are proposed. Verify the actual BB830 orientation and contacts before use. The coordinates follow the [Espressif header guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html), [mechanical drawing, page 6](https://dl.espressif.com/dl/schematics/PCB_ESP32-C3-DEVKITM-1_V1_20200915AA.pdf#page=6) and [BB830 datasheet](https://www.busboard.com/documents/datasheets/BPS-DAT-%28BB830%29-Datasheet.pdf).

With the ESP USB connector facing left, J1 runs from b39 to b25 and J3 from i39 to i25. Header pitch is 2.54 mm and the two headers are 22.86 mm apart. IO5 at J3.10 shares a strip with j30. The green jumper runs to g44. R1 spans h44 and h51. The return runs from g51 to j28 on J3.12 GND. Test points represent exposed jumper ends with their other ends inserted in the indicated holes. Check for clearance and accidental contact. Equipment and lead lengths are schematic.

## File format v2

See the [portable JSON contract and examples](docs/JSON_AUTHORING_GUIDE.md#native-data-contract). States have a whole or partial scope. Procedures carry stable step and action IDs. Library metadata and completion marks stay outside the content.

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

The smoke test rebuilds the client and runs it against synthetic data using intercepted requests and an isolated in-memory server. It checks blocked drops and JSON, SVG and PNG downloads. No server or Docker is required. For interactive testing after building, `npm start` listens on 127.0.0.1. Rebuild Compose after source changes.

Checks follow wires, common ESP rails, jumper links, breadboard strips and attached probe grounds. They cannot establish actual potential, correct jack selection, lead compensation, firmware behavior, wiring quality, or safe operation. There is no simulation, automatic pass decision or physical verification. Generic terminal lists do not imply connector order. Check actual probe markings, supply polarity and accessories. Low-voltage DC only.

## For developers and AI coding agents

Pushes and pull requests run the [checks](.github/workflows/checks.yml): tests, documentation and the build. No image is made for them. A `vX.Y.Z` tag starts the [release workflow](.github/workflows/docker.yml), which repeats the checks, tests the standalone container and publishes the image as `X.Y.Z` and `latest` to GitHub Container Registry. See [how to make a release](docs/DEVELOPMENT_GUIDE.md#releases).

Start with the [architecture map](docs/ARCHITECTURE.md), [invariants](docs/INVARIANTS.md) and [development guide](docs/DEVELOPMENT_GUIDE.md). Use the [decision record](docs/DECISIONS.md) for trade-offs and the [regression checklist](docs/REGRESSION_CHECKLIST.md) for targeted checks. The [JSON authoring guide](docs/JSON_AUTHORING_GUIDE.md) and [hardware coverage](docs/HARDWARE_COVERAGE.md) document supported data and equipment.

## Third-party assets

Drawings that follow open board files of others are listed in [Third-party assets](docs/THIRD_PARTY_ASSETS.md).
