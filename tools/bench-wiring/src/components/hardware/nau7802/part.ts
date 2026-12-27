import { definePart, from, pin, ret, type Pin } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const guide = "https://learn.adafruit.com/adafruit-nau7802-24-bit-adc-stemma-qt-qwiic";
const pinouts = guide + "/pinouts";
const board = "https://github.com/adafruit/Adafruit-NAU7802-PCB";
const file = from(board);
const datasheet = "https://cdn-learn.adafruit.com/assets/assets/000/111/947/original/NAU7802_Data_Sheet_V1.7.pdf";

// Positions from `Adafruit NAU7802 Breakout Rev C.brd`, 25.4 x 22.86 mm, origin
// upper left, 6.3 units per mm. Header JP1 along the lower edge, terminal JP2
// along the upper edge, both at 2.54 mm. The STEMMA QT contacts are 1.0 mm
// apart in reality and drawn 2.54 mm apart, so that each can be selected.
const nets: Record<string, [signal: string, attrs: Partial<Pin>]> = {
  VIN: ["2.7-5.5 V supply input", { range: [2.7, 5.5], domain: "logic", group: "VIN" }],
  AV: ["Bridge excitation output", { dir: "supply", group: "AV" }],
  GND: ["Return", { ...ret("logic"), group: "GND" }],
  SCL: ["I²C clock", { dir: "od", follows: "VIN", group: "SCL", domain: "logic" }],
  SDA: ["I²C data", { dir: "od", follows: "VIN", group: "SDA", domain: "logic" }],
  DRDY: ["Data ready output", { dir: "out", follows: "VIN" }],
};
const header = ["VIN", "AV", "GND", "SCL", "SDA", "DRDY"];
// Printed B+ B- A+ A- E- E+ from left to right.
const terminal: [id: string, signal: string, attrs: Partial<Pin>][] = [
  ["B+", "Channel 2 input +", { dir: "in" }],
  ["B-", "Channel 2 input -", { dir: "in" }],
  ["A+", "Channel 1 input +", { dir: "in" }],
  ["A-", "Channel 1 input -", { dir: "in" }],
  ["E-", "Excitation return", { ...ret("logic"), group: "GND" }],
  ["E+", "Excitation output, AVDD", { dir: "supply", group: "AV" }],
];
const pins: Pin[] = [
  ...header.map((id, i) => pin(id, 40 + 16 * i, 128, nets[id][0], id, { contact: "pad", ...nets[id][1] })),
  ...terminal.map(([id, signal, attrs], i) => pin(id, 40 + 16 * i, 14, signal, id, { contact: "screw", ...attrs })),
  // The left connector is turned by 180 degrees against the right one.
  ...[["QT1", 10, ["GND", "VIN", "SDA", "SCL"]] as const, ["QT2", 150, ["SCL", "SDA", "VIN", "GND"]] as const].flatMap(([side, x, order]) =>
    order.map((id, i) => pin(side + "." + id, x, 48 + 16 * i, nets[id][0], id, { contact: "port", form: "JST-SH", ...nets[id][1] }))),
];

