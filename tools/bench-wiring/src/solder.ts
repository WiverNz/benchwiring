import { drillsOf, padless } from "./copper.ts";
import { partOf } from "./components/hardware/registry.ts";
import { center, contacts, coords, footprint, localPoint, position, reservedHoles, scale, worldBox } from "./layout.ts";
import { endpoint, model, type Device, type Diagram, type Evidence, type Wire } from "./model.ts";

// Boards that parts are soldered to. A hole joins nothing by itself: a lead
// needs a joint there, and a wire needs one at each end. A bridge is solder.
export type Joint = { hole: string; evidence?: Evidence };
// Which claims count: all that are drawn, or only those a person verified.
export type Accept = (claim: { evidence?: Evidence }) => boolean;
export const isSolderBoard = (type?: string) => !!partOf(type)?.solder;
export const sizeLimit = (type?: string) => partOf(type)?.outline ?? partOf(type)?.solder?.size;
export const solderBoards = (d: Pick<Diagram, "devices">) => d.devices.filter((x) => isSolderBoard(x.type));

const index = new WeakMap<Joint[], Map<string, Joint>>();
export function jointAt(devices: Device[], key: string): Joint | undefined {
  const i = key.indexOf(":");
  const list = devices.find((x) => x.id === key.slice(0, i))?.joints;
  if (!list) return;
  if (!index.has(list)) index.set(list, new Map(list.map((j) => [j.hole, j])));
  return index.get(list)!.get(key.slice(i + 1));
}
const boardOf = (devices: Device[], key: string) => {
  const x = devices.find((x) => x.id === key.slice(0, key.indexOf(":")));
  return x && isSolderBoard(x.type) ? x : undefined;
};
// Whether a lead or wire end touches the copper at this contact. Every contact
// away from a soldered board does.
export function held(devices: Device[], key: string, accept: Accept = () => true) {
  const board = boardOf(devices, key);
  if (!board) return true;
  const j = jointAt(devices, key);
  return !!j && accept(j) && !padless(board, key.slice(board.id.length + 1), accept);
}
// Test leads only touch a pad. A bridge needs no joint of its own, only pads.
export const soldered = (devices: Device[], w: Wire, accept?: Accept) =>
  w.kind === "lead" ||
  (w.link === "bridge"
    ? !noCopper(boardOf(devices, w.from), w) && [w.from, w.to].every((k) => { const b = boardOf(devices, k); return !b || !padless(b, k.slice(b.id.length + 1), accept); })
    : [w.from, w.to].every((k) => held(devices, k, accept)));
const noCopper = (b: Device | undefined, w: Wire) => partOf(b?.type)?.solder?.copper === "bottom" && w.side !== "bottom";
// A wire on the solder side lies on the pads and leaves the holes free.
export const inHole = (w: Pick<Wire, "side" | "link">) => w.side !== "bottom" && w.link !== "bridge";

// The solder side is the board turned over like a page: columns run the other
// way, rows stay. Coordinates, names and JSON always mean the component side.
export const sideX = (width: number, x: number, bottom: boolean) => (bottom ? width - x : x);

const pitch = 16;
// Contacts of a part that cannot all meet a 2.54 mm grid.
export function offGrid(x: Device) {
  const pins = footprint(x).map((p) => position(x, p));
  return pins.some((p) => [0, 1].some((i) => {
    const n = (p[i] - pins[0][i]) / pitch;
    return Math.abs(n - Math.round(n)) > 0.06;
  }));
}
const gap = ([a, b]: number[], [c, d]: number[], [x, y]: number[]) => {
  const [u, v] = [c - a, d - b];
  const t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)));
  return Math.hypot(x - a - t * u, y - b - t * v);
};
const cross = (a: number[], b: number[], c: number[], d: number[]) => {
  const side = (p: number[], q: number[], r: number[]) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
};

// Sets of contacts that belong together, from `requiredNets` and from what is
// joined inside each part.
export function intended(d: Pick<Diagram, "devices" | "requiredNets">) {
  const roots = new Map<string, string>();
  const find = (k: string): string => {
    const up = roots.get(k);
    return up === undefined || up === k ? k : find(up);
  };
  const join = (a: string, b: string) => {
    const [x, y] = [find(a), find(b)];
    if (x !== y) roots.set(x, y);
  };
  for (const x of d.devices) for (const p of model(x).pins) if (p.group && !isSolderBoard(x.type)) join(endpoint(x, p), x.id + "#" + p.group);
  for (const [a, b] of d.requiredNets || []) join(a, b);
  const groups = new Map<string, string[]>();
  for (const k of new Set((d.requiredNets || []).flat())) groups.set(find(k), [...(groups.get(find(k)) || []), k]);
  return [...groups.values()];
}

