# Targeted regression checklist

Pick the affected rows. A wording edit need not trigger every browser scenario. Use `tools/bench-wiring` for commands. Never save, promote, reset or restore the user's actual current state in a test. Keep test artifacts outside tracked directories.

## Automated checks

Run a focused subset with the following command and substitute one of the patterns in the table.

```sh
node --test --test-name-pattern='mount|breadboard|axial|OLED|endpoint|isolation|continuity' test.mjs
```

| Area | Pattern or command | Evidence |
| --- | --- | --- |
| Geometry and electrical rules | `mount\|breadboard\|axial\|OLED\|endpoint\|isolation\|continuity` | Exact holes, rail splits, independent tips, evidence, reference warnings and blocked drops |
| Soldered boards | `node --test src/components/hardware/solder.test.mjs`, then `npm run test:browser` | Holes against the maker's file, no connection without a joint, cuts, mounting holes, module headers, mirror, checks, plan, comparison, papers |
| Production hardware | `node --test src/components/hardware/production.test.mjs` | Pad geometry, pinout, no breadboard insertion, outline, planned nets, required parts, antenna and GPIO comparison |
| Hardware modules | `node --test --test-name-pattern='Hardware\|Generic code\|Published' "src/**/*.test.mjs"` | Contract, registry, drawings, texts, explanations in four languages, independence, published contacts and every stored diagram |
| Ribbons, budgets, shared GPIOs | `node --test --test-name-pattern='Electrical rules\|Compatible boards\|Ownership' test.mjs src/componentApi.test.mjs` | Camera and board connectors, currents, pull-ups, one job per GPIO, compatible boards and statuses |
| Electrical findings | `Electrical` | A raising and a clean case for every rule, certainty, coverage, exclusions, translations and the M10 chain |
| Schematic | `Schematic` | Equal nets, unique names, no shared or hidden lines, stable layout and evidence |
| Connectors and protection | `Connector facts\|Headers, splices\|Protection parts` | Sources, separate ways, seats, polarity, ratings and unchanged record keys |
| Agent workflow | `Agent` | Documented example against a real isolated server, one-response proposal, refused input and an untouched bench state |
| Comparison and assembly | `Comparison\|Assembly` | Renamed parts, one entry per change, marks, replayed steps, supplies last and unchanged inputs |
| Guides and JSON | `Step\|Scope\|Instrument\|Schema\|catalog\|Localized\|Wokwi\|Offline` | Resolved data, reference validation, instrument targets, language and compatibility |
| Equipment faces and plugs | `Drawn contacts\|Barrel plugs\|Gravity cable\|DFR0845\|real size\|Resized parts\|ensor c` | Stable pin IDs, contact spacing, pole joins, size mismatch and separate terminal ways |
| Persistence | `Preview survives\|PATCH\|current state` | Temporary directories, clock boundary, stale preview rejection, translations and snapshot flattening |
| Measurements | `Measurements\|real wiring\|Images\|capture\|xpected\|History` | Validation, snapshots, revision check, wiring identity, immutability, image signatures and scope import |
| Docker image | From the repository root run `docker build -f tools/bench-wiring/Dockerfile -t benchwiring:check .` then `bash .github/check-image.sh benchwiring:check` | Disposable container serves the UI, an empty diagram index and the exact authoring guide on a random loopback port, saves files the folder owner can read and stops without being killed |
| Shared changes | `npm test` and `npm run build` | Model suite, type check and production bundle |
| Documentation | `node check-docs.mjs` or `node check-docs.mjs --live` | See [coverage and generation](DEVELOPMENT_GUIDE.md#checks-and-generation) |
| Canvas and downloads | `npm run test:browser` after [browser setup](../README.md#verification-and-limits) | All three breadboards, print and rail marks, rotation and undo, 12 antenna markers, BB830 USB tooltip, rejected e59/f59 drops with the plug, accepted e59 without the plug and accepted a59, b59, d60-d63 and g60-g63 drops, every library drawing, the screw-terminal flow and moving a lead between screws, plugging and unplugging the Gravity cable and moving one Dupont end, wire labels, focus and the Tidy preview, rejected wire and resistor drops at e42 (SparkFun e22), JSON reimport, SVG and 2× PNG |

The smoke test uses a synthetic fixture and intercepts HTTP requests. It leaves downloads in the disposable browser context. Check real server headers and visual quality separately.

For photo diagnostics run `npm run review:photo -- fixtures/photo-reconstruction.json`. With Chromium installed and the local app running, append a fresh filename such as `review-01.png`. This checks JSON reimport and writes a workspace screenshot for visual comparison. Existing files are protected.

## Browser checks

- [ ] **Breadboards.** Place each model from the library and compare the [reference photographs](JSON_AUTHORING_GUIDE.md#breadboard-models-and-physical-ids). Check both ends, rail signs, the SparkFun center gap and MB-102 at 270°. Hover to confirm exact IDs, rotate with a mounted part and verify that changing the rail split affects connectivity without moving sockets.

Use a draft imported from an example or a disposable preview. For save/reopen checks use an isolated application copy or a preview created for the test. Compare exported structures by IDs and values rather than whitespace.

- [ ] **Open and select.** Open a direct URL, check initial fit and clean state. Select two holes in sequence, pan, zoom and press Escape. No wire or dirty flag appears. Import a copy and verify it has no original save target.
- [ ] **Place.** Add a BB830 and ESP from search using drop and click placement. Seat the ESP, rotate and move the board. Verify header-to-hole IDs, labels and wire destinations. Add another instance and check its ID is independent.
- [ ] **Wire.** Choose Add wire, select two free holes and inspect color, kind and unverified evidence. Move one end to j21 then j22 on a clear board. Match the snap preview, strip and exported ID. Try an occupied hole. Preserve the opposite endpoint. Pull free in shared wiring and reconnect using the inspector.
- [ ] **Resistor.** Seat tips separately in h21 and h25. Bend one lead, rotate and move the body. Check both hole IDs. Free one tip and confirm only its mount disappears. Clear or edit an inspector field without a second Apply command.
- [ ] **Evidence and history.** On a disposable fixture toggle personal confirmation on an observed wire. Check the distinct markers and unchanged net eligibility. Reconnect it and verify confirmation clears only for that wire. Undo and redo the change and a deletion. Check bends, IDs, confirmed state and connectivity.
- [ ] **Persistence.** Edit a label in one language, save the test copy, reload, export JSON, import and export again. Compare every locale, geometry, settings, evidence and step layout. Test a stale revision in a second tab. Preserve unsaved edits on conflict.
- [ ] **Keyboard.** Run `npm run test:browser` with intercepted saves. Check Guide boundaries, Home/End, Space and drag, toolbar focus, modal help, text editing, deletion, Escape, undo/redo, wheel zoom at the cursor with and without Ctrl, scrolling outside the canvas, left drag on empty space, fit and Shift+WASD. Check that Ctrl+S saves without panning and Guide arrows still navigate. Click the canvas, then Tab away and back. Only keyboard focus shows a thin outline. Dimensions and zoom stay fixed. Try 100%, 150% and 200% browser zoom with focus outside the canvas. Repeat inside to verify canvas zoom. Check declined replacement and stale saves only on disposable data.
- [ ] **Guide layout.** Run `npm run test:browser` for the ten-step draft. Inspect Light and Dark at 1920×1080 and 1280×720 with browser zoom at 100%, 150% and 200%. Check selector and power label fit, the current action without scrolling, the action selector, **Highlight current action**, long instructions, preview enlargement and last-step navigation. Scroll to the bottom, resize and collapse the inspector. Verify completion persists across navigation and safety text is outside disclosures. On a disposable preview, check a step, save, reload, export JSON and confirm `completed: true` on that step. Uncheck, save and reload again. On a temporary preview, check the clock tooltip and open management without changing any files.
- [ ] **Guide.** Import [GPIO5](../tools/bench-wiring/fixtures/gpio5-boot-check.json) as a draft. Jump between steps, then navigate actions in order. Check power, active leads, sockets, expected output timing, stop text and progress. Edit a meter or scope setting in a draft step and inspect the other steps. Check the instrument close-up. In the PeakTech continuity setup, check that Select shows the LCD dot and three arcs beside the instruction and expected symbol, even with the selector cropped out.
- [ ] **Appearance.** Run `npm run test:browser`. Check Light, Dark and live System changes, dialog contrast, presets, custom grid contrast and reset. Hide help, reload and reopen without a selection. Check canvas sizing, keyboard focus, unchanged wire colors and JSON.
- [ ] **Workspace.** At 1920×1080, 1280×720 and a reduced effective viewport, switch among all four languages. Check focus, long labels, stable bottom help, library, resizable and collapsed inspector, manual zoom and snapped pointer alignment.
- [ ] **Images.** With selection active, export at two viewport zooms. Compare full bounds, loose contacts, remote bends, wire colors and evidence. Open SVG offline. Check 1×/2×/3× PNG dimensions, transparent corners, light/dark backgrounds, clipboard and ZIP. Compare archived JSON with ordinary export. No handles, UI or dirty changes should appear.
- [ ] **Current state.** Read and export only on the real deployment. Inspect a draft of the proposed final step separately. Exercise promotion and restore only in the isolated setup below.

## HTTP and recovery checks

The Node suite exercises helper functions. Use real HTTP for changes to routing, storage or protection.

- [ ] **Preview lifecycle.** POST a sample to `/api/diagrams`. Use only its returned `apiUrl` and `browserUrl`. Check list, GET, PUT, PATCH and DELETE. Pass the latest ETag on updates. Confirm the expiry stays fixed, a stale update fails, deletion removes both URLs and no permanent file appears. The clock test covers the exact seven-day boundary without changing system time.
- [ ] **Isolation.** For file writes or promotion, use a throwaway copy of the application with an empty `diagrams/` and a separate empty `PREVIEW_DIR`. Run the built server from that copy on a separate machine or isolated environment with port 8765 free. Check the process working directory and storage paths first. Do not mount the real diagrams or preview volume. Skip write tests if isolation is uncertain.
- [ ] **Recovery in isolation.** GET the blank state, promote synthetic layout A, then replace it with B using the latest revision. Verify the hidden backup equals A byte for byte. Try stale and missing preconditions and DELETE. Neither file should change. Import the backup and promote after inspection. Verify restored geometry and that B is now the sole backup. Check reserved slug rejection via ordinary file PUT.
- [ ] **Guards in isolation.** Check invalid Host and cross-origin write rejection, non-JSON and oversized bodies, invalid slug/preview IDs and stale ordinary file writes. Check the advertised methods against actual responses. Never test cleanup by removing a shared volume.
