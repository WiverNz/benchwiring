import { cordOf, heldConductors, rootOf, spanOf, stagedDevices } from "./cord.ts";
import { model } from "./contacts.ts";
import { position } from "./layout.ts";
import type { Device, Diagram, Step } from "./model.ts";

// Editor operations on a cord. Each returns a whole diagram for one undo step.
// A new piece is a device of the shared layout, because devices belong to it.
// Cutting from a step on keeps the earlier steps as they were: there the piece
// is absent and the device keeps its span.

function unique(d: Diagram, name: string) {
  const used = new Set([...d.devices, ...d.wires].map((x) => x.id));
  let id = name;
  for (let n = 2; used.has(id); n++) id = name + "-" + n;
  return id;
}
// Keep a drawn point of the whole part where it was after the model changed.
function keep(before: Device, after: Device, nudge: [number, number] = [0, 0]): Device {
  const at = (x: Device) => {
    const off = model(x).piece?.offset ?? [0, 0];
    return position({ ...x, x: 0, y: 0 }, { x: -off[0], y: -off[1] });
  };
  const [u, v] = at(before), [p, q] = at(after);
  return { ...after, x: Math.round(before.x + u - p + nudge[0]), y: Math.round(before.y + v - q + nudge[1]) };
}
const round = (n: number) => Math.round(n * 1000) / 1000;
const clean = (x: Device): Device => {
  const { span, conductors, stripped, ...rest } = x;
  return {
    ...rest,
    ...(span && (span[0] > 0 || span[1] < 1) && { span }),
    ...(conductors && { conductors }),
    ...(stripped?.length && { stripped }),
  };
};
// Earlier steps show the state before the change.
function before(steps: Step[], from: number | undefined, origin: Device, piece: string): Step[] {
  if (from === undefined) return steps;
  return steps.map((s, i) => {
    if (i >= from) return s;
    const layout = s.layout ?? {};
    const own = (layout.devices ?? []).filter((c) => c.id !== origin.id);
    const prior = layout.devices?.find((c) => c.id === origin.id);
    const keepOrigin = {
      ...prior,
      id: origin.id,
      span: origin.span ?? null,
      conductors: origin.conductors ?? null,
      stripped: origin.stripped ?? null,
      x: prior?.x ?? origin.x,
      y: prior?.y ?? origin.y,
    };
    return { ...s, layout: { ...layout, devices: [...own, keepOrigin], absent: [...new Set([...(layout.absent ?? []), piece])] } };
  });
}

// Cut the cord of a device in the middle of what it holds. The new piece takes
// the far half, toward end B.
export function cutDevice(base: Diagram, id: string, from?: number) {
  const x = base.devices.find((o) => o.id === id);
  if (!x || !cordOf(x.type)) return;
  const [s, e] = spanOf(x);
  const mid = round((s + e) / 2);
  const near = clean({ ...x, span: [s, mid], stripped: x.stripped?.filter((v) => v === "a") });
  const piece = unique(base, rootOf(x) + "-cut");
  const far = clean({
    ...x,
    id: piece,
    piece: rootOf(x),
    span: [mid, e],
    stripped: x.stripped?.filter((v) => v === "b"),
    name: undefined,
    label: undefined,
    description: undefined,
    mount: undefined,
    evidence: undefined,
  });
  const next: Diagram = {
    ...base,
    devices: base.devices.flatMap((o) => (o.id === id ? [keep(x, near), keep(x, far, [48, 96])] : [o])),
    steps: before(base.steps, from, x, piece),
  };
  return { next, piece };
}

// Take one conductor out of a multicore cord, over the span the device holds.
export function splitConductor(base: Diagram, id: string, conductor: string, from?: number) {
  const x = base.devices.find((o) => o.id === id);
  const cord = x && cordOf(x.type);
  if (!x || !cord) return;
  const held = heldConductors(cord, x).map((k) => k.id);
  if (held.length < 2 || !held.includes(conductor)) return;
  const rest = held.filter((k) => k !== conductor);
  const piece = unique(base, rootOf(x) + "-" + conductor);
  const far = clean({
    ...x,
    id: piece,
    piece: rootOf(x),
    conductors: [conductor],
    name: undefined,
    label: undefined,
    description: undefined,
    mount: undefined,
    evidence: undefined,
  });
  const next: Diagram = {
    ...base,
    devices: base.devices.flatMap((o) => (o.id === id ? [keep(x, clean({ ...x, conductors: rest })), keep(x, far, [0, 120])] : [o])),
    steps: before(base.steps, from, x, piece),
  };
  return { next, piece };
}

// Put a piece back onto the device it came from. Wires on the piece go with it.
export function joinPiece(base: Diagram, id: string) {
  const p = base.devices.find((o) => o.id === id && o.piece);
  if (!p) return;
  const devices = stagedDevices(base.devices, [{ cut: [id] }]);
  const gone = (k: string) => k.split(":")[0] === id;
  return {
    ...base,
    devices,
    wires: base.wires.filter((w) => !gone(w.from) && !gone(w.to)),
    steps: base.steps.map((s) => {
      if (!s.layout) return s;
      const layout = { ...s.layout };
      if (layout.absent) layout.absent = layout.absent.filter((a) => a !== id);
      if (layout.devices) layout.devices = layout.devices.filter((c) => c.id !== id);
      if (layout.added) layout.added = layout.added.filter((w) => !gone(w.from) && !gone(w.to));
      return { ...s, layout };
    }),
  };
}