// Whether the body of a part covers a spot of the board.
function over(x: Device, at: number[], r: number) {
  const m = model(x);
  const [l, t, w, h] = m.size?.at ?? [0, 0, m.w, m.h];
  const [a, b] = localPoint(x, at);
  const k = scale(x);
  const [u, v] = [(a - m.w / 2) / k + m.w / 2, (b - m.h / 2) / k + m.h / 2];
  return Math.hypot(Math.max(l - u, 0, u - l - w), Math.max(t - v, 0, v - t - h)) * k < r;
}
type Warn = (code: string, text: string, keys?: string[], whole?: boolean) => void;
export function checkSolder(d: Diagram, wires: Wire[], net: (k: string) => string, warn: Warn, accept: Accept) {
  const boards = solderBoards(d);
  if (!boards.length) return;
  const points = coords(d.devices);
  const name = (k: string) => k.slice(k.indexOf(":") + 1);
  const bald = (k: string) => {
    const b = boardOf(d.devices, k);
    return !!b && padless(b, name(k), accept);
  };
  const gone = (id: string, holes: string[]) => {
    const list = holes.filter(bald);
    if (list.length) warn("no-pad", id + " · " + list.map(name).join(" ") + " · No pad is left here. It was cut or drilled away.", list);
  };
  const joint = (id: string, holes: string[]) =>
    holes.length && warn("joint-missing", id + " · " + holes.map((k) => k.split(":")[1]).join(" ") + " · Not soldered. A lead in a hole has no reliable contact.", holes);
  const open = (id: string, holes: string[]) => {
    gone(id, holes);
    joint(id, holes.filter((k) => !bald(k) && !jointAt(d.devices, k)));
  };
  for (const b of boards) {
    gone(b.id, (b.joints || []).map((j) => b.id + ":" + j.hole));
    for (const c of b.cuts || [])
      if (!accept(c)) warn("cut-unchecked", `${b.id} · ${(c.between ?? [c.hole]).join("-")} · This cut is not verified. The strip still counts as joined.`, (c.between ?? [c.hole!]).map((h) => b.id + ":" + h));
    for (const [u, v, r] of drillsOf(b)) {
      const at = position(b, { x: u, y: v });
      const clear = "A mounting hole is under it. A screw needs room on both sides.";
      for (const x of d.devices) if (x.mount === b.id && over(x, at, r)) warn("mounting-hole", x.id + " · " + clear, footprint(x).map((p) => endpoint(x, p)));
      for (const w of wires) {
        const ends = [w.from, w.to].map((k) => points.get(k)!);
        const path = [ends[0], ...(w.via || []), ends[1]];
        if (w.kind === "circuit" && [w.from, w.to].every((k) => k.startsWith(b.id + ":")) && path.slice(1).some((q, i) => gap(path[i], q, at) < r))
          warn("mounting-hole", w.id + " · " + clear, [w.from, w.to]);
      }
    }
  }
  for (const x of d.devices) {
    const over = boards.find((b) => {
      const { l, r, t, b: low } = worldBox(b);
      const [u, v] = center(x);
      return x !== b && u > l && u < r && v > t && v < low;
    });
    if ((over || isSolderBoard(d.devices.find((b) => b.id === x.mount)?.type)) && footprint(x).length > 1 && offGrid(x))
      warn("pin-spacing", x.id + " · Pin spacing does not fit 2.54 mm holes.", footprint(x).map((p) => endpoint(x, p)));
    const board = boards.find((b) => b.id === x.mount);
    if (board) open(x.id, [...contacts(x, board).values()]);
  }
  const pads = new Map(boards.map((b) => [b.id, model(b).pins.map((p) => endpoint(b, p))]));
  const bare: { w: Wire; board: string; path: number[][] }[] = [];
  for (const w of wires) {
    if (w.kind !== "circuit") continue;
    const [a, b] = [points.get(w.from)!, points.get(w.to)!];
    if (w.link === "bridge") {
      gone(w.id, [w.from, w.to]);
      if (noCopper(boardOf(d.devices, w.from), w)) warn("no-copper", w.id + " · The component side has no copper. Put the bridge on the solder side.", [w.from, w.to]);
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > pitch * 1.05)
        warn("bridge-gap", `${w.from} ↔ ${w.to} · A solder bridge only reaches the next hole. Use a wire.`, [w.from, w.to]);
      continue;
    }
    open(w.id, [w.from, w.to].filter((k) => boardOf(d.devices, k)));
    if (w.link === "bare") bare.push({ w, board: w.from.split(":")[0], path: [a, ...(w.via || []), b] });
  }
  const busy = new Set<string>(boards.flatMap((b) => (b.joints || []).map((j) => b.id + ":" + j.hole)));
  for (const x of d.devices) {
    const board = boards.find((b) => b.id === x.mount);
    if (board) for (const k of contacts(x, board).values()) busy.add(k);
  }
  for (const w of wires) for (const k of [w.from, w.to]) if (boardOf(d.devices, k)) busy.add(k);
  bare.forEach(({ w, board, path }, i) => {
    const own = net(w.from);
    const legs = path.slice(1).map((p, j) => [path[j], p]);
    // Above a board with copper below, only leads can be in the way.
    const bareTop = noCopper(boardOf(d.devices, w.from), w);
    // An empty separate pad under the wire changes nothing. Foreign copper does.
    const touched = pads.get(board)!.filter((k) => {
      if (net(k) === own || [w.from, w.to].includes(k)) return false;
      if (!busy.has(k) && (bareTop || net(k) === k)) return false;
      return legs.some(([p, q]) => gap(p, q, points.get(k)!) < 7);
    });
    for (const o of bare.slice(i + 1))
      if (o.board === board && (o.w.side ?? "top") === (w.side ?? "top") && net(o.w.from) !== own)
        if (legs.some(([p, q]) => o.path.slice(1).some((r, j) => cross(p, q, o.path[j], r)))) touched.push(o.w.from);
    if (touched.length)
      warn("bare-contact", `${w.id} · ${touched.slice(0, 6).map((k) => k.split(":")[1]).join(" ")} · A bare wire crosses other copper. Insulate or move it.`, [w.from, ...touched]);
  });
  const seen = new Map<string, string[]>();
  for (const group of intended(d)) {
    for (const n of new Set(group.map(net))) {
      const other = seen.get(n);
      if (other) warn("solder-short", `${other[0]} ↔ ${group[0]} · Joined, but the intended nets keep them apart.`, [other[0], group[0]]);
      else seen.set(n, group);
    }
  }
}

