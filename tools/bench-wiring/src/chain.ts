import { gpioOf } from "./components/hardware/shared/contract.ts";
import { connectionPairs } from "./connections.ts";
import { isHoled, contactGroup, splices, type Pin } from "./catalog.ts";
import { pieces } from "./copper.ts";
import { collect, partOf } from "./components/hardware/registry.ts";
import { contacts } from "./layout.ts";
import { held, soldered, type Accept } from "./solder.ts";
import { endpoint, model, type Device, type Diagram, type Wire } from "./model.ts";

// Everything here follows the drawing, including links nobody has verified.
// It helps the eye. analyze() in model.ts remains the only continuity check.

const through = collect("through");
const names = collect("roles");
export function pinRole(type: string, p: Pin) {
  const own = names[type]?.[p.id];
  if (own) return own;
  const gpio = gpioOf(p);
  if (gpio) return gpio;
  if (p.volts === 0) return "GND";
  if (p.volts !== undefined) return p.id === "USB" ? "USB" : p.volts + " V";
  return "";
}
type Edge = { to: string; wire?: string };
export type Drawn = ReturnType<typeof drawn>;
// `apart` lists types whose own contacts stay unjoined, to show them in series.
// `accept` limits which solder joints count.
export function drawn(d: Diagram, wires: Wire[], apart: string[] = [], accept?: Accept) {
  const edges = new Map<string, Edge[]>();
  const pins = new Map<string, { device: Device; pin: Pin }>();
  const link = (a: string, b: string, wire?: string) => {
    for (const [x, y] of [[a, b], [b, a]]) {
      if (!edges.has(x)) edges.set(x, []);
      edges.get(x)!.push({ to: y, wire });
    }
  };
  for (const x of d.devices) {
    const cut = pieces(x);
    for (const p of model(x).pins) {
      const key = endpoint(x, p);
      pins.set(key, { device: x, pin: p });
      const group = cut.has(p.id) ? cut.get(p.id) : contactGroup(x, p);
      if (group && !apart.includes(x.type)) link(key, x.id + "#" + group);
    }
  }
  for (const x of d.devices) {
    const host = d.devices.find((b) => b.id === x.mount);
    if (host) for (const [pin, hole] of contacts(x, host)) if (held(d.devices, hole, accept)) link(pin, hole);
  }
  // A meter only looks at a net. Leads of separate tests share its sockets and
  // must not tie those nets together.
  const meters = new Set(d.devices.filter((x) => x.type === "meter").map((x) => x.id));
  const metered = (w: Wire) =>
    [w.from, w.to].find((k) => !meters.has(k.split(":")[0])) ?? w.from;
  const isLead = (w: Wire) => [w.from, w.to].some((k) => meters.has(k.split(":")[0]));
  for (const w of wires) if (!isLead(w) && soldered(d.devices, w, accept)) {
    for (const [a, b] of connectionPairs(w, pins.get(w.from)?.pin, pins.get(w.to)?.pin)) link(a, b, w.id);
  }
  const nets = new Map<string, number>();
  const members: string[][] = [];
  for (const key of pins.keys()) {
    if (nets.has(key)) continue;
    const n = members.length,
      list = [key];
    nets.set(key, n);
    for (let i = 0; i < list.length; i++)
      for (const { to } of edges.get(list[i]) || [])
        if (!nets.has(to)) {
          nets.set(to, n);
          list.push(to);
        }
    members.push(list);
  }
  // One cable can participate in several nets. Use its actual graph edges
  // so rejected connections cannot supply evidence for a net.
  const wireIds = (n: number) => {
    const ids = new Set<string>();
    for (const k of members[n]) for (const e of edges.get(k) ?? []) if (e.wire) ids.add(e.wire);
    return ids;
  };
  return { d, wires, edges, pins, nets, members, metered, isLead, wireIds };
}
const passive = (type: string) =>
  isHoled(type) || splices.includes(type);

