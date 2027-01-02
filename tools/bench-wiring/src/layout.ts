import { oppositeMarking, isBoard, isHoled, gravitySockets, cableTails, farPlugs, cableOf, plugKindOf, socketKind } from "./catalog.ts";
import { partOf } from "./components/hardware/registry.ts";
import { drilledHoles } from "./copper.ts";
import { inHole } from "./connections.ts";
import { model, endpoint } from "./contacts.ts";
import type { Device, Diagram } from "./model.ts";
import type { Pin, PlugBody } from "./components/hardware/shared/contract.ts";
export const minSizePercent = 10;
export const maxSizePercent = 150;
export const drawingScale = (x: Device) => (x.sizePercent ?? 100) / 100;
export const scale = (x: Device) => (partOf(x.type)?.scale ?? 1) * drawingScale(x);
// The keyed cable that goes into a module socket instead of a board.
export const isPlug = (x?: Device) => { const c = cableOf(x); return !!c && !c.free; };
export const center = (x: Device) => [
  x.x + model(x).w / 2,
  x.y + model(x).h / 2,
];
// Everything drawn for a part in local coordinates. A body at true scale may
// reach past the v1 box, which still defines origin, pivot and contacts.
export function extent(x: Device) {
  const m = model(x);
  // The far plug is its body and goes where the cable end is.
  if (Object.hasOwn(farPlugs, x.type) && m.size) {
    const [u, v] = farPlugs[x.type].at,
      [eu, ev] = x.cableEnd ?? [u, v],
      [l, t, w, h] = m.size.at;
    const left = Math.min(0, l + eu - u),
      top = Math.min(0, t + ev - v);
    return { x: left, y: top, w: Math.max(m.w, l + eu - u + w) - left, h: Math.max(m.h, t + ev - v + h) - top };
  }
  const [l, t, w, h] = m.size?.at ?? [0, 0, m.w, m.h];
  const [u, v] = x.cableEnd || [0, 0];
  // Room for the conductors left of a moved cable end, and only then.
  const left = Math.min(0, l, x.cableEnd ? u - 24 : 0),
    top = Math.min(0, t, x.cableEnd ? v - 68 : 0);
  return {
    x: left,
    y: top,
    w: Math.max(m.w, l + w, x.cableEnd ? u + 130 : 0) - left,
    h: Math.max(m.h, t + h, x.cableEnd ? v + 68 : 0) - top,
  };
}
// Where the jacket of a fixed cable ends, in local coordinates.
export const cableEnd = (x: Device) =>
  x.cableEnd ??
  (Object.hasOwn(cableTails, x.type) ? cableTails[x.type].tail : Object.hasOwn(farPlugs, x.type) ? farPlugs[x.type].at : undefined);
