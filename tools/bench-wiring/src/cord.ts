import { partOf } from "./components/hardware/registry.ts";
import type { Cord, CordEnd, Model, PieceDrawing, Pin } from "./components/hardware/shared/contract.ts";
import type { Device } from "./model.ts";

// Cut cables. A part with a `cord` can be cut, split into conductors or
// shortened. Every piece is a device of the same type: the piece keeps its own
// ID, names the device it was cut from in `piece`, and holds a `span` of the
// cord and some of its `conductors`. The catalog gains nothing.
//
// A piece has the contact IDs of the part. A cut end takes the ID of the
// contact its conductor has at that end, so a cut length of a spool has the
// same contacts as the whole spool, and the supply side of a cut cable keeps
// the contacts of its output. Only the piece that holds end A, the part itself,
// keeps the electrical facts of the part. Every other piece is a plain length
// of cable. A cut end is insulated until somebody strips it.
//
// Nothing here conducts on its own: the contacts join through groups in
// `analyze`, as every other internal link of a part.

export const cordOf = (type?: string): Cord | undefined => partOf(type)?.cord;
export const spanOf = (x: Pick<Device, "span">): [number, number] => x.span ?? [0, 1];
// The device is a piece or what remains of a cord after a cut.
export const isCut = (x: Pick<Device, "span" | "conductors">) => !!x.span || !!x.conductors;
// The device the pieces of a cord belong to.
export const rootOf = (x: Pick<Device, "id" | "piece">) => x.piece ?? x.id;
// The part itself is with the piece that starts at end A and keeps every
// conductor. A piece split off by conductors is a length of cable.
export const hasBody = (x: Device) => !cordOf(x.type) || (spanOf(x)[0] === 0 && !(x.piece && x.conductors));
export const heldConductors = (cord: Cord, x: Pick<Device, "conductors">) =>
  cord.conductors.filter((k) => !x.conductors || x.conductors.includes(k.id));
// Open ends of the piece: at the start of its span, "a", and at its end, "b".
export function cutSides(x: Pick<Device, "span">): ("a" | "b")[] {
  const [s, e] = spanOf(x);
  return [...(s > 0 ? ["a" as const] : []), ...(e < 1 ? ["b" as const] : [])];
}

// Facts that describe what the part does to a conductor. A length of cable
// has none of them.
const plain = ({ volts, source, domain, dir, range, gpio, follows, bus, line, diode: fed, ...p }: Pin, signal: string): Pin => ({ ...p, signal });
// A cut conductor is a bare lead: it fits no connector and no board.
const bare = (p: Pin): Pin => {
  const { connector, usb, ribbon, wireEnd, form, ...q } = p;
  return { ...q, contact: "lead" };
};
const add = (a: [number, number], b: [number, number], k = 1): [number, number] => [a[0] + b[0] * k, a[1] + b[1] * k];
const unit = ([x, y]: [number, number]): [number, number] => {
  const n = Math.hypot(x, y) || 1;
  return [x / n, y / n];
};
// Where the conductors of one cut end fan out, away from `exit` along `dir`.
function fan(exit: [number, number], dir: [number, number], n: number, jacket = 56) {
  // Conductors keep one order on the page whichever way the end points.
  const u = unit(dir),
    normal: [number, number] = [Math.abs(u[1]), Math.abs(u[0])];
  const end = add(exit, u, jacket);
  return Array.from({ length: n }, (_, i) => {
    const o = i - (n - 1) / 2;
    return { from: add(end, normal, o * 5), to: add(add(end, u, 40), normal, o * 18), end };
  });
}

