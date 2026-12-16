import { model, endpoint, type Device, type Diagram } from "./model.ts";
export const scale = (x: Device) => (x.type === "esp" ? 2 / 3 : 1);
export const center = (x: Device) => [
  x.x + model(x).w / 2,
  x.y + model(x).h / 2,
];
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
  const holes = x.leadHoles;
  if (!holes) return pins;
  const board = devices.find((b) => b.id === x.mount)!;
  const [cx, cy] = center(x);
  return pins.map((p, i) => {
    const hole = model(board).pins.find((h) => h.id === holes[i])!;
    const [a, b] = position(board, hole);
    const [dx, dy] = turn(a - cx, b - cy, -(x.rotation || 0));
    return { ...p, x: dx + model(x).w / 2, y: dy + model(x).h / 2 };
  });
}
export function coords(devices: Device[]) {
  const points = new Map<string, number[]>();
  for (const x of devices)
    for (const p of physicalPins(x, devices))
      points.set(endpoint(x, p), position(x, p));
  return points;
}
export function footprint(x: Device) {
  return x.type === "post"
    ? model(x).pins.slice(0, 1)
    : x.type === "esp"
      ? model(x).pins.slice(0, 30)
      : x.type === "resistor"
        ? model(x).pins
        : [];
}
const key = ([x, y]: number[]) =>
  Math.round(x * 100) + "," + Math.round(y * 100);
export function contacts(x: Device, b: Device) {
  if (x.leadHoles && x.mount === b.id)
    return new Map(
      x.leadHoles.map((h, i) => [x.id + ":" + (i + 1), b.id + ":" + h]),
    );
  const holes = new Map(
    model(b).pins.map((p) => [key(position(b, p)), endpoint(b, p)]),
  );
  const pairs = new Map<string, string>();
  for (const p of footprint(x)) {
    const hole = holes.get(key(position(x, p)));
    if (!hole) return new Map<string, string>();
    pairs.set(endpoint(x, p), hole);
  }
  return pairs;
}
export function snap(x: Device, devices: Device[]) {
  const pins = footprint(x);
  if (!pins.length) return x;
  const [px, py] = position(x, pins[0]);
  for (const b of devices.filter((a) => a.type === "bb830")) {
    const esp = x.type === "esp";
    if (esp && ((x.rotation || 0) - (b.rotation || 0)) % 180 === 0) continue;
    let best = esp ? 26 : 12,
      found: Device | undefined;
    for (const p of model(b).pins) {
      if (esp && !/^[bi]/.test(p.id)) continue;
      const [hx, hy] = position(b, p),
        dist = Math.hypot(hx - px, hy - py);
      if (dist >= best) continue;
      const next = { ...x, x: x.x + hx - px, y: x.y + hy - py, mount: b.id };
      const links = contacts(next, b);
      if (links.size !== pins.length) continue;
      if (
        esp &&
        ![...links.values()].every((h) => /^[bi]/.test(h.split(":")[1]))
      )
        continue;
      found = next;
      best = dist;
    }
    if (found) return found;
  }
  return { ...x, mount: undefined };
}
export function place(d: Diagram, next: Device, independent = false): Diagram {
  const old = d.devices.find((x) => x.id === next.id)!;
  const board = old.type === "bb830";
  const [cx, cy] = center(old),
    r = (next.rotation || 0) - (old.rotation || 0);
  function shift([x, y]: number[]) {
    const [dx, dy] = turn(x - cx, y - cy, r);
    return [cx + dx + next.x - old.x, cy + dy + next.y - old.y];
  }
  const devices = d.devices.map((x) => {
    if (x.id === old.id) {
      if (x.leadHoles)
        return independent
          ? {
              ...next,
              mount: undefined,
              leadHoles: undefined,
              evidence: undefined,
            }
          : next;
      const moved = snap(next, d.devices);
      if (x.evidence) moved.evidence = "inferred";
      return moved;
    }
    if (!board || (x.mount !== old.id && x.carrier !== old.id)) return x;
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
      x: x.x + u - a,
      y: x.y + v - b,
      rotation: ((x.rotation || 0) + r + 360) % 360,
    };
  });
  const onBoard = (s: string) => s.startsWith(old.id + ":");
  const wires = board
    ? d.wires.map((w) =>
        w.via && onBoard(w.from) && onBoard(w.to)
          ? { ...w, via: w.via.map(shift) }
          : w,
      )
    : d.wires;
  return { ...d, devices, wires };
}
