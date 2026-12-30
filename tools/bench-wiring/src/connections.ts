import type { Pin } from "./catalog.ts";
import type { Wire } from "./model.ts";

// A wire on the solder side lies on the pads and leaves the holes free.
export const inHole = (w: Pick<Wire, "side" | "link">) => w.side !== "bottom" && w.link !== "bridge";

// What a mated ribbon joins: contact groups of both parts, line by line. Empty
// when the ends do not belong together.
export function ribbonLines(w: Wire, from?: Pin, to?: Pin): [string, string][] {
  const [a, b] = [from?.ribbon, to?.ribbon];
  if (!a || !b || a.kind !== b.kind || a.gender === b.gender) return [];
  const far = new Map(b.lines.map(([line, group]) => [line, group]));
  const [x, y] = [w.from, w.to].map((k) => k.split(":")[0]);
  return a.lines.flatMap(([line, group]) => (group && far.get(line) ? [[x + "#" + group, y + "#" + far.get(line)] as [string, string]] : []));
}

type Pair = [string, string];
// The port pair keeps the cable selectable. Each conductor has its own edge.
export function connectionPairs(w: Wire, from?: Pin, to?: Pin): Pair[] {
  const port: Pair = [w.from, w.to];
  const a = from?.connector, b = to?.connector;
  if (a || b) {
    if (!a || !b || a.kind !== b.kind || a.gender === b.gender) return [];
    const x = w.from.split(":")[0], y = w.to.split(":")[0];
    return [port, [x + ":" + a.center, y + ":" + b.center], [x + ":" + a.sleeve, y + ":" + b.sleeve]];
  }
  if (from?.ribbon || to?.ribbon) {
    const lines = ribbonLines(w, from, to);
    return lines.length ? [port, ...lines] : [];
  }
  return [port];
}
