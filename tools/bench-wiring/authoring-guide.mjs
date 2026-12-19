import { resolveText } from "./src/language.ts";
import { inventory, equipment, levels, coverage } from "./src/equipment.ts";
import { schema, checked, devices } from "./schema.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { catalog, isBoard, breadboards, espClearance } from "./src/catalog.ts";
import { analyze, importFile, modes } from "./src/model.ts";
import { rules } from "./src/ruleset.ts";

const guide = new URL("../../docs/JSON_AUTHORING_GUIDE.md", import.meta.url);
const doc = readFileSync(guide, "utf8");
const start = "<!-- catalog:start -->",
  end = "<!-- catalog:end -->";
const code = (s) => "`" + s + "`";
const table = [
  "| Type | Model | Box (W × H) | Real size, mm | Size basis | Valid pin IDs |",
  "|---|---|---|---|---|---|",
];
const pins = [
  "| Type | Pin ID | Label | Local (u, v) | Signal | Domain |",
  "|---|---|---|---|---|---|",
];
const notes = [];
const controls = [
  "| Type | Control ID | Target | Allowed value strings |",
  "|---|---|---|---|",
];
for (const [type, m] of Object.entries(catalog)) {
  const ids = isBoard(type)
    ? "See breadboard ranges below"
    : m.pins.map((p) => code(p.id)).join(", ");
  table.push(`| ${code(type)} | ${m.name} | ${m.w} × ${m.h} | ${m.size.mm.join(" × ")} | ${m.size.source} | ${ids} |`);
  for (const [id, t] of Object.entries(m.panel?.controls || {}))
    controls.push(
      `| ${code(type)} | ${code(id)} | ${t.label} | ${t.options?.map(code).join(", ") || "Free text"} |`,
    );
  if (m.note) notes.push("- " + code(type) + " - " + m.note);
  if (isBoard(type)) continue;
  for (const p of m.pins)
    pins.push(
      `| ${code(type)} | ${code(p.id)} | ${p.label} | ${p.x}, ${p.y} | ${p.signal.trim()}${p.source ? " (source)" : ""} | ${p.domain || "-"} |`,
    );
}
// Explicit review gate for changes that cannot be inferred from catalog tables.
const hash = createHash("sha256").update(
  JSON.stringify([catalog, breadboards, espClearance, schema]),
);
for (const file of [
  "model",
  "layout",
  "controls",
  "outputs",
  "language",
  "stepLayout",
])
  hash.update(
    readFileSync(
      new URL("./src/" + file + ".ts", import.meta.url),
      "utf8",
    ).replaceAll("\r\n", "\n"),
  );
assert.deepEqual(Object.keys(equipment).sort(), Object.keys(catalog).sort());
assert.equal(new Set(inventory.map(([id]) => id)).size, inventory.length);
// A board and its chip are different things, so both are named.
const named = (d) => d.manufacturer + " " + d.model + (d.ic ? " (IC: " + d.ic + ")" : "");
const capabilities = [
  "| Type | Manufacturer and model | Category | Level | Breadboard support | Supply | Limits |",
  "|---|---|---|---|---|---|---|",
  ...Object.entries(devices).map(([type, d]) => {
    const support = isBoard(type)
      ? breadboards[type].splitRails
        ? "Split rails"
        : "Continuous rails"
      : d.mountsOn
        ? "None. Plugs into " + d.mountsOn.map(code).join(", ")
      : d.mountPins.length
        ? "Contacts " + d.mountPins.join(", ")
        : d.visualCarrier
          ? "Visual only"
          : "None";
    return (
      "| " +
      [
        code(type),
        named(d),
        d.category,
        d.level,
        support,
        d.supply,
        d.limitations,
      ].join(" | ") +
      " |"
    );
  }),
];
const legend = Object.entries(levels)
  .map(([id, v]) => "- " + code(id) + " - " + v)
  .join("\n");
