import { forms } from "./components/hardware/shared/forms.ts";
import { partOf } from "./components/hardware/registry.ts";
import { isBoard, isHoled } from "./catalog.ts";
import { inHole, isSolderBoard } from "./solder.ts";
import { isPlug, covered } from "./layout.ts";
import { conductor, crimped, fixedText } from "./cable.ts";
import { model, type Diagram, type Wire, type analyze } from "./model.ts";

export type Side = "from" | "to";
export type Drop = { key?: string; point: number[]; problem?: string };
type Points = Map<string, number[]>;
const distance = ([x, y]: number[], [a, b]: number[]) =>
  Math.hypot(x - a, y - b);

// A probe tip can grip the pin of a separate jumper. Its BNC cable and
// ground clip are part of the probe, not ends of that jumper.
export function hasDupontEnds(
  devices: Diagram["devices"],
  wire: Pick<Wire, "kind" | "from" | "to">,
) {
  if (wire.kind !== "circuit") return false;
  let tips = 0;
  for (const key of [wire.from, wire.to]) {
    const [id, pin] = key.split(":");
    const part = devices.find((x) => x.id === id);
    const type = part?.type;
    if (isSolderBoard(type)) return false;
    // Solder pads, bare holes, JST and FPC connectors take no Dupont end.
    const contact = part && model(part).pins.find((p) => p.id === pin);
    if (contact?.contact === "smd" || (contact?.form && !forms[contact.form].dupont)) return false;
    // Stripped wire, with no Dupont part on either end.
    if (conductor(devices, key)) return false;
    if (type === "probe") {
      if (pin !== "tip" || ++tips > 1) return false;
    } else if (isPlug(part) || partOf(type)?.usbPower || type === "scope" || type === "meter") {
      return false;
    }
  }
  return true;
}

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
    if (isHoled(x.type) && dist > 9) continue;
    if (dist === best && key && isHoled(x.type)) continue;
    key = k;
    best = dist;
  }
  // This end is fixed in the cable housing. Unplug the housing instead.
  if (crimped({ devices: d.devices, wires }, wire[side], wire.kind))
    return { key, point, problem: fixedText(d.devices, wire[side]) };
  if (!key)
    return { point, problem: canDetach ? undefined : "Drop on a contact" };
  const result = { key, point: points.get(key)! };
  if (key === wire[side]) return result;
  if (crimped({ devices: d.devices, wires }, key, wire.kind))
    return { ...result, problem: fixedText(d.devices, key) };
  const board = d.devices.find(
    (x) => isHoled(x.type) && key!.startsWith(x.id + ":"),
  );
  // On the solder side a wire lies on the pad, whatever the hole holds.
  if (!inHole(wire))
    return board && wire.from.startsWith(board.id + ":") && key !== wire[side === "from" ? "to" : "from"]
      ? result
      : { ...result, problem: "Drop on a contact" };
  if (
    mounts.has(key) ||
    [...mounts.values()].includes(key) ||
    key === wire[side === "from" ? "to" : "from"] ||
    (board &&
      wires.some((w) => w.id !== wire.id && inHole(w) && (w.from === key || w.to === key)))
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
      wires,
      d.devices,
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

// A resistor can share the space above other holes. Only its tips occupy them.
export function leadDrop(
  point: number[],
  points: Points,
  d: Diagram,
  wires: Wire[],
  pin: string,
  { mounts, pins }: Pick<ReturnType<typeof analyze>, "mounts" | "pins">,
): Drop {
  const boards = d.devices.filter((b) => isHoled(b.type));
  let key: string | undefined,
    best = 9;
  for (const b of boards)
    for (const h of model(b).pins) {
      if (isBoard(b.type) && h.contact) continue;
      const k = b.id + ":" + h.id,
        dist = distance(point, points.get(k)!);
      if (dist < best) {
        key = k;
        best = dist;
      }
    }
  if (!key) return { point };
  const result = { key, point: points.get(key)! };
  if (mounts.get(pin) === key) return result;
  const board = boards.find((b) => key!.startsWith(b.id + ":"))!;
  const [id, n] = pin.split(":");
  const other = mounts.get(id + ":" + (n === "1" ? 2 : 1));
  if (other && !other.startsWith(board.id + ":"))
    return { ...result, problem: "Both leads must use the same board" };
  if (
    [...mounts.values()].includes(key) ||
    wires.some((w) => inHole(w) && (w.from === key || w.to === key))
  )
    return { ...result, problem: "Occupied contact" };
  if (
    covered(
      board,
      pins.get(key)!,
      d.devices
        .filter((x) => x.mount === board.id || x.carrier === board.id)
        .map((x) => ({ ...x, mount: board.id })),
      wires,
      d.devices,
    )
  )
    return { ...result, problem: "Covered hole" };
  return result;
}