export default definePart({
  type: "nau7802",
  mpn: ["4538"],
  modes: [
    { name: "One load cell", how: "Red to E+, black to E-, green to A+, white to A-. Colors differ between cells.", source: pinouts },
    { name: "Two load cells, Rev C", how: "The second cell on B+ and B-. Both share E+ and E-, so their excitation current adds up.", source: pinouts },
  ],
  open: [
    "Boards before Rev C, sold until June 2025, have a 4-pin terminal with E+ E- A+ A- and no channel 2. This part draws Rev C.",
    "Kind of the 2.54 mm terminal, screw or spring, is not stated.",
    "Whether a header strip is in the bag is not stated.",
  ],
  examples: [
    {
      title: { en: "NAU7802 on I²C", ru: "NAU7802 на шине I²C" },
      parts: { mcu: { type: "esp" }, adc: { type: "nau7802" } },
      links: [["mcu:J1.2", "adc:VIN"], ["mcu:J1.1", "adc:GND"], ["mcu:J1.4", "adc:SCL"], ["mcu:J1.5", "adc:SDA"]],
      notes: [
        { en: "GPIO2 is SCL and GPIO3 is SDA. Firmware may use other free GPIOs.", ru: "GPIO2 - SCL, GPIO3 - SDA. В прошивке можно выбрать другие свободные GPIO." },
        { en: "Give VIN the logic level of the controller, here 3.3 V.", ru: "Подайте на VIN логический уровень контроллера, здесь 3,3 В." },
      ],
    },
  ],
  name: "Adafruit NAU7802 #4538",
  url: pinouts,
  note: "VIN sets the I²C level. Use 3.3 V at VIN with a 3.3 V controller.",
  box: [160, 144],
  pins,
  size: { mm: [25.4, 22.86], source: "verified", ref: "Adafruit board file Rev C. STEMMA QT contacts drawn 2.54 mm instead of 1.0 mm apart" },
  ports: [
    { name: "Header holes", pins: header, contacts: file(6), pitchMm: file(2.54) },
    { name: "Load cell terminal", pins: terminal.map(([id]) => id), contacts: file(6), pitchMm: file(2.54) },
    ...["QT1", "QT2"].map((id) => ({ name: "STEMMA QT", pins: ["GND", "VIN", "SDA", "SCL"].map((p) => id + "." + p), kind: file("JST SH"), contacts: file(4), pitchMm: file(1) })),
  ],
  about: {
    manufacturer: "Adafruit",
    model: "4538",
    ic: "Nuvoton NAU7802",
    category: "sensor",
    level: "physical",
    supply: "2.7-5.5 V at VIN, straight to the chip. The internal regulator gives 2.4-4.5 V at AV and E+",
    limitations: "24-bit ADC for strain-gauge bridges, two channels on Rev C. I²C address 0x2A, fixed: one board per bus. 10 kΩ pull-ups to VIN. E+ and AV are AVDD from the internal regulator, set by firmware: at most 10 mA for all cells together, and AVDD must not exceed VIN. Adafruit names 2.4-4.0 V for E+. E- is GND. Each input has a 51 Ω series resistor. DRDY goes high when a result is ready. -40 to +85 °C.",
  },
  caption: "Load cell ADC, 24 bit",
  overview,
  roles: { SCL: "I²C SCL", SDA: "I²C SDA", AV: "Excitation +", "E+": "Excitation +", "E-": "Excitation −", "A+": "Channel 1 +", "A-": "Channel 1 −", "B+": "Channel 2 +", "B-": "Channel 2 −", DRDY: "Data ready" },
  i2c: { addresses: [0x2a], source: pinouts, pullups: file(10000) },
  gives: [{ pin: "E+", ma: 10, source: datasheet }],
  // The header fits a breadboard. The terminal points away from it.
  mount: { pins: (p) => p.contact === "pad", choose: true },
  artwork: {
    source: `[Adafruit 4538](https://www.adafruit.com/product/4538), [pinouts](${pinouts}), [board file](${board})`,
    detail: "Outline, holes, header, terminal and connector positions from `Adafruit NAU7802 Breakout Rev C.brd`. Small parts are illustrative",
  },
  texts: {
    "2.7-5.5 V supply input": ["Вход питания 2,7-5,5 В", "Versorgungseingang 2,7-5,5 V", "Entrada de alimentación de 2,7-5,5 V"],
    "Bridge excitation output": ["Выход питания моста", "Brückenspeisung, Ausgang", "Salida de excitación del puente"],
    "Data ready output": ["Выход готовности данных", "Ausgang Daten bereit", "Salida de datos listos"],
    "Channel 2 input +": ["Вход канала 2 +", "Eingang Kanal 2 +", "Entrada del canal 2 +"],
    "Channel 2 input -": ["Вход канала 2 -", "Eingang Kanal 2 -", "Entrada del canal 2 -"],
    "Channel 1 input +": ["Вход канала 1 +", "Eingang Kanal 1 +", "Entrada del canal 1 +"],
    "Channel 1 input -": ["Вход канала 1 -", "Eingang Kanal 1 -", "Entrada del canal 1 -"],
    "Excitation return": ["Общий моста", "Rückleiter der Brücke", "Retorno de excitación"],
    "Excitation output, AVDD": ["Питание моста, AVDD", "Brückenspeisung, AVDD", "Excitación, AVDD"],
    "VIN sets the I²C level. Use 3.3 V at VIN with a 3.3 V controller.": ["VIN задаёт уровень I²C. С контроллером на 3,3 В подавайте на VIN 3,3 В.", "VIN bestimmt den I²C-Pegel. Mit einem 3,3-V-Controller 3,3 V an VIN anlegen.", "VIN fija el nivel I²C. Con un controlador de 3,3 V usa 3,3 V en VIN."],
    "Load cell terminal": ["Клеммы тензодатчика", "Klemme der Wägezelle", "Borne de la célula de carga"],
    "Load cell ADC, 24 bit": ["АЦП для тензодатчиков, 24 бита", "ADC für Wägezellen, 24 Bit", "ADC para células de carga, 24 bits"],
  },
});
