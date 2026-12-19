import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { checked } from "../../../schema.mjs";
import { levels } from "../../equipment.ts";
import { endpoint, importFile, model } from "../../model.ts";
import { messages } from "../../messages.ts";
import { collect, registry } from "./registry.ts";
import { current, missing, published } from "./published.mjs";

const here = new URL("./", import.meta.url);
const read = (path) => readFileSync(new URL(path, here), "utf8");
const folders = readdirSync(here, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== "shared").map((e) => e.name);

test("Hardware folders, registry and drawings belong together", () => {
  assert.deepEqual(registry.map((p) => p.type).sort(), [...folders].sort());
  for (const { type, model } of registry) {
    const drawing = model.panel ? "Panel.tsx" : "Face.tsx";
    assert.ok(existsSync(new URL(type + "/" + drawing, here)), type + " has no " + drawing);
  }
});
test("Hardware parts keep the contract", () => {
  for (const p of registry) {
    const { type, model: m, about } = p;
    const ids = m.pins.map((pin) => pin.id);
    assert.equal(new Set(ids).size, ids.length, type);
    assert.ok(Object.hasOwn(levels, about.level), type);
    for (const text of [m.name, about.manufacturer, about.model, about.category, about.supply, about.limitations, p.caption]) assert.ok(text?.trim(), type);
    assert.ok(m.w > 0 && m.h > 0 && m.size.mm.every((n) => n > 0) && m.size.ref, type);
    for (const pin of m.pins) assert.ok([pin.x, pin.y].every(Number.isFinite) && pin.signal, type + ":" + pin.id);
    // A trait that names a contact must name a real one.
    const named = [
      ...(p.through ?? []).flat(), ...Object.keys(p.roles ?? {}), ...(p.socket ?? []), ...Object.keys(p.cable?.conductors ?? {}),
      ...Object.keys(p.tail?.conductors ?? {}), ...(p.protection?.ends ?? []), ...(m.ports ?? []).flatMap((port) => port.pins),
      ...(p.driver ? [p.driver.input, p.driver.supply, p.driver.ground] : []), ...(p.bus?.supply ? [p.bus.supply] : []),
    ];
    for (const id of named) assert.ok(ids.includes(id), type + " names a missing contact " + id);
    if (p.mount) assert.ok(m.pins.some(p.mount.pins), type + " has no contact to mount");
    // Shared objects would let one part change another.
    for (const other of registry) if (other !== p) assert.ok(other.model !== m && other.model.pins !== m.pins, type);
  }
  const plugs = Object.values(collect("cable"));
  assert.equal(plugs.length, 1, "Generic code expects one keyed cable type");
});
// Every string of a part that the interface translates.
const shown = ({ model: m, about, caption, hint }) =>
  new Set([
    m.name, m.note, caption, hint, m.size.ref, ...Object.values(about), ...(m.ports ?? []).map((p) => p.name),
    ...m.pins.flatMap((p) => [p.signal, p.label]), ...Object.values(m.panel?.controls ?? {}).map((c) => c.label),
  ]);
test("Hardware texts are complete and belong to one part", () => {
  for (const { type, texts = {} } of registry)
    for (const [key, values] of Object.entries(texts)) {
      assert.deepEqual(messages[key], values, type);
      assert.ok(values.length === 3 && values.every((v) => v.trim()), type + " " + key);
      assert.ok(shown(registry.find((p) => p.type === type)).has(key), type + " no longer uses " + key);
    }
});
test("Hardware modules stay independent of each other and of the application", () => {
  for (const type of folders)
    for (const file of readdirSync(new URL(type + "/", here))) {
      if (file.endsWith(".test.mjs")) continue;
      for (const [, path] of read(type + "/" + file).matchAll(/^(?:import|export) (?!type )[^"]*from "([^"]+)"/gm)) {
        if (file.endsWith(".ts")) assert.match(path, /^\.\/(panel|help)\.ts$|^\.\.\/shared\//, type + "/" + file + " imports " + path);
        else assert.doesNotMatch(path, /^\.\.\/(?!shared\/|\.\.\/)/, type + "/" + file + " imports another part");
      }
    }
});
// Tools of the editor with their own fields or a fixed role. See
// docs/COMPONENT_ARCHITECTURE.md before adding one.
const structural = ["esp", "bb830", "prt12615", "mb102", "scope", "meter", "probe", "pico", "usb", "resistor", "loose", "post"];
test("Generic code asks for traits instead of device types", () => {
  const src = new URL("../../", here);
  const types = registry.map((p) => p.type).filter((type) => !structural.includes(type));
  // equipment.ts lists the owned inventory by type.
  const files = readdirSync(src).filter((f) => /\.tsx?$/.test(f) && f !== "equipment.ts").map((f) => new URL(f, src));
  for (const file of [...files, new URL("../schema.mjs", src), new URL("../server.mjs", src), new URL("../authoring-guide.mjs", src)]) {
    const code = readFileSync(file, "utf8");
    for (const type of types)
      // `type: "fuse"`, `=== "fuse"`, `["fuse", …]` and `fuse:` as a table key.
      assert.doesNotMatch(code, new RegExp(`(["'\`])${type}\\1(?!\\s*:\\s*\\[)|^\\s+${type}: [\\[{]`, "m"), file.pathname.split("/").at(-1) + " names " + type);
  }
});
test("Published contacts stay available to saved diagrams", () => {
  assert.deepEqual(missing(published(), current()), []);
  assert.deepEqual(published(), current(), "Run node src/components/hardware/published.mjs --write");
  assert.deepEqual(missing({ a: ["1", "2"], b: ["1"] }, { a: ["1"] }), ["a:2", "b"]);
  const stored = ["fixtures", "diagrams"].flatMap((dir) =>
    existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => dir + "/" + f) : [],
  );
  assert.ok(stored.length > 5);
  for (const file of stored) {
    const diagram = JSON.parse(readFileSync(file));
    checked(structuredClone(diagram));
    assert.deepEqual(importFile(structuredClone(diagram)), diagram, file);
    const known = new Set(diagram.devices.flatMap((d) => model(d).pins.map((pin) => endpoint(d, pin))));
    for (const w of [...diagram.wires, ...diagram.steps.flatMap((s) => s.layout?.added ?? [])])
      for (const key of [w.from, w.to]) assert.ok(known.has(key), file + " " + key);
  }
});
