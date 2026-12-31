# Bench Wiring architecture

Paths below start in [tools/bench-wiring](../tools/bench-wiring/). For a change, find the relevant flow here, check [invariants](INVARIANTS.md) and pick a [development recipe](DEVELOPMENT_GUIDE.md). Test names below are searchable fragments from [test.mjs](../tools/bench-wiring/test.mjs). Browser and HTTP checks live in the [regression checklist](REGRESSION_CHECKLIST.md).

## One document, several views

`index.html` loads `src/main.tsx`. React's `App` owns the editable native v1 document (`base`), saved baseline, revision, URL identity, history and UI state. A step, selection, zoom or language change can redraw most of the page without changing the saved document. `src/Recovery.tsx` wraps `App`. If rendering fails, it offers the open document as a JSON download.

`src/main.tsx` routes [keyboard shortcuts](../README.md#keyboard-shortcuts) through the same step, action, completion, history, deletion and save functions as the toolbar. In Guide, capture listeners take Space and the arrows from focused buttons, checkboxes and selectors, and leave text entry and dialogs alone (`typing` in `src/Shortcuts.tsx`). Space arms `markAndGo` until key release: it marks the current action, or the step without several actions, and walks on. Shift+Space removes the mark. A pan, another key or loss of window focus cancels it. `src/Shortcuts.tsx` provides the input and dialog guard, help dialog and shared viewport gestures. Only interactive views inside the workspace receive the navigation context. Each view retains its own zoom limits, transform and hit testing. The wheel zooms around the cursor. A focused canvas handles physical WASD keys in both modes and arrows only in Edit. Browser zoom keys outside a focused canvas remain available.

```mermaid
flowchart LR
  Files[Permanent JSON] <--> Server[Node HTTP]
  Volume[Preview records] <--> Server
  Server <-->|JSON and revisions| App[App and base diagram]
  Import[File import] --> App
  App --> Step[Resolved step or shared layout]
  Step --> Nets[Contacts and nets]
  Step --> SVG[Canvas and instrument panels]
  Nets --> SVG
  Nets --> Inspector[Inspector and warnings]
  SVG -->|gesture| Edit[Edit and commit]
  Inspector --> Edit
  Edit --> App
  Step --> Image[Independent export scene]
  App --> JSON[Complete JSON export]
```

`src/stepLayout.ts` resolves each step from shared devices and wires. `forStep` applies ID-based overrides, clears optional fields marked `null`, removes specified circuit wires, appends step-local wires and resolves power and meter mode. `visible` in `src/model.ts` then includes circuit wires and the step's named leads. Shared editing can display all leads together, including mutually exclusive tests. `editLayout` computes the delta back to the shared layout. Device creation belongs to shared editing. A step can add wires without changing the shared wiring.

`src/editing.ts` prepares document changes without React. `editPatch` routes changes to the shared document or one step. `prepareEdit` skips identical documents, cleans up action references and validates structural changes. An incompatible preview returns a request for a decision. App asks the user and retries with the approved step indices before applying any changes. `remember` and `travel` manage undo and redo snapshots. App owns focus, progress synchronization, the saved baseline and revision. Changes affecting a procedure can set `reviewRequired`. Text drafts have a separate path. Inspector inputs can group continuous typing into one undo. `historyStep` restores document snapshots, not the viewport. `install` resets history and tools and opens the first incomplete step at its first action. Fully completed guides start at step 1. Checking a step does not advance the guide. Dirty tracking compares serialized data against the baseline. Import starts an unsaved draft with no destination slug. A new temporary diagram stays local until Save. The first save and Save temporary copy POST the diagram to `/api/diagrams`, then adopt the returned preview ID, revision and expiry. Later saves use PUT with If-Match. Save permanently creates a separate file.

`DeviceText` in `src/Translations.tsx` edits the optional instance name and the existing localized description. The properties panel updates the shared device by ID through `record`, preserving step overrides, progress, evidence and review status. These fields are display data. Canvas and Schematic prefer a nonblank name and keep the original label and model available.

**Tests** - `Step layout isolates` and `Step-only circuits` cover the data transformation. Check typing, deletion, history and dirty state in the browser.

## From catalog to canvas

- Every device is a module in `src/components/hardware/`, described in the [component architecture](COMPONENT_ARCHITECTURE.md). `src/components/hardware/registry.ts` lists them. `src/catalog.ts`, `src/equipment.ts`, `src/controls.ts` and `src/help.ts` are views of that list for generic code. `src/equipment.ts` also holds the owned inventory and the support levels. `schema.mjs` builds API device descriptors from the same modules. The browser and the server import them directly. The build does not fetch models from the running API. Rebuild both sides after a catalog change. [Hardware coverage](HARDWARE_COVERAGE.md) and the [catalog reference](JSON_AUTHORING_GUIDE.md#supported-device-catalog) are generated.
- `src/Library.tsx` uses the same catalog and artwork for search, placement and properties. `src/Canvas.tsx` draws boards first, transformed device groups, contacts, labels, wire paths, evidence and plugs. `src/Faces.tsx` picks the `Face.tsx` of the module. Most faces use `equipmentFace` from `src/components/hardware/shared/drawing.tsx`. It passes the contacts in the grid of the drawing, so screw blocks, JST shells, stripped leads and plugs are drawn around them and cannot drift from the click targets. `contact` on a pin selects the open ring in Canvas that leaves the drawn terminal visible. `src/Instruments.tsx` adds controls, focus and the detail view to the `Panel.tsx` of an instrument, in panel coordinates scaled into the catalog box. Screen overlays, tools, inspector and context help are separate from physical geometry. The help panel shows `overviewFor` from `src/help.ts` for a whole part and `helpFor` for a contact or control. `src/ComponentHelp.tsx` draws the long part above the panel, so the canvas keeps its size.
- `src/layout.ts` computes a center from the unrotated box origin and size. Subtract the local box center from a pin, rotate clockwise in quarter turns, scale the offset (ESP uses 2/3) and add the world center. Positive Y points down. Only the outer SVG transform applies pan and zoom. Canvas converts pointer pixels back to world coordinates before hit testing. `localPoint` is used for unscaled parts. See [mounting recipes](JSON_AUTHORING_GUIDE.md#positioning-and-physical-mounting).
- `footprint` returns the contacts that the `mount` trait of a part selects, for example the 30 header pins of the ESP or the 40 of the `rp2350w`. The same trait sets rows, orientation and snapping distance. `contacts` matches world coordinates rounded to hundredths for fixed footprints. The entire header must align. BB830 `reversedMarkings` selects alternate pin coordinates in `model`. Shared editor changes use `flipMarkings` to translate references across steps while preserving physical locations. Import treats IDs literally. `snap` is a placement operation. `place` distinguishes exact inspector edits, drag placement, carrying children and independent board movement. A board move also transforms routes whose two endpoints belong directly to the board. `src/Physical.tsx` handles explicit seats, carrier, connector, clip and evidence choices.
- `physicalPins` resolves a probe's local `clipPosition` and resistor tips. `leadHoles` holds two ordered hole IDs or absolute points. `leadVia` stores separate world-space bends. `leadPath` starts at the rotated body exit. Moving a legacy seated resistor can materialize explicit hole IDs before moving the body. `hosts` decides what a part can be mounted on. A part with the `cable` trait uses a module socket and everything else a breadboard. Generic code recognizes it with `isPlug`. `src/cable.ts` creates the plug with four ordinary wires and loose sockets, locks the crimped ends and removes unused ends with the cable. `followCables` moves only the bend next to a crimp when the plug or its module moves. Canvas draws those conductors as smooth curves through the same stored points. `cableTails` collects the `tail` trait of parts with a fixed cable, now `sen0601`. A circuit wire on such a contact is drawn as the conductor itself, and `pullConductor` creates it when an unused end is dragged. The optional local point `cableEnd` moves the jacket end and its contacts. `bodyBox` is the rigid part without the cable. `src/photo.ts` reports mechanical and routing concerns without repairing the layout.

The inspector and drag snapping share a position index for each board. `holesByPosition` rebuilds it when the board's ID, type, model, position or rotation changes. Occupancy and clearance still depend on the current placement and visible wires. During a drag, Canvas reuses each unchanged `ContactLayer` while moving the device groups and updating clearance. Highlighting, wire colors and localized titles update through `contactDisplay`.

**Tests** - `Every catalog contact`, `mounted contacts`, `Repeated contact lookups`, `Independent axial tips`, `OLED occupies`, `Recorded USB state` and `Layout review`. The browser test moves a controller on a multi-section board, checks the hole choices and undoes the move. A screenshot is still needed for occlusion, artwork and readability.

### Reading aids

- `size` of a part ties each drawing to millimeters. `art` maps a face's own drawing grid to local coordinates, so a face can be resized without touching its paths. `extent` and `worldBox` in `src/layout.ts` include a body that reaches past the v1 box. Selection, fit, names and layout review use them.
- `src/chain.ts` builds a graph of everything drawn, whatever its evidence. `chain` follows signals through modules with the `through` trait and follows a rail only to its nearest source. `wireRole` names the function of a wire. Meter leads observe a net and never join two. None of this feeds `analyze`, and the inspector says so.
- `src/tidy.ts` proposes a layout. `routeWires` searches a 16-unit lane grid with costs for bodies, names, bends, shared lanes and crossings, tries four wire orders and keeps a hand-shaped route that is already as good. `arrange` moves unmounted parts only. `tidy` also shifts absolute positions stored in steps. `App` shows the result as a proposal and records one undo step on Apply.
- `src/prefs.ts` keeps the Focus and Labels switches in the browser. Labels are part of image export, focus is not.

**Tests** - `real size`, `Resized parts`, `Wire roles`, `Signal chain` and `Tidy changes`.

## Breadboard geometry and print

`src/components/hardware/shared/board.ts` computes the 830 sockets of every board. `src/catalog.ts` collects them as `breadboards`. `isBoard` selects boards throughout mounting, endpoint lookup, diagnostics and the canvas. `railsSplit` resolves a device or step override before the profile default. `contactGroup` supplies the analyzer and endpoint suggestions with the same segment identity. The catalog publishes default groups and placement metadata. The PRT-12615 has a wider center rail gap, the MB-102 reverses column x, and the original BB830 box and pivot remain stable.

`src/components/hardware/shared/Breadboard.tsx` draws a centered metric outline and model-specific scales from the local pin grid. The board and its sockets share a single SVG rotation. SparkFun's opposed scales are visual references. `boardDefaults` sets the readable manufacturer view for newly placed BB830s only. Import keeps literal settings. Rotation carries mounted devices and bends without changing socket IDs. The separate BB830 print conversion still translates IDs. `reservedHoles` excludes other inserted contacts, occupied wire ends and ESP body clearance while editing. Existing overlaps can still be imported for diagnostics.

See [model sources and coordinate formulas](JSON_AUTHORING_GUIDE.md#breadboard-models-and-physical-ids). Run the `breadboard physical grid` and `breadboard mounting` tests and the isolated Chromium smoke checks after changes.

## Editing a wire

`App.pick` distinguishes inspection, an explicit reconnect and Add wire. `connect` allocates a stable ID. A free end uses a `loose` device with a `test` contact. `src/Endpoints.tsx` names suggested contacts using permanent paths without the edited wire, so a lead cannot identify its own destination as ground.

Canvas tracks the active drag, draws a temporary scene and resolves the drop on release. `src/wireMove.ts` chooses the nearest contact before testing occupancy and coverage. `leadDrop` handles resistor tips separately. `moveEndpoint` uses `rewire` and `movedRoute` to keep the opposite end and trim excessive backtracking. Detaching to open space requires shared editing because it may create a device. A loose device is only disposable under restricted conditions, including no steps and no other wire or required-net reference. Absolute `via` points shape a polyline. They do not form junctions. `meterLeadRoute` in `src/layout.ts` adds a drawing-only exit below and around a meter for rendered leads and plugs. Edit handles keep using the stored bends.

**Tests** - `Exact endpoint snaps`, `Manual mounts` and `Photo reference`. Pointer capture, cancellation and repeated drags need Chromium.

## Electrical analysis

`src/contacts.ts` resolves device variants and endpoint IDs directly from the registry. Geometry, guides and soldering use this lookup and import document types only. Layout and soldering share the `inHole` rule from `src/connections.ts`. These modules can load without loading the analyzer. `src/modularity.test.mjs` checks the import boundaries.

`analyze` in `src/model.ts` returns a net lookup, pin map, physical mount map and warnings. The order matters.

1. Index pins and join internal groups scoped to the device. Apply rail splits and USB source metadata. Resolve occupied holes independently of evidence.
2. Join eligible mounts. Filter visible wires by connector compatibility, evidence and loose ends. Check physical conflicts even for excluded wires.
3. Exclude a wire that touches a barrel `connector` unless it mates a plug with a jack of the same kind. A mated wire also joins the two center and sleeve contacts. Join circuit paths, check `requiredNets`, then include eligible leads. Check each probe clip's reference before joining common scope returns.
4. Model RIGOL protective earth and PicoScope PC returns separately. Group pin metadata by net and evaluate known voltage, isolation, source, pump, probe and meter hazards. Return warnings for review. Geometry diagnostics are separate.

A concrete regression case is the GPIO5 walkthrough. `esp:J3.10` seats at `board:i30`, which shares a strip with `board:j30`. The jumper reaches the strip containing `R1:1`. Joining `R1:1` directly to `R1:2` would incorrectly turn the pull-down into a short. See [electrical invariants](INVARIANTS.md#electrical-model).

**Tests** - `breadboard paths`, `isolation, powered meter`, `Supply compatibility`, `Barrel plugs` and `Observed, inferred`.

### Findings

`connectionPairs` in `src/connections.ts` gives `analyze` and `drawn` the same edges for ordinary wires, barrel connectors and ribbons. A compatible barrel pair links center to center and sleeve to sleeve. The port link keeps the cable selectable. Incompatible connectors add no edges. The schematic looks up wire IDs on each net, including individual conductors of a multi-line connector. `ribbonLines` pairs lines by name and remains available to the canvas through `src/model.ts`. So camera signals reach the GPIO nets of the board, and the GPIO, address, supply and pull-up rules need no knowledge of cameras.

`src/ruleset.ts` holds every rule code with severity, highest certainty and source. `analyze` raises its findings together with the unchanged `warnings` text, and `locate` adds contacts, wires and certainty. `electrical` in `src/electrical.ts` runs `analyze` twice, on the diagram and on a copy whose recorded links all count as made. The second run and the rules for ESP32, RS485 and pump drivers use that copy, so a mistake on an untested link is found but never called certain. There is no second connection model. Pin facts (`dir`, `range`, `bus`) live in `src/catalog.ts`. Rules of a single device live in its module as `check`, which runs inside `analyze`, and `review`, which adds findings about the drawn wiring. `driver`, `bus` and `protection` select the shared rules for output stages, RS485 parts and diodes or fuses.

`coverage` counts links without an electrical test, contacts without data and parts without own rules. `reviewElectrical` repeats this for every step and lists expired `exclusions`. `src/Findings.tsx` shows the result, and a picked finding replaces the signal chain highlight.

**Tests** - `Electrical`.

### Component API

`src/componentApi.ts` computes the list and the details from the registry, `analyze`, `hosts` and the conditions of the diagram schema. It stores nothing of its own, so a new module appears by itself. Values without a record are left out. `status` separates sourced, recorded, estimated and unverified values. The server adds the guide examples and saved diagrams that use a part. Published fields keep name and meaning, new ones may be added. Describe each in `responseSchema`, a test compares both.

**Tests** - `src/componentApi.test.mjs`, `Component routes`, `Agent guide commands`.

### Connector facts and protection parts

`ports` of a part holds documented connector data. Each value is a `Fact` with its source, and a value nobody documents is absent. `src/Ports.tsx` shows them and `/api/catalog` returns them. Barrel `connector` pins still decide mating, and a test keeps both in agreement.

`splices` lists parts that only carry a connection. `diode` and `tvs` join nothing. `fuse` joins its ends like an intact fuse, while the schematic keeps the ends apart to show it in the line. `rating` is read from the real part and stored per device. `src/electrical.ts` checks polarity and voltage from it.

**Tests** - `Connector facts`, `Headers, splices`, `Protection parts`.

### Schematic

`src/schematic.ts` turns the `drawn` graph into symbols, rows and nets, so a row is the same pin as a canvas contact. Breadboards, posts, splices and plain cables have no symbol. Columns follow signal distance from the controller. Nets between neighbouring columns become lines in their own lanes. Rails, grounds and nets that reach further become names, and different nets never share a name. Coordinates of the canvas are not used. `src/Schematic.tsx` draws the sheet, selects through `pick` of `App` and has no edit path. A net is selected by one of its wires. Meter leads show as names because a meter only looks at a net.

`src/Export.tsx` renders both views. Exported sheets use fixed colors, so they need no page styles.

**Tests** - `Schematic`.

### Comparison and assembly

`src/compare.ts` compares two step-free views from `physicalView`. `match` pairs parts by ID and type, then by their contacts, then as the only part of a type. Wires pair by contacts before ID. `carrier` and `overlay` place old parts on the new drawing even if the board was moved or turned. `marks` gives the canvas a numbered shape for each change.

`src/assembly.ts` simulates the bench from the recorded state to the proposal and stores each state with `editLayout`, so a guide needs no second step model. Steps cannot add or delete parts. Parts that are not placed yet, or no longer, wait in a column at the right. `requiredNets` are left out because early steps would report them as open. The proposal is checked before the guide is built.

**Tests** - `Comparison`, `Assembly`.

### Soldered boards

`src/solder.ts` holds the rule that a hole joins nothing without a joint, the mirror of the solder side and the checks. `analyze` and `drawn` call it, so there is still one connection model. `src/copper.ts` splits strips at cuts and mounting holes, for both the nets and the drawing. `src/solderPlan.ts` derives a plan from a breadboard and compares nets. `src/workshop.ts` writes the component list and checklist. `src/SolderBoard.tsx` draws and edits either side, `src/SolderSeat.tsx` places parts by hole name, `src/SolderPanel.tsx` and `src/SolderCompare.tsx` show open work and the original. See [soldered boards](SOLDERED_BOARDS.md).

**Tests** - `src/components/hardware/solder.test.mjs` and the soldered cases in `smoke.mjs`.

### Production hardware

`src/production.ts` reads the graph of `src/chain.ts` and answers the `needs` of a bare module, checks the antenna rectangle against the outline and compares GPIO assignments with a prototype. `src/ProductionCheck.tsx` shows the result. `settle` and `conceptual` in `src/layout.ts` assign a part to the outline below it and recognize a net between two parts of one board. Neither changes `analyze`. The optional JSON fields are `outline` in mm and `farads`. See [production hardware](PRODUCTION_HARDWARE.md).

**Tests** - `Production`, `Antenna clearance`, `SMD parts`, `PCB outline` and `Connections on one PCB`.

### Agent workflow

`/api/proposals` combines existing functions and adds no logic of its own: `compare`, `reviewElectrical`, `reviewLayout`, `assembly` and the preview store. It computes everything before it saves. `GET /api/info` returns `agentWorkflow`, `agentLimits` and the link to the [agent guide](AGENT_GUIDE.md). `PORT` starts another server for tests. The default stays 8765.

**Tests** - `Agent`. They start `server.mjs` with empty folders on a free port and run the example from the guide.

## Guides and localization

`App` passes the resolved layout and action index to the canvas and inspector. Each instrument module defines its control rectangles and options in `panel.ts`. `src/controls.ts` gives generic access. `src/Instruments.tsx` uses `panelState` to replay earlier scope and probe targets and explicit meter socket settings, then current actions up to the selected index. Wiring never accumulates this way. `src/help.ts` supplies offline context. `src/outputs.ts` checks previews, timing and scaling. `src/ResultEditor.tsx` edits valid preview values live and `src/Expected.tsx` renders illustrative displays and enlarged results. `fromAction` is one-based. Without it a multi-action preview starts on the last action. `src/guide.ts` resolves the step for the current action: `actionStep` replaces leads, result and limits, `mark` and `markAction` write the marks of a step and an action, `applyProgress` applies one progress request and `spotlight` collects what to highlight. The guide analyzes and draws this view. Editing uses the step itself. The optional booleans `steps[].completed` and `steps[].actions[].completed` travel through native import, export and revision-checked saves. `setCompleted` posts a mark to `/api/diagrams/{id}/progress` or `/api/files/{slug}/progress` when the saved document has no other edits. Otherwise it records a document change without changing the action, wiring evidence or review flag. The poll applies a server version that differs only in marks through `progressed`, which keeps history and position and only follows the first open action. `previews.mjs` and `fileProgress` in `server.mjs` apply a mark to the latest version without If-Match. Other procedure edits clear marks. Undo and redo restore them with the document. Step-free snapshots exclude progress. Command text is never executed.

`src/main.tsx` reuses the mode controls in the header during Guide and beside the drawing tools in Edit. The preview clock opens the existing manager and shows expiration from the preview response. Guide uses the same resizable inspector with a step selector and completion controls outside the single scrolling body. The selector calls `go` for step changes. The footer and the arrow keys call `walk`, which moves by one action and then to the neighbouring step. `src/GuidePanel.tsx` draws the current action and the selector of actions. The lens dialog reuses the active instrument view. Analyzer alerts and stop conditions stay outside disclosures. Authored warnings share one summary line that shows their number and the first text. The guide renders stop text once for steps with or without instrument output.

`src/Appearance.tsx` stores theme, optional canvas color and help visibility in browser-local `bw-appearance`. System tracks `prefers-color-scheme`. The root theme selects CSS colors for the UI and native controls. The canvas background and luminance-dependent dots live outside the SVG. Light-theme contrast rules are scoped to the workspace so exported artwork retains its original colors. Hiding help releases its flex space and the existing Canvas resize observer handles the new viewport. Preferences bypass diagram edits, undo history, exports and server storage.

`src/language.ts` validates language tags and resolves localized data. `src/i18n.ts` stores `bw-language` in localStorage and translates UI keys through `src/messages.ts`, which adds the `texts` of each hardware module. English keys map to Russian, German and Spanish slots in that order. `src/Translations.tsx` enumerates editable fields. `src/LiveInput.tsx` keeps incomplete input local. The catalog API can localize descriptions via `?lang=ru` without changing pin IDs.

**Tests** - `Instrument targets`, `Step readouts`, `Scope geometry`, `Offline help`, `Localized display` and `PATCH preserves`.

## Validation and storage

`importFile` in `src/model.ts` accepts native data or maps a subset of Wokwi, retaining `original` and placeholder ports. Browser imports and regular file GET use semantic `validate`. API writes, diagnostics and canonical reads use `checked` in `schema.mjs`, which runs Ajv first, then `validate`. Resolved step layouts are validated again without recursive overrides. An extra field can therefore survive browser import and fail a subsequent save. The Wokwi converter maps supported ESP and resistor pins and retains unknown terminals for review. It does not reconstruct every physical choice. [Native contract](JSON_AUTHORING_GUIDE.md#native-data-contract) describes supported fields.

Vite copies `public/icon.png` into the build. The tab, home screen shortcut and toolbar use the same absolute URL `/icon.png` on all diagram routes.

While building, `vite.config.mjs` renders every face through `src/pictures.tsx` to `dist/pictures/<type>.svg`, because the server cannot load TSX. `src/picture.ts` removes click areas and calculates the drawn area without a browser. An unknown SVG element, path command or transform stops the build.

`server.mjs` serves the Vite build and handles routing, headers, request limits, status codes and the permanent store. `previews.mjs` owns the preview store and shared SHA-256, file read and atomic replacement helpers. `App` polls about every 1.6 seconds using the file index and conditional preview reads. A clean view can refresh. A dirty view warns on conflicting revisions. Changes made while a save is running stay in the document and remain unsaved. Unexpected server errors go to the log, at most once a minute each. SIGTERM and SIGINT stop the server after open requests.

| Advertised path | Methods | Contract |
| --- | --- | --- |
| `/api/info` | GET | Discovery, limits, capabilities and links |
| `/api/schema` | GET | Native schema |
| `/api/catalog` | GET | Devices, equipment and connector conventions |
| `/api/catalog/components` | GET | Short list of all parts with filters |
| `/api/catalog/components/{type}` | GET | Everything recorded about one part |
| `/api/catalog/components/{type}/picture` | GET | Drawing of one part as a standalone SVG with an ETag |
| `/api/catalog/response-schema` | GET | JSON Schema of both answers |
| `/api/docs/json-authoring-guide` | GET | Standalone Markdown |
| `/api/docs/agent-guide` | GET | Agent workflow and limits |
| `/api/diagnostics/layout` | POST | Validate and review without saving |
| `/api/diagnostics/production` | POST | Supporting parts of a bare module and GPIO changes against a prototype, read-only |
| `/api/diagnostics/solder` | POST | Open joints, nets, component list and checklist of a soldered board, read-only |
| `/api/solder-plan` | POST | Draft of a soldered board from a breadboard, stores nothing |
| `/api/diagnostics/electrical` | POST | Electrical findings and coverage per step without saving |
| `/api/diagnostics/compare` | POST | Differences to the recorded bench state or a supplied diagram without saving |
| `/api/proposals` | POST | Save a preview and return it with changes, findings and an optional assembly preview |
| `/api/assembly` | POST | Create a preview with steps from the recorded bench state to a proposal |
| `/api` | GET | Permanent slug to file revision |
| `/api/files` | GET | Permanent diagrams with title, dates, revision and completion |
| `/api/files/{slug}` | GET, PUT | GET wraps diagram and revision. Editor PUT returns revision and dates. Current slug is read-only here |
| `/api/state/current` | GET, PUT | Native snapshot and ETag |
| `/api/diagrams` | GET, POST | List preview metadata or create and return metadata with links |
| `/api/diagrams/{id}` | GET, PUT, PATCH, DELETE | GET native JSON, updates return metadata, deletion returns 204 |
| `/api/diagrams/{id}/progress` | POST | Mark a preview step or action |
| `/api/files/{slug}/progress` | POST | Mark a saved step or action |
| `/api/diagrams/{id}/progress/wait` | GET | Wait for a preview revision or timeout |
| `/api/files/{slug}/progress/wait` | GET | Wait for a file revision or timeout |
| `/api/instruments` | GET | Supported instruments |
| `/api/instruments/p4390/readings` | POST | Receive frames from the meter bridge |
| `/api/instruments/p4390/current` | GET | Meter state and latest series status |
| `/api/instruments/p4390/history` | GET | Recent meter frames |
| `/api/instruments/p4390/series` | GET, POST | List or start a recording |
| `/api/instruments/p4390/series/{id}` | GET | Recorded series as JSON or CSV |
| `/api/instruments/p4390/series/{id}/stop` | POST | Stop recording a series |
| `/api/instruments/p4390/series/{id}/measurement` | POST | Save a series as a measurement |
| `/api/measurements` | GET, POST | List by `kind` and `id` or store one actual result |
| `/api/measurements/{id}` | GET, DELETE | Immutable record. Deletion returns 204 |
| `/api/measurements/{id}/diagram` | GET | Diagram revision the record belongs to |
| `/api/measurements/{id}/attachments` | POST | Add one PNG, JPEG or WebP image |
| `/api/measurements/{id}/attachments/{name}` | GET | Stored image |
| `/preview/{id}` | GET | Check existence and expiry before serving HTML |
| `/diagrams/{slug}` | GET | Serve editor shell. File availability is checked separately |

The server also serves `/`, built assets and legacy single-slug API reads where unambiguous. Use the namespaced file path for new callers.

- The root URL opens the current bench state. Permanent files live in `diagrams/`. Test examples live in `fixtures/` outside the permanent index and preview store. Revisions hash file bytes. `src/current.ts` builds a blank fallback or flattens a selected layout for promotion. The server verifies the precondition, backs up the old bytes and replaces the canonical file. [Recovery and promotion](JSON_AUTHORING_GUIDE.md#current-bench-state) describe the separate confirmation workflow.
- `stamped` in `previews.mjs` assigns `createdAt` and `updatedAt` on every save route and ignores submitted values. The editor takes the dates from the save response, so an export right after saving matches the store. Lists use the file time for diagrams without `updatedAt`. Reading or opening a diagram changes nothing.
- `measurements.mjs` keeps actual results in `diagrams/measurements/`, or `MEASUREMENTS_DIR`, with one file per record and one diagram snapshot per revision. `src/measurements.ts` validates a record against that diagram and computes the wiring identity on both sides. `src/Measurements.tsx` shows records beside the expected result and blocks entry while the diagram has unsaved changes. Images lie in `files/<id>` under their content hash, so the record file itself never changes. `src/capture.ts` reads scope folders in the browser and in `import-capture.mjs`, and `src/Trace.tsx` draws the stored minimum and maximum of each time slot. `threads` groups records for the history dialog. `src/Export.tsx` adds records, images and diagram snapshots to the ZIP. The folder is ignored by Git. **Tests** - `Measurements keep`, `Measurements refuse`, `Only real wiring`, `Images are checked`, `Scope captures` and `imported capture`.
- Previews store a generated ID, creation time, diagram and content revision. PATCH replaces supplied collections with targeted language merges. [API examples](JSON_AUTHORING_GUIDE.md#publish-through-the-local-api) explain correspondence. Reads and listing enforce the 168-hour boundary, with startup and minute sweeps for cleanup.
- `Dockerfile` builds with Node 24 and copies the client bundle, runtime modules, the shared sources and authoring guide into the runtime image. The build context is the repository root. `Dockerfile.dockerignore` limits inputs to application files and the guide. The [published image configuration](../compose.ghcr.yml) uses separate volumes for diagrams and previews and starts with an empty store. `compose.yml` publishes only `127.0.0.1:8765`, bind-mounts diagrams and the guide, and uses a separate named preview volume. Native `npm start` also needs a built client and runs from the application directory. The image keeps only the packages that the server imports, so browser libraries belong in `devDependencies`. `vite.config.mjs` splits the bundle into application, libraries and texts and hides only the `"use client"` notice of installed packages. The container runs as root. `atomic` and `folder` in `previews.mjs` give new files to the owner of their folder, which keeps a bind-mounted checkout readable. **Tests** - `Server names`, `Runtime packages`.

**Tests** - `Schema and catalog`, `Wokwi preserves`, `current state flattens`, `Preview survives` and `PATCH preserves`. They do not start the HTTP server or exercise backup restoration.

## Image and data export

`src/Export.tsx` builds a separate inert Canvas at unit scale with no selection. `getBBox` measures the world group, including labels and remote bends. The clone drops the viewport transform and transparent hit targets, adds padding and the chosen background, then serializes inline SVG. Image decoding and browser canvas produce PNG for downloads, clipboard and the ZIP assembled with dynamically loaded fflate. The server permits blob images in its content security policy.

The image uses the selected step and its leads or all shared wires outside a step. JSON and the ZIP's diagram always use the complete editable base. Metadata records the source revision and whether edits are unsaved. Browser verification covers downloads, clipboard and vector rendering. `review-photo.mjs` tests JSON round trips and captures a workspace screenshot, a different artifact from image export.

## ESP clearance and snapshot power

The ESP header pivot stays fixed. The [Espressif front photograph](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/_images/esp32-c3-devkitm-1-v1-annotated-photo.png) and [PCB artwork, page 5](https://dl.espressif.com/dl/schematics/PCB_ESP32-C3-DEVKITM-1_V1_20200915AA.pdf#page=5) show numeric GPIO marks along both headers. Only the artwork drops the IO prefix. The catalog retains the [manual's header names](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html), J1/J3 IDs and net groups. The bench socket permits E59 without a plug. The visible cable reserves both E59 and F59 at the documented placement. The photo-based envelope in `src/components/hardware/esp/part.ts` drives its SVG. The `shade` function beside it determines PCB, antenna and plug clearance in part coordinates, and `src/layout.ts` applies the inverse transform. `covered` checks individual drop targets and mounting suggestions. `espObstructions` projects the same regions onto board IDs, excluding the ESP's own seated pins, for overlays, selection guards, analyzer and `blocked-hole` diagnostics. `usbAttached` uses visible wire endpoints independent of power or evidence. The USB drawing anchor is (123,394). The PCB overlay appears during wiring to keep device controls accessible in Select mode. BB830 alternate print rotates each glyph locally, so the numbers read upright at board rotation 180. Root power may be unknown for snapshots. Steps still require explicit on/off.
