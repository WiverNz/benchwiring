# Behavior to preserve

Treat these as review criteria. **Code** describes the present guard or behavior. **Test** names a matching fragment in [test.mjs](../tools/bench-wiring/test.mjs). **Manual** identifies a human decision or an integration check outside those tests. See [architecture](ARCHITECTURE.md) for the call paths and [regression checklist](REGRESSION_CHECKLIST.md) for safe checks. Paths are relative to `tools/bench-wiring`.

## Electrical model

| Rule | Code | Test or manual check |
|---|---|---|
| A hole is a specific contact even if another hole shares its net. Each breadboard column has separate a-e and f-j strips. | Groups of `src/components/hardware/shared/board.ts` scoped per device in `src/model.ts`. T+, T-, B+, B- each span 1-50. Default split after 25 on `prt12615`, continuous on `bb830` and the representative `mb102`. Explicit `splitRails` overrides all four. Printed gaps every five are visual. | **Test** `breadboard paths`, `mounted contacts`. **Manual** establish the real board variant. |
| Artwork overlap, a wire crossing, carrier and bends cannot create contacts. | `src/layout.ts` resolves exact seats only for a declared mount. Fixed headers fail as a unit. OLED `carrier` moves with a board without seating its header. Occupancy counts even excluded contacts. Handheld meter leads (`handheld` in `src/model.ts`) touch instead of occupying. | **Test** `OLED occupies`, `Manual mounts`, `Layout review`. **Manual** inspect mechanical access and collisions. |
| Each resistor terminal reaches only its own tip. No implicit short through the body. | `leadHoles` index 0 corresponds to pin 1, index 1 to pin 2. Strings reference holes on the same board. An absolute point creates no board contact even at a hole center. `leadVia` does not affect nets. | **Test** `Independent axial tips`, `mounted contacts`. **Manual** check available lead length. |
| A temporary lead cannot fix a missing permanent jumper. | `analyze` checks `requiredNets` before joining eligible leads. Analyze each resolved step separately. | **Test** `Step-only circuits` and `mounted contacts` exercise related paths. **Manual** try bridging a missing path with a lead only. |
| Logic, isolated bus, earth and PC references are distinct. | Check clip paths before combining attached RIGOL returns with protective earth. PicoScope clips share that device's PC reference. A BNC connection does not short a tip to its clip. | **Test** `breadboard paths`, `isolation, powered meter`, `Supply compatibility`. **Manual** review actual grounding and isolation. |
| A barrel plug is two conductors in one part. One wire joins both poles only between a plug and a jack of the same size. | `connector` on a contact, `mated` and `connect` in `src/model.ts`. Other uses warn and join nothing. Evidence rules still apply. Each way of `terminalBlock` is a separate group. | **Test** `Barrel plugs`. **Manual** measure polarity at the screws. |
| A Gravity plug joins four conductors by position. Colors never define a function. | `gravitySockets`, `hosts` and the cable branch of `contacts`. All four contacts must align in the keyed orientation. `src/cable.ts` keeps the crimped end fixed. Plugging in a planned diagram omits evidence. A current state marks it unverified. | **Test** `Gravity cable`. **Manual** read the silkscreen and test continuity. |
| Both DFR0845 12 V pairs are one isolated rail with a diode-fed internal source. | `12V_1` and `PGND` groups and `diode` in `src/components/hardware/dfr0845/part.ts`, from the V1.0 schematic. | **Test** `DFR0845 rails`. |
| Chain highlighting, wire labels and Tidy are reading aids. They never change or imply continuity. | `src/chain.ts` ignores evidence and is not used by `analyze`. `tidy` may change only `x`, `y` and `via`. | **Test** `Signal chain`, `Tidy changes`. |
| Resizing a drawing keeps published contact positions of parts that a cable mounts on. | `dfr0845` socket contacts and the default `sen0601` lead ends are fixed. | **Test** `Resized parts`. |
| A conductor of a fixed cable is one wire that starts under the jacket. | The `tail` trait and `fixedEnd` in `src/cable.ts`. The editor allows one circuit wire per conductor and only its far end moves. Meter and probe leads may still touch it. Files with more wires stay valid. `cableEnd` moves contacts but never nets. | **Test** `Sensor cable`, `sensor conductor`. |

