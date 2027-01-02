import { cutName } from "./copper.ts";
import { isHoled } from "./catalog.ts";
import { isDevBoard, partOf } from "./components/hardware/registry.ts";
import { center, contacts, coords, turn } from "./layout.ts";
import { handheld, model, visible, type Device, type Diagram, type Step, type Wire } from "./model.ts";
import { forStep } from "./stepLayout.ts";

export type Change = {
  // Stable within one comparison.
  id: string;
  kind: "device" | "wire";
  change: "added" | "removed" | "moved" | "remounted" | "rewired" | "settings";
  // Item IDs on both sides. They differ when only the name changed.
  before?: string;
  after?: string;
  // Contacts, holes or values. Language neutral.
  from?: string;
  to?: string;
  // Contacts of the second diagram to look at.
  contacts: string[];
};
export type Match = { devices: Map<string, string>; wires: Map<string, string> };
export type Comparison = {
  changes: Change[];
  renamed: { kind: "device" | "wire"; before: string; after: string }[];
  power?: { before: string; after: string };
};

// What is physically there in one step, or in the shared wiring of a guide.
// Handheld meter leads only touch a contact, so they are not part of it.
export function physicalView(d: Diagram, step?: Step) {
  const view = forStep(d, step);
  const shared = !step && d.steps.length > 0;
  return {
    shared,
    view: {
      ...view,
      steps: [],
      wires: visible(view, step).filter((w) => !handheld(view, w) && !(shared && w.kind === "lead")),
    } as Diagram,
  };
}
export const withoutLeads = (d: Diagram): Diagram => ({ ...d, wires: d.wires.filter((w) => w.kind !== "lead") });

const moved = (map: Map<string, string>, key: string) => {
  const i = key.indexOf(":");
  const id = map.get(key.slice(0, i));
  return id && id + key.slice(i);
};
const ends = (w: Wire) => [w.from, w.to].sort().join(" ");
function seats(d: Diagram, x: Device) {
  const host = d.devices.find((b) => b.id === x.mount);
  return host ? [...contacts(x, host)] : [];
}