// Text for one wire: what the drawn net carries, then where it comes from.
export function wireRole(g: Drawn, w: Wire): string[] {
  const ends = [w.from, w.to].map((k) => g.pins.get(k)!);
  const at = (type: string, id?: string) =>
    ends.find((e) => e.device.type === type && (!id || e.pin.id === id));
  if (ends.every((e) => e.pin.ribbon)) return [ends[0].pin.ribbon!.kind];
  const scope = at("scope") || at("pico");
  if (scope) return [scope.pin.id, "Probe cable"];
  const meter = at("meter");
  if (at("probe", "clip")) return ["Ground clip"];
  const found = new Map<string, number>();
  for (const key of g.members[g.nets.get(g.metered(w))!]) {
    const e = g.pins.get(key);
    if (!e || passive(e.device.type) || ["probe", "meter", "scope"].includes(e.device.type)) continue;
    const role = pinRole(e.device.type, e.pin);
    if (!role) continue;
    const rank = names[e.device.type]?.[e.pin.id] && role !== "GND" && role !== "VCC" ? 3 : role.startsWith("GPIO") ? 2 : 1;
    found.set(role, Math.max(rank, found.get(role) || 0));
  }
  // A rail name says more than the many module pins it feeds.
  const own = ends.map((e) => pinRole(e.device.type, e.pin)).filter((r) => found.has(r));
  const rail = [...found.keys()].find((r) => r === "GND" || /^[\d.]+ V$/.test(r));
  const list = [...found].sort((a, b) => b[1] - a[1]).map(([r]) => r);
  const main = own[0] || rail || list[0];
  const extra = rail && rail !== main ? rail : list.find((r) => r !== main && r.startsWith("GPIO"));
  const base = [main, extra].filter(Boolean) as string[];
  if (meter) return [meter.pin.label, ...base.slice(0, 1)];
  if (at("probe", "tip")) return ["Probe tip", ...base.slice(0, 1)];
  return base;
}

export type Chain = {
  pins: Set<string>;
  wires: Set<string>;
  devices: Set<string>;
  // Active parts by distance from the controller or the supply.
  order: Device[][];
};
const rail = (g: Drawn, net: number) =>
  g.members[net].some((k) => g.pins.get(k)?.pin.volts !== undefined);

