# Hardware component architecture

Every catalog device is one folder in `tools/bench-wiring/src/components/hardware/`. The folder name is the saved `type`, so it never changes. Read this before adding or changing a device. Continue with the [development recipes](DEVELOPMENT_GUIDE.md#change-recipes) for anything else.

## Why

Before the split, one device was spread over `catalog.ts` (name, contacts, size, connector facts), `equipment.ts` (maker, limits, caption), `EquipmentArt.tsx` or `Faces.tsx` (a branch of a large switch), `chain.ts`, `electrical.ts`, `messages.ts`, `help.ts` and `authoring-guide.mjs` (artwork source). A change to one sensor touched files that all other devices share.

## Layout

```text
src/components/hardware/
  registry.ts        the list of parts, in library order
  faces.ts           finds every Face.tsx and Panel.tsx by folder
  hardware.test.mjs  contract checks for all parts
  shared/            contract, drawing primitives, board and instrument helpers
  published.json     contact IDs that saved diagrams may use
  sen0601/
    part.ts          everything except the drawing
    overview.ts      explanation for beginners in four languages
    Face.tsx         the drawing
    part.test.mjs    checks for this part only, when it has any
  scope/             an instrument has panel.ts, Panel.tsx and help.ts instead of a face
```

`part.ts` and `Face.tsx` are separate because the server imports the same parts. Node runs `.ts` directly and cannot load `.tsx`. A part therefore never imports React, `i18n.ts`, `model.ts` or another part. A face may use the shared drawing helpers and `i18n.ts`.

`registry.ts` is an explicit list. Automatic discovery would need a build step for the server, and the order is the order of the library and the generated tables. A folder that is missing from the list fails `Hardware folders`. Faces need no list. Vite finds them at build time with `import.meta.glob`, so there is no dynamic code loading.

## What a part declares

`definePart` in `shared/contract.ts` is typed and documented. A part states facts and traits. Generic code asks for the trait and never for the type.

| Group | Fields | Used by |
| --- | --- | --- |
| Identity | `type`, `name`, `url`, `note`, `about`, `caption`, `section`, `hint`, `overview` | Library, inspector, API, generated tables |
| Geometry | `grid` or `box`, `k`, `art`, `size`, `scale`, `pose`, `variant`, `board` | `layout.ts`, Canvas, size tables |
| Contacts | `terminals` or `pins`, `ports` | Nets, wires, connector facts |
| Mounting | `mount`, `carrier`, `outline`, `solder`, `socket`, `cable`, `tail`, `farPlug`, `plugBody`, `shade` | `layout.ts`, `cable.ts`, placement |
| Cut cables | `cord` | `cord.ts`, `cutting.ts`, `Faces.tsx`, `CordPanel.tsx` |
| Drawing hints | `smallPins`, `unnamed` | Canvas |
| Connector rules | `maleHeader` | `model.ts` |
| Meaning | `through`, `roles`, `splice`, `plumbing`, `instrument`, `feed`, `series`, `interchangeable`, `signalOnly` | `chain.ts`, `schematic.ts`, `compare.ts`, `assembly.ts` |
| Unit settings | `i2c`, `modbus`, `polar`, `ways` | `model.ts`, `Settings.tsx`, `electrical.ts`, schema |
| Variants | `choices`, optional `Chooser.tsx`, `variant` | `VariantPicker.tsx`, inspector, `model.ts`, schema |
| Rules | `ruled`, `driver`, `bus`, `protection`, `ownRange`, `check`, `review`, `gives`, `draws`, `i2c.pullups`, `mcu.onboard`, contact `ribbon` and `line` | `model.ts`, `electrical.ts` |
| Production | `mcu`, `needs`, `antenna`, `resistive`, `capacitive`, `idle`, `ratings` | `production.ts`, `electrical.ts`, `chain.ts` |
| Batteries | `rechargeable`, `charger`, `boost` | `electrical.ts` |
| Instruments | `panel`, `lens`, `help` | `controls.ts`, `Instruments.tsx`, `help.ts` |
| Component API | `mpn`, `similar`, `interfaces`, `modes`, `open`, `examples` | `componentApi.ts` |
| Text and sources | `texts`, `artwork`, `breakout`, `descriptor` | `messages.ts`, documentation, API |

`texts` holds the Russian, German and Spanish text of strings that only this part uses. Strings used by several parts or by the interface stay in `messages.ts`. Declaring the same key twice is an error.

`overview` is required. It explains the whole part to somebody who has never used one: `summary` for the compact help panel, then `works`, `uses` and `care` behind **More**. Write short sentences in English, Russian, German and Spanish, in that order. Take facts from the maker and leave out values that differ between versions. `Hardware overviews` checks length, language, equal numbers in all translations and that no part repeats another.

`check` runs inside `analyze` for each device of this type. `review` adds findings about the drawn wiring in `electrical.ts`. Both receive helpers and the device itself, so they cannot change other parts. Codes, severity and sources stay in `ruleset.ts`, because saved exclusions refer to them.

### Settings of one unit

`i2c` lists the selectable addresses, the factory one first. `modbus` gives factory address, range, factory speed and rates. Both need `source`. A device stores what somebody really set in `address` and `baud`, and an empty field stays unknown. `polar` marks a barrel connector without a documented polarity. Its contacts are `center` and `sleeve`, and `poled` in `shared/barrel.ts` adds the signs once a device records `polarity`.

`ribbon` on a contact describes a flat cable or a board-to-board connector as a whole: its kind, plug or socket, and the lines in the order of the contacts, each with the internal net it reaches. One wire between a plug and a socket of the same kind joins all lines of the same name. Every other pair raises `ribbon-mismatch`. `ribbon.volts` holds what a socket supplies, `ribbon.pullups` the resistors behind it.

Set `gpio` on a controller pin to its numeric GPIO identifier, including zero. Use `gpioOf` in `shared/contract.ts` to read the canonical name. It falls back to the GPIO prefix of `signal` for older parts. Display text may change without changing an explicit GPIO assignment.

`line` on a contact names the job of a signal, such as `SPI SCK`, `UART TX` or `Camera D7`. Two parts may share one GPIO only for the same job, and never for a chip select or a camera line. `mcu.onboard` lists GPIOs with an LED or button on the board. `gives` and `draws` hold documented currents in mA for the power budget. Leave them out when no document states a value: the check then asks instead of guessing. `i2c.pullups` is the resistor of each bus line on the module.

`follows` on a contact names the supply contact that sets its high level, so `signal-level` can warn about a 3.3 V GPIO. `driver.reference` is the return of an isolated control input when it differs from the load return.

### Batteries and chargers

`rechargeable` marks a battery: its `plus` and `minus` contacts and `specs`, which reads the variant of a device through `readSpecs` in `shared/battery.ts`. Each value carries its basis: `recorded` for the unit, `profile` from a product page the device names in `profile`, or `typical` for the recorded chemistry and number of cells. A recorded value wins over the profile, the profile over typical values. `charger` names the battery contacts of a charger, the chemistries and cells it is made for, its charge current and, when documented, its charge end voltage. `boost` is a converter from the battery to a fixed output, with its rated current and efficiency. `electrical.ts` checks every battery on a charger for swapped leads, unchecked plug polarity, missing facts, chemistry and cells, charge end voltage and charge current. On battery a converter gives no more than efficiency × cut-off voltage × the battery's discharge current, and the power budget of its output uses that. The battery connector sets the contact form, so the mating rules catch a plug of another kind.

### Variants of a family

A family that the library should list once, such as resistors or battery cells, declares `choices`: each with a `key`, a `label`, its `values` (the first is offered first), optional `labels`, the meaning of an absent value and `inLabel` to show the choice after the value. A choice with `number` instead of `values` takes an entered number between `min` and `max` in a fixed `unit`, such as the capacity of a power bank in mAh. A number choice, and a list choice with `optional`, starts unknown in the variant step instead of at the first value: use it for a fact that somebody must read on the unit, so nothing is assumed. `fits` in `shared/contract.ts` is the one test of a value for model and schema. After placing, `VariantPicker.tsx` asks for them, previews the part's own `Face.tsx` with the draft and stores them in the device's `variant`. A `Chooser.tsx` in the folder may add fields of its own, as the resistor does for a value from a standard series in `ohms`. The schema accepts only declared keys and values per type. `variant` in the geometry traits may return another model for a choice, with the same contact IDs, as the battery does for AAA. Existing fields such as `ohms` and `farads` stay where they are.

### Facts for the component API

All are optional and only state what a document says. `mpn` lists order numbers and stays absent for generic parts. `similar` names real products such a part follows, with a source, and claims nothing about the unit the user owns. `interfaces` adds what the contacts cannot show, such as PWM on a control input or the peripherals of a chip. `modes` names ways of operation with their source. `open` lists what no document answers or where documents disagree. `examples` holds suggested circuits as parts and pairs of contacts. They appear under every part that takes part in them, must import and must hold no electrical error.

### Soldered boards

`solder` marks a board that parts are soldered to, `board` a solderless one. `isHoled` covers both, `isBoard` only the second. Ask for the narrower one when a rule depends on spring contacts. `definePermaProto` in `shared/solderBoard.ts` builds boards with breadboard copper, `defineGridBoard` in `shared/solderGrid.ts` builds a grid or strips from the entered size. `ways` lets a header take any length, see `shared/strip.ts`. `mount.solderOnly` keeps thick pins off a breadboard. Positions and nets in `shared/perma-proto-holes.json` were read from the board files of the maker and serve the test only. See [soldered boards](SOLDERED_BOARDS.md).

### Controller boards

`mcu` marks a part that runs a program. `usb` in it names the contacts of the USB ports and makes the part a finished board, which `isDevBoard` asks for. `supplies` lists the other supply contacts, `boot` the GPIOs that stop the program when they are low at reset, `download` those that block only the download mode, `usbData` the native USB pins, `battery` the cell contacts, `inputOnly`, `outputOnly` and `usbOnly` the supply contacts with a direction or condition stated by the maker, `buttons` the controls with a help entry. The power, USB, strapping and plug clearance rules read these fields, so they apply to every controller. `signalOnly` keeps pump current off its pins. `usb` on a contact names the form of a USB plug or port, so `usb-plug` finds a cable that does not fit. `usbPower` marks a host cable with the manual power state. `form` on a contact names its mechanical form from `shared/forms.ts`: header, bare hole, solder pad, JST, FPC or boxed header. The mating rules read only this field. `looseHeaders` marks a board that comes without soldered headers. `antenna` gives the antenna area and the free space around it, zero when the maker states none.

`defineDevBoard` in `shared/devBoard.ts` builds a board with two header rows at 2.54 mm from the outline, the first contact of each row and the pin list. It adds footprint, seats, clearance and scale. `DevBoardFace` in `shared/devBoardFace.tsx` draws pads, buttons, ports and plugs. State extra connectors in `extra`, no board takes them. The `esp` board keeps its own v1 geometry at scale 2/3.

### Cables from their ends

A cable that comes with a module or that somebody made needs no new part: it is a `customCable` with two ends and its colors, see [custom cables](JSON_AUTHORING_GUIDE.md#custom-cables). Add an end kind to `shared/harness.ts` when a new connector appears, and name its socket kind in `socketOf` so the modules with that socket take it. `cableFor` is the trait behind it. A fixed cable part is still right when its drawing or contacts must follow a documented product exactly.

### Cables that can be cut

`cord` lists the conductors of a cable from end A, the part itself, to end B, each with a `name`, a drawing `color` and the contacts `a` and `b` where it ends. `far` names further contacts that go with end B, such as a plug whose poles are the `b` contacts. `a` and `b` boxes give the part of the drawing that belongs to each end and where the cable leaves it. Give the conductors the order they have at the cut. A piece needs no drawing of its own: the face of the whole part is clipped to the ends it holds. Declare `cord` only for a cable a person may really cut. Never add a part for the half of a cut cable.

`farPlug` marks a fixed cable whose far end is a plug with no contact of its own, such as the computer end of a USB cable. `at` is where the cable meets that plug and `size.at` must be that plug. A device moves it with `cableEnd`, which changes the drawing and `extent` but never a contact. The face reads `cableEnd` and draws the cable to it, see `shared/hostCable.tsx`. `plugBody` gives the width and length in mm of the molded plug that goes into a board, from the board edge and with its strain relief, and its `source`. `plugBodies` in `layout.ts` hands it to the `shade` of the board with that port, which then covers the holes under it instead of its own envelope. The `usb` cable carries one read on a bench photo of a Delock 83901.

### Parts of a custom PCB

A contact with `wireEnd` starts a conductor whose far end carries a fixed Dupont connector. `plugEnds` in `src/model.ts` lets it win over the wire. `bareEnd` keeps some metal of a male pin visible in front of a female housing.

`definePcbPart` in `shared/pcb.ts` takes millimeters and gives solder pads. These parts have no `mount`, so nothing can insert them. `carrier: "pcb"` lets them lie on a part with the `outline` trait. `shared/esp32c3.ts` holds what both ESP32-C3 modules share: pad signals and the list of supporting parts with sources. A module for another chip brings its own `needs`. See [production hardware](PRODUCTION_HARDWARE.md).

## What stays generic

- Nets, evidence, required nets and locating findings in `model.ts` and `electrical.ts`.
- Placement, snapping, occupied holes, routing and wire editing.
- JSON schema, validation, persistence, revisions and translation lookup.
- Canvas, inspector, library, schematic, comparison, assembly and export.
- `catalog.ts`, `equipment.ts`, `controls.ts` and `help.ts` are now thin views of the registry. They keep their exports, so callers and the API did not change.

### Structural parts

Some types are tools of the editor, not only devices. Generic code may name them: `esp` (first controller, with its own v1 geometry), `bb830`, `prt12615`, `mb102` (boards), `scope`, `meter`, `probe`, `pico` (instruments), `usb`, `resistor`, `loose` and `post`. They have their own data fields in JSON, such as `usbPower`, `clipPosition`, `leadHoles` or `reversedMarkings`, or a fixed role, such as the meter that observes a net. Their facts and drawings still live in their folders. The test `Generic code` rejects any other type name in shared files. Extend this list only for a new kind of interaction, never for a new device.

## Add a device

1. Create the folder with the new `type`. Copy a similar part, for example `rp2350w` for a controller board, `float` for two leads, `fit0737` for screw terminals, `sen0601` for a fixed cable or `dfr0845` for a board with rules.
2. Fill in `part.ts` from primary sources. Leave out values nobody documents.
3. Explain the part in `overview.ts`.
4. Draw `Face.tsx` around the contacts with the helpers in `shared/drawing.tsx`.
5. Add one import and one entry to `registry.ts`.
6. Add `part.test.mjs` if the part has rules, a cable or other behavior of its own.
7. Run `node authoring-guide.mjs --write`, review the diff and run `npm test`, `node check-docs.mjs` and `npm run test:browser`.

An inventory row in `equipment.ts` is needed only for hardware that is actually owned.

## Change a device

Edit its folder, then regenerate the reference tables. Contact IDs are saved in diagrams and must not be renamed or removed. `published.json` lists the published contacts of every part. `Published contacts` compares it and every stored diagram with the registry. Add new contacts with `node src/components/hardware/published.mjs --write`. The script refuses to drop any.

## Effect

| Change | Before | Now |
| --- | --- | --- |
| Look of SEN0601 | `EquipmentArt.tsx`, shared by 29 devices | `sen0601/Face.tsx` |
| Its size or cable | `catalog.ts` in two tables | `sen0601/part.ts` |
| Its name, limits or translation | `catalog.ts`, `equipment.ts`, `messages.ts` | `sen0601/part.ts` |
| A rule of DFR0845 | `model.ts`, `electrical.ts` | `dfr0845/part.ts` and, for a new code, `ruleset.ts` |
| New device | 5 to 9 shared files | its folder, `registry.ts`, the generated `published.json` and reference tables |

## Migration

The first 41 catalog types were moved: 29 modules and cables, three boards, four instruments and five parts with their own interaction. Each step was compared with the previous version: model answers for all fixtures and 420 generated diagrams, help in four languages, and the exact canvas, inspector and library markup in Chromium. Both were identical. Only the order of two instruments inside some schema lists changed, which has no effect on validation.

Left on purpose:

- The interactions of structural parts, such as resistor leads, the probe clip, USB power and the pin chooser of the controller, stay in Canvas, `Physical.tsx` and the inspector. Each exists once, so a trait would only hide it.
- Rules that join several devices, such as strapping pins, two ESP supplies and RS485 pairs, stay in `electrical.ts`.
- Keyed cables come in kinds. `socketKind` of a module and `cable.kind` of a plug must match, Gravity when absent. Each kind has one cable type, such as `gravityCable` for Gravity sockets and `debugCable` for the 3-pin JST SH debug socket of the Pico 2 WH. `cable.action` labels the button that plugs it in.
