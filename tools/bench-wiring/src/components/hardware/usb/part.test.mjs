import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { espObstructions, extent, plugBodies, reservedHoles } from "../../../layout.ts";
import part from "./part.ts";

const flow = JSON.parse(readFileSync("fixtures/gpio5-boot-check.json"));
const usbHoles = (d) => [...espObstructions(d.devices, d.wires)].filter(([, why]) => why === "usb").map(([k]) => k);
const rows = (holes) => new Set(holes.map((k) => k.split(":")[1].slice(1))).size;

test("A plugged Delock 83901 covers the holes under its molded plug", () => {
  const esp = flow.devices.find((x) => x.id === "esp");
  assert.deepEqual(plugBodies(esp, flow.wires, flow.devices), { USB: part.plugBody });
  const measured = usbHoles(flow);
  // The same cable without a measured body keeps the board's own envelope.
  const plain = structuredClone(flow);
  plain.devices.find((x) => x.id === "pc").type = "usb3";
  const envelope = usbHoles(plain);
  assert.ok(envelope.every((k) => measured.includes(k)));
  // 32 mm from the board edge are 12 or 13 breadboard rows.
  assert.ok(rows(measured) >= 12 && rows(measured) <= 13, String(rows(measured)));
  assert.ok(rows(envelope) < rows(measured));
  const taken = reservedHoles(flow.devices, "", flow.wires);
  assert.ok(measured.every((k) => taken.has(k)));
  // Unplugged, nothing is covered.
  assert.deepEqual(usbHoles({ ...flow, wires: flow.wires.filter((w) => w.from !== "pc:USB" && w.to !== "pc:USB") }), []);
});

test("The computer plug starts past the measured strain relief", () => {
  const [u] = part.farPlug.at;
  assert.ok(u < 112 - part.plugBody.mm[1] * (16 / 2.54));
  const [l, , w] = part.model.size.at;
  assert.ok(l + w <= u + 10);
  assert.ok(extent({ id: "pc", type: "usb", x: 0, y: 0 }).x <= l);
});
