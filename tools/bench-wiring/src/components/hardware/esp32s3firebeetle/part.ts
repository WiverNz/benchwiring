import { from, type Pin } from "../shared/contract.ts";
import { defineDevBoard, espressifClearance, type HeaderPin } from "../shared/devBoard.ts";
import { dvpSocket } from "../shared/dvp.ts";
import { esp32s3Functions, esp32s3Help, esp32s3Interfaces, esp32s3Pins } from "../shared/esp32s3.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

// Pin order and nets from the DFR0975 schematic V1.3, positions from the
// dimension drawing V1.3: outline 25.4 x 60 mm, mounting holes 22.0 x 56.6 mm.
// The rows are 22.86 mm apart, measured in the drawing. The schematic counts P4
// from the antenna end upward and P3 from the USB end downward.
const wiki = "https://wiki.dfrobot.com/dfr0975/";
const files = "https://dfimg.dfrobot.com/wiki/20529/DFR0975_firebeetle-esp32-s3-ai-acceleration-board_";
const schematic = from(files + "schematics_V1.3.zip");
const left: [label: string, kind: HeaderPin[2]][] = [
  ["RST", "RST"], ["3V3", "3V3"], ["NC", "NC"], ["GND", "GND"], ["NC", "NC"], ["17/SCK", 17], ["15/MO", 15], ["16/MI", 16], ["2/SCL", 2],
  ["1/SDA", 1], ["0/D9", 0], ["9/D7", 9], ["18/D6", 18], ["7/D5", 7], ["38/D3", 38], ["3/D2", 3], ["43/TX", 43], ["44/RX", 44],
];
const right: [label: string, kind: HeaderPin[2]][] = [
  ["VCC", ["5 V from USB, battery voltage or 5 V input", { volts: 5, group: "VCC", domain: "logic" }]], ["D+", 20], ["D-", 19], ["47/D14", 47], ["11/A5", 11],
  ["10/A4", 10], ["8/A3", 8], ["6/A2", 6], ["5/A1", 5], ["4/A0", 4], ["21/D13", 21], ["12/D12", 12], ["13/D11", 13], ["14/D10", 14],
];
const camera = dvpSocket({
  AGND: "GND", DGND: "GND", SDA: "GPIO1", SCL: "GPIO2", VSYNC: "GPIO6", HREF: "GPIO42", PCLK: "GPIO5", XCLK: "GPIO45", AVDD: "CAM_2V8", DOVDD: "CAM_2V8", DVDD: "CAM_CORE",
  D2: "GPIO39", D3: "GPIO40", D4: "GPIO41", D5: "GPIO4", D6: "GPIO7", D7: "GPIO8", D8: "GPIO46", D9: "GPIO48",
}, { volts: { AVDD: 2.8, DOVDD: 2.8, DVDD: 1.8 } });
// Order of the GDI connector as on the DFR1075, GPIOs from the DFR0975 schematic.
const gdi: Partial<Pin> = { ribbon: { kind: "DFRobot GDI display, 18 contacts", gender: "socket", lines: [
  ["X2"], ["X1"], ["BUSY", "GPIO14"], ["INT", "GPIO13"], ["SDA", "GPIO1"], ["SCL", "GPIO2"], ["TCS", "GPIO12"], ["FCS", "GPIO7"], ["SD_CS", "GPIO9"],
  ["LCD_CS", "GPIO18"], ["LCD_RST", "GPIO38"], ["LCD_DC", "GPIO3"], ["MISO", "GPIO16"], ["MOSI", "GPIO15"], ["SCLK", "GPIO17"], ["GND", "GND"], ["LCD_BL", "GPIO21"], ["VCC", "3V3"],
] } };

