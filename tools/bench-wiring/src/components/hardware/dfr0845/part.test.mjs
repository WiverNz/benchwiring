import test from "node:test";
import assert from "node:assert/strict";
import { emptyState } from "../../../current.ts";
import { analyze } from "../../../model.ts";

test("DFR0845 rails follow the V1.0 schematic", () => {
  const one = (wires, extra = []) => analyze({
    ...emptyState(), kind: "temporary",
    devices: [{ id: "iso", type: "dfr0845", x: 0, y: 0 }, { id: "dc", type: "dc12", x: 500, y: 0 }, ...extra],
    wires: wires.map(([from, to], i) => ({ id: "w" + i, from, to, color: "#ffffff", kind: "circuit" })),
  });
  const { net } = one([]);
  assert.equal(net("iso:IN+"), net("iso:12V"));
  assert.equal(net("iso:IN-"), net("iso:GND"));
  assert.notEqual(net("iso:-"), net("iso:GND"));
  assert.equal(new Set(["T", "R", "-", "+", "A", "B", "12V", "GND"].map((p) => net("iso:" + p))).size, 8);
  const feed = [["dc:+", "iso:IN+"], ["dc:-", "iso:IN-"]];
  assert.doesNotMatch(one(feed).warnings.join(), /Multiple|Short|isolation/);
  assert.match(one([...feed, ["dc2:+", "iso:12V"]], [{ id: "dc2", type: "dc12", x: 0, y: 500 }]).warnings.join(), /Multiple power sources/);
  assert.match(one([["iso:-", "iso:IN-"]]).warnings.join(), /bypasses RS485 isolation/);
});
