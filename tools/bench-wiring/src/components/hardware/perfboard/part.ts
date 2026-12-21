import { defineGridBoard } from "../shared/solderGrid.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

export default defineGridBoard({
  type: "perfboard",
  similar: [{ manufacturer: "BusBoard Prototype Systems", mpn: "PAD1", source: "https://www.busboard.com/documents/datasheets/BPS-DAT-(PAD1)-Datasheet.pdf" }],
  name: "Perfboard, separate pads",
  url: "https://www.busboard.com/documents/datasheets/BPS-DAT-(PAD1)-Datasheet.pdf",
  initial: [80, 50],
  signal: "Separate pad",
  size: { source: "estimated", ref: "Entered size. Starts with the BusBoard PAD1, 80 × 50 mm and 31 × 19 holes" },
  about: {
    manufacturer: "Generic",
    model: "Perfboard, 2.54 mm, one pad per hole",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Drawn with plated holes. Boards with pads on one side only exist too. Enter size and hole count of your board.",
  },
  caption: "Every hole is separate",
  prefix: "PB",
  overview,
  solder: { holeMm: 0.94, padMm: 1.8 },
  artwork: { source: "[BusBoard PAD1](https://www.busboard.com/documents/datasheets/BPS-DAT-(PAD1)-Datasheet.pdf)", detail: "Pitch, hole diameter and pads on both sides. Pad diameter is typical" },
  help: {
    topic: () => "pad",
    texts: {
      pad: entry(
        0,
        "This hole has its own pad. It is not connected to its neighbours. A lead needs a solder joint, and a connection needs a wire or a bridge.",
        "У этого отверстия своя площадка. С соседними она не соединена. Вывод нужно припаять, а для соединения нужен провод или перемычка из припоя.",
        "Dieses Loch hat ein eigenes Pad ohne Verbindung zu den Nachbarn. Ein Draht braucht eine Lötstelle, eine Verbindung einen Draht oder eine Lötbrücke.",
        "Este orificio tiene su propio pad y no está unido a los vecinos. Un terminal necesita soldadura, y una conexión un cable o un puente.",
      ),
    },
  },
  texts: {
    "Perfboard, separate pads": ["Перфорированная плата, отдельные площадки", "Lochrasterplatine, einzelne Pads", "Placa perforada, pads separados"],
    "Every hole is separate": ["Каждое отверстие отдельно", "Jedes Loch ist getrennt", "Cada orificio está separado"],
    "Separate pad": ["Отдельная площадка", "Einzelnes Pad", "Pad separado"],
  },
});
