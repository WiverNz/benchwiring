import { partOf } from "./components/hardware/registry.ts";
import { unitsPerMm, type Model, type Pin } from "./components/hardware/shared/contract.ts";
import type { Device, Evidence } from "./model.ts";
import type { Accept } from "./solder.ts";

// Copper that the maker put on a soldered board, and what a person removed from
// it. Cuts and drilled holes only separate. They never join anything.
export type Cut = { hole?: string; between?: [string, string]; evidence?: Evidence };
type Board = Pick<Device, "type" | "cuts" | "drills" | "outline" | "holes">;
const all: Accept = () => true;
const pitch = 16;
const shape = (x: Board): Model => partOf(x.type)!.variant?.(x) ?? partOf(x.type)!.model;
export const cutName = (c: Cut) => c.hole ?? [...c.between!].sort().join("-");

// Straight strips by group. Copper that branches has no entry, because nobody
// can tell from the holes alone what a cut in it separates.
const lines = new WeakMap<Model, Map<string, Pin[]>>();
export function strips(m: Model) {
  if (!lines.has(m)) {
    const groups = new Map<string, Pin[]>();
    for (const p of m.pins) if (p.group) groups.set(p.group, [...(groups.get(p.group) ?? []), p]);
    for (const [name, list] of groups) {
      list.sort((a, b) => a.x - b.x || a.y - b.y);
      const straight = [0, 1].some((turned) =>
        list.slice(1).every((p, i) => {
          const step = [p.x - list[i].x, p.y - list[i].y];
          return Math.abs(step[turned]) < 0.01 && Math.abs(step[1 - turned] - pitch) < 0.01;
        }),
      );
      if (!straight) groups.delete(name);
    }
    lines.set(m, groups);
  }
  return lines.get(m)!;
}
const stripOf = (m: Model, hole: string) => strips(m).get(m.pins.find((p) => p.id === hole)?.group ?? "");
export const neighbours = (m: Model, a: string, b: string) => {
  const ids = stripOf(m, a)?.map((p) => p.id) ?? [];
  return ids.includes(b) && Math.abs(ids.indexOf(a) - ids.indexOf(b)) === 1;
};
// A cutter at a hole removes the pad. Only copper on one side can be cut that way.
export const spotCut = (type: string) => partOf(type)?.solder?.copper === "bottom";

// Mounting holes in local units: [x, y, radius]. Those of the maker, then added ones.
export function drillsOf(x: Board): number[][] {
  const part = partOf(x.type)?.solder;
  if (!part) return [];
  const own = part.drills.map(([a, b, d]) => [a, b, (d * unitsPerMm) / 2]);
  if (!x.drills?.length) return own;
  const { w, h, size } = shape(x);
  const [mw, mh] = size!.mm;
  return [...own, ...x.drills.map(([a, b, d]) => [w / 2 + (a - mw / 2) * unitsPerMm, h / 2 + (b - mh / 2) * unitsPerMm, (d * unitsPerMm) / 2])];
}
const lost = new WeakMap<number[][], { m: Model; holes: Set<string>; through: Set<string> }>();
// Holes that a mounting hole removed, and those where it also parts the strip.
function drilled(x: Board) {
  if (!x.drills?.length) return;
  const m = shape(x);
  if (lost.get(x.drills)?.m !== m) {
    const { holeMm, padMm } = partOf(x.type)!.solder!;
    const drills = drillsOf(x);
    const hit = (p: Pin, reach: (r: number) => number) => drills.some(([a, b, r]) => Math.hypot(p.x - a, p.y - b) < reach(r));
    lost.set(x.drills, {
      m,
      holes: new Set(m.pins.filter((p) => hit(p, (r) => r + (holeMm * unitsPerMm) / 2)).map((p) => p.id)),
      // Copper that is left beside the drill still conducts.
      through: new Set(m.pins.filter((p) => hit(p, (r) => r - (padMm * unitsPerMm) / 2)).map((p) => p.id)),
    });
  }
  return lost.get(x.drills)!;
}
export const drilledHoles = (x: Board) => drilled(x)?.holes ?? new Set<string>();
// Nothing to solder to at this hole.
export const padless = (x: Board, hole: string, accept = all) =>
  !!drilled(x)?.holes.has(hole) || !!x.cuts?.some((c) => c.hole === hole && accept(c));

function parted(x: Board, accept: Accept) {
  const at = new Set<string>(drilled(x)?.through),
    between = new Set<string>();
  for (const c of x.cuts ?? []) {
    if (!accept(c)) continue;
    if (c.hole) at.add(c.hole);
    else between.add(cutName(c));
  }
  const apart = (p: Pin, q: Pin) => at.has(p.id) || at.has(q.id) || between.has([p.id, q.id].sort().join("-"));
  return { at, between, apart };
}
// New groups of the holes whose strip is no longer whole.
export function pieces(x: Board, accept = all) {
  const result = new Map<string, string | undefined>();
  if (!x.cuts?.length && !x.drills?.length) return result;
  const { at, between, apart } = parted(x, accept);
  if (!at.size && !between.size) return result;
  for (const [name, list] of strips(shape(x))) {
    if (!list.slice(1).some((p, i) => apart(list[i], p))) continue;
    let n = 0;
    list.forEach((p, i) => {
      if (i && apart(list[i - 1], p)) n++;
      result.set(p.id, at.has(p.id) ? undefined : n ? name + "/" + (n + 1) : name);
    });
  }
  return result;
}
// Copper between neighbouring holes, as drawn. Other traces of a board file are
// part of the nets and have no line here.
export function segments(x: Board): [Pin, Pin][] {
  const m = shape(x);
  const { apart } = parted(x, all);
  const spot = new Map(m.pins.filter((p) => p.group).map((p) => [Math.round(p.x) + "," + Math.round(p.y), p]));
  return m.pins.flatMap((p) =>
    !p.group ? [] : [[pitch, 0], [0, pitch]].flatMap(([u, v]): [Pin, Pin][] => {
      const q = spot.get(Math.round(p.x + u) + "," + Math.round(p.y + v));
      return q && q.group === p.group && !apart(p, q) ? [[p, q]] : [];
    }),
  );
}
export function validCuts(x: Board) {
  const m = shape(x);
  return (
    !!partOf(x.type)?.solder &&
    Array.isArray(x.cuts) &&
    x.cuts.every((c) =>
      !!c && (c.hole === undefined) !== (c.between === undefined) &&
      (c.hole !== undefined
        ? spotCut(x.type) && !!stripOf(m, c.hole)
        : Array.isArray(c.between) && c.between.length === 2 && neighbours(m, c.between[0], c.between[1])),
    ) &&
    new Set(x.cuts.map(cutName)).size === x.cuts.length
  );
}
export function validDrills(x: Board) {
  if (!partOf(x.type)?.solder?.size || !Array.isArray(x.drills) || x.drills.length > 20) return false;
  const [w, h] = shape(x).size!.mm;
  return x.drills.every(
    (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite) && p[0] >= 0 && p[0] <= w && p[1] >= 0 && p[1] <= h && p[2] >= 1 && p[2] <= 12,
  );
}
// Four equal holes, entered by diameter and distance from both edges.
export const corners = ([w, h]: number[], inset: number[], d: number): [number, number, number][] => {
  const mm = (n: number) => +n.toFixed(2);
  const [a, b] = inset;
  return [[a, b, d], [mm(w - a), b, d], [a, mm(h - b), d], [mm(w - a), mm(h - b), d]];
};
