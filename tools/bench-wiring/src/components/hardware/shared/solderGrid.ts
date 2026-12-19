import { definePart, pin, type Model, type Part, type PartInput } from "./contract.ts";
import { even } from "./solderBoard.ts";

// Boards that are sold in any size: a plain grid of 2.54 mm holes. `strips`
// joins every row over the whole width, like stripboard.
type Pair = [number, number];
// Rows like a spreadsheet: A to Z, then AA.
const row = (i: number) => (i < 26 ? "" : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26));
// The largest grid that fits. Real boards often have fewer holes, so the count can be entered.
export const fitting = ([w, h]: Pair): Pair => [Math.floor(w / 2.54 + 1e-9), Math.floor(h / 2.54 + 1e-9)];

type Input = Omit<PartInput, "section" | "solder" | "variant" | "size"> & {
  initial: Pair;
  size: { source: "estimated"; ref: string };
  signal: string;
  strips?: boolean;
  solder: { holeMm: number; padMm: number; copper?: "bottom" };
};
export function defineGridBoard({ initial, signal, strips, solder, size, ...input }: Omit<Input, "box" | "pins">): Part {
  function build(mm: Pair, [columns, rows]: Pair): Pick<Model, "w" | "h" | "pins"> {
    const [w, h] = mm.map(even);
    const pins = Array.from({ length: rows }, (_, j) =>
      Array.from({ length: columns }, (_, i) =>
        pin(row(j) + (i + 1), w / 2 + i * 16 - (columns - 1) * 8, h / 2 + j * 16 - (rows - 1) * 8, signal, row(j) + (i + 1), strips ? { group: "row " + row(j) } : {}),
      ),
    ).flat();
    return { w, h, pins };
  }
  const base = build(initial, fitting(initial));
  const part = definePart({
    ...input,
    box: [base.w, base.h],
    pins: base.pins,
    size: { mm: initial, ...size },
    section: "solder",
    solder: { layout: strips ? "strips" : "grid", drills: [], size: { initial, min: 10, max: 200, holes: 2500 }, ...solder },
    variant: (d) => (d.outline || d.holes ? sized(d.outline ?? initial, d.holes) : undefined),
  } as PartInput);
  // One model per size, because layout and drawing ask for it very often.
  const sizes = new Map<string, Model>();
  function sized(mm: Pair, holes = fitting(mm)): Model {
    const key = [...mm, ...holes].join("x");
    if (!sizes.has(key)) {
      if (sizes.size > 50) sizes.clear();
      const { w, h, pins } = build(mm, holes);
      sizes.set(key, { ...part.model, w, h, pins, size: { ...part.model.size!, mm, at: [0, 0, w, h] } });
    }
    return sizes.get(key)!;
  }
  return part;
}
