import { from } from "../shared/contract.ts";
import { defineDevBoard, devBoardHelp, esp32c6Functions, esp32c6Pins, type HeaderPin } from "../shared/devBoard.ts";
import { overview } from "./overview.ts";

// Pin order and header names from the DFR1075 schematics V1.0 and V1.1, which
// agree. Positions from the dimension drawing V1.1.0: outline and pitch are
// stated there, the 22.86 mm between the rows is measured in the drawing.
const wiki = "https://wiki.dfrobot.com/dfr1075/";
const files = "https://dfimg.dfrobot.com/wiki/20576/DFR1075_firebeetle-esp32-c6-microcontroller_";
const schematic = from(files + "schematics_v1.zip");
const row = (header: string, pins: [label: string, kind: HeaderPin[2]][]) => pins.map(([label, kind], i): HeaderPin => [header + "." + (i + 1), label, kind]);

export default defineDevBoard({
  type: "esp32c6firebeetle",
  name: "DFRobot FireBeetle 2 ESP32-C6",
  url: wiki,
  mm: [25.4, 60],
  ref: "DFRobot dimension drawing V1.1.0. Without the USB port",
  rows: [
    // Labels as printed on the back.
    { x: 8, y: 73, pins: row("P2", [
      ["RST", "RST"], ["3V3", "3V3"], ["NC", "NC"], ["GND", "GND"], ["NC", "NC"], ["23/SCK", 23], ["22/MO", 22], ["21/MI", 21], ["20/SCL", 20],
      ["19/SDA", 19], ["9/D9", 9], ["18/D7", 18], ["1/D6", 1], ["NC", "NC"], ["14/D3", 14], ["8/D2", 8], ["16/TX", 16], ["17/RX", 17],
    ]) },
    { x: 152, y: 137, pins: row("P1", [
      ["VIN", ["5 V supply or solar input", { volts: 5, group: "VIN", domain: "logic" }]], ["3V3", "3V3"], ["GND", "GND"], ["SCL", 20], ["SDA", 19],
      ["5/A4/LP_TX", 5], ["4/A3/LP_RX", 4], ["3/A2", 3], ["2/A1", 2], ["NC", "NC"], ["15/D13", 15], ["6/D12/LP_SDA", 6], ["7/D11/LP_SCL", 7], ["NC", "NC"],
    ]) },
  ],
  extra: [
    ["P4.1", "BAT+", ["Battery +", { group: "BAT+" }], 122, 112],
    ["P4.2", "BAT-", ["Battery -", { group: "BAT-" }], 122, 96],
  ],
  usb: [{ id: "USB", x: 80, signal: "USB-C · 5 V input" }],
  usbEdge: "top",
  functions: { ...esp32c6Functions, 19: "I2C SDA", 20: "I2C SCL", 21: "SPI MISO", 22: "SPI MOSI", 23: "SPI SCK" },
  seats: /^[bi]/,
  mcu: { supplies: ["P1.1", "P1.2"], ...esp32c6Pins, buttons: ["RST", "BOOT"] },
  ports: [
    { name: "Header P1", pins: ["P1.1", "P1.14"], contacts: schematic(14) },
    { name: "Header P2", pins: ["P2.1", "P2.18"], contacts: schematic(18) },
  ],
  about: {
    manufacturer: "DFRobot",
    model: "DFR1075 FireBeetle 2 ESP32-C6",
    category: "controller",
    level: "physical",
    supply: "3.3 V logic. USB-C, 5 V at VIN or one Li-ion cell.",
    limitations: "Use one input. GPIO4, GPIO5, GPIO8, GPIO9 and GPIO15 are read at reset. SDA and SCL repeat GPIO19 and GPIO20. The display connector GDI is not drawn. Battery polarity must be measured. The library has no USB-C cable, its USB cable ends in Micro-B.",
  },
  caption: "Wi-Fi 6 / BLE controller with charger",
  prefix: "mcu",
  overview,
  help: devBoardHelp(wiki),
  artwork: {
    source: `[DFRobot wiki](${wiki}), [schematics](${files}schematics_v1.zip), [dimension drawing](${files}dimension_v1.pdf)`,
    detail: "Two rows of 18 and 14 pins, buttons and battery connector placed after the drawing. Component outlines are illustrative",
  },
  texts: {
    "Wi-Fi 6 / BLE controller with charger": ["Контроллер Wi-Fi 6 / BLE с зарядкой", "Wi-Fi 6 / BLE-Controller mit Laderegler", "Controlador Wi-Fi 6 / BLE con cargador"],
    "5 V supply or solar input": ["Вход 5 В или солнечной панели", "Eingang für 5 V oder Solarmodul", "Entrada de 5 V o panel solar"],
    "Header P1": ["Разъём P1", "Leiste P1", "Conector P1"],
    "Header P2": ["Разъём P2", "Leiste P2", "Conector P2"],
  },
});
