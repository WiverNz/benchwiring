import { definePart, from, pin, ret, type Pin } from "../shared/contract.ts";
import { looseHeader } from "../shared/stemma.ts";
import { overview } from "./overview.ts";

// Positions from the Adafruit board file, 6.3 units per mm, seen from the lens
// side. The two lower rows are the 2x9 header. The upper row repeats the even
// contacts 7.62 mm above the first one, so the board bridges the gap of a breadboard.
const guide = "https://learn.adafruit.com/adafruit-ov5640-camera-breakout";
const pinouts = guide + "/pinouts";
const board = "https://github.com/adafruit/Adafruit-OV5640-Camera-Breakout-PCB";
const file = from(board);

const signal = (line: string, dir: "in" | "out"): Partial<Pin> => ({ dir, line: "Camera " + line, domain: "logic" });
const nets: Record<string, [string, Partial<Pin>]> = {
  "3V": ["Regulated 3.3 V supply", { range: [3.3, 3.3], domain: "logic" }], GND: ["Return", ret("logic")],
  SCL: ["I2C SCL, camera settings", { dir: "od", follows: "3V", domain: "logic" }], SDA: ["I2C SDA, camera settings", { dir: "od", follows: "3V", domain: "logic" }],
  VS: ["Frame sync", signal("VSYNC", "out")], HS: ["Line sync", signal("HREF", "out")],
  PC: ["Pixel clock", signal("PCLK", "out")], XC: ["Clock input, 24 MHz", signal("XCLK", "in")],
  RT: ["Reset, active low", signal("RESET", "in")], PD: ["Power down, active high", signal("PWDN", "in")],
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9].map((n) => ["D" + n, ["Image data", signal("D" + n, "out")]])),
};
const odd = ["3V", "SCL", "VS", "PC", "D9", "D7", "D5", "D3", "RT"], even = ["GND", "SDA", "HS", "XC", "D8", "D6", "D4", "D2", "PD"];
const at = (i: number) => 136 - 16 * i;
const row = (ids: string[], y: number, prefix = "") => ids.map((id, i) => pin(prefix + id, at(i), y, nets[id][0], id, { contact: "pad", form: "hole", group: id, ...nets[id][1] }));

export default looseHeader(definePart({
  type: "ov5640Breakout",
  mpn: ["5839"],
  interfaces: [
    { name: "DVP", pins: ["PC", "VS", "HS", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9"], note: "8-bit parallel image data. The controller needs a camera interface or programmable inputs and 11 to 14 free pins.", source: pinouts },
    { name: "I2C", pins: ["SDA", "SCL"], note: "Camera settings. Pull-ups are on the board.", source: pinouts },
  ],
  modes: [
    { name: "Clock from the controller", how: "Factory setting EXT of the XCLK jumper. Feed 24 MHz to XC.", source: pinouts },
    { name: "Clock on the board", how: "Cut the jumper at EXT and close INT. XC stays open and saves a pin.", source: pinouts },
  ],
  open: [
    "Current. The guide states none.",
    "Use with a controller that is not named by Adafruit. The guide shows the RP2040 and ESP32-S boards of the maker.",
  ],
  examples: [
    {
      title: { en: "OV5640 breakout on the FireBeetle 2 ESP32-S3", ru: "Плата OV5640 на FireBeetle 2 ESP32-S3" },
      parts: { mcu: { type: "esp32s3firebeetle", headers: true }, cam: { type: "ov5640Breakout", headers: true } },
      links: [
        ["mcu:P4.17", "cam:3V"], ["mcu:P4.15", "cam:GND"], ["mcu:P4.9", "cam:SDA"], ["mcu:P4.10", "cam:SCL"],
        ["mcu:P3.8", "cam:VS"], ["mcu:P4.4", "cam:HS"], ["mcu:P3.9", "cam:PC"], ["mcu:P4.6", "cam:XC"],
        ["mcu:P3.5", "cam:D2"], ["mcu:P3.6", "cam:D3"], ["mcu:P3.12", "cam:D4"], ["mcu:P3.10", "cam:D5"], ["mcu:P4.5", "cam:D6"], ["mcu:P3.7", "cam:D7"], ["mcu:P3.13", "cam:D8"], ["mcu:P3.14", "cam:D9"],
      ],
      notes: [
        { en: "Leave the camera socket of the controller empty, five of these pins belong to it.", ru: "Разъём камеры на плате контроллера оставьте пустым: пять из этих выводов общие с ним." },
        { en: "XC gets 24 MHz from GPIO18. Keep all wires short and equally long.", ru: "На XC приходит 24 МГц с GPIO18. Все провода делайте короткими и одинаковой длины." },
        { en: "The camera interface of the ESP32-S3 can use any free GPIO. This choice of pins has not been tried.", ru: "Интерфейс камеры ESP32-S3 работает на любых свободных GPIO. Этот набор выводов не проверялся." },
      ],
    },
  ],
  name: "Adafruit OV5640 camera breakout #5839",
  url: pinouts,
  note: "Give it a clean 3.3 V only. It has parallel data and does not work on SPI.",
  box: [144, 224],
  pins: [...row(odd, 216), ...row(even, 168), ...row(even, 200, "H.")],
  size: { mm: [22.86, 35.56], source: "verified", ref: "Adafruit board file" },
  ports: [{ name: "Header 2x9", pins: [...odd, ...even.map((id) => "H." + id)], contacts: file(18), pitchMm: file(2.54) }],
  about: {
    manufacturer: "Adafruit",
    model: "5839",
    ic: "OmniVision OV5640",
    category: "camera",
    level: "physical",
    supply: "Regulated 3.3 V. Regulators for 2.8 V and 1.5 V are on the board",
    limitations: "2592 × 1944, 120° lens with fixed focus. No picture buffer: the controller must take every picture at full speed and hold it. ESP32-C3 and ESP32-C6 have no camera interface, and the XIAO ESP32-S3 has too few header pins. Settings address 0x3C, the same as many OLED displays. Header pins are loose in the bag.",
  },
  caption: "5 MP camera board, parallel data",
  prefix: "cam",
  overview,
  ruled: true,
  i2c: { addresses: [0x3c], source: "https://github.com/adafruit/Adafruit_CircuitPython_OV5640" },
  mount: { pins: (p) => p.contact === "pad" && p.y !== 200, choose: true, across: { rows: /^[ef]/, reach: 26 } },
  artwork: {
    source: `[Adafruit guide](${guide}), [board file](${board})`,
    detail: "Outline, holes, header rows and pin names from the board file. Lens, regulators and jumper are placed after pictures",
  },
  texts: {
    "5 MP camera board, parallel data": ["Плата камеры 5 Мп, параллельные данные", "5-MP-Kameraplatine, parallele Daten", "Placa de cámara de 5 MP, datos en paralelo"],
    "Give it a clean 3.3 V only. It has parallel data and does not work on SPI.": ["Питание только стабильные 3,3 В. Данные параллельные, по SPI она не работает.", "Nur saubere 3,3 V anlegen. Sie hat parallele Daten und arbeitet nicht an SPI.", "Aliméntala solo con 3,3 V limpios. Sus datos son paralelos y no funciona con SPI."],
    "Regulated 3.3 V supply": ["Стабилизированные 3,3 В", "Geregelte 3,3-V-Versorgung", "Alimentación regulada de 3,3 V"],
    "Clock input, 24 MHz": ["Вход такта, 24 МГц", "Takteingang, 24 MHz", "Entrada de reloj, 24 MHz"],
    "Header 2x9": ["Гребёнка 2x9", "Stiftleiste 2x9", "Conector 2x9"],
  },
}));
