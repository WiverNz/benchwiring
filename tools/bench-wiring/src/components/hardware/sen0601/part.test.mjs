import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { conductor, crimped, fixedEnd, ownConductor } from "../../../cable.ts";
import { bodyBox, cableEnd, coords, turn, worldBox } from "../../../layout.ts";
import { wiringKey } from "../../../measurements.ts";
import { analyze, validate } from "../../../model.ts";
import { forStep } from "../../../stepLayout.ts";
import { hasDupontEnds } from "../../../wireMove.ts";
import part from "./part.ts";

test("Sensor cable moves its four conductors and keeps v1 wiring", () => {
  const flow = JSON.parse(readFileSync("fixtures/screw-terminal-flow.json"));
  const soil = flow.devices.find((x) => x.id === "soil");
  const { tail, conductors } = part.tail;
  assert.deepEqual(Object.keys(conductors), part.model.pins.map((p) => p.id));
  assert.deepEqual(cableEnd(soil), tail);
  assert.equal(cableEnd({ type: "fit0737" }), undefined);
  // The default end gives the v1 contacts. Any other moves all four alike.
  for (const rotation of [0, 90, 180, 270]) {
    const at = (end) => coords([{ ...soil, rotation, cableEnd: end }]);
    const home = at(undefined);
    assert.deepEqual([...at(tail)], [...home]);
    const [dx, dy] = turn(40, -25, rotation);
    for (const [k, [x, y]] of at([tail[0] + 40, tail[1] - 25])) {
      assert.ok(Math.hypot(x - home.get(k)[0] - dx, y - home.get(k)[1] - dy) < 1e-6, k);
    }
  }
  const moved = structuredClone(flow);
  moved.devices.find((x) => x.id === "soil").cableEnd = [340, 43];
  assert.deepEqual(validate(structuredClone(moved)).devices, moved.devices);
  const joined = (d) => { const { net } = analyze(d); return flow.wires.map((w) => net(w.from) === net(w.to)); };
  assert.deepEqual(joined(moved), joined(flow));
  assert.equal(wiringKey(moved), wiringKey(flow));
  // A step can lay the cable elsewhere without touching the shared layout.
  const step = { title: "Move", instruction: "Move", expected: "Moved", stop: "Stop", leads: [], power: "off", layout: { devices: [{ id: "soil", cableEnd: [340, 43] }] } };
  const stepped = validate({ ...structuredClone(flow), steps: [step] });
  assert.deepEqual(forStep(stepped, stepped.steps[0]).devices.find((x) => x.id === "soil").cableEnd, [340, 43]);
  assert.equal(forStep(stepped).devices.find((x) => x.id === "soil").cableEnd, undefined);
  const box = worldBox(moved.devices.find((x) => x.id === "soil"));
  assert.ok(bodyBox(soil).r < box.r);
  for (const bad of [[1], "x", [1, null]])
    assert.throws(() => validate({ ...flow, devices: flow.devices.map((x) => (x.id === "soil" ? { ...x, cableEnd: bad } : x)) }));
  assert.throws(() => validate({ ...flow, devices: flow.devices.map((x) => (x.id === "splice" ? { ...x, cableEnd: [1, 2] } : x)) }));
});
test("A sensor conductor is one bare wire, while test leads still reach it", () => {
  const flow = JSON.parse(readFileSync("fixtures/screw-terminal-flow.json"));
  const yellow = flow.wires.find((w) => w.id === "yellow");
  const used = { devices: flow.devices, wires: flow.wires };
  const free = { devices: flow.devices, wires: flow.wires.filter((w) => w !== yellow) };
  assert.equal(conductor(flow.devices, "soil:A"), "#f2cf2c");
  assert.equal(conductor(flow.devices, "dongle:A"), undefined);
  assert.equal(ownConductor(flow.devices, yellow), true);
  assert.equal(ownConductor(flow.devices, flow.wires.find((w) => w.id === "busA")), false);
  assert.equal(hasDupontEnds(flow.devices, yellow), false);
  assert.equal(fixedEnd(flow.devices, yellow, "soil:A"), true);
  assert.equal(fixedEnd(flow.devices, yellow, "splice:2a"), false);
  assert.equal(crimped(used, "soil:A"), true);
  assert.equal(crimped(used, "soil:A", "lead"), false);
  assert.equal(crimped(free, "soil:A"), false);
  // Existing files with several wires on one contact remain valid.
  validate({ ...flow, wires: [...flow.wires, { ...yellow, id: "second", to: "dongle:5V" }] });
});
