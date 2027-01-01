import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, validate } from "./model.ts";
import { electrical } from "./electrical.ts";
import { cableKit } from "./cable.ts";
import { contacts, seatCable } from "./layout.ts";
import { headerEnds, housingEnds, seatHousing } from "./housing.ts";
import { preparation } from "./preparation.ts";

// DFR0457 with its supplied 3-pin cable, the housing on a 3-pin header.
function bench() {
  const d = {
    version: 2, kind: "procedure", title: { en: "Cable" }, verification: { en: "Test" }, power: "off", warnings: [],
    devices: [
      { id: "SW1", type: "dfr0457", x: 0, y: 0, rotation: 180 },
      { id: "HDR", type: "pinHeader", ways: 3, x: 500, y: 0 },
    ],
    wires: [],
    steps: [{ id: "s", title: { en: "S" }, instruction: { en: "S" }, expected: { en: "-" }, stop: { en: "-" }, power: "off", leads: [] }],
  };
  const plug = seatCable({ id: "C", type: "gravityCable3", x: 0, y: 0 }, d.devices[0]);
  const kit = cableKit(d, plug);
  d.devices.push(...kit.devices);
  d.wires.push(...kit.wires);
  return d;
}

test("The 3-pin Gravity plug seats in the DFR0457 by position", () => {
  const d = validate(bench());
  const c = d.devices.find((x) => x.id === "C");
  assert.deepEqual([...contacts(c, d.devices[0]).entries()], [["C:1", "SW1:control"], ["C:2", "SW1:signalVCC"], ["C:3", "SW1:signalGND"]]);
  const { net } = analyze(d);
  assert.equal(net("C:green"), net("SW1:control"));
  assert.equal(net("C:black"), net("SW1:signalGND"));
  assert.notEqual(net("C:red"), net("C:black"));
  // The kit puts the three ends side by side, as one housing.
  assert.equal(housingEnds(d.devices, d.wires, c).ok, true);
  assert.equal(d.devices.filter((x) => x.type === "loose").length, 3);
});

test("The housing goes onto a header in one action and keeps the plug order", () => {
  const d = bench();
  assert.deepEqual(headerEnds(d.devices[1]), ["HDR:1b", "HDR:2b", "HDR:3b"]);
  const r = seatHousing(d, "C", "HDR", 0);
  assert.equal(r.spare.length, 3);
  const seated = validate({ ...d, wires: r.wires, devices: d.devices.filter((x) => !r.spare.includes(x.id)) });
  const { net, warnings } = analyze(seated);
  assert.equal(net("HDR:1a"), net("SW1:control"));
  assert.equal(net("HDR:2a"), net("SW1:signalVCC"));
  assert.equal(net("HDR:3a"), net("SW1:signalGND"));
  assert.doesNotMatch(warnings.join(), /housing/);
  // Turned round, position 1 meets the last pin.
  const turned = seatHousing(d, "C", "HDR", 0, true);
  const other = analyze(validate({ ...d, wires: turned.wires, devices: d.devices.filter((x) => !turned.spare.includes(x.id)) }));
  assert.equal(other.net("HDR:3a"), other.net("SW1:control"));
  assert.equal(other.net("HDR:1a"), other.net("SW1:signalGND"));
  // The housing never shares a pin with another wire and needs three pins.
  assert.match(seatHousing({ ...d, wires: [...d.wires, { id: "x", kind: "circuit", color: "#000000", from: "HDR:2b", to: "SW1:GND" }] }, "C", "HDR", 0), /already holds/);
  assert.match(seatHousing(d, "C", "HDR", 1), /too few pins/);
});

test("Ends of one housing on pins that are not side by side are an error", () => {
  const d = bench();
  const r = seatHousing(d, "C", "HDR", 0);
  const split = { ...d, devices: [...d.devices, { id: "H2", type: "pinHeader", ways: 3, x: 900, y: 0 }], wires: r.wires.map((w) => (w.to === "HDR:2b" ? { ...w, to: "H2:2b" } : w)) };
  const f = electrical(validate(split)).findings.find((f) => f.code === "housing-split");
  assert.equal(f?.severity, "error");
  assert.deepEqual(f.contacts.sort(), ["H2:2b", "HDR:1b", "HDR:3b"]);
  assert.ok(!electrical(validate({ ...d, wires: r.wires })).findings.some((f) => f.code === "housing-split"));
});

test("Preparation lists one cable, no jumpers, and the real header length", () => {
  const d = bench();
  const r = seatHousing(d, "C", "HDR", 0);
  const rows = preparation(validate({ ...d, wires: r.wires, devices: d.devices.filter((x) => !r.spare.includes(x.id)) }));
  assert.deepEqual(rows.filter((x) => x.type === "gravityCable3").map((x) => x.ids), [["C"]]);
  assert.ok(!rows.some((x) => x.title === "Jumper wire"));
  const header = rows.find((x) => x.type === "pinHeader");
  assert.equal(header.title, "Male header, 2.54 mm");
  assert.equal(header.details, "1×3");
});
