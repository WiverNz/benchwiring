import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checked, devices as catalog } from "../../../fixtures/check.mjs";
import { assembly } from "../../assembly.ts";
import { emptyState } from "../../current.ts";
import { electrical } from "../../electrical.ts";
import { conceptual, contacts, coords, footprint, place, snap } from "../../layout.ts";
import { analyze, model } from "../../model.ts";
import { reviewLayout } from "../../photo.ts";
import { production } from "../../production.ts";
import { hasDupontEnds } from "../../wireMove.ts";
import { pcbUnitsPerMm } from "./shared/pcb.ts";
import { registry, typesWith } from "./registry.ts";

const fixture = (name) => JSON.parse(readFileSync("fixtures/" + name + ".json"));
const draft = (devices, links = []) => checked({
  ...emptyState(), kind: "walkthrough", devices,
  wires: links.map(([from, to, more], i) => ({ id: "w" + i, kind: "circuit", from, to, color: "#ffffff", ...more })),
});
const U = (type = "esp32c3mini1", more = {}) => ({ id: "U1", type, x: 2000, y: 0, ...more });
const statusOf = (d, proto) => Object.fromEntries(production(d, undefined, proto).modules[0].needs.map((n) => [n.id, n.status]));
// Pad centers in mm, measured from the module's upper left corner.
const padAt = (type, id, left = 0) => {
  const p = catalog[type].pins.find((p) => p.id === String(id));
  return [p.x / pcbUnitsPerMm - left, p.y / pcbUnitsPerMm].map((n) => +n.toFixed(2));
};

