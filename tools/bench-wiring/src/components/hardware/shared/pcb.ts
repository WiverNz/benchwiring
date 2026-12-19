import { definePart, pin, type Part, type PartInput, type Pin, type Port } from "./contract.ts";

// Parts of a custom PCB share one enlarged scale. At breadboard scale the
// 0.8 mm pads of a module could not be selected. Here that pitch is 16 units,
// like two holes. Parts and outline stay true to each other.
export const pcbUnitsPerMm = 20;
export const mm = (n: number) => Math.round(n * pcbUnitsPerMm * 100) / 100;

type Pad = [id: string, x: number, y: number, signal: string, label?: string, attrs?: Partial<Pin>];
type Input = Omit<Part, "model" | "carrier"> & {
  name: string;
  url?: string;
  note?: string;
  ports?: Port[];
  // All in mm. `area` is the drawing with its pads, `body` the part inside it.
  area: [number, number];
  body: [x: number, y: number, w: number, h: number];
  pads: Pad[];
  // Where the size comes from, or that it is only typical.
  ref: string;
};
export function definePcbPart({ area, body, pads, ref, ...rest }: Input): Part {
  return definePart({
    smallPins: true,
    ...rest,
    carrier: "pcb",
    box: [mm(area[0]), mm(area[1])],
    pins: pads.map(([id, x, y, signal, label = id, attrs]) => pin(id, mm(x), mm(y), signal, label, { contact: "smd", ...attrs })),
    size: { mm: [body[2], body[3]], source: "pcb", ref, at: [mm(body[0]), mm(body[1]), mm(body[2]), mm(body[3])] },
  } as PartInput);
}
// Chip parts with a pad at each end.
export function twoPads([l, w]: [number, number], pitch: number, ids: [string, string], signals: [string, string]) {
  const area: [number, number] = [pitch + 1.4, Math.max(w, 0.8) + 0.6];
  const [cx, cy] = [area[0] / 2, area[1] / 2];
  return {
    area,
    body: [cx - l / 2, cy - w / 2, l, w] as [number, number, number, number],
    pads: ids.map((id, i): Pad => [id, cx + (i ? pitch / 2 : -pitch / 2), cy, signals[i]]),
  };
}
