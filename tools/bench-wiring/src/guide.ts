import type { Action } from "./controls.ts";
import { model } from "./contacts.ts";
import type { Device, Diagram, Step } from "./model.ts";
import { forStep } from "./stepLayout.ts";
import { isBase } from "./layout.ts";
import { stagedDevices } from "./cord.ts";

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

// A mark is a note about progress, set by the person or by an agent that was
// told or saw an instrument. It never verifies wiring or sets evidence.
const unmarked = ({ completed, ...a }: Action): Action => a;
// The whole step. Its actions follow it.
export function mark({ completed, ...step }: Step, on: boolean): Step {
  const actions = step.actions && { actions: step.actions.map((a) => (on ? { ...a, completed: true } : unmarked(a))) };
  return on ? { ...step, ...actions, completed: true } : { ...step, ...actions };
}
// An action is done when it or its whole step carries a mark.
export const actionDone = (step: Step, n: number) => !!(step.completed || step.actions?.[n]?.completed);
// One action. The last one marks the whole step, and so does the last missing
// one. Without a mark on one action the step is open again.
export function markAction(step: Step, n: number, on: boolean): Step {
  const actions = step.actions ?? [];
  if (!actions[n]) throw Error("Unknown action " + (n + 1));
  if (on && (n === actions.length - 1 || actions.every((a, i) => i === n || actionDone(step, i)))) return mark(step, true);
  const { completed, ...open } = step;
  return {
    ...open,
    actions: actions.map((a, i) => (i === n ? (on ? { ...a, completed: true } : unmarked(a)) : actionDone(step, i) ? { ...a, completed: true } : a)),
  };
}
export const unmark = (step: Step) => (step.completed || step.actions?.some((a) => a.completed) ? mark(step, false) : step);
// Done actions of a step, for a counter. A step without actions counts as one.
export function progress(step: Step) {
  const total = step.actions?.length || 1;
  const done = step.completed ? total : (step.actions?.filter((a) => a.completed).length ?? 0);
  return { done, total };
}
export type Progress = { step: number; action?: number; completed: boolean };
// Who sets a mark: the person in the editor or an agent through the API.
export type Marker = "person" | "agent";
export const markers = ["any", "person", "agent"] as const;
export type Marking = (typeof markers)[number];
// Who may mark a step, or one action, which inherits it from its step.
export const markedBy = (step: Step, n?: number): Marking =>
  (n === undefined ? undefined : step.actions?.[n]?.completableBy) ?? step.completableBy ?? "any";
export const mayMark = (step: Step, n: number | undefined, by: Marker) => {
  const who = markedBy(step, n);
  return who === "any" || who === by;
};
// Why `by` may not make this request, or nothing. The person may always take a
// mark away, because they may see that something is wrong. Marking the whole
// step needs permission for it and for each action it changes. The step that
// follows from its actions, closed or opened, needs none of its own.
export function refusal(step: Step, p: Pick<Progress, "action" | "completed">, by: Marker): string | undefined {
  if (by === "person" && !p.completed) return;
  const other = by === "person" ? "the agent" : "the person";
  if (p.action !== undefined) return mayMark(step, p.action - 1, by) ? undefined : "Only " + other + " may mark action " + p.action;
  if (!mayMark(step, undefined, by)) return "Only " + other + " may mark this step";
  const blocked = (step.actions ?? []).flatMap((_, i) => (actionDone(step, i) !== p.completed && !mayMark(step, i, by) ? [i + 1] : []));
  if (blocked.length) return "Only " + other + " may mark action " + blocked.join(", ");
}
// A request to mark one step or action, counted from 1. Nothing else changes.
// With `by`, a request it may not make is refused as a whole.
export function applyProgress(d: Diagram, p: Progress, by?: Marker): Diagram {
  if (!p || typeof p !== "object" || Array.isArray(p)) throw Object.assign(Error("Send {step, action?, completed}"), { status: 422 });
  for (const key of Object.keys(p))
    if (!["step", "action", "completed"].includes(key)) throw Object.assign(Error("Unknown field " + key), { status: 422 });
  const bad = (message: string) => Object.assign(Error(message), { status: 422 });
  if (typeof p.completed !== "boolean") throw bad("completed must be true or false");
  if (!Number.isInteger(p.step) || p.step < 1 || p.step > d.steps.length) throw bad("step counts from 1 to " + d.steps.length);
  const s = d.steps[p.step - 1];
  if (p.action !== undefined && (!Number.isInteger(p.action) || p.action < 1 || p.action > (s.actions?.length ?? 0)))
    throw bad("action counts from 1 to " + (s.actions?.length ?? 0) + " in step " + p.step);
  const why = by && refusal(s, p, by);
  if (why) throw Object.assign(Error(why + " (step " + p.step + ")"), { status: 403 });
  const next = p.action === undefined ? mark(s, p.completed) : markAction(s, p.action - 1, p.completed);
  return { ...d, steps: d.steps.map((x, i) => (i === p.step - 1 ? next : x)) };
}
// Two versions that differ only in their marks.
export const sameButMarks = (a: Diagram, b: Diagram) =>
  JSON.stringify(withoutMarks(a)) === JSON.stringify(withoutMarks(b));
const withoutMarks = ({ createdAt, updatedAt, ...d }: Diagram) => ({ ...d, steps: d.steps.map((s) => mark(s, false)) });

// Only the Guide drawing is staged. Checks, comparison and the saved step
// still use the full circuit. Derive each view from its index, never marks.
export function guideWires(base: Diagram, index: number, action: number, wires: Diagram["wires"]) {
  const actions = base.steps[index]?.actions;
  if (!index || !actions || action >= actions.length - 1) return wires;
  const later = new Set(actions.slice(action + 1).flatMap((a) => a.targets ?? []));
  for (const a of actions.slice(0, action + 1))
    for (const id of a.targets ?? []) later.delete(id);
  if (!later.size) return wires;
  for (const w of forStep(base, base.steps[index - 1]).wires) later.delete(w.id);
  return wires.filter((w) => w.kind !== "circuit" || !later.has(w.id));
}

// A cut or a stripped end appears with the action that makes it. Before it the
// drawing shows the cord whole or the end insulated. Drawing only, as above.
export function guideDevices(base: Diagram, index: number, action: number, devices: Device[]) {
  const actions = base.steps[index]?.actions;
  if (!actions || action >= actions.length - 1) return devices;
  const before = index ? new Set(forStep(base, base.steps[index - 1]).devices.filter((x) => x.piece).map((x) => x.id)) : new Set<string>();
  const later = actions.slice(action + 1).map((a) => ({ cut: a.cut?.filter((id) => !before.has(id)), strip: a.strip }));
  return stagedDevices(devices, later);
}
// Wires of a staged drawing that still have both ends.
export const drawnWires = (devices: Device[], wires: Diagram["wires"]) => {
  const ids = new Set(devices.map((x) => x.id));
  return wires.filter((w) => ids.has(owner(w.from)) && ids.has(owner(w.to)));
};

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
  // Older files name no contacts in any action. The leads at the instrument
  // then show where to measure.
  else if (a?.device && !step.actions!.some((x) => x.targets || x.leads))
    ids.push(...d.wires.filter((w) => view.leads.includes(w.id) && [w.from, w.to].some((k) => owner(k) === a.device)).map((w) => w.id));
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
