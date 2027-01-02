import { definePart, from, pin } from "../shared/contract.ts";
import { esp32c3Interfaces, esp32c3Pins } from "../shared/esp32c3.ts";
import { help } from "./help.ts";
import { overview } from "./overview.ts";

const headers = [
  "GND 3V3 3V3 IO2 IO3 GND RST GND IO0 IO1 IO10 GND 5V 5V GND",
  "GND TX RX GND IO9 IO8 GND IO7 IO6 IO5 IO4 GND IO18 IO19 GND",
];
// Photo-based clearance envelope in unscaled ESP coordinates, not a dimensioned part drawing.
export const espClearance = {
  bodyStart: 25,
  bodyEnd: 392,
  // Keep the catalog field for v1 readers. The socket alone leaves E59 free.
  keepouts: [] as { x: number; y: number }[],
  usbNeck: { x: 84, y: 395, w: 78, h: 17 },
  // Center the grip on the USB port. The bench cable leaves the sockets
  // beside the center two rows accessible on both sides.
  usbGrip: { x: 75, y: 412, w: 96, h: 100 },
  antenna: { x: 59, y: -35, w: 128, h: 60 },
};
const pins = headers.flatMap((row, i) =>
  row.split(" ").map((label, j) => {
    const volts = ({ GND: 0, "3V3": 3.3, "5V": 5 } as Record<string, number>)[
      label
    ];
    const gpio = label === "TX" ? 21 : label === "RX" ? 20 : label.slice(2);
    const fn: Record<string, string> = {
      21: "UART0 TX",
      20: "UART0 RX",
      2: "strap",
      8: "strap / RGB",
      9: "strap / BOOT",
      18: "USB D−",
      19: "USB D+",
      5: "ADC2 / MTDI",
    };
    return pin(
      "J" + (i ? 3 : 1) + "." + (j + 1),
      i ? 231 : 15,
      42 + j * 24,
      volts !== undefined
        ? volts
          ? volts + " V rail"
          : "Logic GND"
        : label === "RST"
          ? "Reset / EN"
          : "GPIO" + gpio + " · 3.3 V " + (fn[gpio] || "I/O"),
      label,
      {
        ...(volts === undefined && label !== "RST" && { gpio: Number(gpio) }),
        group: volts === undefined ? undefined : label,
        volts,
        domain: "logic",
        ...(volts === undefined && { dir: label === "RST" ? "in" : "io" }),
      },
    );
  }),
);
pins.push(
  pin("USB", 123, 394, "Micro-B · 5 V USB input", "USB", {
    usb: { form: "Micro-B", end: "port" },
    volts: 5,
    domain: "logic",
  }),
);
const kitGuide = from("https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html");

export default definePart({
  type: "esp",
  mpn: ["ESP32-C3-DevKitM-1-N4X"],
  interfaces: esp32c3Interfaces,
  name: "ESP32-C3-DevKitM-1-N4X",
  url: "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html",
  box: [246, 420],
  pins,
  size: { mm: [25.4, 38.91], source: "verified", ref: "Espressif dimension drawing V1", at: [0, 25, 246, 367] },
  ports: [
    { name: "Header J1", pins: ["J1.1", "J1.15"], contacts: kitGuide(15) },
    { name: "Header J3", pins: ["J3.1", "J3.15"], contacts: kitGuide(15) },
  ],
  about: {
    manufacturer: "Espressif",
    model: "ESP32-C3-DevKitM-1-N4X",
    category: "controller",
    level: "physical",
    supply: "3.3 V logic. USB, 5V or 3V3 supply.",
    limitations: "Use one input. Check strap pins. GPIO5 reserved for pump control.",
  },
  caption: "Wi-Fi / BLE controller",
  overview,
  texts: {
    "Wi-Fi / BLE controller": ["Контроллер Wi-Fi / BLE", "Wi-Fi / BLE-Controller", "Controlador Wi-Fi / BLE"],
    "Reset / EN": ["Сброс / EN", "Reset / EN", "Reinicio / EN"],
    "Micro-B · 5 V USB input": ["Micro-B · вход USB 5 V", "Micro-B · 5 V USB-Eingang", "Micro-B · entrada USB de 5 V"],
    "Header J1": ["Разъём J1", "Leiste J1", "Conector J1"],
    "Header J3": ["Разъём J3", "Leiste J3", "Conector J3"],
  },
  help,
  scale: 2 / 3,
  mount: { pins: (p) => p.id !== "USB", choose: true, across: { rows: /^[bi]/, reach: 26 } },
  shade(x, y, plugged, bodies) {
    const c = espClearance;
    const inside = (r: typeof c.antenna) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    if (inside(c.antenna)) return "antenna";
    if (x > 0 && x < 246 && y >= c.bodyStart && y < c.bodyEnd) return "pcb";
    if (c.keepouts.some((p) => Math.hypot(x - p.x, y - p.y) < 8)) return "margin";
    if (!plugged.length) return;
    // A cable that gives its plug body replaces the grip from the board edge on.
    const body = bodies?.USB?.mm;
    if (!body) return inside(c.usbNeck) || inside(c.usbGrip) ? "usb" : undefined;
    const k = 246 / 25.4, mid = c.usbGrip.x + c.usbGrip.w / 2;
    if (inside({ x: mid - (body[0] * k) / 2, y: c.bodyEnd, w: body[0] * k, h: body[1] * k })) return "usb";
  },
  descriptor: { placement: { clearance: espClearance } },
  mcu: { usb: ["USB"], supplies: ["J1.2", "J1.13"], ...esp32c3Pins, buttons: ["RST", "BOOT"] },
  signalOnly: true,
  ruled: true,
});
