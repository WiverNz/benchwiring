import { definePart, pin } from "../shared/contract.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

// Wiring from table 3-11 of the specification. It gives no size of the plug
// housing that would apply to every cable, so the drawing is an estimate.
const specification = "https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf";

export default definePart({
  type: "usbCToC",
  name: "USB 2.0 C → USB-C",
  url: specification,
  box: [148, 44],
  pins: [pin("USB", 144, 22, "USB power + return", "USB", { volts: 5, source: true, usb: { form: "USB-C", end: "plug" } })],
  size: { mm: [38, 17], source: "estimated", ref: "Typical USB-C plug with overmold. Cable shortened", at: [-322, -30, 240, 105] },
  about: {
    manufacturer: "Generic",
    model: "USB 2.0 Type-C to Type-C",
    category: "cable",
    level: "functional",
    supply: "USB 5 V",
    limitations: "Whole cable to device. USB 2.0 data and 5 V. The host gives 5 V only to a board with 5.1 kΩ on its CC contacts. No higher USB Power Delivery voltage is modeled. Confirm data support. No individual USB pins.",
  },
  caption: "USB 2.0 C → USB-C",
  prefix: "usb",
  overview,
  roles: { USB: "USB" },
  feed: true,
  usbPower: true,
  // The computer plug. Its cable goes off the board with it. See shared/hostCable.tsx.
  farPlug: { at: [-90, 22] },
  ruled: true,
  descriptor: { fields: { usbPower: ["unknown", "on", "off"], usbData: ["data", "charge"] } },
  help: {
    topic: () => "USB",
    source: specification,
    texts: {
      USB: entry(0,
        "The USB-C plug supplies 5 V to the board and connects it to the computer. The other end is USB-C too. Use only one board power source.",
        "Штекер USB-C подаёт на плату 5 В и связывает её с компьютером. Второй конец тоже USB-C. Используйте один источник питания платы.",
        "Der USB-C-Stecker versorgt die Platine mit 5 V und verbindet sie mit dem Rechner. Auch das andere Ende ist USB-C. Nur eine Versorgungsquelle nutzen.",
        "El conector USB-C suministra 5 V a la placa y la conecta al ordenador. El otro extremo también es USB-C. Usa una sola fuente de alimentación."),
    },
  },
  artwork: {
    source: `[USB Type-C specification 2.0, section 3.4.2](${specification})`,
    detail: "Two USB-C plugs on a shortened cable. Housing outlines are illustrative",
  },
});