// The model of a device that holds only part of its cord.
export function cutModel(m: Model, cord: Cord, x: Device): Model {
  if (!isCut(x)) return m;
  const [s, e] = spanOf(x);
  const holdsA = s === 0,
    holdsB = e === 1;
  const body = hasBody(x);
  const held = heldConductors(cord, x);
  const all = cord.conductors.length === held.length;
  const heldIds = new Set(held.flatMap((k) => [k.a, k.b].filter((v): v is string => !!v)));
  const ends = { a: new Set<string>(), b: new Set<string>() };
  for (const k of cord.conductors) {
    if (k.a) ends.a.add(k.a);
    if (k.b) ends.b.add(k.b);
  }
  const conductorPin = (id: string) => ends.a.has(id) || ends.b.has(id);
  const poles = (p: Pin) => (p.connector ? [p.connector.center, p.connector.sleeve] : []);
  const sideOf = (p: Pin): "a" | "b" => (ends.b.has(p.id) || cord.far?.includes(p.id) ? "b" : "a");
  const kept = m.pins.filter((p) => {
    const side = sideOf(p);
    if (side === "a" ? !holdsA : !holdsB) return false;
    if (conductorPin(p.id)) return heldIds.has(p.id);
    if (p.connector) return poles(p).some((q) => heldIds.has(q));
    return side === "b" || body;
  });
  const keptIds = new Set(kept.map((p) => p.id));
  const polesKept = new Set(kept.flatMap(poles));
  const byId = new Map(m.pins.map((p) => [p.id, p]));
  const name = (k: Cord["conductors"][number]) => k.name;
  const group = (k: Cord["conductors"][number]) =>
    [k.a, k.b].map((id) => id && byId.get(id)?.group).find(Boolean) ?? "cord." + k.id;
  const stripped = new Set(x.stripped ?? []);
  const moved = new Map<string, Pin>();
  const extra: Pin[] = [];
  const drawing: PieceDrawing = { offset: [0, 0], keep: [], jackets: [], conductors: [] };
  // Where each cut end is drawn: at the held end when there is one, else as a
  // free length of cable.
  const free: Record<"a" | "b", CordEnd> = {
    a: { box: [0, 0, 0, 0], exit: [0, 0], dir: [-1, 0] },
    b: { box: [0, 0, 0, 0], exit: [128, 0], dir: [1, 0] },
  };
  const drawnEnd = (side: "a" | "b"): CordEnd => {
    const other = side === "a" ? "b" : "a";
    const holdsOther = side === "a" ? holdsB : holdsA;
    return all && holdsOther && cord[other] ? cord[other]! : free[side];
  };
  if (all) {
    if (holdsA && cord.a) drawing.keep.push(cord.a.box);
    if (holdsB && cord.b) drawing.keep.push(cord.b.box);
  }
  if (!all || (!holdsA && !holdsB) || (!cord.a && holdsA) || (!cord.b && holdsB)) drawing.jackets.push([free.a.exit, free.b.exit]);
  for (const side of ["a", "b"] as const) {
    const cut = side === "a" ? !holdsA : !holdsB;
    // A split piece draws its own ends too, as a fan.
    if (!cut && all) continue;
    const at = drawnEnd(side);
    const spots = fan(at.exit, at.dir, held.length);
    drawing.jackets.push([at.exit, spots[0]?.end ?? at.exit]);
    held.forEach((k, i) => {
      const spot = spots[i];
      const to = spot.to.map(Math.round) as [number, number];
      const line: PieceDrawing["conductors"][number] = { from: spot.from, to, color: k.color, stripped: !cut || stripped.has(side) };
      drawing.conductors.push(line);
      if (!cut) {
        // A factory end of a split piece is drawn at its fan.
        const id = k[side];
        if (id && keptIds.has(id)) moved.set(id, { ...byId.get(id)!, x: to[0], y: to[1] });
        return;
      }
      const other = side === "a" ? "b" : "a";
      let id = k[side] ?? k[other] ?? k.id;
      const own = byId.get(id);
      // A pole inside a connector of this piece becomes the open end of its
      // conductor, because the two are one node. Any other contact is a
      // separate end of the piece.
      if (keptIds.has(id) && !polesKept.has(id)) id = id + "~" + side;
      if (extra.some((p) => p.id === id)) id = id + "~" + side;
      const p: Pin = {
        ...(own ? bare(own) : { id, label: name(k), signal: name(k) }),
        id,
        x: to[0],
        y: to[1],
        cutEnd: { side, stripped: stripped.has(side), conductor: k.id },
      };
      line.pin = id;
      if (keptIds.has(id)) moved.set(id, p);
      else extra.push(p);
    });
  }
  let pins = [...kept.map((p) => moved.get(p.id) ?? p), ...extra];
  pins = pins.map((p) => {
    const k = held.find((k) => k.a === p.id || k.b === p.id || p.cutEnd?.conductor === k.id);
    const q = k ? { ...p, group: group(k) } : p;
    return body ? q : plain(q, k ? name(k) : q.signal);
  });
  // The drawing box holds what is drawn, the contacts and a margin.
  const points: [number, number][] = [
    ...drawing.keep.flatMap(([bx, by, bw, bh]) => [[bx, by], [bx + bw, by + bh]] as [number, number][]),
    ...drawing.jackets.flat(),
    ...pins.map((p) => [p.x, p.y] as [number, number]),
  ];
  const margin = 14;
  const x0 = Math.floor(Math.min(...points.map((p) => p[0])) - margin),
    y0 = Math.floor(Math.min(...points.map((p) => p[1])) - margin);
  const w = Math.ceil(Math.max(...points.map((p) => p[0])) + margin - x0),
    h = Math.ceil(Math.max(...points.map((p) => p[1])) + margin - y0);
  drawing.offset = [x0, y0];
  // The note of the part is about the part, not about a length of its cable.
  const { art, panel, ports, size, note, ...rest } = m;
  const ids = new Set(pins.map((p) => p.id));
  const kept_ports = ports?.filter((p) => p.pins.every((id) => ids.has(id)));
  return {
    ...rest,
    w,
    h,
    pins: pins.map((p) => ({ ...p, x: p.x - x0, y: p.y - y0 })),
    ...(kept_ports?.length && { ports: kept_ports }),
    ...(body && note && { note }),
    piece: drawing,
  };
}

