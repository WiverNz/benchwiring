import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { checked } from "../../../fixtures/check.mjs";
import { levels } from "../../equipment.ts";
import { overviewFor } from "../../help.ts";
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
      ...(p.cord?.conductors ?? []).flatMap((k) => [k.a, k.b].filter(Boolean)), ...(p.cord?.far ?? []),
    ];
    for (const id of named) assert.ok(ids.includes(id), type + " names a missing contact " + id);
    if (p.mount) assert.ok(m.pins.some(p.mount.pins), type + " has no contact to mount");
    // Shared objects would let one part change another.
    for (const other of registry) if (other !== p) assert.ok(other.model !== m && other.model.pins !== m.pins, type);
  }
  // A plug fits only sockets of its kind, so each kind has exactly one cable.
  const kinds = Object.values(collect("cable")).map((c) => c.kind ?? "Gravity");
  assert.equal(new Set(kinds).size, kinds.length, "Two keyed cables of one kind");
  for (const p of registry.filter((p) => p.socket))
    assert.ok(kinds.includes(p.socketKind ?? "Gravity"), p.type + " has a socket without a cable");
});
// Every string of a part that the interface translates.
const shown = ({ model: m, about, caption, hint, choices = [], cord }) =>
  new Set([
    m.name, m.note, caption, hint, m.size.ref, ...Object.values(about), ...(m.ports ?? []).map((p) => p.name),
    ...(cord?.conductors ?? []).map((k) => k.name),
    ...choices.flatMap((c) => [c.label, c.absent, ...(c.labels ?? [])]),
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
        if (file.endsWith(".ts")) assert.match(path, /^\.\/(panel|help|overview)\.ts$|^\.\.\/shared\//, type + "/" + file + " imports " + path);
        else assert.doesNotMatch(path, /^\.\.\/(?!shared\/|\.\.\/)/, type + "/" + file + " imports another part");
      }
    }
});
test("Hardware overviews explain every part in four languages", () => {
  const seen = new Map();
  const numbers = (text) => text.replace(/(?<=\d),(?=\d)/g, ".").match(/\d+(?:\.\d+)?/g)?.sort().join(" ");
  const script = { ru: /[а-яё]{4}/i, en: /\b(the|a|is|it|for|and|to)\b/i, de: /\b(der|die|das|ein|eine|und|mit|für|nur|ist|nicht)\b/i, es: /\b(el|la|los|las|un|una|de|con|para|y|no)\b/i };
  for (const { type, overview, caption, model: m } of registry) {
    for (const field of ["summary", "works", "uses", "care"]) {
      const texts = overview[field];
      assert.equal(texts.length, 4, type + " " + field);
      ["en", "ru", "de", "es"].forEach((lang, i) => {
        const text = texts[i], where = type + " " + field + " " + lang;
        // A sentence, not a repeated name or caption. The summary stays compact.
        assert.ok(text.length >= (field === "uses" ? 40 : 60) && text.length <= (field === "summary" ? 190 : 270), where + " has " + text.length + " characters");
        assert.match(text, /^[\p{Lu}\d].*\.$/u, where);
        if (lang !== "ru") assert.doesNotMatch(text, /[а-яё]/i, where);
        assert.ok(![m.name, caption].includes(text.slice(0, -1)), where);
      });
      assert.equal(new Set(texts).size, 4, type + " " + field + " repeats a language");
      // A translation may not change a value.
      assert.equal(new Set(texts.map(numbers)).size, 1, type + " " + field + " has different numbers: " + texts.map(numbers).join(" | "));
    }
    // Lists may lack articles, so each language is recognized by the whole text.
    ["en", "ru", "de", "es"].forEach((lang, i) => {
      const whole = ["summary", "works", "uses", "care"].map((field) => overview[field][i]).join(" ");
      assert.ok(whole.match(new RegExp(script[lang], "gi"))?.length >= 5, type + " is not written in " + lang);
    });
    const twin = seen.get(overview.summary[0]);
    assert.equal(twin, undefined, type + " explains itself like " + twin);
    seen.set(overview.summary[0], type);
    for (const lang of ["en", "ru", "de", "es"]) {
      const shown = overviewFor({ id: "x", type, x: 0, y: 0 }, lang);
      assert.equal(shown.summary, overview.summary[["en", "ru", "de", "es"].indexOf(lang)]);
      if (shown.source) assert.match(shown.source, /^https:\/\//, type);
    }
  }
  assert.equal(overviewFor({ id: "x", type: "unknown", ports: ["1"], x: 0, y: 0 }, "en"), undefined);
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