// The rigid part only. Wires and names may use the space around a cable.
export function bodyBox(x: Device) {
  const at = Object.hasOwn(cableTails, x.type) && model(x).size?.at;
  return at ? cornerBox(x, { x: at[0], y: at[1], w: at[2], h: at[3] }) : worldBox(x);
}
export const worldBox = (x: Device) => cornerBox(x, extent(x));
export function cornerBox(x: Device, e: { x: number; y: number; w: number; h: number }) {
  const [a, b] = position(x, { x: e.x, y: e.y }),
    [c, d] = position(x, { x: e.x + e.w, y: e.y + e.h });
  return { l: Math.min(a, c), t: Math.min(b, d), r: Math.max(a, c), b: Math.max(b, d) };
}
// Where a free part shows its name: above, unless wires leave there. `used`
// holds the world positions of its wired contacts.
export function nameSpot(x: Device, used: number[][]) {
  const { l, t, r, b } = bodyBox(x);
  const near = (test: (p: number[]) => boolean) => used.filter(test).length;
  const mid = (l + r) / 2;
  const edge = Math.min(48, (b - t) / 4);
  const top = near(([, y]) => y - t < edge),
    bottom = near(([, y]) => b - y < edge);
  if (!top) return { x: mid, y: t - 12, anchor: "middle" as const };
  if (!bottom) return { x: mid, y: b + 24, anchor: "middle" as const };
  return near(([x]) => r - x < 48) <= near(([x]) => x - l < 48)
    ? { x: r + 12, y: (t + b) / 2, anchor: "start" as const }
    : { x: l - 12, y: (t + b) / 2, anchor: "end" as const };
}
export function nameBox({ x, y, anchor }: ReturnType<typeof nameSpot>, text: string) {
  const w = text.length * 10.2 + 8;
  const l = anchor === "middle" ? x - w / 2 : anchor === "start" ? x : x - w;
  return { l, r: l + w, t: y - 18, b: y + 6 };
}
export function turn(dx: number, dy: number, r = 0) {
  return [
    [dx, dy],
    [-dy, dx],
    [-dx, -dy],
    [dy, -dx],
  ][((r + 360) % 360) / 90];
}
export function position(d: Device, p: { x: number; y: number }) {
  const m = model(d),
    [cx, cy] = center(d),
    [dx, dy] = turn(p.x - m.w / 2, p.y - m.h / 2, d.rotation);
  return [cx + dx * scale(d), cy + dy * scale(d)];
}
// Render anchored leads in body-local space so rotation, wire handles and
// hole assignments use the same coordinates even with a rotated carrier.
export function physicalPins(x: Device, devices: Device[]) {
  const pins = model(x).pins;
  if (x.type === "probe" && x.clipPosition) {
    const [u, v] = x.clipPosition;
    return pins.map((p) => (p.id === "clip" ? { ...p, x: u, y: v } : p));
  }
  if (x.cableEnd && Object.hasOwn(cableTails, x.type)) {
    const [u, v] = cableTails[x.type].tail;
    return pins.map((p) => ({ ...p, x: p.x + x.cableEnd![0] - u, y: p.y + x.cableEnd![1] - v }));
  }
  const holes = x.leadHoles;
  if (!holes) return pins;
  const board = devices.find((b) => b.id === x.mount)!;
  return pins.map((p, i) => {
    const tip = holes[i];
    const pos =
      typeof tip === "string"
        ? position(
            board,
            model(board).pins.find((h) => h.id === tip)!,
          )
        : tip;
    const [xLocal, yLocal] = localPoint(x, pos);
    return { ...p, x: xLocal, y: yLocal };
  });
}
export function localPoint(x: Device, [a, b]: number[]) {
  const [cx, cy] = center(x);
  const [dx, dy] = turn(a - cx, b - cy, -(x.rotation || 0));
  const k = scale(x);
  return [dx / k + model(x).w / 2, dy / k + model(x).h / 2];
}
// Keep a single wired contact in place. Otherwise resize around the usual pivot.
export function resizeDevice(x: Device, percent: number, d: Diagram): Device {
  if (!canResize(x.type)) return x;
  const next = { ...x, sizePercent: percent === 100 ? undefined : percent };
  const wired = new Set(d.wires.flatMap(w => [w.from, w.to]).filter(k => k.startsWith(x.id + ":")));
  if (wired.size !== 1) return next;
  const pin = physicalPins(x, d.devices).find(p => wired.has(endpoint(x, p)));
  if (!pin) return next;
  const [a, b] = position(x, pin);
  const [u, v] = position(next, pin);
  // Avoid accumulating floating point noise in the X/Y fields during a drag.
  const shift = (origin: number, delta: number) => delta ? Number((origin + delta).toFixed(9)) : origin;
  return { ...next, x: shift(x.x, a - u), y: shift(x.y, b - v) };
}
// Handheld meter leads are drawn leaving the socket downward and passing
// around the meter body, so the display and selector stay visible. Drawing
// only: stored `via`, endpoints, edit handles and nets are unchanged.
const meterGap = 18;
function meterExit(m: Device, socket: number[], next: number[]) {
  const { w, h } = model(m);
  const [sx] = localPoint(m, socket);
  const [nx, ny] = localPoint(m, next);
  if (ny >= h) return [];
  // One nested lane per socket so leads leaving together never coincide or
  // cross: sockets farther from the chosen side run lower and farther out.
  const sockets = model(m).pins.map((p) => p.x).sort((a, b) => a - b);
  const rank = sockets.filter((x) => x < sx - 1).length;
  const left = nx < w / 2;
  const lane = 8 * (left ? rank : sockets.length - 1 - rank);
  const low = h + meterGap + lane,
    side = left ? -meterGap - lane : w + meterGap + lane;
  return [[sx, low], [side, low], [side, ny]].map(([x, y]) =>
    position(m, { x, y }),
  );
}
export function meterLeadRoute(
  devices: Device[],
  w: { from: string; to: string },
  pts: number[][],
) {
  const meter = (k: string) =>
    devices.find((x) => x.type === "meter" && k.startsWith(x.id + ":"));
  let out = pts;
  const a = meter(w.from);
  if (a && out.length > 1)
    out = [out[0], ...meterExit(a, out[0], out[1]), ...out.slice(1)];
  const b = meter(w.to);
  if (b && out.length > 1) {
    const r = [...out].reverse();
    out = [r[0], ...meterExit(b, r[0], r[1]), ...r.slice(1)].reverse();
  }
  return out;
}
// Axial exit stubs rotate with the body. Hand-shaped bends stay in board space.
export function leadPath(x: Device, i: number, tip: number[]) {
  return [
    position(x, { x: 21, y: i ? 86 : 34 }),
    ...(x.leadVia?.[i] || []),
    tip,
  ];
}
export function leadTips(
  x: Device,
  devices: Device[],
): NonNullable<Device["leadHoles"]> {
  if (x.leadHoles) return [...x.leadHoles];
  const board = devices.find((b) => b.id === x.mount);
  const links = board && contacts(x, board);
  const tip = (i: number) =>
    links?.get(x.id + ":" + (i + 1))?.split(":")[1] ??
    position(x, model(x).pins[i]);
  return [tip(0), tip(1)];
}
export function setTips(
  x: Device,
  tips: NonNullable<Device["leadHoles"]>,
  board?: string,
): Device {
  const inserted = tips.some((h) => typeof h === "string");
  return {
    ...x,
    leadHoles: tips,
    mount: inserted ? board : undefined,
    evidence: inserted ? "unverified" : undefined,
  };
}
export function coords(devices: Device[]) {
  const points = new Map<string, number[]>();
  for (const x of devices)
    for (const p of physicalPins(x, devices))
      points.set(endpoint(x, p), position(x, p));
  return points;
}
export function footprint(x: Device) {
  const mount = partOf(x.type)?.mount;
  return mount ? model(x).pins.filter(mount.pins) : [];
}
// Surfaces that other parts lie on: solderless boards and PCB outlines.
export const isBase = (type?: string) => isHoled(type) || !!partOf(type)?.outline;
// Boards, their parts and keyed plugs must retain the same contact pitch.
export function canResize(type: string) {
  const part = partOf(type);
  return !isBase(type) && !part?.mount && !part?.socket && !part?.carrier;
}
// A carrier holds a part in place and never connects it.
export function carries(x: Device, b: Device) {
  const on = partOf(x.type)?.carrier;
  return on === "pcb" ? !!partOf(b.type)?.outline : on === "breadboard" && isHoled(b.type);
}
// A PCB part belongs to the outline below its center. Nothing else can hold it.
export function settle(x: Device, devices: Device[]): Device {
  if (partOf(x.type)?.carrier !== "pcb") return x;
  const [cx, cy] = center(x);
  const on = devices.find((b) => {
    if (!carries(x, b)) return false;
    const { l, t, r, b: bottom } = worldBox(b);
    return cx >= l && cx <= r && cy >= t && cy <= bottom;
  });
  return x.carrier === on?.id ? x : { ...x, carrier: on?.id };
}
// Between two parts on one PCB a wire only says that both pads share a net. It
// is not a routed trace.
export function conceptual(devices: Device[], w: { from: string; to: string }) {
  const [a, b] = [w.from, w.to].map((k) => devices.find((x) => x.id === k.split(":")[0])?.carrier);
  return !!a && a === b && !!partOf(devices.find((x) => x.id === a)?.type)?.outline;
}
// What a part can be inserted into. Only a cable uses a module socket, and
// only one of its own kind.
export const hosts = (x: Device, b: Device) =>
  isPlug(x)
    ? Object.hasOwn(gravitySockets, b.type) && plugKindOf(x) === socketKind(b.type) && footprint(x).length === gravitySockets[b.type].length
    : isHoled(b.type) && !(partOf(x.type)?.mount?.solderOnly && isBoard(b.type));