export default defineDevBoard({
  type: "esp32s3firebeetle",
  mpn: ["DFR0975"],
  interfaces: esp32s3Interfaces.map((i) => (i.name === "DVP" ? { ...i, pins: ["CAM"], note: "Socket for a 24-contact camera cable. Uses 13 GPIOs, two of them shared with the I²C contacts of the header." } : i)),
  modes: [
    { name: "Without a camera", how: "Leave the camera socket empty. GPIO4 to GPIO8 are then free on the headers.", source: wiki },
    { name: "With a camera", how: "A0 to A3 and D5 belong to the camera, SDA and SCL are shared with it. Boards V1.0 also need the camera supply switched on by firmware.", source: wiki },
  ],
  open: [
    "Revision of the delivered board. V1.0 feeds the camera from an AXP313A that firmware must switch on, with 1.5 V for the core. V1.3 has fixed regulators and 1.8 V.",
    "Camera in the package. DFRobot changed from OV2640 to GC2145. The addresses differ: 0x30 and 0x3C.",
    "Current that the 3V3 contact may give.",
    "Contact side and first contact of the camera cable. Compare it with the white dot at the socket.",
    "Order of the GDI contacts is taken from the DFR1075, their GPIOs from the DFR0975.",
  ],
  examples: [
    {
      title: { en: "Rain gauge on the FireBeetle 2 ESP32-S3", ru: "Дождемер на FireBeetle 2 ESP32-S3" },
      parts: { mcu: { type: "esp32s3firebeetle", headers: true }, gauge: { type: "sen0575" } },
      links: [["mcu:P4.17", "gauge:VCC"], ["mcu:P4.15", "gauge:GND"], ["mcu:P4.9", "gauge:SDA"], ["mcu:P4.10", "gauge:SCL"]],
      notes: [{ en: "Switch the adapter to I²C. A camera with address 0x3C or 0x30 may stay on the same bus, the gauge has 0x1D.", ru: "Переключите адаптер в режим I²C. Камера с адресом 0x3C или 0x30 может оставаться на той же шине, у дождемера 0x1D." }],
    },
    {
      title: { en: "Soil sensor on the FireBeetle 2 ESP32-S3", ru: "Датчик почвы на FireBeetle 2 ESP32-S3" },
      parts: { mcu: { type: "esp32s3firebeetle", headers: true }, iso: { type: "dfr0845" }, soil: { type: "sen0601" } },
      links: [
        ["mcu:P4.17", "iso:+"], ["mcu:P4.15", "iso:-"], ["mcu:P3.5", "iso:T"], ["mcu:P3.6", "iso:R"],
        ["iso:12V", "soil:VCC"], ["iso:GND", "soil:GND"], ["iso:A", "soil:A"], ["iso:B", "soil:B"],
      ],
      notes: [{ en: "GPIO11 sends, GPIO10 receives. Both stay free with a camera. Do not join the isolated GND to the controller GND.", ru: "GPIO11 передаёт, GPIO10 принимает. Оба свободны и с камерой. Не соединяйте изолированный GND с GND контроллера." }],
    },
  ],
  name: "DFRobot FireBeetle 2 ESP32-S3",
  url: wiki,
  mm: [25.4, 60],
  ref: "DFRobot dimension drawing V1.3. Without the USB port",
  rows: [
    { x: 8, y: 73, pins: left.map(([label, kind], i): HeaderPin => ["P4." + (18 - i), label, kind]) },
    { x: 152, y: 137, pins: right.map(([label, kind], i): HeaderPin => ["P3." + (i + 1), label, kind]) },
  ],
  headers: "loose",
  extra: [
    ["BAT+", "BAT+", ["Battery +", { group: "BAT+" }], 122, 100, "JST-2.0"],
    ["BAT-", "BAT-", ["Battery -", { group: "BAT-" }], 122, 84, "JST-2.0"],
    ["CAM", "CAM", ["Camera socket, 24 contacts", camera], 80, 168, "FPC"],
    ["GDI", "GDI", ["Display socket GDI, 18 contacts", gdi], 80, 200, "FPC"],
  ],
  usb: [{ id: "USB", x: 80, signal: "USB-C · 5 V input" }],
  usbForm: "USB-C",
  usbEdge: "top",
  functions: { ...esp32s3Functions, 1: "I2C SDA", 2: "I2C SCL", 15: "SPI MOSI", 16: "SPI MISO", 17: "SPI SCK", 21: "LED", 47: "button" },
  seats: /^[bi]/,
  antenna: { area: [40, 344, 80, 34], clearance: espressifClearance },
  mcu: { supplies: ["P3.1", "P4.17"], battery: ["BAT+"], ...esp32s3Pins, onboard: ["GPIO21", "GPIO47"], buttons: ["RST", "BOOT", "KEY"] },
  ports: [
    { name: "Header P3", pins: ["P3.1", "P3.14"], contacts: schematic(14) },
    { name: "Header P4", pins: ["P4.18", "P4.1"], contacts: schematic(18) },
    { name: "Camera socket", pins: ["CAM"], kind: schematic("FPC"), pitchMm: from(wiki)(0.5) },
    { name: "Display connector GDI", pins: ["GDI"], kind: schematic("FPC"), pitchMm: from(wiki)(0.5) },
  ],
  about: {
    manufacturer: "DFRobot",
    model: "DFR0975 FireBeetle 2 ESP32-S3",
    category: "controller",
    level: "physical",
    supply: "3.3 V logic. USB-C, 5 V at VCC or one Li-ion cell.",
    limitations: "Module ESP32-S3-WROOM-1-N16R8 with 16 MB flash and 8 MB PSRAM. The camera takes GPIO4 to GPIO8, GPIO39 to GPIO42, GPIO45, GPIO46 and GPIO48 and shares GPIO1 and GPIO2 with SDA and SCL. GPIO35 to GPIO37 serve the PSRAM and are on no pin. VCC carries 5 V on USB and the battery voltage without it, 5 V fed there does not charge the cell. GPIO0 and GPIO3 are read at reset, D13 drives the LED and D14 the button. Versions without a camera (4 MB) and with an external antenna (-U) exist. Headers are packed loose. Battery polarity must be measured.",
  },
  caption: "ESP32-S3 board with a camera socket",
  prefix: "mcu",
  overview,
  help: esp32s3Help(wiki, {
    KEY: entry(0,
      "Free button on GPIO47, also contact D14. The program decides what it does.",
      "Свободная кнопка на GPIO47, она же контакт D14. Что она делает, решает программа.",
      "Freier Taster an GPIO47, zugleich Kontakt D14. Seine Aufgabe legt das Programm fest.",
      "Botón libre en GPIO47, también contacto D14. El programa decide su función."),
  }),
  artwork: {
    source: `[DFRobot wiki](${wiki}), [schematics V1.3](${files}schematics_V1.3.zip), [dimension drawing V1.3](${files}dimension_V1.3.zip), [datasheet](${files}datasheet_V1.0.zip)`,
    detail: "Two rows of 18 and 14 pins, three buttons, battery connector, camera and GDI sockets placed after the drawing. Each flat socket is one contact. Component outlines are illustrative",
  },
  texts: {
    "ESP32-S3 board with a camera socket": ["Плата ESP32-S3 с разъёмом камеры", "ESP32-S3-Platine mit Kamerabuchse", "Placa ESP32-S3 con zócalo de cámara"],
    "5 V from USB, battery voltage or 5 V input": ["5 В от USB, напряжение батареи или вход 5 В", "5 V von USB, Akkuspannung oder 5-V-Eingang", "5 V del USB, tensión de batería o entrada de 5 V"],
    "Display socket GDI, 18 contacts": ["Разъём дисплея GDI, 18 контактов", "Displaybuchse GDI, 18 Kontakte", "Zócalo de pantalla GDI, 18 contactos"],
    "Header P3": ["Разъём P3", "Leiste P3", "Conector P3"],
    "Header P4": ["Разъём P4", "Leiste P4", "Conector P4"],
  },
});
