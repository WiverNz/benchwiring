import { definePart, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// Header JP2 of the Adafruit board file: eight holes at 2.54 mm, the first 2.54 mm
// from the edge. Sixteen units per hole in the grid of the face.
const at = (n: number) => (16 * n) / 0.61;

const board = from("https://github.com/adafruit/Adafruit-INA260-PCB");
const ti = from("https://www.ti.com/lit/ds/symlink/ina260.pdf");

export default definePart({
  type: "ina260",
  mpn: ["4226"],
  modes: [
    { name: "High side", how: "Supply to VIN+, load to VIN-. Jumper VB stays closed.", source: "https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts" },
    { name: "Low side", how: "Cut jumper VB and wire VBus to the load supply. Load return to VIN+, supply return to VIN-.", source: "https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts" },
  ],
  open: [
    "Limits of the screw terminal, the board copper and the temperature are not published. Only the limits of the chip are known.",
  ],
  examples: [
    {
      title: { en: "INA260 on I²C", ru: "INA260 на шине I²C" },
      parts: { mcu: { type: "esp" }, sensor: { type: "ina260" } },
      links: [
        ["mcu:J1.2", "sensor:VCC"], ["mcu:J1.1", "sensor:GND"], ["mcu:J3.9", "sensor:SDA"], ["mcu:J3.8", "sensor:SCL"],
      ],
      notes: [
        { en: "GPIO6 is SDA and GPIO7 is SCL. Firmware may use other free GPIOs.", ru: "GPIO6 - SDA, GPIO7 - SCL. В прошивке можно выбрать другие свободные GPIO." },
        { en: "Logic side only. The measured load goes through VIN+ and VIN-.", ru: "Только логическая часть. Измеряемая нагрузка идёт через VIN+ и VIN-." },
      ],
    },
  ],
  name: "Adafruit INA260 #4226",
  url: "https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts",
  grid: [236, 244],
  k: 0.61,
  terminals: [
    ["VCC", at(1), 226, "pad", "2.7-5.5 V", { range: [2.7, 5.5], domain: "logic" }],
    ["GND", at(2), 226, "pad", "Return", ret("logic")],
    ["SDA", at(4), 226, "pad", "I²C data", { dir: "od", follows: "VCC" }],
    ["SCL", at(3), 226, "pad", "I²C clock", { dir: "od", follows: "VCC" }],
    ["VIN+", 92, 14, "screw", "Source", { group: "VIN+" }],
    ["VIN-", 144, 14, "screw", "Load", { group: "VIN-" }],
    ["Alert", at(5), 226, "pad", "Interrupt output", { dir: "od" }],
    ["VBus", at(6), 226, "pad", "Bus sense · check VB"],
    // The same two nets as the screw terminals.
    ["VIN+2", at(7), 226, "pad", "Source", { group: "VIN+", label: "VIN+" }],
    ["VIN-2", at(8), 226, "pad", "Load", { group: "VIN-", label: "VIN-" }],
  ],
  ports: [
    { name: "Measured path", pins: ["VIN+", "VIN-"], maxVolts: ti(36), maxAmps: ti(15) },
    { name: "Header holes", pins: ["VCC", "VIN-2"], contacts: board(8), pitchMm: board(2.54) },
  ],
  size: { mm: [22.9, 22.8], source: "verified", ref: "Adafruit INA260 pinout sheet" },
  about: {
    manufacturer: "Adafruit",
    model: "INA260 #4226",
    category: "sensor",
    level: "physical",
    supply: "2.7-5.5 V logic",
    limitations: "Use 3.3 V for ESP pull-ups, 10 kΩ on SDA and SCL. Alert has no pull-up on the board. VIN+ and VIN- are the series path through a 2 mΩ shunt, not a wire and not joined to GND. High side: supply to VIN+, load to VIN-. Low side: cut jumper VB, wire VBus to the load supply, load return to VIN+, supply return to VIN-. Address 0x40, bridge A0 for 0x41, A1 for 0x44, both for 0x45. Reserve 0x44 for SHT45. Check wire and fuse ratings and the shared voltage reference before power. The chip allows 0-36 V and 15 A. Terminal block, board copper and heat can allow less and no separate limit is published. No STEMMA QT connectors.",
  },
  caption: "Current and voltage monitor",
  // Only the header row fits a 2.54 mm board. The screw terminals face up.
  mount: { pins: (p) => p.y > 100, choose: true, manual: true, solderOnly: true },
  overview,
  through: [["VIN+", "VIN-"]],
  i2c: { addresses: [0x40, 0x41, 0x44, 0x45], source: "https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts", pullups: board(10000) },
  // Jumper VB joins VBus to VIN+ until somebody cuts it. Another net on VBus
  // would meet the measured supply there.
  review({ key, others, report }) {
    const path = [...others("VIN+"), ...others("VIN+2")].map((e) => e.key);
    if (others("VBus").some((e) => !path.includes(e.key)))
      report("factory-jumper", key("VBus") + " · Jumper VB joins VBus to VIN+ from the factory. Cut it before VBus gets another connection.", ["VBus"]);
  },
  roles: { SCL: "I²C SCL", SDA: "I²C SDA", "VIN+": "Measured +", "VIN-": "Measured −" },
  artwork: {
    source: "[Adafruit pinout](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts), [schematic and PCB](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/downloads), [board file](https://github.com/adafruit/Adafruit-INA260-PCB)",
    detail: "Terminal block and eight header holes. Header positions from the board file",
  },
  texts: {
    "Measured path": ["Измеряемая цепь", "Messpfad", "Circuito medido"],
    "Header holes": ["Отверстия под штыри", "Stiftleistenlöcher", "Orificios para pines"],
    "Current and voltage monitor": ["Датчик тока и напряжения", "Strom- und Spannungsmessung", "Monitor de corriente y tensión"],
    "Load": ["Нагрузка", "Last", "Carga"],
    "Interrupt output": ["Выход прерывания", "Interruptausgang", "Salida de interrupción"],
    "Bus sense · check VB": ["Шина · проверьте VB", "Busmessung · VB prüfen", "Bus · comprueba VB"],
  },
});