// The keyed housing has one orientation, so position 1 always meets contact 1.
export function seatCable(x: Device, b: Device): Device {
  const turned = (b.rotation || 0) !== (x.rotation || 0);
  let part: Device = { ...x, ...(turned && { rotation: b.rotation || 0 }), mount: b.id };
  // A built plug takes the direction and pitch of the socket it goes into.
  if (x.harness) {
    const ids = gravitySockets[b.type];
    const [a, z] = [ids[0], ids[ids.length - 1]].map((id) => position(b, model(b).pins.find((p) => p.id === id)!));
    const [dx, dy] = [z[0] - a[0], z[1] - a[1]];
    const rotation = [0, 90, 180, 270].find((r) => { const [u, v] = turn(0, 1, r); return u * dx + v * dy > 0.7 * Math.hypot(dx, dy); }) ?? 0;
    const pitch = ids.length > 1 ? Math.round((Math.hypot(dx, dy) / (ids.length - 1)) * 100) / 100 : undefined;
    part = { ...part, rotation, harness: { ...x.harness, ...(pitch && { pitch }) } };
  }
  const socket = model(b).pins.find((p) => p.id === gravitySockets[b.type][0])!;
  const [u, v] = position(b, socket);
  const [a, c] = position(part, footprint(part)[0]);
  return { ...part, x: x.x + u - a, y: x.y + v - c };
}
// Boards with the printed rows a to j. A plain grid has no rows to obey.
const printed = (b: Device) => (partOf(b.type)?.solder?.layout ?? "breadboard") === "breadboard";
const key = ([x, y]: number[]) =>
  Math.round(x * 100) + "," + Math.round(y * 100);