// What is wrong with the cord of one device, or nothing.
export function cordProblem(x: Device, devices: Device[]): string | undefined {
  const cord = cordOf(x.type);
  const fields = [x.piece, x.span, x.conductors, x.stripped, x.length];
  if (!cord) return fields.some((v) => v !== undefined) ? "Only a part with a cord can be cut" : undefined;
  if (x.piece !== undefined) {
    if (typeof x.piece !== "string" || x.piece === x.id) return "Invalid origin of piece " + x.id;
    const origin = devices.find((o) => o.id === x.piece);
    if (origin && (origin.type !== x.type || origin.piece)) return "A piece names the uncut device of the same type";
    if (!x.span && !x.conductors) return "A piece holds a span or some conductors";
  }
  if (x.span !== undefined) {
    const [s, e] = Array.isArray(x.span) && x.span.length === 2 ? x.span : [NaN, NaN];
    if (!(Number.isFinite(s) && Number.isFinite(e) && s >= 0 && s < e && e <= 1 && (s > 0 || e < 1)))
      return "Invalid span of " + x.id;
  }
  if (x.conductors !== undefined) {
    const ids = cord.conductors.map((k) => k.id);
    if (!(Array.isArray(x.conductors) && x.conductors.length && new Set(x.conductors).size === x.conductors.length &&
      x.conductors.every((k) => ids.includes(k)) && x.conductors.length < ids.length))
      return "Invalid conductors of " + x.id;
  }
  if (x.stripped !== undefined) {
    const open = cutSides(x);
    if (!(Array.isArray(x.stripped) && x.stripped.length && new Set(x.stripped).size === x.stripped.length && x.stripped.every((s) => open.includes(s))))
      return "Only an open cut end can be stripped: " + x.id;
  }
  if (x.length !== undefined && !(Number.isFinite(x.length) && x.length > 0)) return "Invalid length of " + x.id;
}

// Pieces of one cord that hold the same conductor over the same stretch in one
// view, each pair once. A step may keep a piece absent while the cable is whole.
export function cordOverlaps(devices: Device[]): [string, string][] {
  const found: [string, string][] = [];
  devices.forEach((x, i) => {
    const cord = cordOf(x.type);
    if (!cord) return;
    const [s, e] = spanOf(x);
    for (const o of devices.slice(i + 1)) {
      if (o.type !== x.type || rootOf(o) !== rootOf(x)) continue;
      const [t, f] = spanOf(o);
      const mine = heldConductors(cord, x);
      if (s < f && t < e && heldConductors(cord, o).some((k) => mine.includes(k))) found.push([x.id, o.id]);
    }
  });
  return found;
}

// Guide drawing before an action that cuts or strips: a piece cut later is
// still part of the device it comes from, and an end stripped later is still
// insulated. Only the drawing is staged, as with wires.
export type Staging = { cut?: string[]; strip?: string[] };
export function stagedDevices(devices: Device[], later: Staging[]): Device[] {
  const cut = new Set(later.flatMap((a) => a.cut ?? []));
  const strip = new Set(later.flatMap((a) => a.strip ?? []));
  if (!cut.size && !strip.size) return devices;
  let list = devices.map((x) => (strip.has(x.id) && x.stripped ? { ...x, stripped: undefined } : x));
  // Join the latest cut first, so a piece cut from a piece returns to it.
  for (const id of [...cut].reverse()) {
    const p = list.find((x) => x.id === id && x.piece);
    const cord = p && cordOf(p.type);
    if (!p || !cord) continue;
    const [s, e] = spanOf(p);
    const mine = heldConductors(cord, p).map((k) => k.id);
    const same = (o: Device) => heldConductors(cord, o).map((k) => k.id).join() === mine.join();
    const siblings = list.filter((o) => o !== p && o.type === p.type && rootOf(o) === rootOf(p));
    // The neighbour that gets the span back, the origin first.
    const next = [...siblings].sort((a, b) => Number(!!a.piece) - Number(!!b.piece)).find((o) => {
      const [t, f] = spanOf(o);
      return same(o) && (f === s || t === e);
    });
    const beside = !next && siblings.find((o) => o.span?.join() === p.span?.join() || (!o.span && !p.span));
    const merged = (o: Device): Device => {
      if (o === next) {
        const [t, f] = spanOf(o);
        const span: [number, number] = [Math.min(s, t), Math.max(e, f)];
        const { span: _, stripped, ...rest } = o;
        const open = (stripped ?? []).filter((side) => (side === "a" ? span[0] > 0 && t === span[0] : span[1] < 1 && f === span[1]));
        return { ...rest, ...(span[0] > 0 || span[1] < 1 ? { span } : {}), ...(open.length && { stripped: open }) };
      }
      if (o === beside) {
        const held = new Set([...(o.conductors ?? []), ...mine]);
        const { conductors, ...rest } = o;
        return held.size < cord.conductors.length ? { ...rest, conductors: cord.conductors.map((k) => k.id).filter((k) => held.has(k)) } : rest;
      }
      return o;
    };
    if (next || beside) list = list.filter((o) => o !== p).map(merged);
    else list = list.filter((o) => o !== p);
  }
  return list;
}
