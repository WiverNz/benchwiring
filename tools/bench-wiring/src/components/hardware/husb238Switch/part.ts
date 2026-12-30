import { pd } from "../shared/output.ts";
import { definePart, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const product = "https://www.adafruit.com/product/5991";
const guide = "https://learn.adafruit.com/adafruit-usb-type-c-power-delivery-switchable-breakout";
const pinouts = guide + "/pinouts";
const page = from(pinouts);

const part = definePart({
  type: "husb238Switch",
  mpn: ["5991"],
  interfaces: [
    { name: "I²C", pins: ["QT.SDA", "QT.SCL"], note: "STEMMA QT connector, address 0x08. The voltage on its red wire is not documented.", source: pinouts },
  ],
  modes: [
    { name: "DIP switch", how: "Turn on one of 5V, 9V, 12V, 15V, 18V or 20V. With every switch off the board requests the highest voltage the charger offers, up to 20 V.", source: pinouts },
    { name: "Set over I²C", how: "The switch setting applies at power-up until a controller sends a new request.", source: pinouts },
    { name: "Current", how: "ISet jumper closed requests 1.25 A, cut requests 3.25 A.", source: pinouts },
  ],
  open: [
    "Ordered as #5991. Confirm the fitted IC and current jumper on arrival.",
    "The product page names the HUSB238 and also a HUSB328 E-Marker variant with 5 A. The guide gives 1.25 A or 3.25 A by jumper.",
    "Pad positions are not documented. The drawing places them for clarity.",
  ],
  name: "Adafruit 5991 · PD switchable",
  url: guide,
  note: "With every DIP switch off it requests up to 20 V. Set one switch and measure + without a load before connecting a board, pump or GPIO.",
  grid: [196, 150],
  terminals: [
    ["USB", 98, 8, "port", "USB-C sink · PD input", { usb: { form: "USB-C", end: "port" } }],
    ["+", 82, 142, "screw", "PD output · set by DIP switch or I²C", { dir: "supply", group: "OUT" }],
    ["-", 114, 142, "screw", "Return", { ...ret("supply"), group: "GND", label: "−" }],
    ["D+", 140, 18, "pad", "USB data +"],
    ["D-", 156, 18, "pad", "USB data −"],
    ["OFF1", 40, 18, "pad", "Off switch · closed turns the output off", { label: "OFF" }],
    ["OFF2", 56, 18, "pad", "Off switch · closed turns the output off", { label: "OFF" }],
    ["QT.GND", 8, 50, "port", "STEMMA QT · black · return", { ...ret("supply"), group: "GND", form: "JST-SH", label: "GND" }],
    ["QT.V", 8, 66, "port", "STEMMA QT · red · voltage not documented", { form: "JST-SH", label: "V" }],
    ["QT.SDA", 8, 82, "port", "STEMMA QT · blue · I²C data", { dir: "od", form: "JST-SH", label: "SDA" }],
    ["QT.SCL", 8, 98, "port", "STEMMA QT · yellow · I²C clock", { dir: "od", form: "JST-SH", label: "SCL" }],
  ],
  size: { mm: [29.1, 20.3], source: "verified", ref: "Adafruit product page, 29.1 × 20.3 × 10.1 mm. Contacts drawn wider apart", at: [0, 0, 184, 128] },
  ports: [
    { name: "Terminal block", pins: ["+", "-"], contacts: page(2) },
    { name: "STEMMA QT", pins: ["QT.GND", "QT.V", "QT.SDA", "QT.SCL"], kind: from(product)("JST SH"), contacts: page(4) },
  ],
  about: {
    manufacturer: "Adafruit",
    model: "5991",
    category: "power",
    level: "functional",
    supply: "USB-C Power Delivery source, 5-20 V output by request",
    limitations: "HUSB238 sink with a six-way DIP switch for 5, 9, 12, 15, 18 or 20 V. All switches off requests the highest voltage the charger offers. Also set over I²C at address 0x08 through STEMMA QT. Green LED on the output, OFF pads for a switch. The charger must offer the requested voltage. Exact variant to confirm.",
  },
  caption: "USB-C PD trigger, DIP switch",
  overview,
  roles: { USB: "PD input", "+": "PD output" },
  through: [["USB", "+"]],
  artwork: {
    source: `[Adafruit 5991](${product}), [pinouts](${pinouts})`,
    detail: "USB-C port at the top, STEMMA QT at the left, DIP switch at the right, terminal block below. Positions are illustrative",
  },
  texts: {
    "Adafruit 5991 · PD switchable": ["Adafruit 5991 · PD с переключателем", "Adafruit 5991 · PD mit Schalter", "Adafruit 5991 · PD conmutable"],
    "With every DIP switch off it requests up to 20 V. Set one switch and measure + without a load before connecting a board, pump or GPIO.": ["Если все DIP-переключатели выключены, плата запрашивает до 20 В. Включите один и измерьте + без нагрузки, прежде чем подключать плату, насос или GPIO.", "Sind alle DIP-Schalter aus, fordert sie bis zu 20 V an. Einen Schalter setzen und + ohne Last messen, bevor eine Platine, Pumpe oder ein GPIO angeschlossen wird.", "Con todos los interruptores DIP apagados pide hasta 20 V. Activa uno y mide + sin carga antes de conectar una placa, bomba o GPIO."],
    "PD output · set by DIP switch or I²C": ["Выход PD · задаётся DIP-переключателем или по I²C", "PD-Ausgang · per DIP-Schalter oder I²C", "Salida PD · por interruptor DIP o I²C"],
    "Off switch · closed turns the output off": ["Выключатель · замкнутый отключает выход", "Ausschalter · geschlossen schaltet den Ausgang ab", "Interruptor · cerrado apaga la salida"],
    "STEMMA QT · black · return": ["STEMMA QT · чёрный · общий", "STEMMA QT · schwarz · Rückleiter", "STEMMA QT · negro · retorno"],
    "STEMMA QT · red · voltage not documented": ["STEMMA QT · красный · напряжение не указано", "STEMMA QT · rot · Spannung nicht dokumentiert", "STEMMA QT · rojo · tensión no documentada"],
    "STEMMA QT · blue · I²C data": ["STEMMA QT · синий · данные I²C", "STEMMA QT · blau · I²C-Daten", "STEMMA QT · azul · datos I²C"],
    "STEMMA QT · yellow · I²C clock": ["STEMMA QT · жёлтый · синхронизация I²C", "STEMMA QT · gelb · I²C-Takt", "STEMMA QT · amarillo · reloj I²C"],
    "Adafruit product page, 29.1 × 20.3 × 10.1 mm. Contacts drawn wider apart": ["Страница товара Adafruit, 29,1 × 20,3 × 10,1 мм. Контакты нарисованы шире", "Adafruit-Produktseite, 29,1 × 20,3 × 10,1 mm. Kontakte weiter auseinander gezeichnet", "Página del producto Adafruit, 29,1 × 20,3 × 10,1 mm. Contactos dibujados más separados"],
    "USB-C PD trigger, DIP switch": ["Триггер USB-C PD, DIP-переключатель", "USB-C-PD-Trigger, DIP-Schalter", "Disparador USB-C PD, interruptor DIP"],
  },
});

export default pd(part, ["+"], [5, 9, 12, 15, 18, 20]);
