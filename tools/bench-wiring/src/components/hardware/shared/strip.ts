import type { Model, Part } from "./contract.ts";

// A header or socket strip in another length. Contacts keep their IDs, way 1 of
// the drawn part is the pattern for all others.
const made = new Map<string, Model>();
export function strip(part: Part, ways: number | undefined, name: string): Model | undefined {
  if (!ways || ways === part.ways!.initial) return;
  const key = part.type + ways;
  if (!made.has(key)) {
    const { model } = part;
    const first = model.pins.filter((p) => p.group === "way1");
    const w = ways * 16;
    const size = model.size!;
    made.set(key, {
      ...model,
      name,
      w,
      pins: Array.from({ length: ways }, (_, i) =>
        first.map((p) => ({ ...p, id: p.id.replace("1", String(i + 1)), label: p.label.replace("1", String(i + 1)), x: p.x + i * 16, group: "way" + (i + 1) })),
      ).flat(),
      size: { ...size, mm: [+(ways * 2.54).toFixed(2), size.mm[1]], at: [0, 0, w, size.at[3]] },
    });
  }
  return made.get(key)!;
}
