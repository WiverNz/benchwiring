import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, validate } from "./model.ts";
import { model } from "./contacts.ts";
import { cableKit, conductor, reharness } from "./cable.ts";
import { contacts, hosts, isPlug, seatCable } from "./layout.ts";
import { housingEnds, seatHousing } from "./housing.ts";
import { preparation } from "./preparation.ts";
import { presets } from "./components/hardware/shared/harness.ts";

const doc = (devices, wires = []) => ({
  version: 2, kind: "procedure", title: { en: "Cable" }, verification: { en: "Test" }, power: "off", warnings: [], devices, wires,
  steps: [{ id: "s", title: { en: "S" }, instruction: { en: "S" }, expected: { en: "-" }, stop: { en: "-" }, power: "off", leads: [] }],
});
const preset = (name) => structuredClone(presets.find((p) => p.name.startsWith(name)).harness);
function placed(harness, host) {
  const d = doc(host ? [host] : []);
  let c = { id: "C", type: "customCable", x: 0, y: 0, harness };
  if (host) c = seatCable(c, host);
  const kit = cableKit(d, c);
  d.devices.push(...kit.devices);
  d.wires.push(...kit.wires);
  return d;
}

test("A cable built like the DFR0457 cable seats and wires as the fixed one", () => {
  const sw = { id: "SW1", type: "dfr0457", x: 0, y: 0, rotation: 180 };
  const d = validate(placed(preset("DFRobot Gravity 3-pin"), sw));
  const c = d.devices.find((x) => x.id === "C");
  assert.ok(isPlug(c) && c.mount === "SW1");
  assert.deepEqual([...contacts(c, sw).values()], ["SW1:control", "SW1:signalVCC", "SW1:signalGND"]);
  assert.equal(housingEnds(d.devices, d.wires, c).ok, true);
  const r = seatHousing({ ...d, devices: [...d.devices, { id: "HDR", type: "pinHeader", ways: 3, x: 500, y: 0 }] }, "C", "HDR", 0, true);
  const on = validate({ ...d, devices: [...d.devices.filter((x) => !r.spare.includes(x.id)), { id: "HDR", type: "pinHeader", ways: 3, x: 500, y: 0 }], wires: r.wires });
  const { net } = analyze(on);
  assert.equal(net("HDR:3a"), net("SW1:control"));
  assert.equal(net("HDR:1a"), net("SW1:signalGND"));
  // Preparation lists one cable of this build and no jumper.
  const rows = preparation(on);
  assert.deepEqual(rows.filter((x) => x.type === "customCable").map((x) => [x.ids, x.details]), [[["C"], "PH2.0 → Dupont F 1×3"]]);
  assert.ok(!rows.some((x) => x.title === "Jumper wire"));
});

test("A 4-pin Gravity build fits the DFR0845 socket and a 3-pin one does not", () => {
  const iso = { id: "iso", type: "dfr0845", x: 0, y: 0 };
  const c = seatCable({ id: "C", type: "customCable", x: 0, y: 0, harness: preset("DFRobot Gravity 4-pin") }, iso);
  assert.deepEqual([...contacts(c, iso).values()], ["iso:T", "iso:R", "iso:-", "iso:+"]);
  assert.ok(!hosts({ id: "D", type: "customCable", x: 0, y: 0, harness: preset("DFRobot Gravity 3-pin") }, iso));
  assert.ok(!hosts({ id: "E", type: "customCable", x: 0, y: 0, harness: preset("JST SH 3-pin") }, { id: "SW1", type: "dfr0457", x: 0, y: 0 }));
});

test("Ends decide contacts, far connectors and stripped conductors", () => {
  const bare = placed(preset("Two stripped"));
  const c = bare.devices[0];
  assert.ok(!isPlug(c));
  assert.deepEqual(model(c).pins.map((p) => p.id), ["A.1", "B.1", "A.2", "B.2"]);
  // Every build keeps the size of the part, which the inspector shows.
  for (const p of presets) assert.ok(model({ id: "x", type: "customCable", x: 0, y: 0, harness: p.harness }).size.mm.length === 2);
  // A stripped far end is the conductor itself, so it takes no Dupont end.
  assert.equal(conductor(bare.devices, "C:B.1"), "#d9302c");
  assert.equal(bare.devices.find((x) => x.type === "loose").connector, "bare");
  const lead = placed(preset("Dupont female to male"));
  assert.equal(model(lead.devices[0]).pins.find((p) => p.id === "A.1").wireEnd, "socket");
  assert.equal(lead.devices.find((x) => x.type === "loose").connector, "pin");
  assert.throws(() => validate(doc([{ id: "X", type: "customCable", x: 0, y: 0, harness: { a: "ph2", b: "ph2", colors: ["#000000"] } }])));
  assert.throws(() => validate(doc([{ id: "X", type: "dfr0457", x: 0, y: 0, harness: preset("Two stripped") }])));
});

test("Changing a built cable keeps the conductors it still has and their wires", () => {
  const d = placed(preset("DFRobot Gravity 4-pin"));
  d.devices.push({ id: "p", type: "post", x: 900, y: 0 });
  d.wires = d.wires.map((w) => (w.from === "C:B.1" ? { ...w, to: "p:test" } : w));
  d.devices = d.devices.filter((x) => x.id !== "C-B.1-end");
  const r = reharness(d, "C", { ...preset("DFRobot Gravity 4-pin"), colors: ["#000000", "#ffffff"] });
  validate({ ...d, ...r });
  assert.deepEqual(r.wires.map((w) => [w.from, w.to, w.color]), [["C:B.1", "p:test", "#000000"], ["C:B.2", "C-B.2-end:test", "#ffffff"]]);
  assert.equal(r.devices.filter((x) => x.type === "loose").length, 1);
  const more = reharness({ ...d, ...r }, "C", { ...preset("DFRobot Gravity 4-pin"), colors: ["#000000", "#ffffff", "#ff0000"] });
  assert.equal(more.wires.length, 3);
  assert.equal(more.devices.filter((x) => x.type === "loose").length, 2);
});
