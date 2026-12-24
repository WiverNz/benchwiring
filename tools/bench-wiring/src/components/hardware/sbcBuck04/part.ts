import { definePart, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const product = "https://joy-it.net/en/products/SBC-Buck04-5V";
const sheet = "https://joy-it.net/files/files/Produkte/SBC-BUCK04-5V/SBC-Buck04-5V_Datasheet_2022-05-31.pdf";
const manual = "https://joy-it.net/files/files/Produkte/SBC-BUCK04-5V/SBC-Buck04-5V_Manual_2022-03-24.pdf";
const data = from(sheet);

export default definePart({
  type: "sbcBuck04",
  mpn: ["SBC-Buck04-5V"],
  open: [
    "Ordered as SBC-BUCK4. Joy-IT sells it as SBC-Buck04-5V, check the label for the output voltage.",
    "Wire gauge, protection circuits and the converter chip are not documented.",
  ],
  name: "Joy-IT SBC-Buck04-5V",
  url: product,
  note: "Fixed 5 V from 10-40 V on three leads: red in, yellow out, black common. Measure yellow to black without a load before connecting a board.",
  grid: [520, 430],
  terminals: [
    ["IN+", 12, 170, "lead", "Red · input 10-40 V", { range: [10, 40], group: "IN" }],
    ["GND", 12, 215, "lead", "Black · common return", { ...ret("supply"), group: "GND" }],
    ["OUT+", 12, 260, "lead", "Yellow · 5 V output", { volts: 5, domain: "supply", source: true, group: "OUT" }],
  ],
  size: { mm: [34, 67], source: "verified", ref: "Joy-IT data sheet, 34 × 67 × 22 mm. Leads of about 150 mm drawn shorter", at: [300, 4, 214, 422] },
  ports: [{ name: "Connection cable", pins: ["IN+", "GND", "OUT+"], contacts: data(3), maxVolts: data(40), maxAmps: data(6) }],
  about: {
    manufacturer: "Joy-IT",
    model: "SBC-Buck04-5V",
    category: "power",
    level: "functional",
    supply: "10-40 V DC in, at most 3.5 A",
    limitations: "Step-down converter with a fixed 5 V output, up to 6 A and 30 W. IP64 housing with three leads of about 150 mm: red input +, yellow output +, black common for input and output. Not adjustable. Protection circuits not documented.",
  },
  caption: "Step-down 5 V, sealed",
  overview,
  roles: { "IN+": "Converter input", "OUT+": "5 V output", GND: "Common return" },
  through: [["IN+", "OUT+"]],
  ruled: true,
  gives: [{ pin: "OUT+", ma: 6000, source: sheet }],
  artwork: {
    source: `[Joy-IT SBC-Buck04-5V](${product}), [data sheet](${sheet}), [manual](${manual})`,
    detail: "Sealed housing with three leads leaving one side. Outline at the published size, leads shortened",
  },
  texts: {
    "Fixed 5 V from 10-40 V on three leads: red in, yellow out, black common. Measure yellow to black without a load before connecting a board.": ["Постоянные 5 В из 10-40 В на трёх проводах: красный вход, жёлтый выход, чёрный общий. Измерьте жёлтый относительно чёрного без нагрузки, прежде чем подключать плату.", "Feste 5 V aus 10-40 V an drei Adern: rot Eingang, gelb Ausgang, schwarz gemeinsam. Gelb gegen Schwarz ohne Last messen, bevor eine Platine angeschlossen wird.", "5 V fijos desde 10-40 V en tres cables: rojo entrada, amarillo salida, negro común. Mide amarillo contra negro sin carga antes de conectar una placa."],
    "Red · input 10-40 V": ["Красный · вход 10-40 В", "Rot · Eingang 10-40 V", "Rojo · entrada 10-40 V"],
    "Black · common return": ["Чёрный · общий", "Schwarz · gemeinsamer Rückleiter", "Negro · retorno común"],
    "Yellow · 5 V output": ["Жёлтый · выход 5 В", "Gelb · 5-V-Ausgang", "Amarillo · salida de 5 V"],
    "Joy-IT data sheet, 34 × 67 × 22 mm. Leads of about 150 mm drawn shorter": ["Техническое описание Joy-IT, 34 × 67 × 22 мм. Провода около 150 мм показаны короче", "Joy-IT-Datenblatt, 34 × 67 × 22 mm. Adern von etwa 150 mm kürzer gezeichnet", "Hoja de datos Joy-IT, 34 × 67 × 22 mm. Cables de unos 150 mm dibujados más cortos"],
    "10-40 V DC in, at most 3.5 A": ["Вход 10-40 В DC, не более 3,5 А", "10-40 V DC Eingang, höchstens 3,5 A", "Entrada 10-40 V DC, como máximo 3,5 A"],
    "Step-down 5 V, sealed": ["Понижающий на 5 В, герметичный", "Abwärtswandler 5 V, dicht", "Reductor de 5 V, sellado"],
    "Connection cable": ["Соединительный кабель", "Anschlusskabel", "Cable de conexión"],
  },
});
