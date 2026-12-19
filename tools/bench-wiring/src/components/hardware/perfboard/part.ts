import { definePart, pin, type Model } from "../shared/contract.ts";
import { even } from "../shared/solderBoard.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

const initial: [number, number] = [80, 50];
// Rows like a spreadsheet: A to Z, then AA.
const row = (i: number) => (i < 26 ? "" : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26));
// The largest grid that fits. Real boards often have fewer holes, so the count can be entered.
export const fitting = ([w, h]: [number, number]): [number, number] => [Math.floor(w / 2.54 + 1e-9), Math.floor(h / 2.54 + 1e-9)];

function build(size: [number, number], [columns, rows]: [number, number]): Pick<Model, "w" | "h" | "pins"> {
  const [w, h] = size.map(even);
  const pins = Array.from({ length: rows }, (_, j) =>
    Array.from({ length: columns }, (_, i) =>
      pin(row(j) + (i + 1), w / 2 + i * 16 - (columns - 1) * 8, h / 2 + j * 16 - (rows - 1) * 8, "Separate pad", row(j) + (i + 1)),
    ),
  ).flat();
  return { w, h, pins };
}
const base = build(initial, fitting(initial));
const part = definePart({
  type: "perfboard",
  name: "Perfboard, separate pads",
  url: "https://www.busboard.com/documents/datasheets/BPS-DAT-(PAD1)-Datasheet.pdf",
  box: [base.w, base.h],
  pins: base.pins,
  size: { mm: initial, source: "estimated", ref: "Entered size. Starts with the BusBoard PAD1, 80 × 50 mm and 31 × 19 holes" },
  about: {
    manufacturer: "Generic",
    model: "Perfboard, 2.54 mm, one pad per hole",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Drawn with plated holes. Boards with pads on one side only exist too. Enter size and hole count of your board.",
  },
  caption: "Every hole is separate",
  section: "solder",
  prefix: "PB",
  overview,
  solder: { layout: "grid", holeMm: 0.94, padMm: 1.8, drills: [], size: { initial, min: 10, max: 200, holes: 2500 } },
  variant: (d) => (d.outline || d.holes ? sized(d.outline ?? initial, d.holes) : undefined),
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
export default part;

// One model per size, because layout and drawing ask for it very often.
const sizes = new Map<string, Model>();
function sized(size: [number, number], holes = fitting(size)): Model {
  const key = [...size, ...holes].join("x");
  if (!sizes.has(key)) {
    if (sizes.size > 50) sizes.clear();
    const { w, h, pins } = build(size, holes);
    sizes.set(key, { ...part.model, w, h, pins, size: { ...part.model.size!, mm: size, at: [0, 0, w, h] } });
  }
  return sizes.get(key)!;
}
