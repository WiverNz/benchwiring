import { definePart, pin } from "../shared/contract.ts";
import { microUsb } from "../shared/help.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "usb",
  mpn: ["102-1092-BL-00100", "102-1492-BL-F0100", "83901"],
  open: [
    "Each number is another cable: two from CNC Tech and 83901 from Delock.",
  ],
  name: "USB 2.0 A → Micro-B",
  box: [148, 44],
  pins: [pin("USB", 144, 22, "USB power + return", "USB", { volts: 5, source: true, usb: { form: "Micro-B", end: "plug" } })],
  size: { mm: [38, 17], source: "estimated", ref: "Typical USB-A plug with overmold. Cable shortened", at: [-322, -30, 240, 105] },
  about: {
    manufacturer: "CNC Tech / Delock",
    model: "USB 2.0 A to Micro-B",
    category: "cable",
    level: "functional",
    supply: "USB 5 V",
    limitations: "Whole cable to device. Confirm data support. No individual USB pins.",
  },
  caption: "USB 2.0 A → Micro-B",
  overview,
  roles: { USB: "USB" },
  texts: {
    "USB power + return": ["Питание USB и общий провод", "USB-Versorgung und Rückleiter", "Alimentación USB y retorno"],
  },
  feed: true,
  usbPower: true,
  ruled: true,
  descriptor: { fields: { usbPower: ["unknown", "on", "off"], usbData: ["data", "charge"] } },
  help: {
    topic: () => "USB",
    source: "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html",
    texts: { USB: microUsb },
  },
});
