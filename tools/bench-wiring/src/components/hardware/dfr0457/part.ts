import { definePart, dfrobot, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "dfr0457",
  name: "DFRobot DFR0457",
  url: dfrobot("dfr0457"),
  grid: [300, 222],
  k: 0.923,
  terminals: [
    ["VIN", 14, 56, "screw", "5–36 V", { range: [5, 36] }],
    ["GND", 14, 111, "screw", "Return", ret("load")],
    ["VOUT", 14, 166, "screw", "Switched load", { dir: "supply" }],
    ["control", 286, 111, "port", "3.3–10 V", { dir: "in" }],
  ],
  size: { mm: [44, 32], source: "verified", ref: "DFRobot wiki" },
  about: {
    manufacturer: "DFRobot",
    model: "DFR0457",
    category: "actuator",
    level: "partial",
    supply: "5–36 V VIN, 3.3–10 V control",
    limitations: "Separate switched load. Gravity control is logical only. Check return and protection. Not the pump driver.",
  },
  caption: "MOSFET switch",
  overview,
  through: [["VIN", "VOUT"], ["control", "VOUT"]],
  roles: { VIN: "Load supply", VOUT: "Switched output", control: "Switch control" },
  ruled: true,
  driver: { input: "control", supply: "VIN", ground: "GND", checkPath: true },
  artwork: {
    source: "[DFRobot wiki](https://wiki.dfrobot.com/dfr0457/)",
    detail: "Three-way barrier block and Gravity connector",
  },
  texts: {
    "MOSFET switch": ["Ключ MOSFET", "MOSFET-Schalter", "Interruptor MOSFET"],
    "Switched load": ["Коммутируемая нагрузка", "Geschaltete Last", "Carga conmutada"],
  },
});
