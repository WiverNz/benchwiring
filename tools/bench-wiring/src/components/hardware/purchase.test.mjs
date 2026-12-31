import test from "node:test";
import assert from "node:assert/strict";
import { checked } from "../../../fixtures/check.mjs";
import { asDrawn, electrical } from "../../electrical.ts";
import { catalog } from "../../catalog.ts";
import { conductor } from "../../cable.ts";
import { contacts, footprint, position, seatCable } from "../../layout.ts";
import { analyze, empty, endpoint, importFile, model } from "../../model.ts";
import { seatAt, withWays } from "../../solder.ts";
import { settingText } from "../../values.ts";
import { partOf, registry } from "./registry.ts";

// Parts of the Rhizo Edge order: sensors, lighting, barrel connectors, terminals.
const added = ["sen0641", "sht45", "veml7700", "sen0368", "terminal254", "cop20fs", "com20", "dcPlug", "dcJack", "dcPlugScrew", "lampClamp", "lampPole", "poleElbow", "lampClip"];
const draft = (devices, wires = [], more = {}) =>
  checked({ ...empty({ en: "Test", ru: "Тест" }), devices: devices.map((x, i) => ({ x: i * 1500, y: 0, ...x })), wires: wires.map(([from, to, extra], i) => ({ id: "w" + i, kind: "circuit", color: "#d73b3b", from, to, ...extra })), ...more });
const net = (d) => analyze(asDrawn(d)).net;
const codes = (d) => electrical(d).findings.map((f) => f.code);

