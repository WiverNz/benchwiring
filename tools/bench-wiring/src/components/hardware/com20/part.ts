import { barrel, definePart, from, ret, type Part } from "../shared/contract.ts";
import { poled } from "../shared/barrel.ts";
import { overview } from "./overview.ts";

const data = "https://www.secretjardin.com/technical-data/";
const sheet = from(data);

const part: Part = definePart({
  type: "com20",
  mpn: ["COM20"],
  open: [
    "Polarity of the plug is stated nowhere.",
    "Difference between COM20 R1.00 and COM20R1.",
    "Size of the housing.",
  ],
  name: "Secret Jardin Cosmorrow COM20",
  url: "https://www.secretjardin.com/bulbs-power-supplies/",
  note: "24 V output. The maker states no plug polarity. Measure it without a load and record it.",
  grid: [960, 270],
  terminals: [
    ["plug", 940, 76, "port", "5.5 × 2.1 mm barrel plug, 10 mm long", barrel("5.5x2.1", "plug", "center", "sleeve")],
    ["center", 830, 216, "port", "24 V pair · polarity open", { dir: "supply" }],
    ["sleeve", 890, 216, "port", "24 V pair · polarity open", { dir: "supply" }],
  ],
  size: { mm: [90, 42], source: "estimated", ref: "Housing size is not published. Proportions from the picture in the datasheet. Cables shortened from 60 and 180 cm", at: [110, 0, 567, 265] },
  ports: [{ name: "Barrel plug", pins: ["plug"], kind: sheet("5.5x2.1"), gender: sheet("plug"), maxVolts: sheet(24) }],
  about: {
    manufacturer: "Secret Jardin",
    model: "COM20",
    category: "power",
    level: "partial",
    supply: "24 V DC, 20 W output, 100-220 V AC input",
    limitations: "EAN 5425030266762. Low-voltage side only, the mains side is a closed adapter and has no contacts here. Not dimmable: switch or dim after it, between supply and lamp. Comes with pole clips for 16-25 mm. Its label in a maker picture reads COM20 R1.00, shops also list COM20R1. Compare the label of the delivered unit.",
  },
  caption: "24 V supply for one 20 W lamp",
  prefix: "psu",
  overview,
  ruled: true,
  feed: true,
  polar: true,
  // 20 W at 24 V.
  gives: [{ pin: "center", ma: 833, source: data }, { pin: "sleeve", ma: 833, source: data }],
  variant: (d) => poled(part, d.polarity, { signal: "24 V output", volts: 24, domain: "supply", source: true }, { signal: "Return", ...ret("supply") }),
  roles: { center: "Supply center", sleeve: "Supply sleeve" },
  artwork: {
    source: `[Technical data](${data}), datasheet COM of 2024-01-09`,
    detail: "Black inline adapter, mains cable with a generic plug, DC cable with a barrel plug",
  },
  texts: {
    "24 V output. The maker states no plug polarity. Measure it without a load and record it.": ["Выход 24 В. Производитель не указывает полярность штекера. Измерьте её без нагрузки и запишите.", "24-V-Ausgang. Der Hersteller nennt keine Polarität. Ohne Last messen und erfassen.", "Salida de 24 V. El fabricante no indica la polaridad. Mídela sin carga y regístrala."],
    "24 V supply for one 20 W lamp": ["Блок 24 В для одной лампы 20 Вт", "24-V-Netzteil für eine 20-W-Lampe", "Fuente de 24 V para una lámpara de 20 W"],
    "5.5 × 2.1 mm barrel plug, 10 mm long": ["Штекер 5,5 × 2,1 мм, длина 10 мм", "Hohlstecker 5,5 × 2,1 mm, 10 mm lang", "Conector cilíndrico 5,5 × 2,1 mm, 10 mm de largo"],
    "24 V pair · polarity open": ["Пара 24 В · полярность неизвестна", "24-V-Paar · Polarität offen", "Par de 24 V · polaridad sin confirmar"],
  },
});
export default part;
