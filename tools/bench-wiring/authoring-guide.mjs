import { resolveText } from "./src/language.ts";
import { schema, checked } from "./schema.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { catalog } from "./src/catalog.ts";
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
  const ids =
    type === "bb830"
      ? "See BB830 ranges below"
      : m.pins.map((p) => code(p.id)).join(", ");
  table.push(`| ${code(type)} | ${m.name} | ${m.w} × ${m.h} | ${ids} |`);
  for (const [id, t] of Object.entries(m.panel?.controls || {}))
    controls.push(
      `| ${code(type)} | ${code(id)} | ${t.label} | ${t.options?.map(code).join(", ") || "Free text"} |`,
    );
  if (m.note) notes.push("- " + code(type) + " — " + m.note);
  if (type === "bb830") continue;
  for (const p of m.pins)
    pins.push(
      `| ${code(type)} | ${code(p.id)} | ${p.label} | ${p.x}, ${p.y} | ${p.signal.trim()}${p.source ? " (source)" : ""} | ${p.domain || "—"} |`,
    );
}
// Explicit review gate for changes that cannot be inferred from catalog tables.
const hash = createHash("sha256").update(JSON.stringify([catalog, schema]));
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
const section = [
  start,
  "<!-- Reviewed model, layout, schema and catalog SHA-256 " +
    hash.digest("hex") +
    " -->",
  "Supported meter modes are " + modes.map(code).join(", ") + ".",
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
assert(examples.length >= 7, "Expected all seven standalone diagrams");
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
          .filter((x) => x.type === "sh1106")
          .map((x) => x.id + " · " + catalog.sh1106.note),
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