test("Ordered parts are registered once with maker, sources and unique contacts", () => {
  for (const type of [...added, "ina260", "dfr0457", "sen0454", "prt12615", "permaProtoFull", "socketStrip", "pinHeader", "rp2350w", "esp32c6firebeetle", "esp32c6devkitlipo", "esp32c6xiao"])
    assert.equal(registry.filter((p) => p.type === type).length, 1, type);
  for (const type of ["sen0641", "sht45", "veml7700", "sen0368", "terminal254", "cop20fs", "com20"]) {
    assert.match(catalog[type].url, /^https:/);
    assert.notEqual(partOf(type).about.manufacturer, "Generic");
    assert.ok(partOf(type).artwork.source.includes("https://"), type);
  }
});
test("Contacts of the ordered parts stay inside the part and turn with it", () => {
  for (const type of added) {
    const m = catalog[type];
    for (const p of m.pins) assert.ok(p.x >= 0 && p.x <= m.w && p.y >= 0 && p.y <= m.h, type + ":" + p.id);
    for (const rotation of [0, 90, 180, 270]) {
      const x = { id: "x", type, x: 100, y: 200, rotation };
      const spots = m.pins.map((p) => position(x, p));
      m.pins.forEach((p, i) => m.pins.slice(0, i).forEach((q, j) => {
        const [a, b] = [spots[i], spots[j]];
        assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - Math.hypot(p.x - q.x, p.y - q.y)) < 1e-6, type);
      }));
    }
  }
});
test("Two of each part with their settings survive saving", () => {
  const d = draft([
    ...added.flatMap((type) => [1, 2].map((n) => ({ id: type + "-" + n, type, rotation: n === 2 ? 90 : 0 }))),
    { id: "p1", type: "ina260", address: 0x41 }, { id: "p2", type: "ina260", address: 0x44 },
    { id: "par", type: "sen0641", address: 7, baud: 9600, cableEnd: [800, 300] },
    { id: "lamp", type: "cop20fs", polarity: "center-positive" }, { id: "J4", type: "terminal254", ways: 4 },
  ], [["p1:SDA", "p2:SDA", { gauge: { awg: 22, core: "solid" } }]]);
  assert.deepEqual(importFile(JSON.parse(JSON.stringify(d))), d);
  assert.equal(settingText(d.devices.find((x) => x.id === "par"), "en"), "#7 · 9600 Bd");
  assert.equal(settingText(d.devices.find((x) => x.id === "p1"), "en"), "0x41");
});
test("Settings are refused where they mean nothing", () => {
  for (const x of [
    { type: "ina260", address: 0x42 }, { type: "sht45", address: 0x45 }, { type: "sen0641", address: 0 }, { type: "sen0641", address: 255 },
    { type: "sen0641", baud: 19200 }, { type: "ina260", baud: 9600 }, { type: "resistor", address: 1 }, { type: "dc12", polarity: "center-positive" },
    { type: "terminal254", ways: 1 }, { type: "terminal254", ways: 5 },
  ]) assert.throws(() => draft([{ id: "x", ...x }]), undefined, JSON.stringify(x));
  const two = [{ id: "a", type: "ina260" }, { id: "b", type: "ina260" }];
  for (const gauge of [{ awg: 22 }, { awg: 4, core: "solid" }, { awg: 22, core: "gold" }]) assert.throws(() => draft(two, [["a:SDA", "b:SDA", { gauge }]]));
});
test("Both STEMMA QT connectors and the header are the same nets", () => {
  for (const type of ["sht45", "veml7700"]) {
    const n = net(draft([{ id: "s", type }]));
    for (const id of ["VIN", "GND", "SCL", "SDA"]) assert.equal(new Set([id, "QT1." + id, "QT2." + id].map((k) => n("s:" + k))).size, 1, type + id);
    assert.equal(new Set(["VIN", "3Vo", "GND", "SCL", "SDA"].map((k) => n("s:" + k))).size, 5);
  }
  const chain = draft([{ id: "a", type: "sht45" }, { id: "b", type: "veml7700" }], ["GND", "VIN", "SDA", "SCL"].map((k) => ["a:QT2." + k, "b:QT1." + k]));
  assert.ok(!codes(chain).some((c) => ["connector-fit", "address-conflict", "address-unknown"].includes(c)));
  assert.ok(codes(draft([{ id: "a", type: "sht45" }, { id: "b", type: "sht45" }], ["SDA", "SCL"].map((k) => ["a:" + k, "b:" + k]))).includes("address-conflict"));
});
test("A sensor board with soldered pins stands in both kinds of boards", () => {
  for (const type of ["bb830", "prt12615", "permaProtoFull"]) {
    const board = { id: "b", type, x: 0, y: 0 };
    const hole = model(board).pins.find((p) => /^[a-j]20$/i.test(p.id)).id;
    const s = seatAt({ id: "s", type: "sht45", x: 0, y: 0, headers: true }, board, hole);
    assert.equal(contacts(s, board).size, 5, type);
    assert.equal(new Set(["VIN", "3Vo", "GND", "SCL", "SDA"].map((k) => net(draft([board, s]))("s:" + k))).size, 5);
  }
});
test("The measured path of an INA260 is neither a wire nor joined to ground", () => {
  const n = net(draft([{ id: "i", type: "ina260" }]));
  assert.equal(new Set(["VIN+", "VIN-", "GND", "VCC", "VBus", "Alert"].map((k) => n("i:" + k))).size, 6);
});
test("DFR0457 keeps control and load ground apart and leaves its VCC open", () => {
  const n = net(draft([{ id: "p", type: "dfr0457" }]));
  assert.equal(new Set(["VIN", "GND", "VOUT", "control", "signalVCC", "signalGND"].map((k) => n("p:" + k))).size, 6);
  const wired = (ground) => codes(draft([{ id: "esp", type: "esp" }, { id: "p", type: "dfr0457" }], [["esp:J3.10", "p:control"], ["esp:J1.1", "p:" + ground]]));
  assert.ok(!wired("signalGND").includes("control-reference"));
  assert.ok(wired("GND").includes("control-reference"));
});
test("SEN0454 has separate supply and relay contacts", () => {
  const n = net(draft([{ id: "l", type: "sen0454" }]));
  assert.equal(new Set(["V+", "GND", "COM", "NO", "NC"].map((k) => n("l:" + k))).size, 5);
});
test("SEN0368 takes the Gravity cable and warns about a 3.3 V input", () => {
  const s = { id: "s", type: "sen0368", x: 0, y: 0 };
  const cable = seatCable({ id: "c", type: "gravityCable", x: 0, y: 0 }, s);
  const d = draft([s, cable]);
  assert.equal(contacts(cable, s).size, 4);
  for (const [color, pin] of [["green", "IO2"], ["blue", "IO1"], ["black", "GND"], ["red", "VIN"]]) assert.equal(net(d)("c:" + color), net(d)("s:" + pin));
  // Without a drawn supply the lowest documented one is 5 V.
  const io = (extra = []) => codes(draft([{ id: "esp", type: "esp" }, { id: "s", type: "sen0368" }, { id: "R", type: "resistor", ohms: 10000 }], extra));
  assert.ok(io([["s:IO2", "esp:J3.10"]]).includes("signal-level"));
  assert.ok(!io([["s:IO2", "R:1"], ["R:2", "esp:J3.10"]]).includes("signal-level"));
});
test("SEN0641 brings its own conductors and shares a bus with SEN0601", () => {
  const colors = { VCC: "#8a5630", GND: "#161c27", A: "#f2cf2c", B: "#2b6fd6" };
  for (const [pin, color] of Object.entries(colors)) assert.equal(conductor([{ id: "p", type: "sen0641" }], "p:" + pin), color);
  const parts = (one, two) => [{ id: "iso", type: "dfr0845" }, { id: "soil", type: "sen0601", ...one }, { id: "par", type: "sen0641", ...two }];
  const wires = ["soil", "par"].flatMap((s) => [["iso:12V", s + ":VCC"], ["iso:GND", s + ":GND"], ["iso:A", s + ":A"], ["iso:B", s + ":B"]]);
  const set = codes(draft(parts({ address: 1, baud: 9600 }, { address: 2, baud: 9600 }), wires));
  assert.deepEqual(set.filter((c) => /^(address|baud|bus|supply|sensor)/.test(c)), []);
  const open = codes(draft(parts(), wires));
  assert.ok(open.includes("address-unknown") && open.includes("baud-unknown"));
});
test("Terminal ways stay apart and each joins its pin and its wire", () => {
  const board = { id: "PB", type: "permaProtoFull", x: 0, y: 0 };
  for (const ways of [2, 3, 4]) {
    const x = { id: "J", type: "terminal254", x: 0, y: 0, ...(ways > 2 && { ways }) };
    assert.equal(footprint(x).length, ways);
    const m = model(x);
    assert.ok(Math.abs(m.size.mm[0] - (0.4 + ways * 2.54)) < 1e-6);
    const n = net(draft([x]));
    for (let i = 1; i <= ways; i++) assert.equal(n(`J:${i}a`), n(`J:${i}b`));
    assert.equal(new Set(m.pins.map((p) => n(endpoint(x, p)))).size, ways);
    const seat = seatAt(x, board, "e10");
    assert.equal(contacts(seat, board).size, ways);
    const d = draft([board, seat]);
    assert.equal(withWays(d, d.devices[1], 5), undefined);
    assert.equal(withWays(d, d.devices[1], 1), undefined);
  }
  assert.throws(() => draft([{ id: "b", type: "bb830", x: 0, y: 0 }, { id: "J", type: "terminal254", x: 0, y: 0, mount: "b" }]));
});
test("Barrel poles stay named center and sleeve until somebody records the polarity", () => {
  const chain = (polarity) => draft(
    [{ id: "psu", type: "com20", ...(polarity && { polarity }) }, { id: "j", type: "dcJackScrew" }, { id: "p", type: "dcPlugScrew" }, { id: "lamp", type: "cop20fs", ...(polarity && { polarity }) }],
    [["psu:plug", "j:jack"], ["j:+", "p:center"], ["j:-", "p:sleeve"], ["p:plug", "lamp:jack"]]);
  const n = net(chain());
  assert.equal(n("psu:center"), n("lamp:center"));
  assert.equal(n("psu:sleeve"), n("lamp:sleeve"));
  assert.notEqual(n("psu:center"), n("psu:sleeve"));
  for (const id of ["center", "sleeve"]) assert.equal(catalog.com20.pins.find((p) => p.id === id).volts, undefined);
  for (const polarity of ["center-positive", "center-negative"]) assert.ok(!codes(chain(polarity)).some((c) => ["rail-short", "supply-range"].includes(c)));
  const crossed = chain("center-positive");
  crossed.devices[3].polarity = "center-negative";
  assert.ok(codes(crossed).includes("rail-short"));
  assert.ok(codes(draft([{ id: "psu", type: "com20" }, { id: "lamp", type: "cop20fs" }], [["psu:plug", "lamp:center"]])).includes("barrel-mismatch"));
});
test("Lamp stand parts have no contacts", () => {
  for (const type of ["lampClamp", "lampPole", "poleElbow", "lampClip"]) assert.deepEqual([catalog[type].pins.length, partOf(type).about.level], [0, "mechanical"]);
});