export const stripAngle = (b: Device) =>
  ((b.rotation || 0) + (partOf(b.type)?.board?.stripRotation ?? 0)) % 360;
export const firstBank = (b: Device, p: { id: string; y: number }) =>
  partOf(b.type)?.board?.stripRotation ? /^[a-e]/.test(p.id) : p.y < model(b).h / 2;

// The inspector tries many header positions on the same board. Index its
// geometry once, keeping occupancy and electrical evidence out of the cache.
const holeIndexes = new WeakMap<Device, {
  id: string;
  type: string;
  model: ReturnType<typeof model>;
  x: number;
  y: number;
  rotation: Device["rotation"];
  holes: Map<string, string>;
}>();
function holesByPosition(b: Device) {
  const cached = holeIndexes.get(b);
  const m = model(b);
  if (cached && cached.model === m && cached.id === b.id && cached.type === b.type &&
      cached.x === b.x && cached.y === b.y && cached.rotation === b.rotation)
    return cached.holes;
  const holes = new Map<string, string>();
  const board = isBoard(b.type);
  for (const p of m.pins)
    if (!board || !p.contact) holes.set(key(position(b, p)), endpoint(b, p));
  const { id, type, x, y, rotation } = b;
  holeIndexes.set(b, { id, type, model: m, x, y, rotation, holes });
  return holes;
}