// Same ID and type first, then the same contacts, then the only part of a type.
export function match(a: Diagram, b: Diagram): Match {
  const devices = new Map<string, string>();
  const taken = new Set<string>();
  const pair = (x: Device, y: Device) => {
    devices.set(x.id, y.id);
    taken.add(y.id);
  };
  const same = (x: Device, y: Device) => x.type === y.type && x.part === y.part;
  for (const x of a.devices) {
    const y = b.devices.find((y) => y.id === x.id && same(x, y));
    if (y) pair(x, y);
  }
  // Everything a part touches, named as in the second diagram.
  const touches = (d: Diagram, name: (key: string) => string | undefined) => {
    const all = new Map<string, string[]>(d.devices.map((x) => [x.id, []]));
    const add = (key: string, other: string) => {
      const [id, pin] = key.split(":");
      all.get(id)?.push(pin + ">" + (name(other) || "?"));
    };
    for (const w of d.wires) {
      add(w.from, w.to);
      add(w.to, w.from);
    }
    for (const x of d.devices)
      for (const [pin, hole] of seats(d, x)) {
        add(pin, hole);
        add(hole, pin);
      }
    return new Map([...all].map(([id, list]) => [id, list.some((t) => !t.endsWith("?")) ? list.sort().join() : ""]));
  };
  for (let again = true; again; ) {
    again = false;
    const left = touches(a, (k) => moved(devices, k));
    const right = touches(b, (k) => (taken.has(k.split(":")[0]) ? k : undefined));
    for (const x of a.devices) {
      if (devices.has(x.id) || !left.get(x.id)) continue;
      const y = b.devices.find((y) => !taken.has(y.id) && same(x, y) && right.get(y.id) === left.get(x.id));
      if (y) {
        pair(x, y);
        again = true;
      }
    }
    if (again) continue;
    // A cable with two free ends touches nothing that has a name yet.
    const free = (d: Diagram, w: Wire, known: (id: string) => boolean) =>
      [w.from, w.to].map((k) => d.devices.find((x) => x.id === k.split(":")[0])!).filter((x) => x.type === "loose" && !known(x.id));
    for (const w of a.wires) {
      const x = free(a, w, (id) => devices.has(id));
      const y = x.length === 2 && b.wires.map((v) => free(b, v, (id) => taken.has(id))).find((y) => y.length === 2);
      if (!y) continue;
      pair(x[0], y[0]);
      pair(x[1], y[1]);
      again = true;
    }
    if (again) continue;
    const open = (list: Device[], used: (id: string) => boolean, x: Device) => list.filter((y) => !used(y.id) && same(x, y));
    const only = a.devices
      .filter((x) => !devices.has(x.id) && !partOf(x.type)?.interchangeable)
      .sort((x, y) => Number(isHoled(y.type)) - Number(isHoled(x.type)))
      .find(
        (x) =>
          open(a.devices, (id) => devices.has(id), x).length === 1 &&
          open(b.devices, (id) => taken.has(id), x).length === 1,
      );
    if (only) {
      pair(only, open(b.devices, (id) => taken.has(id), only)[0]);
      again = true;
    }
  }
  const wires = new Map<string, string>();
  const used = new Set<string>();
  const link = (test: (w: Wire, v: Wire, key: string) => boolean) => {
    for (const w of a.wires) {
      if (wires.has(w.id)) continue;
      const [from, to] = [moved(devices, w.from), moved(devices, w.to)];
      const key = from && to ? [from, to].sort().join(" ") : "";
      const v = b.wires.find((v) => !used.has(v.id) && test(w, v, key));
      if (v) {
        wires.set(w.id, v.id);
        used.add(v.id);
      }
    }
  };
  link((w, v, key) => w.id === v.id && key === ends(v));
  link((w, v, key) => key === ends(v));
  // One end stayed. Otherwise it is another wire that happens to share the ID.
  link((w, v) => w.id === v.id && [w.from, w.to].some((k) => [v.from, v.to].includes(moved(devices, k)!)));
  return { devices, wires };
}

const settings = (x: Device): Record<string, unknown> => ({
  ohms: x.ohms,
  variant: x.variant && Object.keys(x.variant).length ? JSON.stringify(x.variant) : undefined,
  farads: x.farads,
  outline: x.outline,
  holes: x.holes,
  joints: x.joints?.length ? x.joints.map((j) => j.hole).sort().join(" ") : undefined,
  cuts: x.cuts?.length ? x.cuts.map(cutName).sort().join(" ") : undefined,
  drills: x.drills?.length ? x.drills : undefined,
  ways: x.ways,
  address: x.address,
  baud: x.baud,
  polarity: x.polarity,
  socketed: x.socketed || undefined,
  headers: x.headers || undefined,
  usbData: x.usbData,
  rating: x.rating && Object.keys(x.rating).length ? x.rating : undefined,
  ratio: x.type === "probe" ? (x.ratio ?? 10) : undefined,
  splitRails: x.splitRails,
  reversedMarkings: x.reversedMarkings || undefined,
  connector: x.connector,
  usbPower: partOf(x.type)?.usbPower ? (x.usbPower ?? "unknown") : undefined,
  mode: x.type === "meter" ? (x.mode ?? "off") : undefined,
  settings: x.settings && Object.keys(x.settings).length ? x.settings : undefined,
});
const show = (v: unknown) => (v === undefined ? "-" : typeof v === "object" ? JSON.stringify(v) : String(v));

