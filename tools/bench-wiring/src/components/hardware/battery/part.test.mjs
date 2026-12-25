import test from "node:test";
import assert from "node:assert/strict";
import { emptyState } from "../../../current.ts";
import { analyze, model } from "../../../model.ts";

test("A battery cell supplies 1.5 V between + and -, AA unless the size says AAA", () => {
  const one = (variant) => ({ id: "B1", type: "battery", x: 0, y: 0, ...(variant && { variant }) });
  const [aa, aaa] = [model(one()), model(one({ size: "AAA" }))];
  assert.deepEqual([aa.w, aa.h, aaa.w, aaa.h], [338, 101, 300, 76]);
  assert.deepEqual(aa.pins.map((p) => [p.id, p.volts]), aaa.pins.map((p) => [p.id, p.volts]));
  assert.deepEqual(aa.pins.map((p) => [p.id, p.volts]), [["+", 1.5], ["-", 0]]);
  assert.ok(analyze({ ...emptyState(), kind: "temporary", devices: [one({ size: "AAA" })], wires: [] }).net);
});