| A finding never claims more than its links prove. | `locate` in `src/model.ts` gives `certain` only if every link involved is `verified`. Rules on absence, firmware or missing data have a lower limit in `src/ruleset.ts`. The as-drawn run in `src/electrical.ts` never changes `net`, `warnings` or `requiredNets` results. | **Test** `certain only`, `old warning`. |
| A hole of a soldered board joins nothing without a joint. Perfboard holes are separate. | `held` and `soldered` in `src/solder.ts`, used by `analyze` and `drawn`. Overlap is never a connection. | **Test** `Neighbouring perfboard holes`, `A lead joins the copper`. |
| A cut or mounting hole only separates copper, exactly where it is. | `pieces` in `src/copper.ts`, used by `analyze` and `drawn`. A recorded cut counts once verified. | **Test** `A cut separates exactly`, `Cuts need real neighbours`. |
| The solder side mirrors the drawing, never the data. | `sideX` in `src/solder.ts`. JSON keeps coordinates of the component side. | **Test** `The solder side mirrors`. **Browser** both sides. |
| A plan from a breadboard invents no place, link or joint. | `solderProposal` in `src/solderPlan.ts` returns a new diagram with `requiredNets`. | **Test** `A proposal keeps the nets`. |
| An SMD part never touches a breadboard contact. | No `mount`, so no footprint. `carries` allows only a PCB outline. A Dupont end on a pad with `contact: "smd"` warns and joins nothing. | **Test** `SMD parts never`. **Manual** drag a module over a BB830. |
| A connection on a PCB outline is a net, never a trace. | `conceptual` in `src/layout.ts` is derived and not stored. There is no routed state. | **Test** `Connections on one PCB`. |
| The production check never completes or approves a circuit. | `src/production.ts` only reads. Open and undecided entries stay visible. Placeholders name no manufacturer. | **Test** `Production check`, `Placeholders never`. |
| A device module cannot change another device. | Modules import only their own files and `shared`. Generic code asks for traits. Texts may not repeat a key. See the [component architecture](COMPONENT_ARCHITECTURE.md). | **Test** `Hardware modules stay independent`, `Generic code asks`, `Hardware texts`. |
| A published type or contact ID stays valid. | `published.json` beside the registry. Its script refuses to drop an entry. | **Test** `Published contacts`. |
| A technical value without a source is not stored. | `Fact` in `src/components/hardware/shared/contract.ts` needs value and source. Conflicting or missing data stays absent. | **Test** `Connector facts`. **Manual** open the source before adding a value. |
| A missing rating is unknown, never assumed. | `rating` is optional per diode, TVS or fuse. Without it the check reports `rating-unknown`. A fuse is drawn intact, which does not prove it is. | **Test** `Protection parts`. **Manual** read the part. |
| The schematic is another view of the same drawing. | It shares nets with `drawn`, has no edit path and ignores canvas positions. Solid lines need an electrical check on every link of the net, seats included. | **Test** `Schematic`. **Manual** it shows intent, not proof of continuity. |
| Only `PUT /api/state/current` with the current ETag changes the bench state. | Every other writing route refuses the reserved slug or stores a preview. A proposal only reminds of the approval. | **Test** `Agent routes`. **Manual** require the approval of the user. |
| Comparing and generating never write the bench state. | `/api/diagnostics/compare` only reads. `/api/assembly` creates a preview. | **Manual** isolated server with a byte comparison of the state file. |
| An assembly guide never powers anything. | All steps have power off and USB off. Outside supplies come off first and go on last with their far end unplugged. The last step equals the proposed wiring. | **Test** `Assembly steps`, `Assembly replays`. **Manual** compare the record with the real bench first. |
| An empty result is not a safe result. | The check always shows untested links, contacts without data and parts without rules. | **Test** `Electrical coverage`. |
| A reviewed exclusion hides no error and lasts only while its contacts stay the same. | `excludes` in `src/electrical.ts`. The finding stays in the API result with its reason. | **Test** `Electrical exclusions`. **Manual** read the reason again after changing wires. |

### Evidence is part of topology