// Compares two step-free views. Bends, colors, text, marks and evidence are
// not a physical difference. Canvas position only counts with `layout`.
export function compare(a: Diagram, b: Diagram, { layout = false } = {}): Comparison {
  const pairs = match(a, b);
  const changes: Change[] = [];
  const renamed: Comparison["renamed"] = [];
  const add = (c: Omit<Change, "id">) =>
    changes.push({ id: [c.kind, c.change, c.before ?? "", c.after ?? "", c.change === "settings" ? c.from : ""].join("|"), ...c });
  // Holes of a mounted part. A resistor may be turned round.
  const place = (d: Diagram, x: Device, name: (k: string) => string | undefined) => {
    if (!x.mount) return { key: "", text: "-" };
    const list = seats(d, x).map(([p, h]) => [p.split(":")[1], name(h) ?? h]);
    const holes = list.map(([, h]) => h);
    return {
      key: (x.type === "resistor" ? holes.sort() : list.map((l) => l.join(">")).sort()).join() || "misaligned " + name(x.mount + ":"),
      text: holes.length > 4 ? holes[0] + " … " + holes.at(-1) : holes.join(", ") || x.mount + " ?",
    };
  };
  const pinsOf = (d: Diagram, x: Device) => [
    ...new Set(d.wires.flatMap((w) => [w.from, w.to]).filter((k) => k.startsWith(x.id + ":"))),
    ...(d.wires.some((w) => [w.from, w.to].some((k) => k.startsWith(x.id + ":"))) ? [] : model(x).pins.slice(0, 1).map((p) => x.id + ":" + p.id)),
  ];
  const back = new Map([...pairs.devices].map(([x, y]) => [y, x]));
  for (const x of a.devices)
    if (!pairs.devices.has(x.id))
      add({ kind: "device", change: "removed", before: x.id, from: place(a, x, (k) => k).text, contacts: [] });
  for (const y of b.devices) {
    const id = back.get(y.id);
    if (!id) {
      add({ kind: "device", change: "added", after: y.id, to: place(b, y, (k) => k).text, contacts: pinsOf(b, y) });
      continue;
    }
    const x = a.devices.find((x) => x.id === id)!;
    if (x.id !== y.id) renamed.push({ kind: "device", before: x.id, after: y.id });
    const item = { kind: "device" as const, before: x.id, after: y.id, contacts: pinsOf(b, y) };
    const [p, q] = [place(a, x, (k) => moved(pairs.devices, k)), place(b, y, (k) => k)];
    if (p.key !== q.key) add({ ...item, change: "remounted", from: p.text, to: q.text });
    else if (layout) {
      const resized = (x.sizePercent ?? 100) !== (y.sizePercent ?? 100);
      const where = (d: Device) => [d.x, d.y].join(", ") + (resized ? " · " + (d.sizePercent ?? 100) + "%" : "");
      if (resized || x.x !== y.x || x.y !== y.y || (x.rotation || 0) !== (y.rotation || 0))
        add({ ...item, change: "moved", from: where(x), to: where(y) });
    }
    const [s, t] = [settings(x), settings(y)];
    for (const k of Object.keys(s))
      if (JSON.stringify(s[k]) !== JSON.stringify(t[k]))
        add({ ...item, change: "settings", from: k + " " + show(s[k]), to: k + " " + show(t[k]) });
  }
  const line = (w: Wire) => w.from + " → " + w.to;
  const wired = new Map([...pairs.wires].map(([x, y]) => [y, x]));
  for (const w of a.wires)
    if (!pairs.wires.has(w.id))
      add({
        kind: "wire", change: "removed", before: w.id, from: line(w),
        contacts: [w.from, w.to].flatMap((k) => moved(pairs.devices, k) ?? []),
      });
  for (const v of b.wires) {
    const id = wired.get(v.id);
    const item = { kind: "wire" as const, after: v.id, contacts: [v.from, v.to] };
    if (!id) {
      add({ ...item, change: "added", to: line(v) });
      continue;
    }
    const w = a.wires.find((w) => w.id === id)!;
    if (w.id !== v.id) renamed.push({ kind: "wire", before: w.id, after: v.id });
    if ([w.from, w.to].map((k) => moved(pairs.devices, k)).sort().join(" ") !== ends(v)) {
      add({ ...item, before: w.id, change: "rewired", from: line(w), to: line(v) });
      continue;
    }
    const laid = (x: Wire) => (x.side ?? "top") + " " + (x.link ?? "insulated");
    if (laid(w) !== laid(v)) add({ ...item, before: w.id, change: "settings", from: laid(w), to: laid(v) });
    // An end nobody described is not a difference.
    const turned = moved(pairs.devices, w.from) !== v.from;
    const plugs = turned ? [w.toConnector, w.fromConnector] : [w.fromConnector, w.toConnector];
    [v.fromConnector, v.toConnector].forEach((to, i) => {
      const from = plugs[i];
      if (from && to && from !== to)
        add({ ...item, before: w.id, change: "settings", from: [v.from, v.to][i] + " " + from, to: [v.from, v.to][i] + " " + to });
    });
  }
  return {
    changes,
    renamed,
    ...(a.power !== b.power && { power: { before: a.power, after: b.power } }),
  };
}

