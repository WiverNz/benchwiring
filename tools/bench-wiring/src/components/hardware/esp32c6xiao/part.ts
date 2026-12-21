import { from } from "../shared/contract.ts";
import { defineDevBoard, devBoardHelp, esp32c6Functions, esp32c6Interfaces, esp32c6Pins, type HeaderPin } from "../shared/devBoard.ts";
import { overview } from "./overview.ts";

// Pin numbers, nets and hole positions from the Seeed board file V1.0, labels
// from the pin map of the wiki. Test pads TP1 to TP10 from the same file.
const wiki = "https://wiki.seeedstudio.com/xiao_esp32c6_getting_started/";
const files = "https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32C6/XIAO_ESP32_C6_v1.0_SCH";
const schematic = from(files + "_260114.pdf");

// Pads on the underside, 2.54 mm apart, from the USB end and from the left as
// seen from above.
const under: [label: string, kind: HeaderPin[2]][] = [
  ["MTDI", 5], ["MTDO", 7], ["EN", "RST"], ["GND", "GND"], ["MTMS", 4], ["MTCK", 6], ["BOOT", 9], ["3V3", "3V3"],
];

export default defineDevBoard({
  type: "esp32c6xiao",
  mpn: ["113991254"],
  interfaces: esp32c6Interfaces,
  name: "Seeed Studio XIAO ESP32C6",
  url: wiki,
  mm: [17.8, 21],
  ref: "Seeed wiki and board file V1.0. Without the USB port",
  rows: [
    { x: 8, y: 18, pins: [["1", "D0", 0], ["2", "D1", 1], ["3", "D2", 2], ["4", "D3", 21], ["5", "D4", 22], ["6", "D5", 23], ["7", "D6", 16]] },
    { x: 104, y: 18, pins: [["14", "5V", "5V"], ["13", "GND", "GND"], ["12", "3V3", "3V3"], ["11", "D10", 18], ["10", "D9", 20], ["9", "D8", 19], ["8", "D7", 17]] },
  ],
  headers: "loose",
  extra: [
    ["BAT+", "BAT+", ["Battery +"], 45, 101, "pad"],
    ["BAT-", "BAT-", ["Battery -", { group: "GND" }], 61, 101, "pad"],
    ...under.map(([label, kind], i): [...HeaderPin, number, number, "pad"] => ["B." + label, label, kind, 48 + 16 * (i % 2), 11 + 16 * Math.floor(i / 2), "pad"]),
  ],
  usb: [{ id: "USB", x: 56, contact: 80, signal: "USB-C · 5 V input" }],
  usbForm: "USB-C",
  usbEdge: "top",
  functions: { ...esp32c6Functions, 18: "SPI MOSI", 19: "SPI SCK", 20: "SPI MISO", 22: "I2C SDA", 23: "I2C SCL" },
  seats: /^[b-i]/,
  // Ceramic antenna. The maker states no free space around it.
  antenna: { area: [59, 118, 33, 13], clearance: 0 },
  mcu: { supplies: ["14", "12"], battery: ["BAT+"], usbOnly: ["14"], ...esp32c6Pins, buttons: ["RST", "BOOT"] },
  ports: [
    { name: "Pins 1-7", pins: ["1", "7"], contacts: schematic(7) },
    { name: "Pins 8-14", pins: ["14", "8"], contacts: schematic(7) },
  ],
  about: {
    manufacturer: "Seeed Studio",
    model: "XIAO ESP32C6",
    category: "controller",
    level: "physical",
    supply: "3.3 V logic. USB-C, 5V pin or one 3.7 V cell.",
    limitations: "Shipped without headers. They must be soldered before it fits a board. Use one input, 5V is joined to USB and has no voltage on battery power. An external 5 V source needs a diode. GPIO3 and GPIO14 switch the antenna and are on no pin. BAT, JTAG, EN and BOOT are solder pads on the underside, drawn as seen through the board. Solder their wires before the board is seated. BAT- is the pad near D8.",
  },
  caption: "Thumb-sized Wi-Fi 6 / BLE controller",
  prefix: "mcu",
  overview,
  help: devBoardHelp(wiki),
  artwork: {
    source: `[Seeed wiki](${wiki}), [schematic](${files}_260114.pdf), [board file](${files}%26PCB_260114.zip)`,
    detail: "Outline, 15.24 mm between the rows, hole order and battery, JTAG, EN and BOOT pads from the board file. The pads lie on the underside and are drawn as seen through the board",
  },
  texts: {
    "Thumb-sized Wi-Fi 6 / BLE controller": ["Миниатюрный контроллер Wi-Fi 6 / BLE", "Daumengroßer Wi-Fi 6 / BLE-Controller", "Controlador Wi-Fi 6 / BLE del tamaño de un pulgar"],
    "Pins 1-7": ["Выводы 1-7", "Pins 1-7", "Pines 1-7"],
    "Pins 8-14": ["Выводы 8-14", "Pins 8-14", "Pines 8-14"],
  },
});
