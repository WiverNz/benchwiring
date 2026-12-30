import { catalog, isHoled, splices, type Pin } from "./catalog.ts";
import { partOf as hardwareOf, typesWith } from "./components/hardware/registry.ts";
import { drawn, pinRole, wireRole } from "./chain.ts";
import { contacts } from "./layout.ts";
import { endpoint, instrument, looseEnd, model, type Device, type Diagram, type Wire } from "./model.ts";

// A second drawing of the same connections. Identity comes from `drawn`, so a
// row and a canvas contact always mean the same pin. Layout uses only the order
// in the file and the connections, never canvas coordinates.
export type Row = {
  // Every contact of the part on this net. The first one names the row.
  pins: string[];
  label: string;
  net: number;
  side: "left" | "right";
  y: number;
  // routed: joined by a line. flag: joined by a name. open: ends in a free lead.
  kind: "routed" | "flag" | "open" | "none" | "tap";
  flag?: string;
  ground?: boolean;
};
export type Part = {
  id: string;
  type: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  column: number;
  rows: Row[];
  // Contacts left out because nothing is connected to them.
  unused: number;
};
export type SheetNet = {
  id: number;
  name: string;
  wires: string[];
  pins: string[];
  // Holes and splices included, for a selection made in the wiring view.
  contacts: string[];
  // Every link on this net has an electrical check.
  proven: boolean;
  paths: string[];
  dots: [number, number][];
};
export type Sheet = { parts: Part[]; nets: Map<number, SheetNet>; w: number; h: number };

export const pitch = 24;
export const header = 34;
const stub = 16,
  lane = 14;
export const textWidth = (s: string, size = 12) => s.length * size * 0.62;
export const flagWidth = (s: string) => textWidth(s) + 18;
// Plain carriers of a connection have no symbol.
const hidden = (type: string) => isHoled(type) || splices.includes(type) || !catalog[type]?.pins.length;