// Rigid move from one anchor part to its counterpart in another drawing.
export function carrier(from?: Device, to?: Device) {
  const spin = from && to ? ((to.rotation || 0) - (from.rotation || 0) + 360) % 360 : 0;
  const point = ([x, y]: number[]): number[] => {
    if (!from || !to) return [x, y];
    const [a, b] = center(from),
      [c, d] = center(to),
      [u, v] = turn(x - a, y - b, spin);
    return [c + u, d + v];
  };
  const device = (x: Device): Device => {
    const m = model(x);
    const [u, v] = point(center(x));
    const tip = (h: string | number[]) => (typeof h === "string" ? h : point(h));
    return {
      ...x,
      x: u - m.w / 2,
      y: v - m.h / 2,
      ...(spin && { rotation: ((x.rotation || 0) + spin) % 360 }),
      ...(x.leadHoles && { leadHoles: [tip(x.leadHoles[0]), tip(x.leadHoles[1])] }),
      ...(x.leadVia && { leadVia: [x.leadVia[0].map(point), x.leadVia[1].map(point)] }),
    };
  };
  return { point, device };
}
// Parts and wires of the first diagram where they were, on the second drawing.
export function overlay(a: Diagram, b: Diagram, pairs = match(a, b)) {
  const to = (id?: string) => b.devices.find((y) => y.id === pairs.devices.get(id!));
  const anchor =
    a.devices.find((x) => isHoled(x.type) && to(x.id)) || a.devices.find((x) => !isDevBoard(x.type) && to(x.id));
  const main = carrier(anchor, to(anchor?.id));
  const place = (x: Device): Device => {
    const host = a.devices.find((h) => h.id === x.mount);
    if (!host) return main.device(x);
    return carrier(host, to(host.id) ?? place(host)).device(x);
  };
  return { place, point: main.point };
}

export const signs: Record<Change["change"], string> = {
  added: "+", removed: "−", rewired: "≠", remounted: "≠", moved: "≠", settings: "≠",
};
export type Mark = {
  id: string;
  text: string;
  shape: "added" | "removed" | "changed";
  device?: string;
  wire?: string;
  // Former place: a part or a route that the second drawing no longer has.
  ghost?: Device;
  route?: number[][];
};
// What to draw for each change, on the canvas of the second diagram.
export function marks(a: Diagram, b: Diagram, { changes }: Comparison): Mark[] {
  const pairs = match(a, b);
  const at = overlay(a, b, pairs);
  const was = a.devices.map(at.place);
  const [before, after] = [coords(was), coords(b.devices)];
  const point = (key: string) => {
    const now = moved(pairs.devices, key);
    return (now && after.get(now)) || before.get(key)!;
  };
  return changes.map((c, i) => {
    const gone = ["removed", "rewired", "remounted"].includes(c.change);
    const w = c.kind === "wire" && gone ? a.wires.find((w) => w.id === c.before) : undefined;
    return {
      id: c.id,
      text: signs[c.change] + (i + 1),
      shape: c.change === "added" || c.change === "removed" ? c.change : "changed",
      ...(c.after && { [c.kind]: c.after }),
      ...(c.kind === "device" && gone && { ghost: was.find((x) => x.id === c.before) }),
      ...(w && { route: [point(w.from), ...(w.via || []).map(at.point), point(w.to)] }),
    };
  });
}
