import { cableOf, cableTails, catalog } from "./catalog.ts";
import { partOf } from "./components/hardware/registry.ts";
import { isPlug, position, seatCable } from "./layout.ts";
import { endpoint, model, type Device, type Diagram, type Wire } from "./model.ts";
import { cordOf, isCut } from "./cord.ts";

// Conductor end fixed in the white housing. Only an unused crimp position
// (after deleting its conductor) can take a new wire.
export function crimpEnd(devices: Device[], key = "") {
  const [id, pin] = key.split(":");
  const x = devices.find((d) => d.id === id);
  const c = cableOf(x);
  return !!c && Object.hasOwn(c.conductors, pin);
}
// Color of the part's own conductor that starts at this contact: a fixed
// cable, or a cut end of a cord, whose wire continues that conductor.
export function conductor(devices: Device[], key = ""): string | undefined {
  const [id, pin] = key.split(":");
  const x = devices.find((x) => x.id === id);
  const tail = cableTails[x?.type || ""];
  if (tail) return Object.hasOwn(tail.conductors, pin) ? tail.conductors[pin] : undefined;
  // A stripped far end: the wire is the conductor itself.
  const c = cableOf(x);
  if (c?.far === "bare") return Object.hasOwn(c.conductors, pin) ? c.conductors[pin] : undefined;
  const end = x && isCut(x) ? model(x).pins.find((p) => p.id === pin)?.cutEnd : undefined;
  return end && cordOf(x!.type)?.conductors.find((k) => k.id === end.conductor)?.color;
}
// Meter and probe leads only touch a conductor. A circuit wire is one.
export const ownConductor = (devices: Device[], w: Pick<Wire, "from" | "to" | "kind">) =>
  w.kind === "circuit" && [w.from, w.to].some((k) => conductor(devices, k));
export const conductorWired = (d: Pick<Diagram, "devices" | "wires">, key: string) =>
  !!conductor(d.devices, key) &&
  d.wires.some((w) => w.kind === "circuit" && (w.from === key || w.to === key));
// The end of a wire that is fixed in a plug or under a cable jacket.
export const fixedEnd = (devices: Device[], w: Pick<Wire, "kind">, key: string) =>
  crimpEnd(devices, key) || (w.kind === "circuit" && !!conductor(devices, key));
export const fixedText = (devices: Device[], key: string) =>
  crimpEnd(devices, key)
    ? "Crimped in the cable plug"
    : "Fixed in the cable. Move the other end of this wire.";
// A contact that already holds its own wire cannot take another one.
export function crimped(
  d: Pick<Diagram, "devices" | "wires">,
  key: string,
  kind: Wire["kind"] = "circuit",
) {
  return (
    (crimpEnd(d.devices, key) && d.wires.some((w) => w.from === key || w.to === key)) ||
    (kind === "circuit" && conductorWired(d, key))
  );
}