export function contacts(x: Device, b: Device) {
  if (isPlug(x)) {
    if (!hosts(x, b)) return new Map<string, string>();
    const pairs = footprint(x).map((p, i) => {
      const t = model(b).pins.find((q) => q.id === gravitySockets[b.type][i])!;
      return [p, t] as const;
    });
    // A built plug takes the pitch of its socket rounded, so it may miss the
    // drawn socket contacts by a little. A fixed plug has to meet them exactly.
    const near = ([p, t]: readonly [Pin, Pin]) => {
      const [[u, v], [s, w]] = [position(x, p), position(b, t)];
      return x.harness ? Math.hypot(u - s, v - w) < 3 : key([u, v]) === key([s, w]);
    };
    const seated = pairs.every(near);
    return new Map(
      seated ? pairs.map(([p, t]) => [endpoint(x, p), endpoint(b, t)]) : [],
    );
  }
  const rows = printed(b) ? partOf(x.type)?.mount?.inline : undefined;
  if (
    rows &&
    ((x.rotation || 0) - stripAngle(b)) % 180 !== 0
  )
    return new Map<string, string>();
  if (x.leadHoles && x.mount === b.id)
    return new Map(
      x.leadHoles.flatMap((h, i) =>
        typeof h === "string"
          ? [[x.id + ":" + (i + 1), b.id + ":" + h] as const]
          : [],
      ),
    );
  const holes = holesByPosition(b);
  const pairs = new Map<string, string>();
  for (const p of footprint(x)) {
    const hole = holes.get(key(position(x, p)));
    if (!hole || (rows && !rows.test(hole.split(":")[1])))
      return new Map<string, string>();
    pairs.set(endpoint(x, p), hole);
  }
  return pairs;
}
export const clearanceReason = {
  antenna: "Controller antenna blocks this hole",
  pcb: "Hole under the controller board",
  margin: "Reserved clearance at the USB edge",
  usb: "USB plug blocks this hole",
};

// Physical presence follows the visible cable, even with no power or continuity evidence.
// A board may have two ports, so the attached ones are named.
export function usbPlugs(part: Device, wires: Diagram["wires"]) {
  return (partOf(part.type)?.mcu?.usb ?? []).filter((id) => {
    const port = part.id + ":" + id;
    return wires.some((w) => w.from === port || w.to === port);
  });
}

// The plug body of the cable in each plugged USB port, where its type gives one.
export function plugBodies(part: Device, wires: Diagram["wires"], devices: Device[]) {
  const bodies: Record<string, PlugBody> = {};
  for (const id of usbPlugs(part, wires)) {
    const port = part.id + ":" + id;
    for (const w of wires) {
      const far = w.from === port ? w.to : w.to === port ? w.from : undefined;
      const body = far && partOf(devices.find((x) => x.id === far.split(":")[0])?.type)?.plugBody;
      if (body) bodies[id] = body;
    }
  }
  return bodies;
}

// The area a part covers beyond its contacts, in its own coordinates.
function region(a: Device, point: number[], plugged: string[], bodies?: Record<string, PlugBody>) {
  const shade = partOf(a.type)?.shade;
  if (!shade) return;
  const [u, v] = localPoint(a, point);
  return shade(u, v, plugged, bodies);
}

export function espObstructions(devices: Device[], wires: Diagram["wires"]) {
  const holes = new Map<string, keyof typeof clearanceReason>();
  for (const part of devices) {
    if (!partOf(part.type)?.shade || !part.mount) continue;
    const board = devices.find((b) => b.id === part.mount);
    if (!board) continue;
    const plugged = usbPlugs(part, wires);
    const bodies = plugBodies(part, wires, devices);
    const header = new Set(contacts(part,board).values());
    for (const p of model(board).pins) {
      const key = endpoint(board,p);
      if (header.has(key)) continue; // inserted pins are occupied, not clearance markers
      const covers = region(part, position(board, p), plugged, bodies);
      if (covers) holes.set(key, covers);
    }
  }
  return holes;
}

