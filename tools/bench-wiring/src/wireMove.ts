import { covered } from "./layout.ts";
import type { Diagram, Wire, analyze } from "./model.ts";

export type Side = "from" | "to";
export type Drop = { key?: string; point: number[]; problem?: string };
type Points = Map<string, number[]>;
const distance = ([x, y]: number[], [a, b]: number[]) =>
  Math.hypot(x - a, y - b);

// Resolve geometry before checking occupancy. Never skip a blocked hole in
// favour of a neighbouring free contact. SVG overlays cannot intercept snaps.
export function dropTarget(
  point: number[],
  points: Points,
  d: Diagram,
  wires: Wire[],
  wire: Wire,
  side: Side,
  { mounts, pins }: Pick<ReturnType<typeof analyze>, "mounts" | "pins">,
  canDetach: boolean,
): Drop {
  let key: string | undefined;
  let best = 10;
  for (const [k, p] of points) {
    const dist = distance(point, p);
    if (dist > best) continue;
    const x = d.devices.find((x) => k.startsWith(x.id + ":"))!;
    if (x.type === "bb830" && dist > 9) continue;
    if (dist === best && key && x.type === "bb830") continue;
    key = k;
    best = dist;
  }
  if (!key)
    return { point, problem: canDetach ? undefined : "Drop on a contact" };
  const result = { key, point: points.get(key)! };
  if (key === wire[side]) return result;
  const board = d.devices.find(
    (x) => x.type === "bb830" && key!.startsWith(x.id + ":"),
  );
  if (
    mounts.has(key) ||
    [...mounts.values()].includes(key) ||
    key === wire[side === "from" ? "to" : "from"] ||
    (board &&
      wires.some((w) => w.id !== wire.id && (w.from === key || w.to === key)))
  )
    return { ...result, problem: "Occupied contact" };
  if (
    board &&
    covered(
      board,
      pins.get(key)!,
      d.devices
        .filter((x) => x.mount === board.id || x.carrier === board.id)
        .map((x) => ({ ...x, mount: board.id })),
    )
  )
    return { ...result, problem: "Covered hole" };
  return result;
}

// Keep user bends unless the new end would double back on its last segment
// or turn a short connection into a disproportionate detour.
export function movedRoute(
  w: Wire,
  side: Side,
  dest: number[],
  points: Points,
) {
  if (!w.via?.length) return w.via;
  const start = points.get(w[side === "from" ? "to" : "from"])!;
  const via = [...w.via];
  if (side === "from") via.reverse();
  while (via.length) {
    const last = via.at(-1)!,
      prev = via.at(-2) || start;
    const backtrack =
      distance(prev, last) + distance(last, dest) - distance(prev, dest);
    const length = [...via, dest].reduce(
      (n, p, i) => n + distance(i ? via[i - 1] : start, p),
      0,
    );
    if (
      backtrack < Math.max(32, distance(prev, dest) * 0.7) &&
      length < distance(start, dest) * 2.5 + 48
    )
      break;
    via.pop();
  }
  return via.length ? (side === "from" ? via.reverse() : via) : undefined;
}