// The supplied cable is a plug, four conductors and four free Dupont sockets.
// Each conductor is an ordinary wire, so routing, steps and JSON need no new rules.
export function cableKit(d: Diagram, part: Device) {
  const used = new Set([...d.devices, ...d.wires].map((x) => x.id));
  const unique = (name: string) => {
    let id = name;
    for (let n = 2; used.has(id); n++) id = name + "-" + n;
    used.add(id);
    return id;
  };
  const devices: Device[] = [part],
    wires: Wire[] = [];
  const c = cableOf(part)!;
  const housing = c.housing;
  const row = c.housing ?? c.fan;
  const far = c.far ?? "socket";
  Object.entries(c.conductors).forEach(([name, color], i) => {
    const at = (x: number, y: number) => position(part, { x, y }).map(Math.round);
    const id = unique(part.id + "-" + name + "-end");
    const p = catalog.loose.pins[0];
    // Ends fan out below the plug in its own orientation.
    const end: Device = {
      id,
      type: "loose",
      connector: far,
      rotation: part.rotation || 0,
      x: 0,
      y: 0,
    };
    // Ends in one housing lie side by side, one pitch apart.
    const [x, y] = row
      ? at(row.at[0] + row.step[0] * i, row.at[1] + row.step[1] * i)
      : at(-30 + i * 46, 246 + (i % 2) * 16);
    const [u, v] = position(end, p);
    end.x = Math.round(x - u);
    end.y = Math.round(y - v);
    devices.push(end);
    wires.push({
      id: unique(part.id + "-" + name),
      kind: "circuit",
      color,
      from: part.id + ":" + name,
      to: endpoint(end, p),
      ...(far !== "bare" && { toConnector: far }),
      via: row ? [] : [at(30 + i * 8, 100), at(62 + i * 8, 158), at(-18 + i * 38, 208)],
    });
  });
  return { devices, wires };
}
// Ends that exist only for this cable disappear with it.
export function cableEnds(d: Diagram, cable: Device) {
  if (!cableOf(cable)) return [];
  const own = (w: Wire) =>
    [w.from, w.to].some((k) => k.startsWith(cable.id + ":"));
  return d.devices.filter((x) => {
    if (x.type !== "loose") return false;
    const links = d.wires.filter((w) => [w.from, w.to].includes(x.id + ":test"));
    return links.length > 0 && links.every(own);
  });
}
// Pull the housing straight out of the socket. Conductor ends stay in place.
export function unplug(x: Device): Device {
  const [a, b] = position(x, { x: 0, y: 0 }),
    [u, v] = position(x, { x: 0, y: 64 });
  return {
    ...x,
    x: Math.round(x.x + u - a),
    y: Math.round(x.y + v - b),
    mount: undefined,
    evidence: undefined,
  };
}
export { seatCable };

// A built cable gets new ends or conductors. Conductors it keeps keep their
// wire and destination in the new color. Dropped ones go with their own loose
// ends, new ones start on loose ends as when the cable was placed. A plug that
// stops being keyed leaves its socket, a seated one takes the socket again.
export function reharness(d: Diagram, id: string, harness: NonNullable<Device["harness"]>) {
  const x = d.devices.find((o) => o.id === id);
  if (!x) return;
  let next: Device = { ...x, harness };
  const host = x.mount ? d.devices.find((b) => b.id === x.mount) : undefined;
  if (!isPlug(next)) next = { ...next, mount: undefined, evidence: undefined };
  else if (host) next = seatCable({ ...next, harness: { ...harness, pitch: undefined } }, host);
  const before = cableOf(x)?.conductors ?? {};
  const after = cableOf(next)!.conductors;
  const keys = new Set(model(next).pins.map((p) => id + ":" + p.id));
  const gone = (k: string) => k.startsWith(id + ":") && !keys.has(k);
  const mine = (w: Wire) => [w.from, w.to].some((k) => k.startsWith(id + ":"));
  const spare = new Set(cableEnds(d, x).map((o) => o.id));
  let wires = d.wires.filter((w) => !(mine(w) && (gone(w.from) || gone(w.to))));
  wires = wires.map((w) => {
    const k = [w.from, w.to].find((k) => k.startsWith(id + ":"));
    const name = k?.slice(id.length + 1);
    return name && Object.hasOwn(after, name) && before[name] !== after[name] ? { ...w, color: after[name] } : w;
  });
  const used = (o: Device) => wires.some((w) => [w.from, w.to].includes(o.id + ":test"));
  let devices = d.devices.filter((o) => !spare.has(o.id) || used(o)).map((o) => (o.id === id ? next : o));
  const added = Object.keys(after).filter((k) => !Object.hasOwn(before, k) || !wires.some((w) => [w.from, w.to].includes(id + ":" + k)));
  if (added.length) {
    const kit = cableKit({ ...d, devices, wires }, next);
    const fresh = kit.wires.filter((w) => added.some((k) => w.from === id + ":" + k));
    const ends = new Set(fresh.map((w) => w.to.split(":")[0]));
    devices = [...devices, ...kit.devices.filter((o) => ends.has(o.id))];
    wires = [...wires, ...fresh];
  }
  return { devices, wires };
}
