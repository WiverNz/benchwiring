import { resolveText } from "./src/language.ts";
import { inventory, equipment, levels, coverage } from "./src/equipment.ts";
import { schema, checked, devices } from "./schema.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { catalog, isBoard, breadboards, espClearance } from "./src/catalog.ts";
import { analyze, importFile, modes } from "./src/model.ts";

const guide = new URL("../../docs/JSON_AUTHORING_GUIDE.md", import.meta.url);
const doc = readFileSync(guide, "utf8");
const start = "<!-- catalog:start -->",
  end = "<!-- catalog:end -->";
const code = (s) => "`" + s + "`";
const table = [
  "| Type | Model | Box (W × H) | Valid pin IDs |",
  "|---|---|---|---|",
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
  table.push(`| ${code(type)} | ${m.name} | ${m.w} × ${m.h} | ${ids} |`);
  for (const [id, t] of Object.entries(m.panel?.controls || {}))
    controls.push(
      `| ${code(type)} | ${code(id)} | ${t.label} | ${t.options?.map(code).join(", ") || "Free text"} |`,
    );
  if (m.note) notes.push("- " + code(type) + " — " + m.note);
  if (isBoard(type)) continue;
  for (const p of m.pins)
    pins.push(
      `| ${code(type)} | ${code(p.id)} | ${p.label} | ${p.x}, ${p.y} | ${p.signal.trim()}${p.source ? " (source)" : ""} | ${p.domain || "—"} |`,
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
const capabilities = [
  "| Type | Manufacturer and model | Category | Level | Breadboard support | Supply | Limits |",
  "|---|---|---|---|---|---|---|",
  ...Object.entries(devices).map(([type, d]) => {
    const support = isBoard(type)
      ? breadboards[type].splitRails
        ? "Split rails"
        : "Continuous rails"
      : d.mountPins.length
        ? "Contacts " + d.mountPins.join(", ")
        : d.visualCarrier
          ? "Visual only"
          : "None";
    return (
      "| " +
      [
        code(type),
        d.manufacturer + " " + d.model,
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
  .map(([id, v]) => "- " + code(id) + " — " + v)
  .join("\n");
const report =
  [
    "# Rhizo Edge hardware coverage",
    "Audit of the 2026-12-15 consolidated inventory, the hardware guides and the later bench snapshot. The inventory total says 36, but the table has " +
      inventory.length +
      " unique rows including TEST-04. Counts below follow the rows. Model and quantity are inventory facts. They do not establish which devices are currently wired.",
    "Before this audit, 26 catalog types represented 28 inventory rows. The new ReSpeaker, wide Micro-B and USB extension types bring coverage to " +
      coverage.representedRows +
      " rows with " +
      Object.keys(devices).length +
      " catalog types. Cable variants share types. PRT-12615 and MB-102 are additional catalog options without inventory claims. Generic dc5, post and loose are planning aids. The remaining " +
      coverage.unsupported.length +
      " items have no supported low-voltage wiring role.",
    legend,
    "All sizes are illustrative canvas units. Reference means documented contact order or panel placement, without a claim of mechanical accuracy. All native types support rotation, JSON, snapshots, wires and guide steps. Only the listed mount contacts engage holes. See the [authoring guide](JSON_AUTHORING_GUIDE.md) for all IDs and proposed examples.",
    [
      "| Inventory | Model | Owned | Type | Level | Physical representation | Terminal status | JSON | Limitations |",
      "|---|---|---|---|---|---|---|---|---|",
      ...inventory.map(([id, type, n, variant, reason]) => {
        const d = devices[type];
        if (!type)
          return (
            "| " +
            [id, variant, n, "—", "unsupported", "—", "—", "No", reason].join(
              " | ",
            ) +
            " |"
          );
        assert.ok(d, id);
        const name = variant || d.manufacturer + " " + d.model;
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
            d.level === "partial"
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
  "Only the pin ID goes after the colon. Coordinates and domains are catalog data for planning. A dash means no domain is declared. Terminal order on schematic module cards does not establish physical connector order.",
  pins.join("\n"),
  "### Instrument control IDs",
  controls.join("\n"),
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
assert(examples.length >= 11, "Expected eleven standalone diagrams");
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
