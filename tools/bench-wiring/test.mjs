import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyze, validate, importFile } from "./src/model.ts";
const d = validate(JSON.parse(readFileSync("diagrams/gpio5-boot-check.json")));
test("walkthrough and malformed references", () => {
  for (const s of d.steps) assert.deepEqual(analyze(d, s).warnings, []);
  assert.throws(() =>
    validate({ ...d, steps: [{ ...d.steps[0], leads: ["missing"] }] }),
  );
  assert.throws(() =>
    validate({ ...d, wires: [{ ...d.wires[0], to: "esp:missing" }] }),
  );
  assert.match(
    analyze(d, { ...d.steps[0], power: "on" }).warnings.join(),
    /Disconnect power/,
  );
});
test("breadboard paths and protective earth", () => {
  const x = {
    ...d,
    devices: [...d.devices, { id: "bb", type: "bb830", x: 0, y: 0 }],
    wires: [],
  };
  const connect = (from, to) => x.wires.push({ from, to });
  connect("esp:J1.13", "bb:a2");
  connect("bb:e2", "esp:J3.10");
  const { net, warnings } = analyze(x);
  assert.notEqual(net("bb:e2"), net("bb:f2"));
  assert.equal(net("bb:T+1"), net("bb:T+50"));
  assert.notEqual(net("bb:T+1"), net("bb:B+1"));
  assert.match(warnings.join(), /Overvoltage/);
  connect("P1:clip", "esp:J1.3");
  assert.match(analyze(x).warnings.join(), /ground clip/);
});
test("Wokwi preserves unknown endpoints", () => {
  const x = importFile({
    parts: [
      { type: "board-esp32-c3-devkitm-1", id: "board" },
      { type: "other", id: "obj" },
    ],
    connections: [["board:5", "obj:X", "red"]],
  });
  assert.equal(x.wires[0].from, "board:J3.10");
  assert.equal(x.wires[0].to, "obj:X");
  assert.ok(analyze(x).warnings.length);
});
test("isolation, powered meter, shorts and source conflicts", () => {
  const x = {
    ...d,
    devices: [
      ...d.devices,
      ...["dc5", "dfr0845"].map((type) => ({ type, id: type, x: 0, y: 0 })),
    ],
    wires: [],
  };
  function link(from, to) {
    x.wires.push({ from, to });
  }
  link("esp:J1.1", "dfr0845:GND");
  link("esp:J1.2", "esp:J1.1");
  link("pc:USB", "esp:USB");
  link("dc5:+", "esp:J1.13");
  link("DMM:10A", "esp:J1.13");
  link("DMM:COM", "esp:J1.1");
  const issues = analyze(x).warnings.join();
  for (const r of [
    /isolation/,
    /Short/,
    /one ESP32 power input/,
    /Current input across rails/,
  ])
    assert.match(issues, r);
});
