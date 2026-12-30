import { pd } from "../shared/output.ts";
import { definePart, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const product = "https://www.adafruit.com/product/5807";
const guide = "https://learn.adafruit.com/adafruit-husb238-usb-type-c-power-delivery-breakout";
const pinouts = guide + "/pinouts";
const page = from(product);

const part = definePart({
  type: "husb238",
  mpn: ["5807"],
  interfaces: [
    { name: "I²C", pins: ["SDA", "SCL"], note: "Address 0x08. No pull-ups and no logic supply on the board.", source: pinouts },
  ],
  modes: [
    { name: "Fixed by jumpers", how: "5 V and 1 A from the factory. Cut 5V and close 9V, 12V, 15V or 18V. All voltage jumpers open request 20 V. Close 2A for 2 A, open 1A and 2A for 3 A.", source: pinouts },
    { name: "Set over I²C", how: "The jumpers apply at power-up until a controller sends a new request.", source: pinouts },
  ],
  open: [
    "Header pitch and the order of the pads are not documented. The drawing places them for clarity.",
    "The guide shows the output pad as V+ in the pinout and as 3V in a picture caption.",
  ],
  name: "Adafruit 5807 · HUSB238",
  url: guide,
  note: "Measure V+ without a load before connecting a board, pump or GPIO. Pad order is drawn for clarity: read the silkscreen.",
  grid: [168, 132],
  terminals: [
    ["USB", 8, 66, "port", "USB-C sink · PD input", { usb: { form: "USB-C", end: "port" } }],
    ["V+", 44, 118, "pad", "PD output · set by jumpers or I²C", { dir: "supply", group: "OUT" }],
    ["GND", 60, 118, "pad", "Return", { ...ret("supply"), group: "GND" }],
    ["SDA", 76, 118, "pad", "I²C data", { dir: "od" }],
    ["SCL", 92, 118, "pad", "I²C clock", { dir: "od" }],
    ["D+", 44, 14, "pad", "USB data +"],
    ["D-", 60, 14, "pad", "USB data −"],
    ["+", 156, 50, "screw", "PD output · set by jumpers or I²C", { dir: "supply", group: "OUT", label: "+" }],
    ["-", 156, 82, "screw", "Return", { ...ret("supply"), group: "GND", label: "−" }],
  ],
  size: { mm: [24.5, 20.2], source: "verified", ref: "Adafruit product page, 24.5 × 20.2 × 4.9 mm", at: [0, 0, 154, 127] },
  ports: [{ name: "Terminal block", pins: ["+", "-"], contacts: page(2) }],
  about: {
    manufacturer: "Adafruit",
    model: "5807",
    category: "power",
    level: "functional",
    supply: "USB-C Power Delivery source, 5-20 V output by request",
    limitations: "HUSB238 sink. Requests 5 V and 1 A from the factory, 9-20 V and up to 3 A after changing jumpers or over I²C at address 0x08. The board has no regulator and no I²C pull-ups, so the controller needs its own supply and pull-ups. The charger must offer the requested voltage. Supplied with a header and a terminal block, not soldered.",
  },
  caption: "USB-C PD trigger, I²C or jumpers",
  overview,
  roles: { USB: "PD input", "V+": "PD output", SDA: "I²C SDA", SCL: "I²C SCL" },
  through: [["USB", "V+"]],
  i2c: { addresses: [0x08], source: pinouts },
  artwork: {
    source: `[Adafruit 5807](${product}), [pinouts](${pinouts})`,
    detail: "USB-C port, voltage and current jumpers, header pads and terminal block. Positions are illustrative",
  },
  texts: {
    "Adafruit 5807 · HUSB238": ["Adafruit 5807 · HUSB238", "Adafruit 5807 · HUSB238", "Adafruit 5807 · HUSB238"],
    "Measure V+ without a load before connecting a board, pump or GPIO. Pad order is drawn for clarity: read the silkscreen.": ["Измерьте V+ без нагрузки, прежде чем подключать плату, насос или GPIO. Порядок площадок условный: сверяйтесь с маркировкой.", "V+ ohne Last messen, bevor eine Platine, Pumpe oder ein GPIO angeschlossen wird. Die Reihenfolge der Pads ist schematisch: Aufdruck lesen.", "Mide V+ sin carga antes de conectar una placa, bomba o GPIO. El orden de los pads es ilustrativo: lee la serigrafía."],
    "USB-C sink · PD input": ["Приёмник USB-C · вход PD", "USB-C-Senke · PD-Eingang", "Receptor USB-C · entrada PD"],
    "PD output · set by jumpers or I²C": ["Выход PD · задаётся перемычками или по I²C", "PD-Ausgang · per Lötbrücken oder I²C", "Salida PD · por puentes o I²C"],
    "USB data +": ["Данные USB +", "USB-Daten +", "Datos USB +"],
    "USB data −": ["Данные USB −", "USB-Daten −", "Datos USB −"],
    "Adafruit product page, 24.5 × 20.2 × 4.9 mm": ["Страница товара Adafruit, 24,5 × 20,2 × 4,9 мм", "Adafruit-Produktseite, 24,5 × 20,2 × 4,9 mm", "Página del producto Adafruit, 24,5 × 20,2 × 4,9 mm"],
    "USB-C Power Delivery source, 5-20 V output by request": ["Источник USB-C Power Delivery, выход 5-20 В по запросу", "USB-C-Power-Delivery-Quelle, 5-20 V Ausgang auf Anfrage", "Fuente USB-C Power Delivery, salida de 5-20 V a petición"],
    "USB-C PD trigger, I²C or jumpers": ["Триггер USB-C PD, I²C или перемычки", "USB-C-PD-Trigger, I²C oder Lötbrücken", "Disparador USB-C PD, I²C o puentes"],
    "Terminal block": ["Клеммник", "Klemmenblock", "Bloque de bornes"],
  },
});

export default pd(part, ["+", "V+"], [5, 9, 12, 15, 18, 20]);
