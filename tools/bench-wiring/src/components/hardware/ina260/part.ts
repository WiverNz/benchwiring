import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// Header JP2 of the Adafruit board file: eight holes at 2.54 mm, the first 2.54 mm
// from the edge. Sixteen units per hole in the grid of the face.
const at = (n: number) => (16 * n) / 0.61;

export default definePart({
  type: "ina260",
  name: "Adafruit INA260 #4226",
  url: "https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts",
  grid: [236, 244],
  k: 0.61,
  terminals: [
    ["VCC", at(1), 226, "pad", "2.7-5.5 V", { range: [2.7, 5.5] }],
    ["GND", at(2), 226, "pad", "Return", ret("logic")],
    ["SDA", at(4), 226, "pad", "I²C data", { dir: "od" }],
    ["SCL", at(3), 226, "pad", "I²C clock", { dir: "od" }],
    ["VIN+", 92, 14, "screw", "Source", { group: "VIN+" }],
    ["VIN-", 144, 14, "screw", "Load", { group: "VIN-" }],
    ["Alert", at(5), 226, "pad", "Interrupt output", { dir: "od" }],
    ["VBus", at(6), 226, "pad", "Bus sense · check VB"],
    // The same two nets as the screw terminals.
    ["VIN+2", at(7), 226, "pad", "Source", { group: "VIN+", label: "VIN+" }],
    ["VIN-2", at(8), 226, "pad", "Load", { group: "VIN-", label: "VIN-" }],
  ],
  size: { mm: [22.9, 22.8], source: "verified", ref: "Adafruit INA260 pinout sheet" },
  about: {
    manufacturer: "Adafruit",
    model: "INA260 #4226",
    category: "sensor",
    level: "physical",
    supply: "2.7-5.5 V logic",
    limitations: "Use 3.3 V for ESP pull-ups. VIN± is the series path. Verify VBus jumper and current rating.",
  },
  caption: "Current and voltage monitor",
  // Only the header row fits a 2.54 mm board. The screw terminals face up.
  mount: { pins: (p) => p.y > 100, choose: true, manual: true, solderOnly: true },
  overview,
  through: [["VIN+", "VIN-"]],
  roles: { SCL: "I²C SCL", SDA: "I²C SDA", "VIN+": "Measured +", "VIN-": "Measured −" },
  artwork: {
    source: "[Adafruit pinout](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts), [board file](https://github.com/adafruit/Adafruit-INA260-PCB)",
    detail: "Terminal block and eight header holes. Header positions from the board file",
  },
  texts: {
    "Current and voltage monitor": ["Датчик тока и напряжения", "Strom- und Spannungsmessung", "Monitor de corriente y tensión"],
    "Load": ["Нагрузка", "Last", "Carga"],
    "Interrupt output": ["Выход прерывания", "Interruptausgang", "Salida de interrupción"],
    "Bus sense · check VB": ["Шина · проверьте VB", "Busmessung · VB prüfen", "Bus · comprueba VB"],
  },
});
