import { definePart, from, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const wago = from("https://cdn.yesss.co.uk/documents/59447.pdf");

export default definePart({
  type: "leverSplice2",
  mpn: ["221-412"],
  name: "WAGO 221-412",
  url: "https://www.wago.com/global/p/221-412",
  note: "Both clamps are joined. Strip 11 mm and pull each wire gently.",
  grid: [83, 117],
  terminals: ["1", "2"].map((id, i): Terminal => [id, 22 + i * 37, 106, "port", "Lever clamp", { group: "link" }]),
  size: { mm: [13.1, 18.6], source: "verified", ref: "WAGO 221-412 data sheet, distributor copy" },
  ports: [
    { name: "Lever clamps", pins: ["1", "2"], contacts: wago(2), maxVolts: wago(450), maxAmps: wago(32), wireMm2: wago([0.2, 4]), stripMm: wago(11) },
  ],
  about: {
    manufacturer: "WAGO",
    model: "221-412",
    category: "cable",
    level: "physical",
    supply: "Passive",
    limitations: "Joins two stripped wires. Solid and stranded wires from 0.2 to 4 mm², fine-stranded from 0.14 mm². 450 V and 32 A by IEC/EN 60664-1.",
  },
  caption: "Two-wire lever splice",
  overview,
  splice: true,
  artwork: {
    source: "[WAGO 221-412 data sheet, distributor copy](https://cdn.yesss.co.uk/documents/59447.pdf)",
    detail: "Transparent housing, two orange levers, common bar",
  },
  texts: {
    "Both clamps are joined. Strip 11 mm and pull each wire gently.": ["Оба зажима соединены. Зачистите 11 мм и слегка потяните каждый провод.", "Beide Klemmen sind verbunden. 11 mm abisolieren und jede Ader leicht ziehen.", "Las dos pinzas están unidas. Pela 11 mm y tira suavemente de cada hilo."],
    "Two-wire lever splice": ["Рычажная клемма на 2 провода", "Hebelklemme für 2 Adern", "Empalme de palanca para 2 hilos"],
    "WAGO 221-412 data sheet, distributor copy": ["Техническое описание WAGO 221-412, копия дистрибьютора", "WAGO 221-412 Datenblatt, Kopie eines Händlers", "Hoja de datos WAGO 221-412, copia de un distribuidor"],
  },
});
