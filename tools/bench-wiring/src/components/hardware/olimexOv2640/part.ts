import { definePart, pin, ret, type Pin } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// Header P1 from the user manual, seen from the lens side with P1 at the bottom:
// odd contacts in the upper row, even contacts in the lower row.
const page = "https://www.olimex.com/Products/Components/Camera/CAMERA-OV2640/";
const manual = page + "resources/CAMERA-OV2640-UM.pdf";
const signal = (line: string, dir: "in" | "out"): Partial<Pin> => ({ dir, line: "Camera " + line, domain: "logic" });
const data = (n: number): [string, string, Partial<Pin>] => ["D" + n, "Image data", signal("D" + (n + 2), "out")];
const contacts: [label: string, signal: string, attrs: Partial<Pin>][] = [
  ["GND", "Return", ret("logic")], ["3.3V", "3.3 V supply", { range: [3.3, 3.3], domain: "logic" }],
  ["SCL", "I2C SCL, camera settings", { dir: "od", domain: "logic" }], ["VSYNC", "Frame sync", signal("VSYNC", "out")],
  ["SDA", "I2C SDA, camera settings", { dir: "od", domain: "logic" }], ["HREF", "Line sync", signal("HREF", "out")],
  data(0), ["RST", "Reset, active low", signal("RESET", "in")], data(2), data(1), data(4), data(3), data(6), data(5),
  ["DCLK", "Pixel clock", signal("PCLK", "out")], data(7), ["PWDN", "Power down, active high", signal("PWDN", "in")], ["NC", "Not connected on the board", {}],
];

export default definePart({
  type: "olimexOv2640",
  mpn: ["CAMERA-OV2640"],
  interfaces: [
    { name: "DVP", pins: ["DCLK", "VSYNC", "HREF", "D0", "D1", "D2", "D3", "D4", "D5", "D6", "D7"], note: "8-bit parallel image data. The controller needs a camera interface or programmable inputs and 11 to 13 free pins.", source: manual },
    { name: "I2C", pins: ["SDA", "SCL"], note: "Camera settings.", source: manual },
  ],
  open: [
    "Source of the sensor clock. The header has no clock input, so a clock on the board is likely.",
    "Pull-ups at SDA and SCL, voltage of the signals and the current.",
    "Exact outline and lens position. The manual gives 27 × 27 mm as nominal.",
  ],
  examples: [
    {
      title: { en: "Olimex camera on the FireBeetle 2 ESP32-S3", ru: "Камера Olimex на FireBeetle 2 ESP32-S3" },
      parts: { mcu: { type: "esp32s3firebeetle", headers: true }, cam: { type: "olimexOv2640" }, R1: { type: "resistor", ohms: 4700 }, R2: { type: "resistor", ohms: 4700 } },
      links: [
        ["mcu:P4.17", "cam:3.3V"], ["mcu:P4.15", "cam:GND"], ["mcu:P4.9", "cam:SDA"], ["mcu:P4.10", "cam:SCL"],
        ["cam:SDA", "R1:1"], ["R1:2", "mcu:P4.17"], ["cam:SCL", "R2:1"], ["R2:2", "mcu:P4.17"],
        ["mcu:P3.8", "cam:VSYNC"], ["mcu:P4.4", "cam:HREF"], ["mcu:P3.9", "cam:DCLK"],
        ["mcu:P3.5", "cam:D0"], ["mcu:P3.6", "cam:D1"], ["mcu:P3.12", "cam:D2"], ["mcu:P3.10", "cam:D3"], ["mcu:P4.5", "cam:D4"], ["mcu:P3.7", "cam:D5"], ["mcu:P3.13", "cam:D6"], ["mcu:P3.14", "cam:D7"],
      ],
      notes: [
        { en: "Leave the camera socket of the controller empty, five of these pins belong to it.", ru: "Разъём камеры на плате контроллера оставьте пустым: пять из этих выводов общие с ним." },
        { en: "The resistors are a precaution. Leave them out if the board has pull-ups of its own.", ru: "Резисторы добавлены на всякий случай. Если на плате есть свои подтяжки, не ставьте их." },
        { en: "Measure the level of the signal pins first. This choice of pins has not been tried.", ru: "Сначала измерьте уровни сигнальных контактов. Этот набор выводов не проверялся." },
      ],
    },
  ],
  name: "Olimex CAMERA-OV2640",
  url: page,
  note: "Parallel data on a 2x9 header. The two rows are too close for a breadboard, use female jumper wires.",
  box: [170, 170],
  pins: contacts.map(([label, text, attrs], i) => pin(label, 21 + 16 * Math.floor(i / 2), i % 2 ? 158 : 142, text, label, { contact: "pad", form: "header", ...attrs })),
  size: { mm: [27, 27], source: "estimated", ref: "Nominal 27 × 27 mm in the user manual. Compare the delivered board" },
  about: {
    manufacturer: "Olimex",
    model: "CAMERA-OV2640",
    ic: "OmniVision OV2640",
    category: "camera",
    level: "functional",
    supply: "3.3 V",
    limitations: "1600 × 1200. No picture buffer: the controller must take every picture at full speed. ESP32-C3 and ESP32-C6 have no camera interface, and the XIAO ESP32-S3 has too few header pins. The male header is on the back, the drawing shows it through the board.",
  },
  caption: "2 MP camera board, parallel data",
  prefix: "cam",
  overview,
  ruled: true,
  i2c: { addresses: [0x30], source: manual },
  maleHeader: true,
  artwork: {
    source: `[Olimex product page](${page}), [user manual](${manual})`,
    detail: "Pin order from the user manual. Outline is nominal, lens, holes and small parts are illustrative",
  },
  texts: {
    "2 MP camera board, parallel data": ["Плата камеры 2 Мп, параллельные данные", "2-MP-Kameraplatine, parallele Daten", "Placa de cámara de 2 MP, datos en paralelo"],
    "Parallel data on a 2x9 header. The two rows are too close for a breadboard, use female jumper wires.": ["Параллельные данные на гребёнке 2x9. Ряды слишком близки для макетной платы, берите провода с гнёздами.", "Parallele Daten an einer Stiftleiste 2x9. Die Reihen liegen für ein Steckbrett zu eng, Buchsenkabel verwenden.", "Datos en paralelo en un conector 2x9. Las filas están demasiado juntas para una protoboard, usa cables hembra."],
    "3.3 V supply": ["Питание 3,3 В", "3,3-V-Versorgung", "Alimentación de 3,3 V"],
  },
});
