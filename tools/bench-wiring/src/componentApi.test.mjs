import assert from "node:assert/strict";
import { test } from "node:test";
import Ajv from "ajv";
import { checked, devices, schema } from "../fixtures/check.mjs";
import { componentDetail, componentList, exampleDiagram, ranges, responseSchema } from "./componentApi.ts";
import { partOf, registry } from "./components/hardware/registry.ts";
import { reviewElectrical } from "./electrical.ts";

const base = "http://bench";
const none = { schema, guides: () => [], saved: () => [] };
const detail = (type, query = "", lang = "en") => componentDetail(type, base, new URLSearchParams(query), lang, none);
const list = (query = "", lang = "en") => componentList(base, new URLSearchParams(query), lang);
const types = (query) => list(query).components.map((c) => c.type);

// The published schema allows new fields. Here every field has to be described.
const strict = (s) => {
  if (Array.isArray(s)) return s.map(strict);
  if (!s || typeof s !== "object") return s;
  const copy = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, strict(v)]));
  if (s.type === "object" && s.properties && !("additionalProperties" in s)) copy.additionalProperties = false;
  return copy;
};
const validator = (name) => new Ajv({ allErrors: true }).compile({ ...strict(responseSchema.definitions[name]) });

test("Component list holds every registered type once and matches its schema", () => {
  const check = validator("componentList");
  const all = list();
  assert.ok(check(all), JSON.stringify(check.errors));
  assert.deepEqual(all.components.map((c) => c.type), registry.map((p) => p.type));
  assert.equal(all.count, all.total);
  // Keep the list compact as the catalog grows.
  assert.ok(JSON.stringify(all).length < 500 * all.count);
});

test("Ownership and the four statuses follow records, not drawings", () => {
  const own = (t) => detail(t).ownership.status;
  assert.deepEqual(["esp", "cop20fs", "com20", "esp32s3xiao", "sen0575", "esp32s3firebeetle", "spiCameraGeneric"].map(own), ["owned", "ordered", "ordered", "ordered", "ordered", "ordered", "catalog-only"]);
  for (const type of ["sen0641", "sht45", "veml7700", "ina260", "dfr0457", "sen0454", "sen0368", "dcJackScrew"]) {
    assert.equal(own(type), "owned", type);
  }
  const reached = (t) => Object.entries(detail(t).verification).filter(([, v]) => v.reached).map(([k]) => k);
  assert.deepEqual(reached("sen0601").includes("hardwareVerified"), true);
  for (const { type } of registry) {
    const row = list().components.find((c) => c.type === type);
    assert.deepEqual(row.verification, reached(type));
    // Only units that somebody owns can have been tested.
    if (row.verification.includes("hardwareVerified")) assert.equal(row.ownership, "owned", type);
  }
  for (const type of types("category=camera")) assert.ok(!reached(type).some((k) => /firmware|hardware/.test(k)), type);
});

test("Compatible boards come from connectors, examples and interfaces", () => {
  const boards = (t) => Object.fromEntries(detail(t).compatibleBoards.list.map((b) => [b.type, b]));
  assert.deepEqual(Object.keys(boards("dvpOv2640")).sort(), ["esp32s3firebeetle", "esp32s3xiao"]);
  assert.deepEqual(boards("dvpOv2640").esp32s3xiao.via, ["xiaoSenseCamera"]);
  assert.deepEqual(Object.keys(boards("xiaoSenseCamera")), ["esp32s3xiao"]);
  // A parallel camera needs a camera interface and enough header pins.
  for (const t of ["ov5640Breakout", "olimexOv2640"]) assert.deepEqual(Object.keys(boards(t)), ["esp32s3firebeetle"]);
  for (const t of ["esp", "esp32c6firebeetle", "esp32s3firebeetle", "rp2350w"]) assert.equal(boards("spiCameraGeneric")[t].basis, "example", t);
  const cam = detail("esp32s3firebeetle").pins.list.find((p) => p.id === "CAM");
  assert.equal(cam.role, "ribbon");
  assert.deepEqual(cam.ribbon.lines.find((l) => l.line === "D9"), { contact: 12, line: "D9", net: "GPIO48", gpio: 48 });
});

test("Component details of every type match schema, catalog and diagram format", () => {
  const check = validator("component");
  for (const { type } of registry)
    for (const query of ["", "pins=all"]) {
      const d = detail(type, query);
      assert.ok(check(d), type + " " + JSON.stringify(check.errors));
      const ids = devices[type].pins.map((p) => p.id);
      assert.equal(d.pins.count, ids.length, type);
      if (d.pins.complete) assert.deepEqual(d.pins.list.map((p) => p.id), ids, type);
      else assert.ok(d.pins.ids.length && d.pins.allUrl, type);
      if (query) assert.ok(d.pins.complete, type);
      for (const c of d.connectors) for (const id of c.contacts) assert.ok(ids.includes(id), type + " " + id);
      for (const i of d.interfaceDetails) for (const id of i.contacts) assert.ok(ids.includes(id), type + " " + i.name + " " + id);
      for (const r of d.wiring.requirements) for (const id of r.contacts) assert.ok(ids.includes(id), type + " " + r.rule + " " + id);
      checked({ version: 1, kind: "temporary", title: "t", verification: "v", power: "off", warnings: [], devices: [d.instantiation.device], wires: [], steps: [] });
    }
  assert.equal(detail("nothing"), undefined);
});

