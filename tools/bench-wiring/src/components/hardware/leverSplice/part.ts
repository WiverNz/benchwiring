import { definePart, from, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wago = from("https://cdn.yesss.co.uk/documents/59435.pdf");

export default definePart({
  type: "leverSplice",
  mpn: ["221-413"],
  name: "WAGO 221-413",
  url: "https://www.wago.com/global/p/221-413_995-012",
  note: "All three clamps are joined. Strip 11 mm and pull each wire gently.",
  grid: [118, 117],
  terminals: [1, 2, 3].map((n): Terminal => [String(n), 22 + (n - 1) * 37, 106, "port", "Lever clamp", { group: "link" }]),
  size: { mm: [18.7, 18.6], source: "verified", ref: "WAGO 221-413 data sheet" },
  ports: [
    { name: "Lever clamps", pins: ["1", "2", "3"], contacts: wago(3), maxVolts: wago(450), maxAmps: wago(32), wireMm2: wago([0.2, 4]), stripMm: wago(11) },
  ],
  about: {
    manufacturer: "WAGO",
    model: "221-413",
    category: "cable",
    level: "physical",
    supply: "Passive",
    limitations: "Joins three stripped wires. Use conductors from 0.2 to 4 mm².",
  },
  caption: "Three-wire lever splice",
  overview,
  splice: true,
  artwork: {
    source: "[WAGO 221-413 data sheet, distributor copy](https://cdn.yesss.co.uk/documents/59435.pdf)",
    detail: "Transparent housing, three orange levers, common bar",
  },
  texts: {
    "All three clamps are joined. Strip 11 mm and pull each wire gently.": ["Все три зажима соединены. Зачистите 11 мм и слегка потяните каждый провод.", "Alle drei Klemmen sind verbunden. 11 mm abisolieren und jede Ader leicht ziehen.", "Las tres pinzas están unidas. Pela 11 mm y tira suavemente de cada hilo."],
    "Three-wire lever splice": ["Рычажная клемма на 3 провода", "Hebelklemme für 3 Adern", "Empalme de palanca para 3 hilos"],
    "Lever clamp": ["Рычажный зажим", "Hebelklemme", "Pinza de palanca"],
    "Lever clamps": ["Рычажные зажимы", "Hebelklemmen", "Pinzas de palanca"],
  },
});