export function covered(
  board: Device,
  p: { x: number; y: number },
  covers: Device[],
  wires: Diagram["wires"] = [],
  // Where the plugged cables are found. Without them a board assumes its own plug envelope.
  devices: Device[] = [],
) {
  const [x, y] = position(board, p);
  return covers.some((a) => {
    // Upright pins and thin leads leave the holes beside them free.
    const part = partOf(a.type);
    if (a.mount !== board.id || part?.mount?.upright) return false;
    if (part?.shade) return !!region(a, [x, y], usbPlugs(a, wires), plugBodies(a, wires, devices));
    const [cx, cy] = center(a);
    const [u, v] = turn(x - cx, y - cy, -(a.rotation || 0));
    return (
      Math.abs(u) < (model(a).w * scale(a)) / 2 &&
      Math.abs(v) < (model(a).h * scale(a)) / 2
    );
  });
}
// Mount only on request. On either side the PCB extends toward the center,
// leaving row j accessible when the header occupies i.
export function oledSeat(x: Device, b: Device, hole: string): Device {
  const target = model(b).pins.find((p) => p.id === hole)!;
  const part = {
    ...x,
    rotation: (stripAngle(b) + (firstBank(b, target) ? 0 : 180)) % 360,
    carrier: undefined,
    mount: b.id,
    evidence: "unverified" as const,
  };
  const [a, c] = position(part, model(part).pins[0]);
  const [u, v] = position(b, target);
  return { ...part, x: x.x + u - a, y: x.y + v - c };
}
// Reserve contacts independently of evidence. A moving part may reuse its
// own sockets. Imported overlaps remain visible to the analyzer.
export function reservedHoles(devices: Device[], moving: string, wires: Diagram["wires"]) {
  const occupied = new Set(wires.flatMap(w => inHole(w) ? [w.from, w.to] : []));
  for (const b of devices) if (b.drills) for (const hole of drilledHoles(b)) occupied.add(b.id + ":" + hole);
  for (const part of devices) {
    if (!part.mount || part.id === moving) continue;
    const board = devices.find(b => b.id === part.mount)!;
    for (const hole of contacts(part, board).values()) occupied.add(hole);
    if (partOf(part.type)?.shade)
      for (const pin of model(board).pins)
        if (covered(board, pin, [part], wires, devices)) occupied.add(endpoint(board, pin));
  }
  return occupied;
}