`conducts`, `looseEnd` and connector checks in `src/model.ts` determine eligibility. Internal catalog groups remain independent of this decision.

| Recorded fact | Effect on joins |
|---|---|
| `verified` | Author asserts an electrical check. Eligible for a valid seated contact or compatible connected wire. |
| `observed`, `inferred`, `unverified` | Reserve physical space, exclude the link from continuity. |
| Evidence absent | Legacy proposed topology in ordinary diagrams. Excluded in `current-state`. `asProcedure` makes omitted evidence explicit for state wires and mounts before changing kind. |
| `placementConfirmed: true` | Independent personal placement claim on a wire. Never promotes electrical evidence. |
| `loose:test` (instance ID shown as loose) | No join. A wire to such a device cannot be electrically verified. |
| Explicit socket into a breadboard hole or pin onto the bare OLED header | Warn and exclude the incompatible wire. |

**Tests** - `Observed, inferred`, `Exact endpoint snaps`, `OLED occupies` and `current state flattens`. **Manual** - never infer endpoints from proximity. An `unknown` Wokwi placeholder has addressable ports and a warning. Its wires can still join planned nets when evidence is omitted. Use a `loose` device for an unidentified end and record uncertainty explicitly. Changing `kind` by hand can change continuity without moving a single wire.

Rotation preserves all 830 socket IDs, mounts and rail segments. Printed ticks do not create endpoint aliases. Only explicit BB830 marking conversion can remap IDs. A legacy BB830 without marking settings keeps its v1 grid. **Test** `breadboard physical grid`, `breadboard mounting`, `BB830 alternate markings`.

## Editing and guides

- **Code** - `src/main.tsx` separates select, explicit wire creation and reconnect. `src/wireMove.ts` checks the nearest drag target before occupancy. Never substitute a free neighbor. `rewire` changes one side, clears its wire's placement confirmation and downgrades evidence. A route or color change alone should preserve the endpoints and confirmation. **Test** - `Exact endpoint snaps`. **Manual** - try drag, dropdown, detach and reconnect separately. Their interaction checks differ.
- **Code** - explicit wire references stay attached to IDs when devices move. Moving a mount can change strips or disconnect it. Board movement carries seated parts by default. Independent movement can lift them. **Test** - `mounted contacts` and `Independent axial tips`. **Manual** - compare the mount map and required-net warnings before and after moves. The analyzer cannot know every intended path. Do not silently substitute another endpoint or infer verification.
- **Code** - `src/stepLayout.ts` resolves each step from shared geometry and suppresses inherited personal confirmation on changed contacts unless explicitly overridden. Raw overrides can still inherit electrical evidence. **Manual** - review evidence on affected steps and invalidate stale claims when hand-authoring or changing connector logic. Do not convert an entire procedure into cumulative geometry.
- **Code** - document edits are immediate. Undo and redo restore document snapshots, including geometry, connections and evidence. Save is explicit. **Manual** - verify field grouping, Escape, redo invalidation after a new edit, selection-only clicks, guide navigation and language changes. No selection or zoom state belongs in JSON. Step completion belongs to the saved procedure. A mark never changes verification, electrical evidence or the current bench.
- **Code** - `src/model.ts` checks action targets and meter consistency. `src/outputs.ts` gates illustrative readings by action. **Test** - `Instrument targets`, `Step readouts`, `Scope geometry`. **Manual** - preserve expected-only labeling and the separate stop conditions. Never execute commands or infer success from advancing a step.

## JSON and language

