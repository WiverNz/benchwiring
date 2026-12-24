import { definePart, from, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wago = from("https://netxl.com/netxl.com/docs/221-415-data-sheet.pdf");

export default definePart({
  type: "leverSplice5",
  mpn: ["221-415"],
  name: "WAGO 221-415",
  url: "https://www.wago.com/global/p/221-415",
  note: "All five clamps are joined. Strip 11 mm and pull each wire gently.",
  grid: [188, 117],
  terminals: ["1", "2", "3", "4", "5"].map((id, i): Terminal => [id, 22 + i * 37, 106, "port", "Lever clamp", { group: "link" }]),
  size: { mm: [29.9, 18.6], source: "verified", ref: "WAGO 221-415 data sheet, distributor copy" },
  ports: [
    { name: "Lever clamps", pins: ["1", "2", "3", "4", "5"], contacts: wago(5), maxVolts: wago(450), maxAmps: wago(32), wireMm2: wago([0.2, 4]), stripMm: wago(11) },
  ],
  about: {
    manufacturer: "WAGO",
    model: "221-415",
    category: "cable",
    level: "physical",
    supply: "Passive",
    limitations: "Joins five stripped wires. Solid and stranded wires from 0.2 to 4 mm², fine-stranded from 0.14 mm². 450 V and 32 A by IEC/EN 60664-1.",
  },
  caption: "Five-wire lever splice",
  overview,
  splice: true,
  artwork: {
    source: "[WAGO 221-415 data sheet, distributor copy](https://netxl.com/netxl.com/docs/221-415-data-sheet.pdf)",
    detail: "Transparent housing, five orange levers, common bar",
  },
  texts: {
    "All five clamps are joined. Strip 11 mm and pull each wire gently.": ["Все пять зажимов соединены. Зачистите 11 мм и слегка потяните каждый провод.", "Alle fünf Klemmen sind verbunden. 11 mm abisolieren und jede Ader leicht ziehen.", "Las cinco pinzas están unidas. Pela 11 mm y tira suavemente de cada hilo."],
    "Five-wire lever splice": ["Рычажная клемма на 5 проводов", "Hebelklemme für 5 Adern", "Empalme de palanca para 5 hilos"],
    "WAGO 221-415 data sheet, distributor copy": ["Техническое описание WAGO 221-415, копия дистрибьютора", "WAGO 221-415 Datenblatt, Kopie eines Händlers", "Hoja de datos WAGO 221-415, copia de un distribuidor"],
  },
});