const artwork = [
  ["`dc12`", "[Seeed product page](https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html), [datasheet](https://files.seeedstudio.com/Bazaar/product_pdf/110061506.pdf)", "White EU wall adapter, 1.5 m cable, 5.5 × 2.1 × 10 mm plug"],
  ["`dcJackScrew`", "[Adafruit 368](https://www.adafruit.com/product/368)", "Female jack, ribbed body, two green screw terminals"],
  ["`dc595`", "[GlobTek specification](https://www.globtek.com/_0/TR9CB3000LCP-N(R6B%29/o)", "Desktop brick, C14 inlet, ferrite, 5.5 × 2.5 × 11 mm center-positive plug. Drawn from text, no photo"],
  ["`solar`", "[Adafruit 5366](https://www.adafruit.com/product/5366)", "ETFE panel, orange cable, 3.5 × 1.1 mm plug. Polarity not stated"],
  ["`sen0601`", "[DFRobot wiki](https://wiki.dfrobot.com/sen0601/), [dimensions](https://dfimg.dfrobot.com/wiki/20509/SEN0601_soil-temperature-humidity-and-ec-sensor_dimension_V1.0.jpg)", "Three probes, 123 × 45 mm body, four stripped conductors"],
  ["`sen0454`", "[DFRobot product page](https://www.dfrobot.com/product-2316.html)", "47 mm housing, two sensing pins, five stripped conductors. Distributor listings give other relay colors"],
  ["`fit0737`", "[DFRobot product page](https://www.dfrobot.com/product-2189.html)", "USB-A stick, TX/RX LEDs, pluggable block in the order GND, B-, A+, 5V"],
  ["`dfr0845`", "[Dimension drawing](https://dfimg.dfrobot.com/wiki/17659/DFR0845_gravity-activate-isolated-rs485-to-uart-module_dimension_V1.0.pdf), [schematic](https://dfimg.dfrobot.com/wiki/17659/DFR0845_gravity-activate-isolated-rs485-to-uart-module_schematics_V1.0.pdf), [wiki](https://wiki.dfrobot.com/dfr0845/)", "47 × 37 mm board, six screws, Gravity UART socket, 120 Ω switch. Socket pitch is enlarged for selection. The switch position is not represented"],
  ["`gravityCable`", "[Product packing list](https://www.dfrobot.com/product-2392.html), [connection diagram](https://dfimg.dfrobot.com/enshop/image/data/DFR0845/Connection-Diagram_0x0.png.webp), owner photo of 2026-12-18", "White 4-pin plug, green, blue, black and red conductors, four female Dupont housings"],
  ["`dfr0523`", "[DFRobot wiki](https://wiki.dfrobot.com/dfr0523/)", "Pump head, motor and a separate rear view of the driver"],
  ["`dfr0457`", "[DFRobot wiki](https://wiki.dfrobot.com/dfr0457/)", "Three-way barrier block and Gravity connector"],
  ["`ina260`", "[Adafruit pinout](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts)", "Terminal block and eight header holes. The header duplicates of Vin+ and Vin- are drawn only"],
  ["`bq25185`", "[Adafruit pinout](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts)", "USB-C, two JST-PH connectors and edge pads. Control pads are drawn only"],
  ["`tps63070`", "[SparkFun hookup guide](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all)", "Power pads, seven-hole header and voltage switch. PS and repeated header pads are drawn only"],
  ["`float`", "[Standex LS03 series datasheet, distributor copy](https://www.triopak.fi/files/product/Meder/MLS31A-PP.pdf)", "M16 stem, nut, hinged float and two stripped leads"],
  ["`pico`", "[PicoScope 2200A guide, page 11](https://res.cloudinary.com/iwh/image/upload/q_auto,g_center/assets/1/26/PicoScope_2200A_Series_Oscilloscope_Users_Guide.pdf)", "Front A, B and AWG BNCs, LED and rear USB"],
  ["`xvf3800`", "[Seeed wiki](https://wiki.seeedstudio.com/respeaker_xvf3800_introduction/)", "Round enclosure, light ring and edge ports. Speaker access through the enclosure is unconfirmed"],
  ["`leverSplice`", "[WAGO 221-413 data sheet, distributor copy](https://cdn.yesss.co.uk/documents/59435.pdf)", "Transparent housing, three orange levers, common bar"],
  ["`hookLead`", "[Pomona 3782 listing](https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257)", "Stackable banana plug and spring hook. Drawn from text, no measured outline"],
  ["`cableGland`", "[DigiKey, Adam Tech CG-P-M16](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937)", "Thread, seal, hexagon and dome nut. Typical outline"],
  ["`diode`", "[Vishay 1N5817 to 1N5819](https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf)", "DO-41 body with cathode band"],
  ["`tvs`", "[ST P6KE series](https://st.com/resource/en/datasheet/p6ke18a.pdf)", "DO-15 body with cathode band"],
  ["`fuse`", "[Littelfuse 150 series listing](https://uk.rs-online.com/web/p/fuse-holders/8783882)", "Inline holder with wire leads. Typical outline"],
  ["`usb3`", "[SparkFun CAB-14724](https://www.sparkfun.com/usb-3-0-micro-b-cable-1m.html)", "Blue USB-A tongue and two-part wide Micro-B"],
];
const report =
  [
    "# Rhizo Edge hardware coverage",
    "Audit of the 2026-12-15 consolidated inventory, the hardware guides and the later bench snapshot. The inventory total says 36, but the table has " +
      inventory.length +
      " unique rows including TEST-04. Counts below follow the rows. Model and quantity are inventory facts. They do not establish which devices are currently wired.",
    "Before this audit, 26 catalog types represented 28 inventory rows. The ReSpeaker, wide Micro-B, USB extension and cable gland types bring coverage to " +
      coverage.representedRows +
      " rows with " +
      Object.keys(devices).length +
      " catalog types. Cable variants share types. PRT-12615, MB-102, the DC jack adapter, the terminal block, the DFR0845 cable, the pin header, lever splice, hook lead, diode, TVS and fuse holder are additional catalog options without inventory claims. Generic dc5, post and loose are planning aids. The remaining " +
      coverage.unsupported.length +
      " items have no supported low-voltage wiring role.",
    legend,
    "Physical sizes and their basis are listed below. Reference means documented contact order or panel placement, without a claim of mechanical accuracy. All native types support rotation, JSON, snapshots, wires and guide steps. Only the listed mount contacts engage holes. See the [authoring guide](JSON_AUTHORING_GUIDE.md) for all IDs and proposed examples.",
    [
      "| Inventory | Model | Owned | Type | Level | Physical representation | Terminal status | JSON | Limitations |",
      "|---|---|---|---|---|---|---|---|---|",
      ...inventory.map(([id, type, n, variant, reason]) => {
        const d = devices[type];
        if (!type)
          return (
            "| " +
            [id, variant, n, "-", "unsupported", "-", "-", "No", reason].join(
              " | ",
            ) +
            " |"
          );
        assert.ok(d, id);
        const name = variant || named(d);
        return (
          "| " +
          [
            id,
            d.url ? "[" + name + "](" + d.url + ")" : name,
            n,
            code(type),
            d.level,
            d.capabilities.geometry +
              (d.mountPins.length
                ? " / breadboard"
                : d.visualCarrier
                  ? " / visual carrier"
                  : ""),
            d.level === "mechanical"
              ? "No contacts"
              : d.level === "partial"
              ? "Partial, check unit"
              : d.level === "physical"
                ? "Documented layout"
                : "Functional labels",
            "Yes",
            d.limitations,
          ].join(" | ") +
          " |"
        );
      }),
    ].join("\n"),
    "## Scope and evidence",
    "The DHO814 is primary. A RIGOL passive probe is documented in the later compensation check. Use probe for this accessory too, without assuming its SKU, kit size or interchangeability with the P6100 kit. PicoScope is the backup. Meter leads use lead wires. The supplemental equipment list in the hardware roadmap is a procurement plan, not ownership evidence.",
    "No compatible cell, solar plug adapter, rated pump harness, separate power inhibit, I²C multiplexer or USB-C data cable was confirmed by the inventory. No quantity is inferred for those items. Connector packs, terminations and board variants need inspection. No mains terminals are exposed.",
    "## Boards named after their chip",
    "The catalog keeps the product number of a board apart from the chip it carries. `model` is the board and `ic` the chip. Both are searchable. The type IDs `bq25185` and `tps63070` stay as they are, because saved diagrams use them.",
    [
      "| Type | Breakout board | IC on it | 3.3 V output |",
      "|---|---|---|---|",
      "| `bq25185` | [Adafruit #6091](https://www.adafruit.com/product/6091) | [TI BQ25185](https://www.ti.com/product/BQ25185), linear charger with power path | No. `LOAD` is limited to 4.5 V and can fall to 3.0 V with a nearly empty cell. Add a regulator for a 3.3 V rail |",
      "| `tps63070` | [SparkFun COM-15208](https://www.sparkfun.com/sparkfun-buck-boost-converter.html) | [TI TPS63070](https://www.ti.com/product/TPS63070), buck-boost converter | Yes. `OUT` is regulated to 3.3 V, 5 V or a custom value by the [switch](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all), from a 3 to 16 V input |",
    ].join("\n"),
    "The chip alone does not identify a board. Adafruit also sells the bq25185 [with a 3.3 V buck converter](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-charger-with-3-3v-buck-board) and [with a 5 V boost converter](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-charger-with-5v-boost-board). Neither is #6091. The diagram does not store the switch position of the COM-15208, so the electrical check still reports its output voltage as unknown.",
    "## Physical size",
    "Sixteen canvas units are 2.54 mm, the breadboard pitch. Every part except the compact ones is drawn at that scale, so parts can be compared by eye. `verified` follows a maker's drawing or specification. `estimated` follows a photo or a typical part and needs a ruler before any mechanical use. `compact` is deliberately not to scale. Cables are shortened everywhere.",
    [
      "| Type | Real size, mm | Basis | Source or reason |",
      "|---|---|---|---|",
      ...Object.entries(catalog).map(
        ([type, m]) => "| " + [code(type), m.size.mm.join(" × "), m.size.source, m.size.ref].join(" | ") + " |",
      ),
    ].join("\n"),
    "## Connector facts",
    "Every value names the document it was read in. A missing value is not documented and must not be assumed. The DFRobot cable and the Adafruit jack publish no current rating. Sources for the Pomona 3782 lead disagree on its voltage, so none is stored.",
    [
      "| Type | Connector | Contacts | Documented values |",
      "|---|---|---|---|",
      ...Object.entries(catalog).flatMap(([type, m]) =>
        (m.ports || []).map(({ name, pins, ...facts }) =>
          `| ${code(type)} | ${name} | ${pins.map(code).join(", ") || "-"} | ${Object.entries(facts).map(([key, f]) => `${key} [${[f.value].flat().join(" to ")}](${f.source})`).join(", ")} |`,
        ),
      ),
    ].join("\n"),
    "## Artwork sources",
    "Faces in `src/EquipmentArt.tsx` are simplified drawings. Silhouette, connector type and contact order follow these manufacturer images. Small components and colors are decorative.",
    [
      "| Type | Reference | Drawn detail |",
      "|---|---|---|",
      ...artwork.map((row) => "| " + row.join(" | ") + " |"),
    ].join("\n"),
    "Generated with the catalog tables by `node authoring-guide.mjs --write` in tools/bench-wiring. Update the inventory mapping when equipment changes.",
  ].join("\n\n") + "\n";
