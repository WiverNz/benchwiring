import test from "node:test";
import assert from "node:assert/strict";
import { colorBands, bandCount, inSeries, series } from "../shared/colorCode.ts";
import { emptyState } from "../../../current.ts";
import { validate, analyze, model } from "../../../model.ts";
import { checked } from "../../../../fixtures/check.mjs";
import { valueText } from "../../../values.ts";

test("Resistor colour bands follow IEC 60062", () => {
  const code = (...a) => colorBands(...a).join(" ");
  // R1 of the bench state and R10K of the P4390 check: 10 kΩ, no tolerance recorded.
  assert.equal(code(10000), "brown black orange gold");
  assert.equal(code(10000, 4, 5), "brown black orange gold");
  assert.equal(code(10000, 5, 1), "brown black black red brown");
  assert.equal(code(4700, 4, 10), "yellow violet red silver");
  assert.equal(code(220, 4, 20), "red red brown");
  assert.equal(code(0.47, 4, 5), "yellow violet silver gold");
  assert.equal(code(1e6, 4, 5), "brown black green gold");
  assert.equal(code(4990, 5, 1), "yellow white white brown brown");
  // Three figures need five bands; a value the recorded bands cannot show draws none.
  assert.equal(bandCount(4990), 5);
  assert.equal(code(4990, 4, 1), "");
  assert.equal(code(12.5, 4, 5), "");
  assert.equal(code(undefined), "");
  assert.deepEqual([series.E12.figures.length, series.E24.figures.length, series.E48.figures.length, series.E96.figures.length], [12, 24, 48, 96]);
  assert.ok(inSeries(4700, "E12") && !inSeries(5100, "E12") && inSeries(5100, "E24") && inSeries(4990, "E96"));
});
test("A part family stores its chosen variant", () => {
  const at = (props, type = "resistor") => ({ ...emptyState(), kind: "temporary", devices: [{ id: "X1", type, x: 0, y: 0, ...(type === "resistor" && { ohms: 10000 }), ...props }], wires: [] });
  for (const [type, variant] of [["resistor", { tolerance: 5 }], ["resistor", { tolerance: 1, bands: 5 }], ["resistor", { bands: 4 }], ["battery", { size: "AAA" }], ["battery", {}]]) {
    validate(at({ variant }, type));
    checked(at({ variant }, type));
  }
  for (const [type, variant] of [["resistor", { tolerance: 3 }], ["resistor", { bands: 6 }], ["resistor", { size: "AA" }], ["battery", { size: "D" }], ["smdResistor", { tolerance: 5 }]]) {
    assert.throws(() => validate(at({ variant }, type)), undefined, type + JSON.stringify(variant));
    assert.throws(() => checked(at({ variant }, type)), { status: 422 }, type + JSON.stringify(variant));
  }
  assert.equal(valueText({ id: "R1", type: "resistor", x: 0, y: 0, ohms: 4700, variant: { tolerance: 5 } }, "en"), "4.7 kΩ ±5 %");
  assert.equal(valueText({ id: "R1", type: "resistor", x: 0, y: 0, ohms: 4700 }, "en"), "4.7 kΩ");
});
