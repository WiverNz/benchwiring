import test from "node:test";
import assert from "node:assert/strict";
import { emptyState } from "../../../current.ts";
import { analyze, validate } from "../../../model.ts";
import { electrical } from "../../../electrical.ts";
import { checked } from "../../../../fixtures/check.mjs";

const diagram = (devices, links) => ({
  ...emptyState(), kind: "walkthrough",
  devices: devices.map((x, i) => ({ x: i * 700, y: 0, ...x })),
  wires: links.map(([from, to], i) => ({ id: "w" + i, kind: "circuit", from, to, color: "#222222" })),
});
const ups = { id: "ups", type: "dfr0528" }, cell = { id: "cell", type: "rechargeableBattery" }, mcu = { id: "mcu", type: "esp" };
const codes = (d) => electrical(d).findings.map((f) => f.code);

test("DFR0528 gives 5 V on header pins 2 and 4 as one source and takes a LiPo cell on its PH2.0 socket", () => {
  const d = diagram([ups, cell, mcu], [["cell:+", "ups:BAT+"], ["cell:-", "ups:BAT-"], ["ups:P2", "mcu:J1.13"], ["ups:P4", "mcu:J1.14"], ["ups:P6", "mcu:J1.15"]]);
  const { net, warnings } = analyze(d);
  assert.equal(net("ups:P2"), net("ups:P4"));
  assert.equal(net("cell:+"), net("ups:PAD+"));
  assert.doesNotMatch(warnings.join("\n"), /Multiple power sources/);
  for (const code of ["connector-fit", "multiple-sources", "rail-short"]) assert.ok(!codes(d).includes(code), code);
});

test("DFR0528 answers at 0x10 and clashes with another part at that address", () => {
  const light = { id: "lux", type: "veml7700", headers: true };
  const d = diagram([ups, mcu, light], [["ups:SDA", "mcu:J3.9"], ["ups:SCL", "mcu:J3.8"], ["lux:SDA", "mcu:J3.9"], ["lux:SCL", "mcu:J3.8"], ["ups:P6", "mcu:J1.1"], ["lux:GND", "mcu:J1.1"]]);
  assert.ok(codes(d).includes("address-conflict"));
});

test("The battery socket takes only a 2.0 mm JST plug, not a Dupont lead", () => {
  const d = diagram([ups, mcu], [["ups:BAT+", "mcu:J1.13"]]);
  assert.ok(codes(d).includes("connector-fit"));
});

test("A rechargeable battery records its label facts, each optional and within limits", () => {
  const facts = { capacity: 5000, energy: 18.5, chargeAmps: 2, dischargeAmps: 2, protection: "documented", polarity: "checked" };
  for (const variant of [undefined, facts, { capacity: 5000 }]) {
    const d = diagram([{ ...cell, ...(variant && { variant }) }], []);
    assert.ok(checked(d));
    assert.ok(validate(d));
  }
  for (const wrong of [{ capacity: 10 }, { protection: "yes" }, { cells: 0 }, { chemistry: "lead" }, { connector: "usb" }, { profile: "X1" }, { brand: "x" }])
    assert.throws(() => checked(diagram([{ ...cell, variant: wrong }], [])), { status: 422 }, JSON.stringify(wrong));
});

const bank = (variant) => ({ ...cell, variant });
const plugged = [["cell:+", "ups:BAT+"], ["cell:-", "ups:BAT-"]];
const find = (d, code) => electrical(d).findings.filter((f) => f.code === code);

test("The LaskaKit profile gives documented facts, recorded values win and voltages follow the chemistry", async () => {
  const { specs } = await import("../rechargeableBattery/part.ts");
  const p = specs({ profile: "LA123067" });
  assert.deepEqual([p.capacity.value, p.chargeVolts.value, p.cutoffVolts.value, p.dischargeAmps.value, p.capacity.basis], [5000, 4.2, 3, 2, "profile"]);
  assert.deepEqual([specs({ profile: "LA123067", dischargeAmps: 1 }).dischargeAmps.value, specs({ profile: "LA123067", dischargeAmps: 1 }).dischargeAmps.basis], [1, "recorded"]);
  const typical = specs({ chemistry: "lifepo4", cells: 4 });
  assert.deepEqual([typical.nominalVolts.value, typical.chargeVolts.value, typical.chargeVolts.basis], [12.8, 14.6, "typical"]);
  assert.equal(specs({ chemistry: "lipo" }).chargeVolts, undefined);
});

test("On the LaskaKit cell the 5 V output gives 1080 mA, and the power budget uses that", () => {
  const ok = diagram([ups, bank({ profile: "LA123067", polarity: "checked" })], plugged);
  const [limit] = find(ok, "battery-discharge");
  assert.match(typeof limit.message === "string" ? limit.message : limit.message.en, /^ups:P2 \(1080 mA of 2000 mA\)/);
  assert.deepEqual(electrical(ok).findings.filter((f) => f.severity === "error"), []);
  // Two loads of 780 mA fit the 2 A rating, but not what the cell allows.
  const lamps = [{ id: "l1", type: "cop20fs" }, { id: "l2", type: "cop20fs" }];
  const loaded = (variant) => diagram([ups, bank(variant), ...lamps], [...plugged, ["ups:P2", "l1:center"], ["ups:P2", "l2:center"], ["ups:P6", "l1:sleeve"], ["ups:P6", "l2:sleeve"]]);
  assert.equal(find(loaded({ profile: "LA123067" }), "power-budget").length, 1);
  assert.equal(find(loaded({ profile: "LA123067", dischargeAmps: 10 }), "power-budget").length, 0);
});

test("A battery connector of another form does not fit the PH2.0 socket, and the drawing follows the recorded size", async () => {
  const { model } = await import("../../../model.ts");
  const xh = diagram([ups, bank({ profile: "LA123067", connector: "jst-xh" })], plugged);
  assert.ok(find(xh, "connector-fit").length);
  const leads = diagram([ups, bank({ profile: "LA123067", connector: "leads" })], plugged);
  assert.ok(find(leads, "connector-fit").length);
  assert.equal(find(diagram([ups, bank({ profile: "LA123067" })], plugged), "connector-fit").length, 0);
  const big = model(bank({ profile: "LA123067" })), small = model(bank({ lengthMm: 30, widthMm: 20 }));
  assert.deepEqual([big.pins.map((p) => p.id), small.pins.map((p) => p.id)], [["+", "-"], ["+", "-"]]);
  assert.ok(big.w > small.w && big.h > small.h);
  assert.equal(model(bank({ chemistry: "lifepo4", cells: 4 })).pins[0].volts, 12.8);
});
