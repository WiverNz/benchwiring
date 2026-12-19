import { isBoard } from "./catalog.ts";
import { drawn } from "./chain.ts";
import { partOf } from "./components/hardware/registry.ts";
import type { FourLanguages, Need, NeedContext, NeedStatus, Neighbor, Part } from "./components/hardware/shared/contract.ts";
import { bodyBox, position, worldBox } from "./layout.ts";
import { instrument, model, plumbing, visible, type Device, type Diagram, type Step } from "./model.ts";
import { forStep } from "./stepLayout.ts";

// What a bare module still needs on its own board, and where the signals of a
// prototype went. It reads the drawing and never completes a circuit.
type Text = Record<"en" | "ru" | "de" | "es", string>;
export type NeedRow = {
  id: string;
  level: Need["level"];
  status: NeedStatus;
  title: Text;
  why: Text;
  source: string;
  devkit: boolean;
  contacts: string[];
};
export type Move = {
  // The other part and its contact.
  target: string;
  contact: string;
  prototype?: string;
  production?: string;
  state: "same" | "moved" | "missing" | "added";
};
export type Production = {
  modules: { device: string; type: string; needs: NeedRow[] }[];
  comparison?: { prototype: string; production: string; moves: Move[] };
};

const text = ([en, ru, de, es]: FourLanguages): Text => ({ en, ru, de, es });
type Rect = { l: number; t: number; r: number; b: number };
// More than a touching edge. 10 units are 0.5 mm.
const overlap = (a: Rect, b: Rect, slack = 10) =>
  Math.min(a.r, b.r) - Math.max(a.l, b.l) > slack && Math.min(a.b, b.b) - Math.max(a.t, b.t) > slack;

function graph(d: Diagram, step?: Step) {
  const view = forStep(d, step);
  const g = drawn(view, visible(view, step));
  // Every other part on the net of a contact, boards and instruments left out.
  const beside = (key: string, self: string): Neighbor[] =>
    (g.members[g.nets.get(key)!] || []).flatMap((k) => {
      const e = g.pins.get(k);
      const part = e && partOf(e.device.type);
      return !e || !part || e.device.id === self || isBoard(e.device.type) || instrument(e.device.type)
        ? []
        : [{ key: k, pin: e.pin, part, device: e.device }];
    });
  const far = (e: Neighbor) => e.device.id + ":" + (e.pin.id === "1" ? "2" : "1");
  const through = (list: Neighbor[], self: string) =>
    list.flatMap((e) => (e.part.resistive ? [e, ...beside(far(e), self).filter((o) => o.device.id !== e.device.id)] : [e]));
  return { view, g, beside, far, through };
}

function context(d: Diagram, step: Step | undefined, x: Device, part: Part): NeedContext {
  const { view, g, beside, far, through } = graph(d, step);
  const keys = (label: string) => model(x).pins.filter((p) => p.label === label).map((p) => x.id + ":" + p.id);
  const unique = (list: Neighbor[]) => [...new Map(list.map((e) => [e.key, e])).values()];
  const net = (label: string) => unique(keys(label).flatMap((k) => beside(k, x.id)));
  return {
    net,
    reach: (label) => unique(through(net(label), x.id)),
    between(a, b, kind) {
      const other = new Set(keys(b).map((k) => g.nets.get(k)));
      return net(a).filter((e) => e.part[kind] && other.has(g.nets.get(far(e)))).map((e) => e.device);
    },
    antenna() {
      const base = view.devices.find((b) => b.id === x.carrier);
      if (!base || !part.antenna) return "open";
      const { area: [u, v, w, h], clearance: c } = part.antenna;
      const [p, q] = [position(x, { x: u - c, y: v - c }), position(x, { x: u + w + c, y: v + h })];
      const free: Rect = { l: Math.min(p[0], q[0]), r: Math.max(p[0], q[0]), t: Math.min(p[1], q[1]), b: Math.max(p[1], q[1]) };
      const near = view.devices.filter((o) => o.id !== x.id && o.carrier === base.id && overlap(bodyBox(o), free, 2));
      return overlap(worldBox(base), free) || near.length
        ? { status: "open", contacts: near.map((o) => o.id + ":" + model(o).pins[0].id) }
        : "drawn";
    },
  };
}

const gpio = (signal: string, label: string) => signal.match(/^GPIO\d+/)?.[0] ?? (["EN", "RST"].includes(label) ? "EN" : undefined);
// External contacts and the controller pin each of them reaches. Supporting
// parts are left out, because the check above covers them.
function assignments(d: Diagram, step?: Step) {
  const { view, beside, through } = graph(d, step);
  const controllers = view.devices.filter((x) => partOf(x.type)?.mcu);
  // A drawing with a module is about that module.
  const x = controllers.find((x) => partOf(x.type)!.needs) ?? controllers[0];
  if (!x) return;
  const kinds = new Map<string, string[]>();
  for (const o of view.devices) kinds.set(o.type, [...(kinds.get(o.type) ?? []), o.id]);
  const found = new Map<string, { name: string; contact: string; port: string }>();
  for (const pin of model(x).pins) {
    const port = gpio(pin.signal, pin.label);
    if (!port) continue;
    for (const e of through(beside(x.id + ":" + pin.id, x.id), x.id)) {
      const { part, device } = e;
      if (part.resistive || part.capacitive || part.idle || part.mcu || part.protection || plumbing(part.type) || e.pin.volts !== undefined || /^ESD/.test(e.pin.signal)) continue;
      const list = kinds.get(part.type)!;
      const name = part.model.name + (list.length > 1 ? " " + (list.indexOf(device.id) + 1) : "");
      found.set(name + "|" + e.pin.id, { name, contact: e.pin.label, port });
    }
  }
  return { device: x, found };
}

export function production(d: Diagram, step?: Step, prototype?: Diagram): Production {
  const view = forStep(d, step);
  const modules = view.devices.flatMap((x) => {
    const part = partOf(x.type);
    if (!part?.needs) return [];
    const c = context(d, step, x, part);
    const needs = part.needs.map((n): NeedRow => {
      const result = n.check ? n.check(c) : "decide";
      const { status, contacts } = typeof result === "string" ? { status: result, contacts: [] } : result;
      return { id: n.id, level: n.level, status, title: text(n.title), why: text(n.why), source: n.source, devkit: !!n.devkit, contacts };
    });
    return [{ device: x.id, type: x.type, needs }];
  });
  const now = modules.length ? assignments(d, step) : undefined;
  const before = prototype && assignments(prototype);
  if (!now || !before) return { modules };
  const moves = [...new Set([...before.found.keys(), ...now.found.keys()])].map((key): Move => {
    const [a, b] = [before.found.get(key), now.found.get(key)];
    const { name, contact } = (a ?? b)!;
    return {
      target: name,
      contact,
      ...(a && { prototype: a.port }),
      ...(b && { production: b.port }),
      state: !b ? "missing" : !a ? "added" : a.port === b.port ? "same" : "moved",
    };
  });
  return { modules, comparison: { prototype: before.device.type, production: now.device.type, moves } };
}
