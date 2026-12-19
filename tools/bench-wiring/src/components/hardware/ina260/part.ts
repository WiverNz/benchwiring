import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "ina260",
  name: "Adafruit INA260 #4226",
  url: "https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts",
  grid: [236, 244],
  k: 0.61,
  terminals: [
    ["VCC", 24, 226, "pad", "2.7–5.5 V", { range: [2.7, 5.5] }],
    ["GND", 51, 226, "pad", "Return", ret("logic")],
    ["SDA", 105, 226, "pad", "I²C data", { dir: "od" }],
    ["SCL", 78, 226, "pad", "I²C clock", { dir: "od" }],
    ["VIN+", 92, 14, "screw", "Source"],
    ["VIN-", 144, 14, "screw", "Load"],
    ["Alert", 132, 226, "pad", "Interrupt output", { dir: "od" }],
    ["VBus", 159, 226, "pad", "Bus sense · check VB"],
  ],
  size: { mm: [22.9, 22.8], source: "verified", ref: "Adafruit INA260 pinout sheet" },
  about: {
    manufacturer: "Adafruit",
    model: "INA260 #4226",
    category: "sensor",
    level: "physical",
    supply: "2.7–5.5 V logic",
    limitations: "Use 3.3 V for ESP pull-ups. VIN± is the series path. Verify VBus jumper and current rating.",
  },
  caption: "Current and voltage monitor",
  overview,
  through: [["VIN+", "VIN-"]],
  roles: { SCL: "I²C SCL", SDA: "I²C SDA", "VIN+": "Measured +", "VIN-": "Measured −" },
  artwork: {
    source: "[Adafruit pinout](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts)",
    detail: "Terminal block and eight header holes. The header duplicates of Vin+ and Vin- are drawn only",
  },
  texts: {
    "Current and voltage monitor": ["Датчик тока и напряжения", "Strom- und Spannungsmessung", "Monitor de corriente y tensión"],
    "Load": ["Нагрузка", "Last", "Carga"],
    "Interrupt output": ["Выход прерывания", "Interruptausgang", "Salida de interrupción"],
    "Bus sense · check VB": ["Шина · проверьте VB", "Busmessung · VB prüfen", "Bus · comprueba VB"],
  },
});
