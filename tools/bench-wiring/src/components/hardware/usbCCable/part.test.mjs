import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cableEnd, coords, extent } from "../../../layout.ts";
import { validate } from "../../../model.ts";
import { forStep } from "../../../stepLayout.ts";
import part from "./part.ts";

const flow = JSON.parse(readFileSync("fixtures/screw-terminal-flow.json"));
const diagram = (usb) => ({ ...structuredClone(flow), devices: [...flow.devices, usb] });
const usbOf = (d) => d.devices.find((x) => x.id === "usb");

test("Computer plug of a USB cable moves off the board without its contact", () => {
  const usb = { id: "usb", type: "usbCCable", x: 400, y: 300 };
  const { at } = part.farPlug;
  assert.deepEqual(cableEnd(usb), at);
  // The default end keeps the v1 drawing and box.
  assert.deepEqual(extent({ ...usb, cableEnd: at }), extent(usb));
  const moved = { ...usb, cableEnd: [at[0] - 600, at[1] + 40] };
  for (const rotation of [0, 90, 180, 270])
    assert.deepEqual([...coords([{ ...moved, rotation }])], [...coords([{ ...usb, rotation }])]);
  const home = extent(usb), far = extent(moved);
  assert.equal(far.x, home.x - 600);
  assert.equal(far.x + far.w, home.x + home.w);
  assert.equal(far.y + far.h, home.y + home.h + 40);
  assert.deepEqual(usbOf(validate(diagram(moved))).cableEnd, moved.cableEnd);
  for (const bad of [[1], "x", [1, null]]) assert.throws(() => validate(diagram({ ...usb, cableEnd: bad })));
  // A step can lay the cable elsewhere without touching the shared layout.
  const step = { title: "Move", instruction: "Move", expected: "Moved", stop: "Stop", leads: [], power: "off", layout: { devices: [{ id: "usb", cableEnd: [-700, 22] }] } };
  const stepped = validate({ ...diagram(usb), steps: [step] });
  assert.deepEqual(usbOf(forStep(stepped, stepped.steps[0])).cableEnd, [-700, 22]);
  assert.equal(usbOf(forStep(stepped)).cableEnd, undefined);
});

test("Only parts with a movable cable end take cableEnd", () => {
  validate(diagram({ id: "usb", type: "usbCToC", x: 0, y: 0, cableEnd: [1, 2] }));
  assert.throws(() => validate(diagram({ id: "usb", type: "usbExtension", x: 0, y: 0, cableEnd: [1, 2] })));
});