const coverageFile = new URL(
  "../../docs/HARDWARE_COVERAGE.md",
  import.meta.url,
);
if (process.argv.includes("--write")) writeFileSync(coverageFile, report);
else
  assert.ok(
    readFileSync(coverageFile, "utf8") === report,
    "Hardware coverage report out of date",
  );
const section = [
  start,
  "<!-- Reviewed model, layout, schema and catalog SHA-256 " +
    hash.digest("hex") +
    " -->",
  "Supported meter modes are " + modes.map(code).join(", ") + ".",
  "### Support levels and limits",
  legend,
  capabilities.join("\n"),
  "### Types and canvas dimensions",
  table.join("\n"),
  "### Pin coordinates and signals",
  "Only the pin ID goes after the colon. Coordinates and domains are catalog data for planning. A dash means no domain is declared. Module contacts are drawn on their connector in the order shown by manufacturer images. The order of loose leads is arbitrary. Check the markings on the actual unit.",
  pins.join("\n"),
  "### Instrument control IDs",
  controls.join("\n"),
  "### Electrical rules",
  "Returned by `POST /api/diagnostics/electrical` and shown under Electrical check. Severity can change with the case, as the text says. Highest certainty is what the rule can reach when every link involved is electrically verified.",
  [
    "| Code | Severity | Highest certainty | Finds | Source |",
    "|---|---|---|---|---|",
    ...Object.entries(rules).map(
      ([id, r]) => `| ${code(id)} | ${r.severity} | ${r.limit || "certain"} | ${r.about} | ${r.source ? `[link](${r.source})` : "-"} |`,
    ),
  ].join("\n"),
  "### Built-in module cautions",
  notes.join("\n"),
  end,
].join("\n\n");
const a = doc.indexOf(start),
  b = doc.indexOf(end);
