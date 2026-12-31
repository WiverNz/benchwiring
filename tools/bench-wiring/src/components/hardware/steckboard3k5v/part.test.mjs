import assert from "node:assert/strict";
import test from "node:test";
import { checked } from "../../../../fixtures/check.mjs";
import { analyze, empty, importFile } from "../../../model.ts";
import { contacts, footprint, oledSeat, position, snap } from "../../../layout.ts";
import part from "./part.ts";

const board = { type: part.type, id: "board", x: 0, y: 0 };
const blank = empty({ en: "Bench", ru: "Стенд" });
const pins = part.model.pins;

test("3K5V keeps all 384 five-contact strips, ten rails and four posts independent", () => {
  assert.equal(new Set(pins.map(p => [p.x, p.y].join())).size, 2424);
  for (const splitRails of [false, true]) {
    const { net } = analyze({ ...blank, devices: [{ ...board, splitRails }] });
    const groups = new Set();
    function check(ids) {
      const nets = new Set(ids.map(id => net("board:" + id)));
      assert.equal(nets.size, 1, ids.join());
      const [group] = nets;
      assert.ok(group && !groups.has(group), ids[0]);
      groups.add(group);
    }
    for (const section of "LMR")
      for (let n = 1; n <= 64; n++)
        for (const bank of ["abcde", "fghij"]) check([...bank].map(c => c + section + n));
    for (let i = 1; i <= 5; i++)
      for (const sign of "+-") {
        const ids = Array.from({ length: 50 }, (_, j) => "D" + i + sign + (j + 1));
        if (splitRails) check(ids.splice(25));
        check(ids);
      }
    for (const id of ["Va", "Vb", "Vc", "GND"]) check([id]);
  }
});

test("3K5V seats headers in every section and reopens a wired diagram with lead holes", () => {
  for (const rotation of [0, 90, 180, 270]) {
    const b = { ...board, rotation };
    for (const s of "LMR") {
      const oled = oledSeat({ type: "sh1106", id: "display", x: 0, y: 0 }, b, "a" + s + 64);
      assert.deepEqual([...contacts(oled, b).values()], [64,63,62,61].map(n => "board:a" + s + n));
      const esp = { id: "mcu", type: "esp", x: 0, y: 0, rotation };
      const [u,v] = position(esp, footprint(esp)[0]);
      const [x,y] = position(b, pins.find(p => p.id === "b" + s + 30));
      const mounted = snap({ ...esp, x: x-u, y: y-v }, [b]);
      assert.equal(mounted.mount, b.id);
      assert.equal(contacts(mounted, b).size, footprint(esp).length);
    }
  }
  const diagram = { ...blank, devices: [board,
    { type: "resistor", id: "R", x: 0, y: 0, mount: "board", leadHoles: ["aL64", "D4-50"] }],
    wires: ["Va D5+1", "D5+50 eL64"].map((ends, i) => {
      const [from, to] = ends.split(" ").map(h => "board:" + h);
      return { id: "w" + i, from, to, kind: "circuit", color: "#cc3333" };
    }) };
  const reopened = importFile(JSON.parse(JSON.stringify(diagram)));
  checked(reopened);
  assert.deepEqual(reopened, diagram);
  const { net } = analyze(reopened);
  assert.equal(net("board:Va"), net("R:1"));
  assert.equal(net("board:D4-1"), net("R:2"));
  assert.notEqual(net("R:1"), net("R:2"));
});
