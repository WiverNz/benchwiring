import { defineGridBoard } from "../shared/solderGrid.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

export default defineGridBoard({
  type: "stripboard",
  similar: [{ manufacturer: "BusBoard Prototype Systems", mpn: "ST1", source: "https://www.busboard.com/documents/datasheets/BPS-DAT-(ST1)-Datasheet.pdf" }],
  name: "Stripboard, copper below",
  url: "https://www.busboard.com/documents/datasheets/BPS-DAT-(ST1)-Datasheet.pdf",
  initial: [80, 50],
  signal: "Copper strip",
  strips: true,
  size: { source: "estimated", ref: "Entered size. Starts with the BusBoard ST1, 80 × 50 mm and 31 × 19 holes" },
  about: {
    manufacturer: "Generic",
    model: "Stripboard, 2.54 mm, single sided",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "One strip per row, always along the drawn width. Cut it wherever nets must part. Strip width is typical. Enter size and hole count of your board.",
  },
  caption: "Each row is one copper strip",
  prefix: "PB",
  overview,
  // Hole diameter from the data sheet. The strip width is typical.
  solder: { holeMm: 0.94, padMm: 2, copper: "bottom" },
  // The ST1 has four 0.125 inch holes, 2.8 and 1.6 inch apart.
  pose: { drills: [[4.44, 4.68, 3.18], [75.56, 4.68, 3.18], [4.44, 45.32, 3.18], [75.56, 45.32, 3.18]] },
  artwork: { source: "[BusBoard ST1](https://www.busboard.com/documents/datasheets/BPS-DAT-(ST1)-Datasheet.pdf)", detail: "Pitch, hole diameter, strips along the length, copper on one side and mounting holes. Strip width is typical" },
  help: {
    topic: () => "strip",
    texts: {
      strip: entry(
        0,
        "This hole shares one copper strip with its whole row. A cut or a mounting hole ends the strip there.",
        "Это отверстие на одной медной полоске со всем своим рядом. Разрез или крепёжное отверстие обрывает полоску.",
        "Dieses Loch liegt mit der ganzen Reihe auf einem Kupferstreifen. Ein Schnitt oder eine Befestigungsbohrung trennt ihn dort.",
        "Este orificio comparte una pista de cobre con toda su fila. Un corte o un orificio de montaje la interrumpe ahí.",
      ),
    },
  },
  texts: {
    "Stripboard, copper below": ["Плата с полосами, медь снизу", "Streifenrasterplatine, Kupfer unten", "Placa de tiras, cobre por debajo"],
    "Each row is one copper strip": ["Каждый ряд - одна полоска", "Jede Reihe ist ein Streifen", "Cada fila es una pista"],
    "Copper strip": ["Медная полоска", "Kupferstreifen", "Pista de cobre"],
  },
});