export function chain(g: Drawn, start: { device?: string; pins?: string[] }): Chain | undefined {
  const picked = g.d.devices.find((x) => x.id === start.device);
  if (picked && isHoled(picked.type)) return;
  const wires = new Set<string>(),
    pins = new Set<string>(),
    devices = new Set<string>(),
    seen = new Set<number>();
  const queue: { key: string; whole: boolean }[] = [];
  if (picked?.type === "meter")
    for (const w of g.wires) {
      if (![w.from, w.to].some((k) => k.startsWith(picked.id + ":"))) continue;
      wires.add(w.id);
      queue.push({ key: g.metered(w), whole: false });
    }
  else if (picked)
    for (const p of model(picked).pins) {
      const key = endpoint(picked, p);
      // The controller touches every rail. Follow only its signals.
      if (partOf(picked.type)?.mcu && rail(g, g.nets.get(key)!) && !partOf(picked.type)!.mcu!.usb?.includes(p.id)) continue;
      queue.push({ key, whole: false });
    }
  for (const key of start.pins || []) if (g.pins.has(key)) queue.push({ key, whole: true });
  const keep = (key: string) => {
    const e = g.pins.get(key);
    if (!e) return;
    pins.add(key);
    devices.add(e.device.id);
  };
  if (picked) devices.add(picked.id);
  // Breadth first from one contact. Stops at the first source on a rail.
  function walk(key: string, stop?: (k: string) => boolean) {
    const from = new Map<string, { key: string; wire?: string } | undefined>([[key, undefined]]);
    const list = [key];
    for (const k of list) {
      if (stop?.(k)) {
        const path: string[] = [];
        for (let at: string | undefined = k; at; ) {
          path.push(at);
          const prev: { key: string; wire?: string } | undefined = from.get(at);
          if (prev?.wire) wires.add(prev.wire);
          at = prev?.key;
        }
        return path;
      }
      for (const e of g.edges.get(k) || [])
        if (!from.has(e.to)) {
          from.set(e.to, { key: k, wire: e.wire });
          list.push(e.to);
        }
    }
    return stop ? undefined : list;
  }
  while (queue.length) {
    const { key, whole } = queue.shift()!;
    const net = g.nets.get(key)!;
    if (seen.has(net)) continue;
    // An unconnected contact adds nothing to a chain.
    if (!g.edges.get(key)?.length && !whole) continue;
    seen.add(net);
    const members = g.members[net];
    const own = (k: string) => g.pins.get(k)!.device.id;
    let used = members;
    if (!whole && rail(g, net)) {
      const home = own(key);
      const is = (test: (e: { device: Device; pin: Pin }) => boolean) => (k: string) => {
        const e = g.pins.get(k);
        return !!e && e.device.id !== home && test(e);
      };
      used =
        walk(key, is((e) => !!partOf(e.device.type)?.mcu || !!e.pin.source)) ||
        walk(key, is((e) => e.pin.volts !== undefined && !passive(e.device.type))) ||
        members;
    }
    if (used === members)
      for (const id of g.wireIds(net)) wires.add(id);
    const wired = new Set(g.wires.flatMap((w) => (wires.has(w.id) ? [w.from, w.to] : [])));
    for (const k of used) {
      const e = g.pins.get(k);
      if (!e) continue;
      // Skip the empty holes of a strip. They carry nothing to look at.
      if (isHoled(e.device.type) && !wired.has(k)) continue;
      keep(k);
    }
    if (rail(g, net) && !whole) continue;
    for (const k of used) {
      const e = g.pins.get(k);
      if (!e) continue;
      for (const [a, b] of [
        ...(through[e.device.type] || []),
        ...model(e.device).pins.flatMap(p => p.connector
          ? [[p.id, p.connector.center], [p.id, p.connector.sleeve]]
          : []),
      ]) {
        const other = a === e.pin.id ? b : b === e.pin.id ? a : undefined;
        // From a whole rail only continue through the parts on the picked wire.
        if (!other || (whole && rail(g, net) && !start.pins!.some((p) => own(p) === e.device.id))) continue;
        queue.push({ key: e.device.id + ":" + other, whole: false });
      }
    }
  }
  for (const k of start.pins || [])
    for (const w of g.wires) if (g.isLead(w) && [w.from, w.to].includes(k)) wires.add(w.id);
  if (!wires.size && !picked) return;

  // Order for the text summary. Adjacent means joined by the kept drawing.
  const near = new Map<string, Set<string>>();
  const byNet = new Map<number, Set<string>>();
  for (const k of pins) {
    const n = g.nets.get(k)!;
    if (!byNet.has(n)) byNet.set(n, new Set());
    byNet.get(n)!.add(g.pins.get(k)!.device.id);
  }
  for (const ids of byNet.values())
    for (const a of ids) {
      if (!near.has(a)) near.set(a, new Set());
      for (const b of ids) if (a !== b) near.get(a)!.add(b);
    }
  const parts = g.d.devices.filter((x) => devices.has(x.id) && !passive(x.type));
  const root =
    parts.find((x) => partOf(x.type)?.mcu) ||
    parts.find((x) => model(x).pins.some((p) => p.source)) ||
    parts[0];
  const order: Device[][] = [];
  const done = new Set<string>();
  let level = root ? [root.id] : [];
  while (level.length) {
    level.forEach((x) => done.add(x));
    const shown = parts.filter((x) => level.includes(x.id));
    if (shown.length) order.push(shown);
    level = [...new Set(level.flatMap((x) => [...(near.get(x) || [])]))].filter((x) => !done.has(x));
  }
  // A body selection also shows every direct connection. Do this after
  // tracing so a branch on a shared rail cannot extend the signal path.
  if (picked) {
    // A strip and its seated jumper extend a pin up to the first wire.
    // Follow only internal links and mounts, never another active module.
    const parent = new Map<string, string | undefined>();
    for (const p of model(picked).pins) parent.set(endpoint(picked, p), undefined);
    for (const key of parent.keys()) {
      for (const edge of g.edges.get(key) ?? []) {
        if (edge.wire || parent.has(edge.to)) continue;
        const next = g.pins.get(edge.to)?.device;
        if (next && next !== picked && !passive(next.type)) continue;
        parent.set(edge.to, key);
      }
    }
    for (const w of g.wires) {
      if (!parent.has(w.from) && !parent.has(w.to)) continue;
      wires.add(w.id);
      for (const end of [w.from, w.to])
        for (let k: string | undefined = end; k !== undefined; k = parent.get(k)) keep(k);
    }
  }
  return { pins, wires, devices, order };
}

// Three separate questions: is it only drawn, did somebody look, was it measured.
export function proof(w: Wire) {
  return {
    electrical: w.evidence === "verified",
    physical: !!w.placementConfirmed,
    photo: w.evidence === "observed",
    drawn: w.evidence !== "verified" && w.evidence !== "observed" && !w.placementConfirmed,
  };
}
