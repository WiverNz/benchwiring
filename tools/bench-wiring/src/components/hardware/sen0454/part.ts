import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "sen0454",
  name: "DFRobot SEN0454",
  url: "https://www.dfrobot.com/product-2316.html",
  note: "Verify relay isolation before wiring.",
  grid: [490, 300],
  terminals: [
    ["V+", 480, 60, "lead", "Red · 7-18 V", { domain: "leak", range: [7, 18] }],
    ["GND", 480, 105, "lead", "Black · return", ret("leak")],
    ["COM", 480, 150, "lead", "Blue", { domain: "relay" }],
    ["NO", 480, 195, "lead", "Green", { domain: "relay" }],
    ["NC", 480, 240, "lead", "Yellow", { domain: "relay" }],
  ],
  size: { mm: [47, 47], source: "verified", ref: "DFRobot product page", at: [0, 2, 296, 296] },
  about: {
    manufacturer: "DFRobot",
    model: "SEN0454",
    category: "sensor",
    level: "functional",
    supply: "7-18 V DC",
    limitations: "Verify dry contacts before logic use. No relay switching modeled.",
  },
  caption: "Leak sensor",
  overview,
  through: [["COM", "NO"], ["COM", "NC"]],
  artwork: {
    source: "[DFRobot product page](https://www.dfrobot.com/product-2316.html)",
    detail: "47 mm housing, two sensing pins, five stripped conductors. Distributor listings give other relay colors",
  },
  texts: {
    "Verify relay isolation before wiring.": ["Перед монтажом проверьте изоляцию реле.", "Vor der Verdrahtung Relaistrennung prüfen.", "Verifica el aislamiento del relé antes de conectar."],
    "Leak sensor": ["Датчик протечки", "Lecksensor", "Sensor de fugas"],
    "Red · 7-18 V": ["Красный · 7-18 V", "Rot · 7-18 V", "Rojo · 7-18 V"],
    "Blue": ["Синий", "Blau", "Azul"],
    "Green": ["Зелёный", "Grün", "Verde"],
    "Yellow": ["Жёлтый", "Gelb", "Amarillo"],
  },
});