test("Production modules follow pinout and land pattern of the datasheets", () => {
  const labels = (type) => Object.fromEntries(catalog[type].pins.map((p) => [p.id, p.label]));
  const mini = labels("esp32c3mini1");
  assert.equal(Object.keys(mini).length, 53);
  assert.deepEqual(Object.entries(mini).filter(([, l]) => l === "GND").map(([id]) => +id), [1, 2, 11, 14, ...Array.from({ length: 18 }, (_, i) => 36 + i)]);
  assert.deepEqual(Object.entries(mini).filter(([, l]) => l === "NC").map(([id]) => +id), [4, 7, 9, 10, 15, 17, 24, 25, 28, 29, 32, 33, 34, 35]);
  assert.deepEqual(Object.entries(mini).filter(([, l]) => !["GND", "NC"].includes(l)).map((e) => e.join(" ")),
    ["3 3V3", "5 IO2", "6 IO3", "8 EN", "12 IO0", "13 IO1", "16 IO10", "18 IO4", "19 IO5", "20 IO6", "21 IO7", "22 IO8", "23 IO9", "26 IO18", "27 IO19", "30 RXD", "31 TXD"]);
  assert.deepEqual(Object.values(labels("esp32c3wroom02")),
    ["3V3", "EN", "IO4", "IO5", "IO6", "IO7", "IO8", "IO9", "GND", "IO10", "RXD", "TXD", "IO18", "IO19", "IO3", "IO2", "IO1", "IO0", "GND"]);
  // Figure 11-1 of each datasheet: pitch, distance of the rows, center pad.
  const at = (id) => padAt("esp32c3mini1", id);
  assert.deepEqual([at(1), at(2), at(11), at(35)], [[0.7, 7], [0.7, 7.8], [0.7, 15], [12.5, 7]]);
  assert.deepEqual([at(12), at(24), at(36), at(48)], [[1.8, 15.9], [11.4, 15.9], [11.4, 6.1], [1.8, 6.1]]);
  assert.deepEqual([at(49), at(50), at(53)], [[6.6, 11], [12.55, 6.05], [0.65, 6.05]]);
  const on = (id) => padAt("esp32c3wroom02", id, 0.5);
  assert.deepEqual([on(1), on(2), on(9), on(10), on(18), on(19)], [[0.25, 7.1], [0.25, 8.6], [0.25, 19.1], [17.75, 19.1], [17.75, 7.1], [9.96, 13.3]]);
  // Both offer the same signals, so a design can change the module.
  const gpios = (type) => [...new Set(catalog[type].pins.map((p) => p.signal.match(/^GPIO\d+/)?.[0]).filter(Boolean))].sort();
  assert.deepEqual(gpios("esp32c3mini1"), gpios("esp32c3wroom02"));
  assert.equal(gpios("esp32c3mini1").length, 15);
  assert.deepEqual(["esp32c3mini1", "esp32c3wroom02"].map((t) => [catalog[t].size.mm, catalog[t].production.orderingCode, catalog[t].production.chipRevision]),
    [[[13.2, 16.6], "ESP32-C3-MINI-1-N4X", "v1.1"], [[18, 20], "ESP32-C3-WROOM-02-N4", "v0.4"]]);
});
test("SMD parts never go into a breadboard", () => {
  const board = { id: "bd", type: "bb830", x: 0, y: 0 };
  for (const { type, model: m } of registry.filter((p) => p.carrier === "pcb")) {
    assert.ok(m.pins.every((p) => p.contact === "smd" || type === "pcbTerminal"), type);
    const x = { id: "q", type, x: 300, y: 60 };
    assert.equal(footprint(x).length, 0, type);
    assert.equal(contacts({ ...x, mount: "bd" }, board).size, 0);
    assert.equal(snap(x, [board]).mount, undefined);
    assert.throws(() => draft([board, { ...x, mount: "bd" }]), type);
    assert.throws(() => draft([board, { ...x, carrier: "bd" }]), type);
    const dropped = place(draft([board, x]), { ...x, x: 310 }).devices[1];
    assert.deepEqual([dropped.mount, dropped.carrier], [undefined, undefined]);
    assert.ok(reviewLayout(draft([board, x])).warnings.some((w) => w.code === "smd-on-breadboard" && w.id === "q"), type);
  }
  // A Dupont end on a solder pad is refused and joins nothing.
  const bad = draft([board, U()], [["U1:3", "bd:a1", { fromConnector: "socket" }]]);
  const { warnings, net } = analyze(bad);
  assert.match(warnings.join(), /solder pad takes no Dupont end/);
  assert.notEqual(net("U1:3"), net("bd:a1"));
  assert.equal(hasDupontEnds(bad.devices, bad.wires[0]), false);
  // The development board still plugs in.
  assert.equal(footprint({ id: "e", type: "esp", x: 0, y: 0 }).length, 30);
});
test("A PCB outline carries its parts and takes a size", () => {
  const board = { id: "B", type: "pcbOutline", x: 0, y: 0, outline: [50, 30] };
  assert.deepEqual([model(board).w, model(board).h], [1000, 600]);
  const d = draft([board, { id: "C1", type: "smdCapacitor", x: 1500, y: 0 }]);
  const on = place(d, { ...d.devices[1], x: 100, y: 100 });
  assert.equal(on.devices[1].carrier, "B");
  checked(structuredClone(on));
  const moved = place(on, { ...board, x: 40, y: -20 });
  assert.deepEqual([moved.devices[1].x, moved.devices[1].y, moved.devices[1].carrier], [140, 80, "B"]);
  const turned = place(on, { ...board, rotation: 90 }, false, true);
  assert.equal(turned.devices[1].rotation, 90);
  assert.equal(place(on, { ...on.devices[1], x: 1400 }).devices[1].carrier, undefined);
  for (const outline of [[5, 30], [50, 301], [50], "x", [50, null]]) assert.throws(() => draft([{ ...board, outline }]));
  assert.throws(() => draft([{ id: "C", type: "smdCapacitor", x: 0, y: 0, outline: [20, 20] }]));
  assert.throws(() => draft([{ id: "C", type: "smdResistor", x: 0, y: 0, farads: 1e-6 }]));
  for (const farads of [0, -1, "1"]) assert.throws(() => draft([{ id: "C", type: "smdCapacitor", x: 0, y: 0, farads }]));
  assert.throws(() => assembly(emptyState(), on), /PCB is manufactured/);
});
test("Connections on one PCB are nets, not traces", () => {
  const d = checked(fixture("production-esp32c3-mini"));
  const planned = d.wires.filter((w) => conceptual(d.devices, w));
  // Only the two wires to the external module leave the board.
  assert.deepEqual(d.wires.filter((w) => !planned.includes(w)).map((w) => w.to), ["iso:T", "iso:R"]);
  // They use the ordinary model, so a net joins pads like any other wire.
  const { net } = analyze(d);
  assert.equal(net("U1:3"), net("U2:VOUT"));
  assert.equal(net("U1:18"), net("iso:T"));
  assert.notEqual(net("U1:3"), net("U1:1"));
  assert.ok(!fixture("gravity-cable").wires.some((w) => conceptual(fixture("gravity-cable").devices, w)));
});
test("Production check reports missing support without completing the circuit", () => {
  const bare = draft([U()]);
  const copy = structuredClone(bare);
  const rows = production(bare).modules[0].needs;
  assert.deepEqual(bare, copy);
  assert.ok(rows.filter((n) => n.level === "required").length >= 8);
  assert.deepEqual([...new Set(rows.filter((n) => n.level === "required").map((n) => n.status))], ["open"]);
  for (const n of rows) {
    assert.match(n.source, /^https:\/\/([a-z]+\.)?(espressif\.com|docs\.espressif\.com|documentation\.espressif\.com)/, n.id);
    for (const text of [n.title, n.why]) assert.equal(new Set(["en", "ru", "de", "es"].map((l) => text[l])).size, 4, n.id);
    const numbers = (s) => s.replace(/(?<=\d),(?=\d)/g, ".").match(/\d+(?:\.\d+)?/g)?.sort().join(" ");
    assert.equal(new Set(Object.values(n.why).map(numbers)).size, 1, n.id);
  }
  const d = checked(fixture("production-esp32c3-mini"));
  assert.deepEqual(statusOf(d), {
    supply: "drawn", ground: "drawn", enable: "drawn", delay: "value", bulk: "drawn", decoupling: "drawn", io8: "drawn", io2: "drawn",
    antenna: "drawn", program: "drawn", boot: "drawn", usb: "decide", entry: "decide", supervisor: "decide", enclosure: "decide", approval: "decide",
    ordering: "decide", reset: "drawn", io9: "open", thermal: "decide",
  });
  const change = (id, patch) => ({ ...d, devices: d.devices.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  assert.equal(statusOf(change("U2", { rating: { amps: 0.3 } })).supply, "value");
  assert.equal(statusOf(change("U2", { rating: undefined })).supply, "value");
  assert.equal(statusOf(change("R1", { ohms: undefined })).enable, "value");
  const small = change("C1", { farads: 1e-6 });
  assert.equal(statusOf({ ...small, devices: small.devices.filter((x) => x.id !== "C4"), wires: small.wires.filter((w) => ![w.from, w.to].some((k) => k.startsWith("C4:"))) }).bulk, "open");
  assert.equal(statusOf({ ...d, wires: d.wires.filter((w) => ![w.from, w.to].includes("U1:3")) }).supply, "open");
  // The development board brings its own support and gets no list.
  assert.deepEqual(production(fixture("gravity-cable")).modules, []);
});
test("Antenna clearance follows the base board drawing", () => {
  const board = { id: "B", type: "pcbOutline", x: 0, y: 0, outline: [60, 40] };
  const antenna = (type, x, y, rotation, extra = []) => statusOf(draft([board, { ...U(type), x, y, rotation, carrier: "B" }, ...extra])).antenna;
  for (const [type, edge] of [["esp32c3mini1", 5.4], ["esp32c3wroom02", 6]]) {
    const h = -edge * pcbUnitsPerMm;
    assert.equal(antenna(type, 0, h), "drawn", type);
    assert.equal(antenna(type, 900, h), "drawn", type);
    // Flush with the edge or in the middle the board reaches into the area.
    assert.equal(antenna(type, 400, 0), "open", type);
    assert.equal(antenna(type, 400, 200), "open", type);
    assert.equal(antenna(type, 400, 800 + h + 20 - model(U(type)).h + 100, 0), "open", type);
    const near = production(draft([board, { ...U(type), x: 0, y: h, carrier: "B" }, { id: "J1", type: "usbC", x: 400, y: -120, carrier: "B" }])).modules[0].needs.find((n) => n.id === "antenna");
    assert.deepEqual([near.status, near.contacts], ["open", ["J1:SHIELD"]]);
  }
  // Turned so that the antenna points over the lower edge.
  const mini = model(U());
  assert.equal(antenna("esp32c3mini1", 100, 800 + 108 - mini.h, 180), "drawn");
  assert.equal(statusOf(draft([U()])).antenna, "open");
});
test("Prototype and production pins are compared by function", () => {
  const { comparison } = production(checked(fixture("production-esp32c3-mini")), undefined, fixture("gravity-cable"));
  assert.deepEqual([comparison.prototype, comparison.production], ["esp", "esp32c3mini1"]);
  assert.deepEqual(comparison.moves.map((m) => [m.target, m.contact, m.prototype, m.production, m.state]), [
    ["DFRobot DFR0845", "T", "GPIO18", "GPIO4", "moved"],
    ["DFRobot DFR0845", "R", "GPIO19", "GPIO3", "moved"],
  ]);
  const proto = draft([{ id: "e", type: "esp", x: 0, y: 0 }, { id: "iso", type: "dfr0845", x: 900, y: 0 }, { id: "o", type: "sh1106", x: 900, y: 900 }], [["e:J3.11", "iso:T"], ["e:J1.4", "o:SDA"]]);
  const next = draft([U("esp32c3wroom02"), { id: "m", type: "dfr0845", x: 900, y: 0 }, { id: "i", type: "ina260", x: 900, y: 900 }], [["U1:3", "m:T"], ["U1:15", "i:SDA"]]);
  assert.deepEqual(production(next, undefined, proto).comparison.moves.map((m) => [m.contact, m.state]), [["SDA", "missing"], ["T", "same"], ["SDA", "added"]]);
});
test("Electrical rules cover the bare modules", () => {
  const codes = (d) => electrical(d).findings.map((f) => f.code);
  const reg = { id: "V", type: "ldo33", x: 0, y: 0, rating: { volts: 6, amps: 0.6 } };
  const five = { id: "S", type: "dc5", x: 0, y: 900 }, twelve = { id: "S", type: "dc12", x: 0, y: 900 };
  assert.ok(!codes(draft([U(), reg], [["V:VOUT", "U1:3"], ["V:GND", "U1:1"]])).includes("supply-range"));
  assert.ok(codes(draft([U(), five], [["S:+", "U1:3"]])).includes("supply-range"));
  assert.ok(codes(draft([U(), five], [["S:+", "U1:18"]])).includes("gpio-overvoltage"));
  assert.ok(codes(draft([U(), reg, twelve], [["S:+", "V:VIN"]])).includes("rating-exceeded"));
  assert.ok(codes(draft([U(), reg, five], [["S:+", "V:VOUT"]])).includes("rail-short"));
  assert.ok(codes(draft([U(), { id: "R", type: "smdResistor", x: 0, y: 0, ohms: 10000 }], [["U1:22", "R:1"], ["R:2", "U1:1"]])).includes("strap-low"));
  // USB data on IO18 and IO19 is what these pads are for, also behind a resistor.
  const usb = [U(), { id: "J", type: "usbC", x: 0, y: 0 }, { id: "R", type: "smdResistor", x: 0, y: 500, ohms: 22 }];
  assert.ok(!codes(draft(usb, [["U1:27", "J:D+"], ["U1:26", "R:1"], ["R:2", "J:D-"]])).includes("native-usb"));
  assert.ok(codes(draft([U(), { id: "m", type: "dfr0845", x: 0, y: 0 }], [["U1:26", "m:T"]])).includes("native-usb"));
  for (const [pad, raised] of [["4", true], ["5", false]])
    assert.equal(codes(draft([U(), reg], [["U1:" + pad, "V:EN"]])).includes("nc-pad"), raised);
});
test("Placeholders never pretend to be a selected part", () => {
  for (const type of ["ldo33", "usbC", "pcbTerminal", "smdFuse", "smdDiode", "smdTvs", "smdCapacitor", "smdResistor", "tactSwitch"]) {
    assert.match(catalog[type].size.ref, /not a selected part/, type);
    assert.equal(catalog[type].manufacturer, "Generic", type);
  }
  assert.deepEqual(typesWith("needs"), ["esp32c3mini1", "esp32c3wroom02"]);
  // Positions on a PCB keep the true proportions of all parts.
  assert.equal(new Set(registry.filter((p) => p.carrier === "pcb" || p.outline).map((p) => (p.model.size.at[2] / p.model.size.mm[0]).toFixed(3))).size, 1);
  const points = coords([U()]);
  assert.equal(points.get("U1:2")[1] - points.get("U1:1")[1], 16);
});
