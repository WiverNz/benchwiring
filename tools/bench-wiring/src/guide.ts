import type { Action } from "./controls.ts";
import { model, type Device, type Diagram, type Step } from "./model.ts";
import { isBase } from "./layout.ts";

// One action is one operation that a person does and checks alone. Everything
// about the current action of a guide is derived here, nothing of it conducts.

const own = ["expected", "stop", "leads", "preview", "min", "max", "unit"] as const;
const views = new WeakMap<Action, { step: Step; view: Step }>();
// The step as it looks during one action. Power, meter and mode never change
// inside a step. The same objects give the same result, so a view can be compared.
export function actionStep(step: Step, n: number): Step {
  const a = step.actions?.[n];
  if (!a || own.every((key) => a[key] === undefined)) return step;
  if (views.get(a)?.step !== step) {
    const changes = Object.fromEntries(own.flatMap((key) => (a[key] === undefined ? [] : [[key, a[key]]])));
    views.set(a, { step, view: { ...step, ...changes } });
  }
  return views.get(a)!.view;
}

// Marks are notes of a person. A step without marks of its own actions may
// carry one for all of them, as every older file does.
type Marked = Pick<Step, "completed" | "actions">;
export const stepDone = (s: Marked) => !!s.completed || (!!s.actions?.length && s.actions.every((a) => a.completed));
export const actionDone = (s: Marked, n: number) => !!s.completed || !!s.actions?.[n]?.completed;
export const firstOpen = (s?: Marked) =>
  !s || stepDone(s) ? 0 : Math.max(0, (s.actions ?? []).findIndex((_, n) => !actionDone(s, n)));
const without = <T extends { completed?: boolean }>({ completed, ...rest }: T) => rest as T;
export function mark(step: Step, n: number, on: boolean): Step {
  const s = without(step);
  if (!step.actions?.length) return on ? { ...s, completed: true } : s;
  const done = step.actions.map((_, i) => (i === n ? on : actionDone(step, i)));
  // One mark says that everything is done, in the form older files have too.
  if (done.every(Boolean)) return { ...s, actions: step.actions.map(without), completed: true };
  return { ...s, actions: step.actions.map((a, i) => (done[i] ? { ...a, completed: true } : without(a))) };
}
export const unmarked = (step: Step): Step =>
  step.completed === undefined && !step.actions?.some((a) => a.completed !== undefined)
    ? step
    : { ...without(step), ...(step.actions && { actions: step.actions.map(without) }) };

const owner = (key: string) => key.slice(0, key.indexOf(":"));
export type Probe = { key: string; side: "black" | "red"; jack: string };
// The points a meter touches during this view of the step.
export function probes(d: Diagram, step: Step): Probe[] {
  return d.wires.flatMap((w) => {
    if (w.kind !== "lead" || !step.leads.includes(w.id)) return [];
    return [[w.from, w.to], [w.to, w.from]].flatMap(([a, b]): Probe[] => {
      if (d.devices.find((x) => x.id === owner(a))?.type !== "meter") return [];
      const jack = a.slice(a.indexOf(":") + 1);
      return [{ key: b, side: jack === "COM" ? "black" : "red", jack }];
    });
  });
}
export type Spot = { devices: Set<string>; wires: Set<string>; pins: Set<string>; probes: Probe[] };
// What the current action is about. Nothing to point at means nothing to dim.
export function spotlight(d: Diagram, step: Step, n: number): Spot | undefined {
  const a = step.actions?.[n];
  const view = actionStep(step, n);
  // Leads that stay for the whole step are its background, not this action.
  const fresh = a?.leads?.filter((l) => !step.leads.includes(l)) ?? [];
  const leads = fresh.length ? fresh : (a?.leads ?? []);
  const named = !!a && !!(a.targets?.length || a.leads?.length || a.wire || a.device);
  const ids = a ? [...(a.targets ?? []), ...leads, ...(a.wire ? [a.wire] : []), ...(a.device ? [a.device] : [])] : [];
  if (!named) ids.push(...view.leads);
  const spot: Spot = { devices: new Set(), wires: new Set(), pins: new Set(), probes: [] };
  const contact = (key: string) => {
    spot.pins.add(key);
    const x = d.devices.find((x) => x.id === owner(key));
    // A board is the ground everything lies on, only its hole is meant.
    if (x && !isBase(x.type)) spot.devices.add(x.id);
  };
  for (const id of ids) {
    const w = d.wires.find((w) => w.id === id);
    if (w) {
      spot.wires.add(id);
      contact(w.from);
      contact(w.to);
    } else if (id.includes(":")) contact(id);
    else spot.devices.add(id);
  }
  if (!ids.length) return;
  spot.probes = probes(d, view).filter((p) => d.wires.some((w) => spot.wires.has(w.id) && [w.from, w.to].includes(p.key)));
  return spot;
}

export type Hint = { step: number; action?: number; message: string };
// Authoring hints that follow from the data alone. Prose is never interpreted.
export function guideHints(d: Pick<Diagram, "devices" | "wires" | "steps">): Hint[] {
  return d.steps.flatMap((s, i) => {
    const hints: Hint[] = [];
    const meter = (id: string) => d.wires.some((w) => w.id === id && w.kind === "lead" &&
      [w.from, w.to].some((k) => d.devices.some((x) => x.id === owner(k) && x.type === "meter")));
    const pair = (a: Action) =>
      (a.leads ?? []).filter(meter).length === 2 || (a.targets ?? []).filter((t) => t.includes(":")).length >= 2;
    // A step that only prepares the meter shows neither a lead nor a result.
    const measures = !!s.preview || s.leads.some(meter) || s.actions?.some((a) => a.preview || a.leads?.some(meter));
    if (s.meter && measures && s.actions?.length && !s.actions.some(pair))
      hints.push({ step: i + 1, message: "No action names the two contacts to measure. Give one action both leads or two targets." });
    s.actions?.forEach((a, n) => {
      if ((a.leads ?? []).filter(meter).length > 2)
        hints.push({ step: i + 1, action: n + 1, message: "This action names more than one pair of meter leads. One pair is one action." });
    });
    return hints;
  });
}
// Whether an ID of an action exists in this view of the diagram.
export const targetExists = (d: Pick<Diagram, "devices" | "wires">, id: string) =>
  d.devices.some((x: Device) => x.id === id || (id.startsWith(x.id + ":") && model(x).pins.some((p) => x.id + ":" + p.id === id))) ||
  d.wires.some((w) => w.id === id);
