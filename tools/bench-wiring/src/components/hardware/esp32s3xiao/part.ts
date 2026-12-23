import { from, type Pin } from "../shared/contract.ts";
import { defineDevBoard, type HeaderPin } from "../shared/devBoard.ts";
import { esp32s3Functions, esp32s3Help, esp32s3Interfaces, esp32s3Pins } from "../shared/esp32s3.ts";
import { overview } from "./overview.ts";

// Hole order, pads, buttons and board-to-board connector from the Seeed board
// file of the ESP32-S3 Sense, functions from the pin map of the wiki.
const wiki = "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/";
const map = "https://wiki.seeedstudio.com/xiao_esp32s3_pin_multiplexing/";
const seeed = from(wiki);

// Pads on the underside, 2.54 mm apart, as seen through the board.
const under: [label: string, kind: HeaderPin[2]][] = [
  ["MTDI", 41], ["MTDO", 40], ["EN", "RST"], ["GND", "GND"], ["MTMS", 42], ["MTCK", 39], ["D-", 19], ["D+", 20],
];
const plug: Partial<Pin> = { ribbon: { kind: "XIAO ESP32-S3 Sense, 30 contacts", gender: "socket", lines: [
  ["GND", "GND"], ["IO3", "GPIO3"], ["IO7", "GPIO7"], ["IO8", "GPIO8"], ["IO9", "GPIO9"], ["IO10", "GPIO10"], ["IO11", "GPIO11"], ["IO12", "GPIO12"], ["IO13", "GPIO13"], ["IO14", "GPIO14"],
  ["IO15", "GPIO15"], ["IO16", "GPIO16"], ["IO17", "GPIO17"], ["IO18", "GPIO18"], ["VIN", "5V"], ["IO21", "GPIO21"], ["GND17", "GND"], ["3V3", "3V3"], ["3V3B", "3V3"], ["NC"],
  ["IO48", "GPIO48"], ["IO47", "GPIO47"], ["IO38", "GPIO38"], ["IO39", "GPIO39"], ["IO40", "GPIO40"], ["IO41", "GPIO41"], ["IO42", "GPIO42"], ["GND28", "GND"], ["GND29", "GND"], ["VIN30", "5V"],
] } };

