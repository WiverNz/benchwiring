import test from "node:test";
import assert from "node:assert/strict";
import { devices } from "../../../../schema.mjs";
import { technical, translate } from "../../../i18n.ts";

test("Boards named after their chip keep product number, IC and saved type apart", () => {
  for (const [type, maker, model, ic, pins] of [
    ["bq25185", "Adafruit", "#6091", "TI BQ25185", ["DCIN", "BATT", "LOAD", "GND", "USB", "BATT-", "LOAD-"]],
    ["tps63070", "SparkFun", "COM-15208", "TI TPS63070", ["IN", "OUT", "GND", "EN", "PG", "GND2"]],
  ]) {
    const d = devices[type];
    assert.deepEqual([d.manufacturer, d.model, d.ic], [maker, model, ic]);
    assert.equal(d.name, maker + " " + model + " · " + (type === "bq25185" ? type : "TPS63070"));
    // Saved diagrams refer to the type and the contacts.
    assert.deepEqual(d.pins.map((p) => p.id).slice(0, pins.length), pins);
    // Neither output may claim a voltage the drawing does not know.
    assert.equal(d.pins.find((p) => ["LOAD", "OUT"].includes(p.id)).volts, undefined);
    for (const lang of ["ru", "de", "es"]) {
      assert.notEqual(technical(d.note, lang), d.note);
      assert.notEqual(translate(d.description, lang), d.description);
    }
  }
  assert.match(devices.bq25185.note, /LOAD is not a regulated 3\.3 V output/);
  assert.match(devices.bq25185.limitations, /not a regulated 3\.3 V/);
  assert.match(devices.tps63070.note, /^Regulated 3\.3 V/);
  assert.match(devices.tps63070.limitations, /Regulates VOUT to 3\.3 V/);
  assert.equal(Object.values(devices).filter((d) => d.ic).length, 12);
});
