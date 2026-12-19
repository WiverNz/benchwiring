import { isBoard, contactGroup, splices, type Pin } from "./catalog.ts";
import { contacts } from "./layout.ts";
import { endpoint, model, type Device, type Diagram, type Wire } from "./model.ts";

// Everything here follows the drawing, including links nobody has verified.
// It helps the eye. analyze() in model.ts remains the only continuity check.

// How a signal or supply continues through a part. Not an electrical joint.
const through: Record<string, [string, string][]> = {
  resistor: [["1", "2"]],
  probe: [["tip", "BNC"]],
  dfr0845: [["T", "A"], ["T", "B"], ["R", "A"], ["R", "B"], ["+", "12V"]],
  fit0737: [["A", "USB"], ["B", "USB"], ["5V", "USB"]],
  dfr0523: [["D", "M+"], ["D", "M-"], ["+", "M+"]],
  dfr0457: [["VIN", "VOUT"], ["control", "VOUT"]],
  ina260: [["VIN+", "VIN-"]],
  diode: [["A", "K"]],
  fuse: [["1", "2"]],
  tps63070: [["IN", "OUT"]],
  bq25185: [["DCIN", "LOAD"], ["USB", "LOAD"], ["BATT", "LOAD"]],
  float: [["1", "2"]],
  sen0454: [["COM", "NO"], ["COM", "NC"]],
};
// Short function names. Terminals with similar printing get distinct ones.
const names: Record<string, Record<string, string>> = {
  dfr0845: {
    T: "UART TX", R: "UART RX", "-": "GND", "+": "Logic supply",
    "12V": "12 V output", GND: "Isolated GND", A: "RS485 A", B: "RS485 B",
    "IN+": "12 V external input", "IN-": "12 V input GND",
  },
  sen0601: { VCC: "Sensor supply", GND: "Sensor GND", A: "RS485 A", B: "RS485 B" },
  fit0737: { A: "RS485 A", B: "RS485 B", GND: "RS485 GND", "5V": "5 V output", USB: "USB" },
  sh1106: { VCC: "VCC", GND: "GND", SCL: "I²C SCL", SDA: "I²C SDA" },
  ina260: { SCL: "I²C SCL", SDA: "I²C SDA", "VIN+": "Measured +", "VIN-": "Measured −" },
  dfr0523: { D: "Pump control", "+": "Pump supply", "-": "Pump GND" },
  dfr0457: { VIN: "Load supply", VOUT: "Switched output", control: "Switch control" },
  probe: { tip: "Probe tip", clip: "Ground clip", BNC: "Probe cable" },
  usb: { USB: "USB" },
};
export function pinRole(type: string, p: Pin) {
  const own = names[type]?.[p.id];
  if (own) return own;
  if (p.signal.startsWith("GPIO")) return p.signal.match(/^GPIO\d+/)![0];
  if (p.volts === 0) return "GND";
  if (p.volts !== undefined) return p.id === "USB" ? "USB" : p.volts + " V";
  return "";
}
type Edge = { to: string; wire?: string };
export type Drawn = ReturnType<typeof drawn>;
// `apart` lists types whose own contacts stay unjoined, to show them in series.
export function drawn(d: Diagram, wires: Wire[], apart: string[] = []) {
  const edges = new Map<string, Edge[]>();
  const pins = new Map<string, { device: Device; pin: Pin }>();
  const link = (a: string, b: string, wire?: string) => {
    for (const [x, y] of [[a, b], [b, a]]) {
      if (!edges.has(x)) edges.set(x, []);
      edges.get(x)!.push({ to: y, wire });
    }
  };
  for (const x of d.devices)
    for (const p of model(x).pins) {
      const key = endpoint(x, p);
      pins.set(key, { device: x, pin: p });
      const group = contactGroup(x, p);
      if (group && !apart.includes(x.type)) link(key, x.id + "#" + group);
    }
  for (const x of d.devices) {
    const host = d.devices.find((b) => b.id === x.mount);
    if (host) for (const [pin, hole] of contacts(x, host)) link(pin, hole);
  }
  // A meter only looks at a net. Leads of separate tests share its sockets and
  // must not tie those nets together.
  const meters = new Set(d.devices.filter((x) => x.type === "meter").map((x) => x.id));
  const metered = (w: Wire) =>
    [w.from, w.to].find((k) => !meters.has(k.split(":")[0])) ?? w.from;
  const isLead = (w: Wire) => [w.from, w.to].some((k) => meters.has(k.split(":")[0]));
  for (const w of wires) if (!isLead(w)) link(w.from, w.to, w.id);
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
  return { d, wires, edges, pins, nets, members, metered, isLead };
}
const passive = (type: string) =>
  isBoard(type) || splices.includes(type);

// Text for one wire: what the drawn net carries, then where it comes from.
export function wireRole(g: Drawn, w: Wire): string[] {
  const ends = [w.from, w.to].map((k) => g.pins.get(k)!);
  const at = (type: string, id?: string) =>
    ends.find((e) => e.device.type === type && (!id || e.pin.id === id));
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
  if (picked && isBoard(picked.type)) return;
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
      if (picked.type === "esp" && rail(g, g.nets.get(key)!) && p.id !== "USB") continue;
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
        walk(key, is((e) => e.device.type === "esp" || !!e.pin.source)) ||
        walk(key, is((e) => e.pin.volts !== undefined && !passive(e.device.type))) ||
        members;
    }
    if (used === members)
      for (const w of g.wires) if (!g.isLead(w) && g.nets.get(w.from) === net) wires.add(w.id);
    const wired = new Set(g.wires.flatMap((w) => (wires.has(w.id) ? [w.from, w.to] : [])));
    for (const k of used) {
      const e = g.pins.get(k);
      if (!e) continue;
      // Skip the empty holes of a strip. They carry nothing to look at.
      if (isBoard(e.device.type) && !wired.has(k)) continue;
      keep(k);
    }
    if (rail(g, net) && !whole) continue;
    for (const k of used) {
      const e = g.pins.get(k);
      if (!e) continue;
      for (const [a, b] of [
        ...(through[e.device.type] || []),
        ...(e.pin.connector ? [[e.pin.id, "+"], [e.pin.id, "-"]] : []),
        ...(model(e.device).pins.some((p) => p.connector) && !e.pin.connector
          ? model(e.device).pins.filter((p) => p.connector).map((p) => [e.pin.id, p.id])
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
    parts.find((x) => x.type === "esp") ||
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
