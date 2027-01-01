import { partOf } from "./components/hardware/registry.ts";
import { model } from "./contacts.ts";
import { coords } from "./layout.ts";
import type { Device, Diagram, Wire } from "./model.ts";

// The crimped far ends of some cables sit side by side in one female housing,
// such as the 3-pin Gravity cable of the DFR0457. Each conductor stays an
// ordinary wire, so nets, steps and JSON need nothing new. The housing only
// says that the ends move together and must land on neighbouring pins.

export const housingOf = (type?: string) => partOf(type)?.cable?.housing;
const owner = (key: string) => key.slice(0, key.indexOf(":"));
// The conductor wires of a housing cable in plug position order, with the far end.
export function housingWires(x: Device, wires: Pick<Diagram, "wires">["wires"]) {
  const names = Object.keys(partOf(x.type)?.cable?.conductors ?? {});
  return names.map((name) => {
    const key = x.id + ":" + name;
    const w = wires.find((w) => w.kind === "circuit" && (w.from === key || w.to === key));
    return { name, wire: w, far: w && (w.from === key ? w.to : w.from) };
  });
}
// The far ends of one housing in order, and whether they lie one pitch apart in
// a straight row, as one housing must.
export function housingEnds(devices: Device[], wires: Wire[], x: Device) {
  const housing = housingOf(x.type);
  const ends = housingWires(x, wires);
  if (!housing || ends.some((e) => !e.far)) return;
  const at = coords(devices);
  const points = ends.map((e) => at.get(e.far!));
  if (points.some((p) => !p)) return;
  const pitch = Math.hypot(...housing.step);
  const ok = points.every((p, i) => {
    if (!i) return true;
    const [a, b] = [points[i - 1]!, p!];
    const [u, v] = [points[1]![0] - points[0]![0], points[1]![1] - points[0]![1]];
    const straight = Math.abs((b[0] - a[0]) * v - (b[1] - a[1]) * u) < pitch;
    return Math.abs(Math.hypot(b[0] - a[0], b[1] - a[1]) - pitch) < 1 && straight;
  });
  return { keys: ends.map((e) => e.far!), points: points as number[][], ok };
}

// Upper ends of a header that a housing can slide onto, in the order of the strip.
export function headerEnds(b: Device) {
  const mount = partOf(b.type)?.mount;
  if (!mount?.upright) return [];
  return model(b).pins.filter((p) => !mount.pins(p)).map((p) => b.id + ":" + p.id);
}
// Push the whole housing onto neighbouring pins of a header, from pin `first`
// on. `reversed` turns the housing round, so position 1 meets the last pin.
// Returns the changed wires and the loose ends that held the housing before, or
// the reason it cannot be done.
export function seatHousing(d: Pick<Diagram, "devices" | "wires">, cable: string, header: string, first: number, reversed = false): { wires: Wire[]; spare: string[] } | string {
  const x = d.devices.find((o) => o.id === cable);
  const b = d.devices.find((o) => o.id === header);
  if (!x || !housingOf(x.type) || !b) return "No housing or header";
  const ends = housingWires(x, d.wires);
  let pins = headerEnds(b).slice(first, first + ends.length);
  if (pins.length < ends.length) return "The header has too few pins from here";
  if (reversed) pins = [...pins].reverse();
  const mine = new Set(ends.map((e) => e.wire?.id));
  const taken = pins.find((k) => d.wires.some((w) => !mine.has(w.id) && w.kind === "circuit" && (w.from === k || w.to === k)));
  if (taken) return taken + " already holds another wire";
  const colors = partOf(x.type)!.cable!.conductors;
  let wires = d.wires;
  ends.forEach((e, i) => {
    const key = x.id + ":" + e.name;
    const keep = (w: Wire) => (w.evidence === undefined || w.evidence === "planned" ? w.evidence : ("inferred" as const));
    const next: Wire = e.wire
      ? (() => {
          const side = e.wire.from === key ? "to" : "from";
          const { via, placementConfirmed, ...w } = e.wire;
          return { ...w, [side]: pins[i], [side + "Connector"]: undefined, evidence: keep(e.wire) };
        })()
      : { id: cable + "-" + e.name, kind: "circuit", color: colors[e.name], from: key, to: pins[i] };
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== undefined)) as Wire;
    wires = e.wire ? wires.map((w) => (w === e.wire ? clean : w)) : [...wires, clean];
  });
  const spare = ends
    .map((e) => e.far && owner(e.far))
    .filter((id): id is string => !!id && d.devices.find((o) => o.id === id)?.type === "loose" && !wires.some((w) => [w.from, w.to].some((k) => owner(k) === id)));
  return { wires, spare };
}
