import { from } from "../shared/contract.ts";
import { defineDevBoard, devBoardHelp, esp32c6Functions, esp32c6Interfaces, esp32c6Pins, espressifClearance, type HeaderPin } from "../shared/devBoard.ts";
import { overview } from "./overview.ts";

// Pin order and header names from the DFR1075 schematics V1.0 and V1.1, which
// agree. Positions from the dimension drawing V1.1.0: outline and pitch are
// stated there, the 22.86 mm between the rows is measured in the drawing. The
// 22 mm printed there belong to the mounting holes. P3 is the GDI connector.
const wiki = "https://wiki.dfrobot.com/dfr1075/";
const files = "https://dfimg.dfrobot.com/wiki/20576/DFR1075_firebeetle-esp32-c6-microcontroller_";
const schematic = from(files + "schematics_v1.zip");
const row = (header: string, pins: [label: string, kind: HeaderPin[2]][]) => pins.map(([label, kind], i): HeaderPin => [header + "." + (i + 1), label, kind]);

// Schematic order from contact 1. The wiki calls them by function.
const gdi: [label: string, kind: HeaderPin[2]][] = [
  ["X2", "NC"], ["X1", "NC"], ["BUSY", "NC"], ["INT", 7], ["SDA", 19], ["SCL", 20], ["TCS", 6], ["FCS", "NC"], ["SD_CS", 18],
  ["LCD_CS", 1], ["LCD_RST", 14], ["LCD_DC", 8], ["MISO", 21], ["MOSI", 22], ["SCLK", 23], ["GND", "GND"], ["LCD_BL", 15], ["VCC", "3V3"],
];

export default defineDevBoard({
  type: "esp32c6firebeetle",
  mpn: ["DFR1075"],
  interfaces: esp32c6Interfaces,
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
  headers: "loose",
  extra: [
    ["P4.1", "BAT+", ["Battery +", { group: "BAT+" }], 122, 100, "JST-2.0"],
    ["P4.2", "BAT-", ["Battery -", { group: "BAT-" }], 122, 84, "JST-2.0"],
    ...row("P3", gdi).map((p, i): [...HeaderPin, number, number, "FPC"] => [...p, 38 + 16 * (i % 6), 180 + 16 * Math.floor(i / 6), "FPC"]),
  ],
  usb: [{ id: "USB", x: 80, signal: "USB-C · 5 V input" }],
  usbForm: "USB-C",
  usbEdge: "top",
  functions: { ...esp32c6Functions, 19: "I2C SDA", 20: "I2C SCL", 21: "SPI MISO", 22: "SPI MOSI", 23: "SPI SCK" },
  seats: /^[bi]/,
  antenna: { area: [40, 344, 80, 34], clearance: espressifClearance },
  mcu: { supplies: ["P1.1", "P1.2"], battery: ["P4.1"], inputOnly: ["P1.1"], ...esp32c6Pins, buttons: ["RST", "BOOT"] },
  ports: [
    { name: "Header P1", pins: ["P1.1", "P1.14"], contacts: schematic(14) },
    { name: "Header P2", pins: ["P2.1", "P2.18"], contacts: schematic(18) },
    { name: "Display connector GDI", pins: gdi.map((_, i) => "P3." + (i + 1)), contacts: schematic(18), pitchMm: from(wiki)(0.5) },
  ],
  about: {
    manufacturer: "DFRobot",
    model: "DFR1075 FireBeetle 2 ESP32-C6",
    category: "controller",
    level: "physical",
    supply: "3.3 V logic. USB-C, 5 V at VIN or one Li-ion cell.",
    limitations: "VIN is an input, not a 5 V output, and USB switches it off. The charger takes up to 0.5 A. GPIO4, GPIO5, GPIO8, GPIO9 and GPIO15 are read at reset. SDA and SCL repeat GPIO19 and GPIO20. GDI is an 18-pin FPC connector with 0.5 mm pitch, drawn larger, and shares its GPIOs with the headers. Two headers are packed loose, inferred from the packing list. The maker prints no distance between the rows. V1.0 and V1.1 have the same headers, no schematic of V1.2 was found. Battery polarity must be measured.",
  },
  caption: "Wi-Fi 6 / BLE controller with charger",
  prefix: "mcu",
  overview,
  help: devBoardHelp(wiki),
  artwork: {
    source: `[DFRobot wiki](${wiki}), [schematics](${files}schematics_v1.zip), [dimension drawing](${files}dimension_v1.pdf)`,
    detail: "Two rows of 18 and 14 pins, buttons, battery connector and GDI placed after the drawing. GDI contacts are spread out so that each can be selected. Component outlines are illustrative",
  },
  texts: {
    "Wi-Fi 6 / BLE controller with charger": ["Контроллер Wi-Fi 6 / BLE с зарядкой", "Wi-Fi 6 / BLE-Controller mit Laderegler", "Controlador Wi-Fi 6 / BLE con cargador"],
    "5 V supply or solar input": ["Вход 5 В или солнечной панели", "Eingang für 5 V oder Solarmodul", "Entrada de 5 V o panel solar"],
    "Display connector GDI": ["Разъём дисплея GDI", "Displayanschluss GDI", "Conector de pantalla GDI"],
    "Header P1": ["Разъём P1", "Leiste P1", "Conector P1"],
    "Header P2": ["Разъём P2", "Leiste P2", "Conector P2"],
  },
});
