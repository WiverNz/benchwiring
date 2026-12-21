import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "usbExtension",
  mpn: ["83881", "83883"],
  name: "USB-A extension",
  note: "Verify cable type and rating.",
  grid: [590, 112],
  terminals: [
    ["A", 10, 56, "port", "USB-A plug", { group: "cable", usb: { form: "USB-A", end: "plug" } }],
    ["socket", 580, 56, "port", "USB-A socket", { group: "cable" }],
  ],
  size: { mm: [38, 17], source: "estimated", ref: "Typical USB-A plug with overmold. Cable shortened", at: [0, 3, 240, 105] },
  about: {
    manufacturer: "Delock",
    model: "83881 / 83883",
    category: "cable",
    level: "functional",
    supply: "Passive extension",
    limitations: "A male to A female. No separate supply or pin breakout.",
  },
  caption: "USB-A extension",
  overview,
  feed: true,
  texts: {
    "USB-A extension": ["Удлинитель USB-A", "USB-A-Verlängerung", "Extensión USB-A"],
    "Verify cable type and rating.": ["Сверьте тип кабеля и допустимую нагрузку.", "Kabeltyp und Belastbarkeit prüfen.", "Comprueba el tipo y la capacidad del cable."],
    "USB-A socket": ["Гнездо USB-A", "USB-A-Buchse", "Toma USB-A"],
  },
});