assert(a >= 0 && b > a, "Missing guide catalog markers");
const generated = doc.slice(0, a) + section + doc.slice(b + end.length);
if (process.argv.includes("--write")) writeFileSync(guide, generated);
else
  assert(
    generated === doc,
    "Authoring guide out of date. Review schema, mounting and catalog, then run node authoring-guide.mjs --write",
  );
const examples = [...doc.matchAll(/^```json\n([\s\S]*?)\n```$/gm)];
assert(examples.length >= 13, "Expected thirteen standalone diagrams");
const photo = JSON.parse(
  readFileSync(
    new URL("./fixtures/photo-reconstruction.json", import.meta.url),
  ),
);
assert.deepEqual(
  JSON.parse(examples[10][1]),
  photo,
  "Update Example 11 to match the reviewed diagram",
);
assert.deepEqual(
  JSON.parse(examples[11][1]),
  JSON.parse(
    readFileSync(
      new URL("./fixtures/screw-terminal-flow.json", import.meta.url),
    ),
  ),
  "Update Example 12 to match the fixture",
);
assert.deepEqual(
  JSON.parse(examples[12][1]),
  JSON.parse(
    readFileSync(new URL("./fixtures/gravity-cable.json", import.meta.url)),
  ),
  "Update Example 13 to match the fixture",
);
assert.ok(
  doc.includes("## Photo-to-JSON Reconstruction") &&
    doc.includes("### Rules for AI-generated diagrams") &&
    doc.includes("(photo-reconstruction.png)"),
);
assert.equal(
  readFileSync(new URL("./photo-reconstruction.png", guide)).toString(
    "ascii",
    1,
    4,
  ),
  "PNG",
);
for (const [, body] of examples) {
  const raw = JSON.parse(body);
  const d = checked(importFile(raw));
  // Examples must model bilingual authoring even though the API accepts legacy strings.
  for (const field of [
    d.title,
    d.verification,
    d.description,
    ...d.warnings,
    ...d.devices.flatMap((x) => [x.label, x.description]),
    ...d.wires.map((x) => x.label),
    ...d.steps.flatMap((s) => [
      s.title,
      s.instruction,
      s.expected,
      s.stop,
      s.hint,
      s.preview?.note,
      ...(s.actions || []).map((a) => a.instruction),
      ...(s.preview?.channels || []).map((c) => c.label),
    ]),
  ]) {
    if (field !== undefined)
      assert(
        field.en && field.ru,
        "Missing English or Russian example translation",
      );
  }
  assert.deepEqual(d, raw, "Native examples must import unchanged");
  for (const step of d.steps.length ? d.steps : [undefined]) {
    const { warnings, net } = analyze(d, step);
    assert.deepEqual(
      warnings,
      [
        ...d.warnings,
        ...d.devices
          .filter((x) => catalog[x.type]?.note)
          .map((x) => x.id + " · " + catalog[x.type].note),
      ],
      resolveText(d.title) + " / " + resolveText(step?.title || "circuit"),
    );
    if (d.devices.some((x) => x.type === "esp" && x.id === "esp"))
      assert.notEqual(
        net("esp:J3.10"),
        net("esp:J3.12"),
        "Pull-down cannot be a short",
      );
  }
}
console.log(
  "Authoring guide matches source. Validated " + examples.length + " examples.",
);