test("Only recorded facts are reported, each with its status", () => {
  for (const part of registry) {
    const d = detail(part.type);
    assert.deepEqual(d.mpn, part.mpn ?? [], part.type);
    assert.deepEqual(d.similarProducts, part.similar ?? [], part.type);
    for (const l of d.electrical.limits) assert.equal(l.status === "sourced", !!l.source, part.type);
    for (const p of d.protocols) assert.ok(/^https?:/.test(p.source), part.type);
    for (const text of part.open ?? []) assert.ok(d.unverified.includes(text), part.type);
    if (part.model.size.source === "estimated") assert.equal(d.dimensions.status, "estimated", part.type);
    if (part.about.level === "partial") assert.equal(d.electrical.supply.status, "unverified", part.type);
  }
  assert.deepEqual(detail("resistor").protocols, []);
});

test("Contacts, nets and settings of known parts", () => {
  const ina = detail("ina260");
  assert.deepEqual(ina.protocols[0].addressesHex, ["0x40", "0x41", "0x44", "0x45"]);
  assert.deepEqual(ina.instantiation.options.address.enum, [64, 65, 68, 69]);
  // The shunt is a path, not a joint.
  assert.deepEqual(ina.electrical.connectivity.passesThrough, [{ from: "VIN+", to: "VIN-" }]);
  assert.ok(!ina.electrical.connectivity.joined.some((n) => n.includes("VIN+") && n.includes("VIN-")));
  const soil = detail("sen0601");
  assert.deepEqual([soil.protocols[0].protocol, soil.protocols[0].defaultAddress, soil.protocols[0].defaultBaud], ["Modbus RTU", 1, 9600]);
  assert.deepEqual(detail("sen0641").instantiation.options.baud.enum, [2400, 4800, 9600]);
  assert.deepEqual(detail("dfr0457").electrical.connectivity.separateGrounds.map((g) => g.contacts), [["GND"], ["signalGND"]]);
  // Its supply input shares copper with the isolated side.
  assert.deepEqual(detail("dfr0845").electrical.connectivity.separateGrounds.map((g) => g.contacts), [["-"], ["GND", "IN-"]]);
  assert.equal(detail("tps63070").pins.list.find((p) => p.id === "IN2").role, "supply-input");
  const board = detail("prt12615").electrical.connectivity.joinedRules;
  assert.deepEqual(board.perNumber[0], { rows: ["a", "b", "c", "d", "e"], numbers: ["1..63"] });
  for (const key of ["ratio", "ohms", "splitRails", "joints"]) assert.ok(!(key in ina.instantiation.options), key);
  assert.ok("ohms" in detail("resistor").instantiation.options);
});

test("Every offered option is accepted by the diagram format", () => {
  const sample = (s) => s.enum?.[0] ?? (s.type === "boolean" ? true : undefined);
  for (const { type } of registry) {
    const { device, options } = detail(type).instantiation;
    for (const [key, spec] of Object.entries(options)) {
      // These need a second device or contacts beside the value.
      const value = ["mount", "carrier", "evidence", "leadHoles"].includes(key) ? undefined : sample(spec);
      if (value === undefined) continue;
      checked({ version: 1, kind: "temporary", title: "t", verification: "v", power: "off", warnings: [], devices: [{ ...device, [key]: value }], wires: [], steps: [] });
    }
  }
});

test("Suggested circuits import, stay unverified and hold no electrical error", () => {
  const found = registry.flatMap((p) => p.examples ?? []);
  assert.ok(found.length >= 10);
  for (const e of found) {
    const d = checked(exampleDiagram(e));
    assert.equal(d.power, "off");
    const errors = reviewElectrical(d).steps.flatMap((s) => s.findings).filter((f) => f.severity === "error");
    assert.deepEqual(errors, [], e.title.en);
    // Shown under every part that takes part in it.
    for (const { type } of Object.values(e.parts)) assert.ok(detail(type).wiring.examples.some((x) => x.title === e.title && x.status === "unverified"), type);
  }
});

test("Component filters combine and ignore case and accents", () => {
  assert.deepEqual(types("q=sht45"), ["sht45"]);
  assert.deepEqual(types("q=SC1634"), ["rp2350w"]);
  assert.ok(types("interface=i2c&category=sensor").includes("veml7700"));
  assert.ok(types("interface=modbus%20rtu").every((t) => partOf(t).modbus));
  assert.deepEqual(types("manufacturer=wurth"), ["terminal254"]);
  assert.deepEqual(types("q=FIT0513"), ["gravityCable"]);
  assert.deepEqual(types("q=no-such-hardware"), []);
  assert.notEqual(list("", "de").components[0].description, list().components[0].description);
  assert.equal(detail("sht45", "", "ru").summary, partOf("sht45").overview.summary[1]);
});

test("A new module appears without another entry", (t) => {
  const type = "brandNew";
  registry.push({ ...partOf("resistor"), type, mpn: ["NEW-1"] });
  t.after(() => registry.pop());
  assert.deepEqual(types("q=NEW-1"), [type]);
});

test("Hole ranges are compact and lossless", () => {
  assert.deepEqual(ranges(["a1", "a2", "a3", "a5", "VIN", "b1"]), ["VIN", "a1..a3", "a5", "b1"]);
});