- **Code** - version 1 uses the same native document for agent files, editor data and previews. Preserve case-sensitive type, instance, wire, pin and control IDs, array order, routes, optional properties, locale maps and opaque `original` through native round trips. Avoid renumbering pins even when labels repeat. **Test** - `Every catalog contact`, `Schema and catalog` and `Step layout isolates`. **Manual** - compare exported native data structurally, including step overrides. Wokwi import is a conversion.
- **Code** - API `checked` combines schema and semantic validation. Browser import alone is a weaker gate. **Manual** - check both, including negative cases. Keep [generated references](DEVELOPMENT_GUIDE.md#checks-and-generation) synchronized. No automatic remount or coordinate normalization on import.
- **Code** - selected language → English → first nonempty variant. Legacy strings remain strings. **Test** - `Localized display` and `PATCH preserves`. **Manual** - supply English and Russian for new prose. Fresh UI drafts have additional translation checks. The API accepts legacy content. Preserve optional languages, technical IDs and numbers. PATCH replaces arrays and merges selected localized fields. Use complete PUT after reordering.

## Persistence and security

| Boundary | Code | Verification |
|---|---|---|
| Measurements | A record holds only what its author entered plus server metadata. It is written once, refers to an exact stored revision and never changes a diagram, evidence, completion or the bench state. Expected values are not prefilled and no verdict is derived. | **Test** `Measurements keep`, `Measurements refuse`, `Only real wiring`. **Manual** compare the entered value with the instrument. |
| Expected and measured | Expected data is dashed and labeled as expected, measured data is labeled as measured. A comparison is recomputed for display, gives a reason when it is impossible and is never stored as a verdict. | **Test** `Expected limits`, `expected trace`. |
| Imported evidence | Images are accepted by content, never SVG or HTML. Captures must match the limits recorded by the capture tool, keep true extremes and drop serial numbers, host names and paths. The importer reads files and never contacts an instrument. | **Test** `Images are checked`, `Scope captures`, `imported capture`. **Manual** assign each channel to the contact it really touched. |
| Current state | Reserved slug, no steps, no DELETE. Missing file yields a blank state with revision `new`. PUT needs `If-Match`, returns 428 if missing or 412 if stale. Existing bytes go to one rolling backup before replacement. | **Test** `current state flattens` covers snapshot construction only. **Manual** require explicit human approval. Test replacement and restore only in an isolated disposable store. |
| Import and permanent files | Import clears the destination. Ordinary Save As uses `new` and a user slug. File PUT requires matching origin and revision. Collision or stale file returns 409. | **Manual** open an imported copy, check dirty state and a conflicting save. Never test against the real canonical file. |
| Temporary storage | `previews.mjs` restricts paths to generated 32-character lowercase hex IDs. PUT and PATCH require revision. DELETE accepts an optional revision. Expiry is creation + 168 hours, including after updates. Cleanup scans only the preview directory. | **Test** `Preview survives` uses a clock and temporary directory. **Manual** keep preview storage separate from permanent files, including custom `PREVIEW_DIR` deployments. |
| Local service | `server.mjs` checks Host, Origin when supplied and Fetch Metadata for writes. JSON requests require the correct content type and at most 2,000,000 bytes. Slugs are restricted. Reads use no-follow on the final component. Replacement uses a same-directory temporary file and rename. | **Manual** check HTTP guards and loopback port publication. This is a trusted local service. A local client can omit browser headers or supply its own. Never expose it to the LAN. |

**Review limits** - revision checks protect cooperating clients. A direct filesystem writer can bypass validation, backup, confirmation and revision checks or race the read/rename sequence. A rolling backup is not history. Never use a blind retry after a conflict. Removing Docker volumes discards previews.

## Safety and sharing

Keep warnings for conflicting rails and sources, GPIO overvoltage, isolation bridges, pump supply paths, probe grounds, meter sockets and resistance or continuity with power on. `usbPower` is a manual indication. Even an unconnected USB marked on can trigger a warning. Excluded links can hide real faults. A signal description alone may have no modeled voltage. Tests cover examples, not all combinations. **Manual** - actual wiring, supply state, polarity, earth compatibility, hardware limits and acceptance decisions require independent checks.

Image export must preserve wire colors, free contacts and evidence, omit editor overlays and leave the document untouched. **Manual** - inspect the image and the complete ZIP separately. Hidden steps, translations and original import data may be in the JSON even when absent from the image.

## ESP clearance and snapshot power

Treat ESP PCB, antenna and attached plug clearance independently of electrical occupancy. Removing the active USB connection releases only the plug footprint. Power and evidence changes must not release it. Test with `USB clearance follows`. Keep covered holes in their original strips. Reject drops and diagnose existing conflicts without rewriting imported coordinates. Test with `BB830 readable 63 to 1`. Unknown root power never establishes an unpowered circuit.
