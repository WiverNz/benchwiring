import { outputs } from "../shared/output.ts";
import { definePart, from, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const product = "https://joy-it.net/en/products/SBC-POW-BB";
const manual = "https://joy-it.net/files/files/Produkte/SBC-POW-BB/SBC-POW-BB_Manual.pdf";
const data = from(manual);

const part = definePart({
  type: "breadPower",
  mpn: ["SBC-POW-BB"],
  open: [
    "Ordered as DEBO BREAD POWER. Joy-IT lists the same name, Bread Power, as SBC-POW-BB. Confirm on delivery.",
    "Pin positions under the board, the voltage switches and the polarity of the DC jack are not documented.",
    "Protection circuits and the regulator are not documented.",
  ],
  name: "Joy-IT Bread Power · SBC-POW-BB",
  url: product,
  note: "Set each rail side to 0, 3.3 or 5 V and measure it before anything goes on the breadboard. Pin positions are drawn for clarity.",
  grid: [446, 196],
  terminals: [
    ["DC", 60, 10, "port", "5.5 × 2.1 mm jack · 6-12 V input", { range: [6, 12], group: "DC" }],
    ["USB", 224, 10, "port", "USB-A · 5 V input, or output with the jack in use", { usb: { form: "USB-A", end: "port" } }],
    ["MICRO", 386, 10, "port", "Micro-USB · 5 V input", { usb: { form: "Micro-B", end: "port" } }],
    ["A+", 16, 150, "lead", "Rail side A · 0, 3.3 or 5 V", { dir: "supply" }],
    ["A-", 16, 172, "lead", "Return", { ...ret("supply"), group: "GND" }],
    ["B+", 430, 150, "lead", "Rail side B · 0, 3.3 or 5 V", { dir: "supply" }],
    ["B-", 430, 172, "lead", "Return", { ...ret("supply"), group: "GND" }],
    ["3V3", 199, 120, "lead", "3.3 V pin", { volts: 3.3, domain: "logic", source: true }],
    ["5V", 223, 120, "lead", "5 V pin", { volts: 5, domain: "logic", source: true }],
    ["GND", 247, 120, "lead", "Return", { ...ret("supply"), group: "GND" }],
  ],
  size: { mm: [70, 30], source: "verified", ref: "Joy-IT manual, about 70 × 15 × 30 mm" },
  ports: [{ name: "DC jack", pins: ["DC"], kind: data("5.5x2.1"), gender: data("jack") }],
  about: {
    manufacturer: "Joy-IT",
    model: "SBC-POW-BB",
    category: "power",
    level: "partial",
    supply: "6-12 V at the DC jack, or 5 V over USB-A or Micro-USB",
    limitations: "Breadboard supply, at most 700 mA. Each rail side gives 0, 3.3 or 5 V. 3.3 V, 5 V and GND also on pins. With the jack in use the USB-A port can feed another device. Seating on the breadboard, polarity of the jack and protections are not documented, so the drawing does not mount it. For dry rooms only.",
  },
  caption: "Breadboard power supply",
  overview,
  roles: { DC: "DC input", USB: "USB-A", MICRO: "Micro-USB", "A+": "Rail A", "B+": "Rail B" },
  ruled: true,
  gives: [{ pin: "A+", ma: 700, source: manual }, { pin: "B+", ma: 700, source: manual }],
  artwork: {
    source: `[Joy-IT SBC-POW-BB](${product}), [manual](${manual})`,
    detail: "Board with DC jack, USB-A and Micro-USB on one edge and rail pins at both ends. Positions are illustrative",
  },
  texts: {
    "Joy-IT Bread Power · SBC-POW-BB": ["Joy-IT Bread Power · SBC-POW-BB", "Joy-IT Bread Power · SBC-POW-BB", "Joy-IT Bread Power · SBC-POW-BB"],
    "Set each rail side to 0, 3.3 or 5 V and measure it before anything goes on the breadboard. Pin positions are drawn for clarity.": ["Установите каждую сторону шин на 0, 3,3 или 5 В и измерьте её, прежде чем ставить что-то на макетку. Положение выводов условное.", "Jede Schienenseite auf 0, 3,3 oder 5 V stellen und messen, bevor etwas auf das Steckbrett kommt. Die Lage der Pins ist schematisch.", "Ajusta cada lado de los raíles a 0, 3,3 o 5 V y mídelo antes de poner nada en la protoboard. La posición de los pines es ilustrativa."],
    "5.5 × 2.1 mm jack · 6-12 V input": ["Гнездо 5,5 × 2,1 мм · вход 6-12 В", "Buchse 5,5 × 2,1 mm · Eingang 6-12 V", "Toma 5,5 × 2,1 mm · entrada 6-12 V"],
    "USB-A · 5 V input, or output with the jack in use": ["USB-A · вход 5 В или выход при питании от гнезда", "USB-A · 5-V-Eingang, oder Ausgang bei Speisung über die Buchse", "USB-A · entrada de 5 V, o salida si se usa la toma"],
    "Micro-USB · 5 V input": ["Micro-USB · вход 5 В", "Micro-USB · 5-V-Eingang", "Micro-USB · entrada de 5 V"],
    "Rail side A · 0, 3.3 or 5 V": ["Сторона шин A · 0, 3,3 или 5 В", "Schienenseite A · 0, 3,3 oder 5 V", "Lado de raíl A · 0, 3,3 o 5 V"],
    "Rail side B · 0, 3.3 or 5 V": ["Сторона шин B · 0, 3,3 или 5 В", "Schienenseite B · 0, 3,3 oder 5 V", "Lado de raíl B · 0, 3,3 o 5 V"],
    "3.3 V pin": ["Вывод 3,3 В", "3,3-V-Pin", "Pin de 3,3 V"],
    "5 V pin": ["Вывод 5 В", "5-V-Pin", "Pin de 5 V"],
    "Joy-IT manual, about 70 × 15 × 30 mm": ["Руководство Joy-IT, около 70 × 15 × 30 мм", "Joy-IT-Anleitung, etwa 70 × 15 × 30 mm", "Manual de Joy-IT, unos 70 × 15 × 30 mm"],
    "6-12 V at the DC jack, or 5 V over USB-A or Micro-USB": ["6-12 В на гнезде DC или 5 В через USB-A или Micro-USB", "6-12 V an der DC-Buchse oder 5 V über USB-A oder Micro-USB", "6-12 V en la toma DC, o 5 V por USB-A o Micro-USB"],
    "Breadboard power supply": ["Блок питания для макетки", "Steckbrett-Netzteil", "Fuente para protoboard"],
    "DC jack": ["Гнездо DC", "DC-Buchse", "Toma DC"],
  },
});

export default outputs(part, [
  [{ key: "sideA", label: "Rail A (V)", values: ["Off", 3.3, 5], optional: true }, ["A+"]],
  [{ key: "sideB", label: "Rail B (V)", values: ["Off", 3.3, 5], optional: true }, ["B+"]],
]);