export function snap(x: Device, devices: Device[], wires: Diagram["wires"] = []) {
  const mount = partOf(x.type)?.mount;
  if (mount?.manual && !x.mount) return x;
  const pins = footprint(x);
  if (!pins.length) return x;
  const [px, py] = position(x, pins[0]);
  if (isPlug(x)) {
    const free = { ...x, mount: undefined };
    const [seat] = devices
      .filter((b) => hosts(x, b))
      .map((b) => seatCable(x, b))
      .map((part) => {
        // Centers stay comparable while the housing is still turned.
        const [[u, v], [a, c]] = [center(part), center(x)];
        return { part, dist: Math.hypot(u - a, v - c) };
      })
      .filter((a) => a.dist < 30)
      .sort((a, b) => a.dist - b.dist);
    if (!seat) return free;
    const taken = reservedHoles(devices, x.id, wires);
    const b = devices.find((b) => b.id === seat.part.mount)!;
    return [...contacts(seat.part, b).values()].some((k) => taken.has(k))
      ? free
      : seat.part;
  }
  for (const b of devices.filter((a) => hosts(x, a))) {
    const across = printed(b) ? mount?.across : undefined;
    if (across && ((x.rotation || 0) - stripAngle(b)) % 180 === 0) continue;
    let best = across?.reach ?? 12,
      found: Device | undefined;
    for (const p of model(b).pins) {
      if (across && !across.rows.test(p.id)) continue;
      const [hx, hy] = position(b, p),
        dist = Math.hypot(hx - px, hy - py);
      if (dist >= best) continue;
      const next = { ...x, x: x.x + hx - px, y: x.y + hy - py, mount: b.id };
      const links = contacts(next, b);
      if (links.size !== pins.length) continue;
      if (
        across &&
        ![...links.values()].every((h) => across.rows.test(h.split(":")[1]))
      )
        continue;
      found = next;
      best = dist;
    }
    if (found) {
      const blocked = reservedHoles(devices, x.id, wires);
      if ([...contacts(found, b).values()].some((k) => blocked.has(k))) break;
      return found;
    }
  }
  return { ...x, mount: undefined };
}
// The bend next to a crimp leaves the housing with it. Later bends and the
// free ends stay where the user put them.
export function followCables(wires: Diagram["wires"], before: Device[], after: Device[]) {
  const moved = new Map<string, [Device, Device]>();
  for (const x of after) {
    const old = isPlug(x) && before.find((a) => a.id === x.id);
    if (old && (old.x !== x.x || old.y !== x.y || (old.rotation || 0) !== (x.rotation || 0)))
      moved.set(x.id, [old, x]);
  }
  if (!moved.size) return wires;
  return wires.map((w) => {
    if (!w.via?.length) return w;
    const via = [...w.via];
    for (const [key, i] of [[w.from, 0], [w.to, via.length - 1]] as const) {
      const pair = moved.get(key.split(":")[0]);
      if (!pair) continue;
      const [x, y] = localPoint(pair[0], via[i]);
      via[i] = position(pair[1], { x, y });
    }
    return { ...w, via };
  });
}
export function place(
  d: Diagram,
  next: Device,
  independent = false,
  exact = false,
  visibleWires = d.wires,
): Diagram {
  const old = d.devices.find((x) => x.id === next.id)!;
  const board = isBase(old.type) || Object.hasOwn(gravitySockets, old.type);
  const [cx, cy] = center(old),
    r = (next.rotation || 0) - (old.rotation || 0);
  function shift([x, y]: number[]) {
    const [dx, dy] = turn(x - cx, y - cy, r);
    return [cx + dx + next.x - old.x, cy + dy + next.y - old.y];
  }
  const devices = d.devices.map((x): Device => (x.id === old.id ? settle(moveTo(x), d.devices) : moveTo(x)));
  function moveTo(x: Device): Device {
    if (x.id === old.id) {
      if (x.type === "resistor") {
        if (x.mount && !x.leadHoles) {
          const tips = leadTips(x, d.devices);
          if (tips.some((t) => typeof t === "string"))
            return { ...next, leadHoles: tips };
          return setTips(next, tips);
        }
        return next;
      }
      if (exact) {
        if (!x.mount) return next;
        const b = d.devices.find((b) => b.id === x.mount)!;
        const seated = contacts(next, b);
        const blocked = reservedHoles(d.devices, x.id, visibleWires);
        if ([...seated.values()].some((k) => blocked.has(k))) return old;
        return {
          ...next,
          mount: seated.size ? b.id : undefined,
          evidence: seated.size ? "unverified" : undefined,
        };
      }
      const moved = snap(next, d.devices, visibleWires);
      // Plugging in a keyed cable is planned wiring like a new circuit wire in
      // JSON. A recorded bench still needs explicit evidence.
      if (moved.mount && isPlug(moved))
        moved.evidence =
          x.mount === moved.mount
            ? x.evidence
            : d.analysisContext==="physical" || d.kind === "current-state"
              ? "unverified"
              : undefined;
      else if (moved.mount) moved.evidence = "unverified";
      else if (x.mount) moved.evidence = undefined;
      return moved;
    }
    if (!board || (x.mount !== old.id && x.carrier !== old.id)) return x;
    if (independent && x.type === "resistor") {
      const [a, b] = physicalPins(x, d.devices);
      return setTips(x, [position(x, a), position(x, b)]);
    }
    if (independent)
      return {
        ...x,
        mount: undefined,
        carrier: undefined,
        leadHoles: undefined,
        evidence: undefined,
      };
    const [a, b] = center(x),
      [u, v] = shift([a, b]);
    return {
      ...x,
      ...(x.leadHoles && {
        leadHoles: x.leadHoles.map((t) =>
          typeof t === "string" ? t : shift(t),
        ) as Device["leadHoles"],
      }),
      ...(x.leadVia && {
        leadVia: x.leadVia.map((route) =>
          route.map(shift),
        ) as Device["leadVia"],
      }),
      x: x.x + u - a,
      y: x.y + v - b,
      rotation: ((x.rotation || 0) + r + 360) % 360,
    };
  }
  const onBoard = (s: string) => s.startsWith(old.id + ":");
  const wires = board
    ? d.wires.map((w) =>
        w.via && onBoard(w.from) && onBoard(w.to)
          ? { ...w, via: w.via.map(shift) }
          : w,
      )
    : d.wires;
  return { ...d, devices, wires: followCables(wires, d.devices, devices) };
}

