import { empty } from "./src/model.ts";
import { checked } from "./fixtures/check.mjs";

// Keep the socket grid in the same world location across all three views.
export function clearanceFixture(type = "bb830") {
  const spark = type === "prt12615";
  const placement =
    type === "bb830"
      ? { x: 0, y: 360, rotation: 180, reversedMarkings: true }
      : { x: 8, y: spark ? 355 : 353 };
  return checked({
    ...empty({ en: "Antenna clearance test", ru: "Тест зоны антенны" }),
    devices: [
      { id: "board", type, ...placement },
      { id: "esp", type: "esp", x: 101, y: 316, rotation: 90, mount: "board" },
      {
        id: "R1",
        type: "resistor",
        x: 540,
        y: 500,
        mount: "board",
        ohms: 4700,
        leadHoles: spark ? ["h33", "h37"] : ["h31", "h27"],
      },
    ],
    wires: [
      {
        id: "jumper",
        kind: "circuit",
        from: spark ? "board:j11" : "board:j53",
        to: spark ? "board:j33" : "board:j31",
        color: "#29b783",
        evidence: "observed",
        via: [
          [184, 680],
          [544, 680],
        ],
      },
    ],
  });
}

export function usbFixture() {
  const d = clearanceFixture();
  d.devices.push({ id: "cable", type: "usb", x: -180, y: 504, usbPower: "off" });
  d.wires.push({
    id: "plug", kind: "lead", from: "cable:USB", to: "esp:USB",
    color: "#94a3b8", evidence: "observed",
  });
  return checked(d);
}
