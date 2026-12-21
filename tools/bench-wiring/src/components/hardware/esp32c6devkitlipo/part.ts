import { from } from "../shared/contract.ts";
import { defineDevBoard, devBoardHelp, esp32c6Functions, esp32c6Interfaces, esp32c6Pins, espressifClearance, type HeaderPin } from "../shared/devBoard.ts";
import { overview } from "./overview.ts";

// Holes, nets and outline from the KiCad board of revision B. The headers of
// revision A are the same. Supply notes from the user manual, revision 2.
const repo = "https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo";
const board = repo + "/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B";
const file = from(board + ".kicad_pcb");
const io = (header: string, first: number, list: number[]) => list.map((n, i): HeaderPin => [`${header}.${first + i}`, "IO" + n, n]);
const uext: [HeaderPin[2], string][] = [["3V3", "3.3V"], ["GND", "GND"], [5, "TXD"], [4, "RXD"], [7, "SCL"], [6, "SDA"], [14, "MISO"], [1, "MOSI"], [0, "SCK"], [8, "CS"]];

export default defineDevBoard({
  type: "esp32c6devkitlipo",
  mpn: ["ESP32-C6-DevKit-Lipo"],
  interfaces: esp32c6Interfaces,
  name: "Olimex ESP32-C6-DevKit-Lipo",
  url: repo,
  mm: [25.4, 44.45],
  ref: "Olimex board file, revision B. Without the USB ports and the overhanging antenna",
  rows: [
    { x: 8, y: 168, step: -1, pins: [["EXT1.1", "+5V", "5V"], ["EXT1.2", "ESP_EN", "RST"], ...io("EXT1", 3, [0, 1, 2, 3, 4, 5, 6, 7, 8])] },
    { x: 152, y: 168, step: -1, pins: [["EXT2.1", "+3.3V", "3V3"], ["EXT2.2", "GND", "GND"], ...io("EXT2", 3, [9, 14, 15, 18, 19, 20, 21, 22, 23])] },
  ],
  headers: "soldered",
  extra: [
    ...uext.map(([kind, label], i): [...HeaderPin, number, number, "boxed"] => ["UEXT1." + (i + 1), label, kind, 48 + 16 * Math.floor(i / 2), i % 2 ? 120 : 136, "boxed"]),
    ["BAT1.1", "BAT+", ["Battery +"], 11, 206, "JST-2.0"],
    ["BAT1.2", "BAT-", ["Battery -", { group: "GND" }], 11, 190, "JST-2.0"],
  ],
  usb: [{ id: "USB-UART1", x: 120, signal: "USB-C · 5 V input · UART0 through CH340X" }, { id: "USB-JTAG1", x: 40, signal: "USB-C · 5 V input · USB of the chip" }],
  usbForm: "USB-C",
  usbEdge: "bottom",
  // The module reaches 5.28 mm past the edge in the board file.
  overhang: [38, -33, 84, 33],
  functions: esp32c6Functions,
  seats: /^[bi]/,
  antenna: { area: [38, -33, 84, 33], clearance: espressifClearance },
  mcu: { supplies: ["EXT1.1", "EXT2.1"], battery: ["BAT1.1"], outputOnly: ["EXT2.1"], usbOnly: ["EXT1.1"], ...esp32c6Pins, buttons: ["BOOT"] },
  ports: [
    { name: "Header EXT1", pins: ["EXT1.1", "EXT1.11"], contacts: file(11), pitchMm: file(2.54) },
    { name: "Header EXT2", pins: ["EXT2.1", "EXT2.11"], contacts: file(11), pitchMm: file(2.54) },
    { name: "Connector UEXT", pins: uext.map((_, i) => "UEXT1." + (i + 1)), contacts: file(10), pitchMm: file(2.54) },
  ],
  about: {
    manufacturer: "Olimex",
    model: "ESP32-C6-DevKit-Lipo",
    category: "controller",
    level: "physical",
    supply: "3.3 V logic. USB-C, 5 V at EXT1.1 or one LiPo cell.",
    limitations: "Never feed EXT1.1 while USB is connected, and never more than 5 V. EXT1.1 has no voltage on battery power. 3.3 V is an output only. UART0 is only on USB-UART1, native USB only on USB-JTAG1. GPIO4, GPIO5, GPIO8, GPIO9 and GPIO15 are read at reset. UEXT is a keyed 2 x 5 boxed header and repeats header pins. GPIO6 and GPIO7 have 2.2 kΩ pull-ups on the board. The charger gives 100 mA. GPIO2 and GPIO3 measure supply and battery only after closing solder jumpers. Revision A has another regulator and calls the second port USB-C1.",
  },
  caption: "Wi-Fi 6 / BLE controller with UEXT and charger",
  prefix: "mcu",
  overview,
  help: devBoardHelp("https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/DOCUMENTS/ESP32-C6-DevKit-Lipo-user-manual.pdf"),
  artwork: {
    source: `[Olimex board file](${board}.kicad_pcb), [schematic](${board}.pdf), [user manual](${repo}/blob/main/DOCUMENTS/ESP32-C6-DevKit-Lipo-user-manual.pdf)`,
    detail: "Outline, 22.86 mm between the rows, connectors and antenna overhang from the board file. Battery contacts are drawn 2.54 mm apart, on the board they are 2 mm apart. Component outlines are illustrative",
  },
  texts: {
    "Wi-Fi 6 / BLE controller with UEXT and charger": ["Контроллер Wi-Fi 6 / BLE с UEXT и зарядкой", "Wi-Fi 6 / BLE-Controller mit UEXT und Laderegler", "Controlador Wi-Fi 6 / BLE con UEXT y cargador"],
    "USB-C · 5 V input · UART0 through CH340X": ["USB-C · вход 5 В · UART0 через CH340X", "USB-C · 5-V-Eingang · UART0 über CH340X", "USB-C · entrada de 5 V · UART0 por CH340X"],
    "USB-C · 5 V input · USB of the chip": ["USB-C · вход 5 В · USB самого чипа", "USB-C · 5-V-Eingang · USB des Chips", "USB-C · entrada de 5 V · USB del chip"],
    "Header EXT1": ["Разъём EXT1", "Leiste EXT1", "Conector EXT1"],
    "Header EXT2": ["Разъём EXT2", "Leiste EXT2", "Conector EXT2"],
    "Connector UEXT": ["Разъём UEXT", "UEXT-Anschluss", "Conector UEXT"],
  },
});