// Route the moved end around the PCB in display-local space. The adjacent
// exposed row lies just beyond the top edge, including on a rotated board.
export function oledRoute(display: Device, hole: number[], far: number[]) {
  const [x, y] = localPoint(display, hole);
  const [u, v] = localPoint(display, far);
  const { w, h } = model(display);
  if (v <= 0 || y >= 0) return;
  const left = u < w / 2;
  const lane = left ? (x - 88) / 16 : (136 - x) / 16;
  const margin = 14 + lane * 11;
  const edge = left ? -margin : w + margin;
  const pts = [
    [x, -margin],
    [edge, -margin],
    [edge, Math.min(v, h + margin)],
  ];
  if (u >= 0 && u <= w && v > h) pts.push([u, h + margin]);
  return pts.map(([x, y]) => position(display, { x, y }));
}

// Relabel a board in place. No automatic import conversion or prose rewriting.
export function flipMarkings(base: Diagram, boardId: string): Diagram {
  const d = structuredClone(base);
  const board = d.devices.find((x) => x.type === "bb830" && x.id === boardId)!;
  if (board.reversedMarkings) delete board.reversedMarkings;
  else board.reversedMarkings = true;
  const ref = (k: string) =>
    k.startsWith(boardId + ":")
      ? boardId + ":" + oppositeMarking(k.slice(boardId.length + 1))
      : k;
  const wire = (w: { from?: string | null; to?: string | null }) => {
    if (w.from) w.from = ref(w.from);
    if (w.to) w.to = ref(w.to);
  };
  const tips = (pair: NonNullable<Device["leadHoles"]>) =>
    pair.map((t) =>
      typeof t === "string" ? oppositeMarking(t) : t,
    ) as typeof pair;
  d.wires.forEach(wire);
  if (d.requiredNets)
    d.requiredNets = d.requiredNets.map((pair) => pair.map(ref));
  for (const s of d.steps) {
    s.layout?.added?.forEach(wire);
    s.layout?.wires?.forEach(wire);
    for (const override of s.layout?.devices || []) {
      const part = d.devices.find((x) => x.id === override.id)!;
      const mount = override.mount === undefined ? part.mount : override.mount;
      if (override.leadHoles && mount === boardId)
        override.leadHoles = tips(override.leadHoles);
      // A step can move a resistor to another board while inheriting its tip IDs.
      if (
        override.leadHoles === undefined &&
        part.leadHoles &&
        (mount === boardId) !== (part.mount === boardId)
      )
        override.leadHoles =
          mount === boardId ? tips(part.leadHoles) : part.leadHoles;
    }
  }
  for (const x of d.devices)
    if (x.mount === boardId && x.leadHoles) x.leadHoles = tips(x.leadHoles);
  return d;
}