// Every hole that holds a lead or a wire end and has no joint yet.
export function unsoldered(d: Diagram, board: Device) {
  const keys = new Set<string>();
  for (const x of d.devices) if (x.mount === board.id) for (const k of contacts(x, board).values()) keys.add(k);
  for (const w of d.wires)
    if (w.kind === "circuit" && w.link !== "bridge") for (const k of [w.from, w.to]) if (k.startsWith(board.id + ":")) keys.add(k);
  return [...keys].map((k) => k.slice(board.id.length + 1)).filter((h) => !jointAt([board], board.id + ":" + h));
}
// First hole for a part in its present orientation, when every contact fits.
export function seatAt(x: Device, board: Device, hole: string): Device | undefined {
  const target = model(board).pins.find((p) => p.id === hole);
  const [first] = footprint(x);
  if (!target || !first) return;
  const [a, b] = position(board, target),
    [u, v] = position(x, first);
  const next = { ...x, x: x.x + a - u, y: x.y + b - v, mount: board.id, leadHoles: undefined, leadVia: undefined };
  return contacts(next, board).size === footprint(x).length ? next : undefined;
}
// Another length of a strip. Contact 1 stays where it is. Nothing when a used
// contact would go, or when a new one finds no free hole.
export function withWays(d: Diagram, x: Device, n: number): Device | undefined {
  const { ways, ...rest } = x;
  const { min = 1, max } = partOf(x.type)!.ways!;
  if (n < min || n > max) return;
  const next: Device = { ...rest, ...(n !== partOf(x.type)!.ways!.initial && { ways: n }) };
  const keep = new Set(model(next).pins.map((p) => p.id));
  const text = JSON.stringify([d.wires, d.requiredNets, d.steps]);
  if (model(x).pins.some((p) => !keep.has(p.id) && text.includes(JSON.stringify(endpoint(x, p))))) return;
  const [[a, b], [u, v]] = [x, next].map((y) => position(y, model(y).pins[0]));
  next.x += a - u;
  next.y += b - v;
  const board = d.devices.find((b) => b.id === x.mount);
  if (!board) return next;
  const holes = [...contacts(next, board).values()];
  const taken = reservedHoles(d.devices, x.id, d.wires);
  return holes.length === footprint(next).length && holes.every((k) => !taken.has(k)) ? next : undefined;
}
