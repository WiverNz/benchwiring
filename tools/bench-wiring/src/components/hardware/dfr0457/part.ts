import { definePart, dfrobot, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wiki = from(dfrobot("dfr0457"));

export default definePart({
  type: "dfr0457",
  mpn: ["DFR0457"],
  interfaces: [
    { name: "PWM", pins: ["control"], note: "Switches the load up to 1 kHz.", source: "https://wiki.dfrobot.com/dfr0457/docs/18202" },
  ],
  open: [
    "Order of the three Gravity contacts against the D mark and the cable colors.",
  ],
  name: "DFRobot DFR0457",
  url: dfrobot("dfr0457"),
  grid: [300, 222],
  k: 0.923,
  terminals: [
    ["VIN", 14, 56, "screw", "5-36 V", { range: [5, 36] }],
    ["GND", 14, 111, "screw", "Return", ret("load")],
    ["VOUT", 14, 166, "screw", "Switched load", { dir: "supply" }],
    // Gravity connector. The board schematic V1.0 leaves its VCC open.
    ["control", 286, 93, "port", "3.3-10 V", { dir: "in" }],
    ["signalVCC", 286, 111, "port", "Not connected on the board", { label: "VCC" }],
    ["signalGND", 286, 129, "port", "Control return", { ...ret("logic"), label: "GND" }],
  ],
  size: { mm: [44, 32], source: "verified", ref: "DFRobot wiki" },
  ports: [
    { name: "Load terminals", pins: ["VIN", "GND", "VOUT"], contacts: wiki(3) },
    { name: "Gravity connector", pins: ["control", "signalVCC", "signalGND"], contacts: wiki(3), kind: wiki("PH2.0") },
  ],
  about: {
    manufacturer: "DFRobot",
    model: "DFR0457",
    category: "actuator",
    level: "partial",
    supply: "5-36 V VIN, 3.3-10 V control",
    limitations: "High-side P-channel MOSFET: it switches VIN to VOUT, GND of the load runs through. The control input drives an optocoupler, so control GND and load GND are separate on the board. The controller GND goes to the Gravity connector, not to the load terminal. High switches on. PWM up to 1 kHz. Up to 20 A by the maker, heat sink above 10 A. No freewheel diode on the board, inductive loads need one. Check PH2.0-3P orientation, default off, fuse, wire and connector ratings for peak current. Not the pump driver.",
  },
  caption: "MOSFET switch",
  overview,
  through: [["VIN", "VOUT"], ["control", "VOUT"]],
  roles: { VIN: "Load supply", VOUT: "Switched output", control: "Switch control" },
  ruled: true,
  driver: { input: "control", supply: "VIN", ground: "GND", reference: "signalGND", checkPath: true },
  // The Gravity connector by position, for its supplied 3-pin cable.
  socket: ["control", "signalVCC", "signalGND"],
  socketKind: "Gravity 3-pin",
  artwork: {
    source: "[DFRobot wiki](https://wiki.dfrobot.com/dfr0457/), [pinout, schematic V1.0 and drawing](https://wiki.dfrobot.com/dfr0457/docs/18202), [V1.0 circuit PDF](https://dfimg.dfrobot.com/wiki/17549/DFR0457_mosfet-power-control-module_schematics_V1.0.pdf)",
    detail: "Three-way barrier block, optocoupler, MOSFET and Gravity connector. The order of its contacts follows the D mark",
  },
  texts: {
    "Control return": ["Общий провод управления", "Rückleiter der Steuerung", "Retorno de control"],
    "Load terminals": ["Клеммы нагрузки", "Lastklemmen", "Bornes de carga"],
    "MOSFET switch": ["Ключ MOSFET", "MOSFET-Schalter", "Interruptor MOSFET"],
    "Switched load": ["Коммутируемая нагрузка", "Geschaltete Last", "Carga conmutada"],
  },
});