export function schematic(
  d: Diagram,
  wires: Wire[],
  say: (s: string) => string = (s) => s,
  title: (x: Device) => string = (x) => x.id,
): Sheet {
  // A wire into open space joins nothing, even if two of them share the end.
  const joined = wires.filter((w) => !looseEnd(d, w));
  // A fuse joins its ends, but a reader must see that it is in the line.
  const g = drawn(d, joined, typesWith("series"));
  const net = (key: string) => g.nets.get(key)!;
  const shown = d.devices.filter((x) => (x.type === "unknown" || !hidden(x.type)));
  const visible = new Set(shown.map((x) => x.id));
  const owner = (key: string) => key.slice(0, key.indexOf(":"));
  const free = new Map<number, Wire[]>();
  for (const w of wires)
    if (looseEnd(d, w) && !g.isLead(w))
      for (const k of [w.from, w.to]) {
        const n = net(k);
        free.set(n, [...(free.get(n) || []), w]);
      }
  const taps = joined.filter((w) => g.isLead(w));

  const members = new Map<number, { key: string; pin: Pin; device: Device }[]>();
  for (const x of shown)
    for (const pin of model(x).pins) {
      const key = endpoint(x, pin),
        n = net(key);
      members.set(n, [...(members.get(n) || []), { key, pin, device: x }]);
    }
  const devicesOn = (n: number) => [...new Set((members.get(n) || []).map((m) => m.device.id))];

  // Names. Two different nets never share one, because equal names would read
  // as a connection.
  const names = new Map<number, string>();
  const rails = new Map<number, { ground: boolean }>();
  const taken = new Set<string>();
  const unique = (text: string) => {
    let name = text;
    for (let i = 2; taken.has(name); i++) name = text + " (" + i + ")";
    taken.add(name);
    return name;
  };
  const tapped = new Set(taps.map((w) => net(g.metered(w))));
  for (const [n, list] of members) {
    const busy = devicesOn(n).length > 1 || free.has(n) || tapped.has(n);
    if (!busy) continue;
    const supplies = list.filter((m) => m.pin.volts !== undefined && !instrument(m.device.type));
    if (!supplies.length) continue;
    const domains = new Set(supplies.map((m) => m.pin.domain));
    const isolated = ["isolated", "external"].some((v) => domains.has(v)) ? "ISO " : "";
    const values = [...new Set(supplies.map((m) => m.pin.volts!))].sort((a, b) => a - b);
    const text = supplies.some((m) => m.pin.id === "USB")
      ? "USB"
      : values.map((v) => (v === 0 ? isolated + "GND" : isolated + v + " V")).join(" / ");
    names.set(n, unique(text));
    rails.set(n, { ground: values.length === 1 && values[0] === 0 });
  }
  const nameOf = (n: number) => {
    if (names.has(n)) return names.get(n)!;
    const w = joined.find((w) => !g.isLead(w) && net(w.from) === n);
    const roles = w ? wireRole(g, w) : (members.get(n) || []).map((m) => pinRole(m.device.type, m.pin)).filter(Boolean).slice(0, 1);
    const name = unique(roles.map(say).join(" · ") || members.get(n)?.[0]?.key || g.members[n][0]);
    names.set(n, name);
    return name;
  };

  // Columns by signal distance from the controller, else from the first supply.
  const near = new Map<string, Set<string>>(shown.map((x) => [x.id, new Set()]));
  const loosely = new Map<string, Set<string>>(shown.map((x) => [x.id, new Set()]));
  for (const n of members.keys()) {
    const ids = devicesOn(n);
    const map = rails.has(n) ? loosely : near;
    for (const a of ids) for (const b of ids) if (a !== b) map.get(a)!.add(b);
  }
  const feeds = (x: Device) => model(x).pins.some((p) => p.source && !p.diode);
  const column = new Map<string, number>();
  const root = shown.find((x) => hardwareOf(x.type)?.mcu) || shown.find(feeds) || shown[0];
  const spread = (from: string, level: number) => {
    column.set(from, level);
    const queue = [from];
    for (const id of queue)
      for (const x of shown)
        if (!column.has(x.id) && near.get(id)!.has(x.id)) {
          column.set(x.id, column.get(id)! + 1);
          queue.push(x.id);
        }
  };
  if (root) spread(root.id, 0);
  for (;;) {
    const rest = shown.filter((x) => !column.has(x.id));
    if (!rest.length) break;
    const next = rest.find((x) => [...loosely.get(x.id)!].some((id) => column.has(id)));
    if (!next) {
      spread(rest[0].id, 0);
      continue;
    }
    const at = Math.min(...[...loosely.get(next.id)!].flatMap((id) => column.get(id) ?? []));
    spread(next.id, feeds(next) ? at - 1 : at + 1);
  }
  const first = Math.min(0, ...column.values());
  for (const [id, c] of column) column.set(id, c - first);

  // Lines only run between neighbouring columns. Everything else gets a name.
  const channel = new Map<number, number>();
  for (const n of members.keys()) {
    const ids = devicesOn(n);
    if (ids.length < 2 || rails.has(n)) continue;
    const cols = ids.map((id) => column.get(id)!);
    const [lo, hi] = [Math.min(...cols), Math.max(...cols)];
    if (hi - lo <= 1) channel.set(n, lo);
  }

  const parts: Part[] = shown.map((x) => {
    const c = column.get(x.id)!;
    const rows = new Map<number, Row>();
    let unused = 0;
    const pins = model(x).pins;
    for (const p of pins) {
      const key = endpoint(x, p),
        n = net(key);
      const old = rows.get(n);
      if (old) {
        old.pins.push(key);
        if (!old.label.split(" / ").includes(p.label)) old.label += " / " + p.label;
        continue;
      }
      const base = { pins: [key], label: p.label, net: n, side: "right" as const, y: 0 };
      const tap = x.type === "meter" && taps.filter((w) => [w.from, w.to].includes(key));
      if (tap && tap.length) {
        const contact = (w: Wire) => {
          const at = net(g.metered(w));
          return members.has(at) ? nameOf(at) : g.metered(w).split(":")[1];
        };
        rows.set(n, { ...base, kind: "tap", flag: [...new Set(tap.map(contact))].join(", ") });
      } else if (channel.has(n)) rows.set(n, { ...base, kind: "routed", side: channel.get(n) === c ? "right" : "left" });
      else if (devicesOn(n).length > 1 || tapped.has(n) || (rails.has(n) && free.has(n)))
        rows.set(n, { ...base, kind: "flag", flag: nameOf(n), ground: rails.get(n)?.ground });
      else if (free.has(n)) rows.set(n, { ...base, kind: "open", flag: say("Loose end") });
      else if (pins.length <= 10) rows.set(n, { ...base, kind: "none" });
      else unused++;
    }
    const list = [...rows.values()];
    // Names go where no line leaves, so lines keep a free way out.
    const count = { left: 0, right: 0 };
    for (const r of list) if (r.kind === "routed") count[r.side]++;
    for (const r of list)
      if (r.kind !== "routed") {
        r.side = count.left <= count.right ? "left" : "right";
        count[r.side]++;
      }
    const text = title(x);
    const widest = (side: Row["side"]) => Math.max(0, ...list.filter((r) => r.side === side).map((r) => textWidth(r.label)));
    return {
      id: x.id,
      type: x.type,
      title: text,
      x: 0,
      y: 0,
      w: Math.ceil(Math.max(110, textWidth(text, 13) + 24, widest("left") + widest("right") + 48)),
      h: header + Math.max(1, count.left, count.right) * pitch + (unused ? 18 : 0),
      column: c,
      rows: list,
      unused,
    };
  });

  const columns: Part[][] = [];
  for (const p of parts) (columns[p.column] ||= []).push(p);
  for (let i = 0; i < columns.length; i++) columns[i] ||= [];
  const seat = (p: Part) => {
    for (const side of ["left", "right"] as const)
      p.rows.filter((r) => r.side === side).forEach((r, i) => (r.y = p.y + header + pitch / 2 + i * pitch));
  };
  const partOf = new Map(parts.flatMap((p) => p.rows.map((r) => [r, p] as const)));
  const byNet = new Map<number, Row[]>();
  for (const r of partOf.keys()) if (r.kind === "routed") byNet.set(r.net, [...(byNet.get(r.net) || []), r]);
  const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
  const pull = (r: Row) => {
    const others = (byNet.get(r.net) || []).filter((o) => o !== r && partOf.get(o) !== partOf.get(r));
    return others.length ? mean(others.map((o) => o.y)) : undefined;
  };
  const stack = (settled: boolean) =>
    columns.forEach((list, c) => {
      // Odd columns sit half a row lower, so lines of different nets that
      // meet in one channel never run on the same height.
      const shift = (c % 2) * (pitch / 2);
      const wish = (p: Part) => {
        const aims = p.rows.flatMap((r) => {
          const y = settled ? pull(r) : undefined;
          return y === undefined ? [] : [y - (r.y - p.y)];
        });
        return aims.length ? mean(aims) : undefined;
      };
      const wishes = new Map(list.map((p) => [p, wish(p)]));
      if (settled) list.sort((a, b) => (wishes.get(a) ?? a.y) - (wishes.get(b) ?? b.y));
      let bottom = -Infinity;
      for (const p of list) {
        const y = Math.max(wishes.get(p) ?? (settled ? p.y : 0), bottom);
        p.y = Math.ceil((y - shift) / pitch) * pitch + shift;
        bottom = p.y + p.h + pitch * 1.5;
        seat(p);
      }
    });
  stack(false);
  for (let i = 0; i < 4; i++) {
    for (const p of parts) {
      const order = new Map(p.rows.map((r) => [r, r.kind === "routed" ? (pull(r) ?? r.y) : Infinity]));
      p.rows.sort((a, b) => order.get(a)! - order.get(b)! || 0);
      seat(p);
    }
    stack(true);
  }
  const top = Math.min(0, ...parts.map((p) => p.y));
  // Keep the half-row offset of odd columns.
  const lift = Math.ceil(-top / pitch) * pitch + pitch;
  for (const p of parts) {
    p.y += lift;
    seat(p);
  }

  const nets = new Map<number, SheetNet>();
  for (const n of members.keys()) {
    const ids = g.wireIds(n);
    const own = joined.filter(w => ids.has(w.id));
    const mounted = d.devices.filter((x) => {
      const host = d.devices.find((b) => b.id === x.mount);
      return host && [...contacts(x, host).keys()].some((k) => net(k) === n);
    });
    const links = [...own, ...(free.get(n) || []), ...mounted];
    nets.set(n, {
      id: n,
      name: names.get(n) || "",
      wires: [...own, ...(free.get(n) || [])].map((w) => w.id),
      pins: members.get(n)!.map((m) => m.key),
      contacts: g.members[n].filter((k) => !k.includes("#")),
      proven: links.length > 0 && links.every((x) => x.evidence === "verified"),
      paths: [],
      dots: [],
    });
  }
  const flags = (list: Part[], side: Row["side"]) =>
    Math.max(0, ...list.flatMap((p) => p.rows.filter((r) => r.side === side && r.flag).map((r) => stub + flagWidth(r.flag!))));
  let x = flags(columns[0] || [], "left") + pitch;
  columns.forEach((list, c) => {
    const w = Math.max(0, ...list.map((p) => p.w));
    for (const p of list) p.x = x + (w - p.w) / 2;
    // Wide and narrow symbols share one edge for outgoing lines.
    const start = x + w + flags(list, "right") + pitch;
    const runs = [...byNet]
      .filter(([n]) => channel.get(n) === c)
      .map(([n, rows]) => ({ n, rows, lo: Math.min(...rows.map((r) => r.y)), hi: Math.max(...rows.map((r) => r.y)) }))
      .sort((a, b) => a.lo + a.hi - b.lo - b.hi || a.n - b.n);
    const lanes: { lo: number; hi: number }[][] = [];
    const at = new Map<number, number>();
    for (const run of runs) {
      let i = lanes.findIndex((l) => l.every((o) => run.lo > o.hi + pitch / 4 || run.hi < o.lo - pitch / 4));
      if (i < 0) i = lanes.push([]) - 1;
      lanes[i].push(run);
      at.set(run.n, start + i * lane);
    }
    const next = columns[c + 1] || [];
    const end = start + Math.max(0, lanes.length - 1) * lane + pitch + flags(next, "left");
    for (const run of runs) {
      const line = nets.get(run.n)!;
      const u = at.get(run.n)!;
      line.paths.push(`M${u} ${run.lo}V${run.hi}`);
      for (const r of run.rows) {
        // Filled in once the symbol on the other side has its place.
        line.paths.push(`${r.side}|${u}|${r.y}|${partOf.get(r)!.id}`);
        if (run.rows.length > 2 && r.y > run.lo && r.y < run.hi) line.dots.push([u, r.y]);
      }
      // Two rows can also meet at one end of the line.
      if (run.rows.length > 2)
        for (const y of [run.lo, run.hi]) if (run.rows.filter((r) => r.y === y).length > 1) line.dots.push([u, y]);
    }
    x = end;
  });
  const place = new Map(parts.map((p) => [p.id, p]));
  for (const n of nets.values())
    n.paths = n.paths.map((s) => {
      if (!s.includes("|")) return s;
      const [side, u, y, id] = s.split("|");
      const p = place.get(id)!;
      return `M${side === "left" ? p.x : p.x + p.w} ${y}H${u}`;
    });
  const last = columns.at(-1) || [];
  return {
    parts,
    nets,
    w: Math.max(0, ...parts.map((p) => p.x + p.w)) + flags(last, "right") + pitch,
    h: Math.max(0, ...parts.map((p) => p.y + p.h)) + pitch,
  };
}
