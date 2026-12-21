import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "usb3",
  mpn: ["CAB-14724"],
  name: "USB 3.0 A → Micro-B",
  url: "https://www.sparkfun.com/usb-3-0-micro-b-cable-1m.html",
  note: "Wide USB 3.0 Micro-B only.",
  grid: [500, 112],
  terminals: [
    ["A", 10, 56, "port", "USB-A plug", { group: "cable", usb: { form: "USB-A", end: "plug" } }],
    ["MicroB3", 488, 56, "port", "Wide Micro-B", { group: "cable" }],
  ],
  size: { mm: [38, 17], source: "estimated", ref: "Typical USB-A plug with overmold. Cable shortened", at: [0, 3, 240, 105] },
  about: {
    manufacturer: "SparkFun",
    model: "CAB-14724",
    category: "cable",
    level: "functional",
    supply: "Passive cable",
    limitations: "Wide USB 3.0 Micro-B. Incompatible with DevKitM-1 Micro-B socket.",
  },
  caption: "USB 3.0 A → Micro-B",
  overview,
  feed: true,
  artwork: {
    source: "[SparkFun CAB-14724](https://www.sparkfun.com/usb-3-0-micro-b-cable-1m.html)",
    detail: "Blue USB-A tongue and two-part wide Micro-B",
  },
  texts: {
    "Wide USB 3.0 Micro-B only.": ["Только широкий USB 3.0 Micro-B.", "Nur breiter USB 3.0 Micro-B.", "Solo USB 3.0 Micro-B ancho."],
    "Wide Micro-B": ["Широкий Micro-B", "Breiter Micro-B", "Micro-B ancho"],
  },
});
