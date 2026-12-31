import test from "node:test";
import assert from "node:assert/strict";
import { emptyState } from "../../../current.ts";
import { analyze, validate } from "../../../model.ts";
import { checked } from "../../../../fixtures/check.mjs";

const bank = (variant) => ({ id: "bank", type: "powerBank", x: 0, y: 0, ...(variant && { variant }) });
const diagram = (devices, wires = []) => ({ ...emptyState(), kind: "temporary", devices, wires });
const wire = (id, from, to) => ({ id, kind: "circuit", from, to, color: "#222222" });

test("A power bank port feeds a USB-C breakout, and a second source on it is an error", () => {
  const devices = [bank(), { id: "brk", type: "usbCBreakout", x: 800, y: 0 }];
  const one = analyze(diagram(devices, [wire("c", "bank:C1", "brk:USB")]));
  assert.doesNotMatch(one.warnings.join("\n"), /Multiple power sources/);
  const two = analyze(diagram([...devices, { id: "cab", type: "usbCToC", x: 800, y: 300, usbPower: "on" }], [wire("c", "bank:C1", "brk:USB"), wire("d", "cab:USB", "brk:USB")]));
  assert.match(two.warnings.join("\n"), /Multiple power sources/);
});

test("Power bank facts are typed numbers within limits, and every one may stay unknown", () => {
  const facts = { capacity: 10000, cellVolts: 3.7, energy: 37, portWatts: 45, totalWatts: 15, inputWatts: 27, cutoffMilliamps: 40, passThrough: "unsupported" };
  for (const d of [diagram([bank()]), diagram([bank(facts)]), diagram([bank({ energy: 37 })])]) {
    assert.ok(checked(d));
    assert.ok(validate(d));
  }
  for (const wrong of [{ capacity: "10000" }, { capacity: 50 }, { energy: 501 }, { cellVolts: 3.8 }, { passThrough: "yes" }, { brand: "x" }]) {
    assert.throws(() => checked(diagram([bank(wrong)])), { status: 422 }, JSON.stringify(wrong));
    assert.throws(() => validate(diagram([bank(wrong)])), undefined, JSON.stringify(wrong));
  }
});