export default defineDevBoard({
  type: "esp32s3xiao",
  mpn: ["113991114", "113991115"],
  interfaces: esp32s3Interfaces.map((i) => (i.name === "DVP" ? { ...i, pins: ["B2B"], note: "Only through the camera expansion board of the Sense version. The eleven header GPIOs are too few for a parallel camera." } : i)),
  modes: [
    { name: "XIAO ESP32-S3", how: "Board alone, order number 113991114. All eleven header GPIOs are free.", source: wiki },
    { name: "XIAO ESP32-S3 Sense", how: "Order number 113991115 with the plug-in board for camera, microSD card and microphone. Add xiaoSenseCamera and join B2B.", source: wiki },
  ],
  open: [
    "Space under the antenna lead and the plug-in board on a breadboard.",
    "Free space around the external antenna. The maker states none.",
  ],
  examples: [
    {
      title: { en: "Rain gauge on the XIAO ESP32-S3", ru: "Дождемер на XIAO ESP32-S3" },
      parts: { mcu: { type: "esp32s3xiao", headers: true }, gauge: { type: "sen0575" } },
      links: [["mcu:12", "gauge:VCC"], ["mcu:13", "gauge:GND"], ["mcu:5", "gauge:SDA"], ["mcu:6", "gauge:SCL"]],
      notes: [{ en: "Switch the adapter to I²C. GPIO5 is SDA and GPIO6 is SCL.", ru: "Переключите адаптер в режим I²C. GPIO5 - SDA, GPIO6 - SCL." }],
    },
    {
      title: { en: "Soil sensor on the XIAO ESP32-S3", ru: "Датчик почвы на XIAO ESP32-S3" },
      parts: { mcu: { type: "esp32s3xiao", headers: true }, iso: { type: "dfr0845" }, soil: { type: "sen0601" } },
      links: [
        ["mcu:12", "iso:+"], ["mcu:13", "iso:-"], ["mcu:7", "iso:T"], ["mcu:8", "iso:R"],
        ["iso:12V", "soil:VCC"], ["iso:GND", "soil:GND"], ["iso:A", "soil:A"], ["iso:B", "soil:B"],
      ],
      notes: [{ en: "D6 sends, D7 receives. Program over USB, so the serial pins are free. Do not join the isolated GND to the controller GND.", ru: "D6 передаёт, D7 принимает. Прошивка идёт по USB, поэтому выводы UART свободны. Не соединяйте изолированный GND с GND контроллера." }],
    },
  ],
  name: "Seeed Studio XIAO ESP32-S3",
  url: wiki,
  mm: [17.8, 21],
  ref: "Seeed wiki and board file. Without the USB port",
  rows: [
    { x: 8, y: 18, pins: [["1", "D0", 1], ["2", "D1", 2], ["3", "D2", 3], ["4", "D3", 4], ["5", "D4", 5], ["6", "D5", 6], ["7", "D6", 43]] },
    { x: 104, y: 18, pins: [["14", "5V", "5V"], ["13", "GND", "GND"], ["12", "3V3", "3V3"], ["11", "D10", 9], ["10", "D9", 8], ["9", "D8", 7], ["8", "D7", 44]] },
  ],
  headers: "loose",
  extra: [
    ["BAT+", "BAT+", ["Battery +"], 28, 65, "pad"],
    ["BAT-", "BAT-", ["Battery -", { group: "GND" }], 28, 49, "pad"],
    ...under.map(([label, kind], i): [...HeaderPin, number, number, "pad"] => ["B." + label, label, kind, 48 + 16 * (i % 2), 11 + 16 * Math.floor(i / 2), "pad"]),
    ["B2B", "B2B", ["Connector of the Sense board, 30 contacts", plug], 72, 121, "B2B"],
  ],
  usb: [{ id: "USB", x: 56, contact: 80, signal: "USB-C · 5 V input" }],
  usbForm: "USB-C",
  usbEdge: "top",
  functions: { ...esp32s3Functions, 5: "I2C SDA", 6: "I2C SCL", 7: "SPI SCK", 8: "SPI MISO", 9: "SPI MOSI" },
  seats: /^[b-i]/,
  mcu: { supplies: ["14", "12"], battery: ["BAT+"], usbOnly: ["14"], ...esp32s3Pins, buttons: ["RST", "BOOT"] },
  gives: [{ pin: "12", ma: 700, source: wiki }],
  ports: [
    { name: "Pins 1-7", pins: ["1", "7"], contacts: seeed(7) },
    { name: "Pins 8-14", pins: ["14", "8"], contacts: seeed(7) },
    { name: "Sense connector", pins: ["B2B"], kind: seeed("B2B") },
  ],
  about: {
    manufacturer: "Seeed Studio",
    model: "XIAO ESP32-S3 / ESP32-S3 Sense",
    category: "controller",
    level: "physical",
    supply: "3.3 V logic, 3V3 gives up to 700 mA. USB-C, 5V pin or one 3.7 V cell.",
    limitations: "8 MB flash and 8 MB PSRAM. Needs its external antenna, none is on the board. Eleven GPIOs on the headers, D2 is GPIO3 and read at reset. Pins take 3.6 V at most. 5V is joined to USB and has no voltage on battery power. No reverse polarity protection at the BAT pads. JTAG, EN, USB and BAT are pads on the underside, drawn as seen through the board. The XIAO ESP32-S3 Plus is another board and does not take the camera board. Headers are packed loose.",
  },
  caption: "Thumb-sized ESP32-S3 controller",
  prefix: "mcu",
  overview,
  help: esp32s3Help(wiki),
  artwork: {
    source: `[Seeed wiki](${wiki}), [pin functions](${map}), [schematic](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/new-res/202003753_XIAO%20ESP32S3%20Sense_V1.51_SCH_260611.pdf), [board file](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/res/XIAO_ESP32S3-Sense_V1.51_SCH%26PCB_260611.zip), [datasheet](https://files.seeedstudio.com/wiki/XIAO/Seeed_Studio_XIAO_ESP32-S3_Series_Datasheet-26.11.3.pdf)`,
    detail: "Outline, hole order, buttons, underside pads, antenna socket and board-to-board connector from the board file. Battery pads are moved apart by 0.6 mm so that each can be selected",
  },
  texts: {
    "Thumb-sized ESP32-S3 controller": ["Миниатюрный контроллер ESP32-S3", "Daumengroßer ESP32-S3-Controller", "Controlador ESP32-S3 del tamaño de un pulgar"],
    "Connector of the Sense board, 30 contacts": ["Разъём платы Sense, 30 контактов", "Anschluss der Sense-Platine, 30 Kontakte", "Conector de la placa Sense, 30 contactos"],
    "Sense connector": ["Разъём Sense", "Sense-Anschluss", "Conector Sense"],
  },
});
