import { targetExists, unmark } from "./guide.ts";
import { validate, type Device, type Diagram, type Step } from "./model.ts";
import { checkOutput } from "./outputs.ts";
import { editLayout, forStep } from "./stepLayout.ts";

export function editPatch(base: Diagram, patch: Partial<Diagram>, index: number, stepChanges?: Partial<Step>): Partial<Diagram> {
  const step = base.steps[index];
  if (!step) return patch;
  const changed = editLayout(base, { ...forStep(base, step), ...patch }, { ...step, ...stepChanges });
  return { steps: base.steps.map((s, i) => (i === index ? changed : s)) };
}

// Instance text always belongs to the shared layout and preserves progress.
export function deviceText(base: Diagram, id: string, fields: Pick<Device, "name" | "description">): Diagram {
  return { ...base, devices: base.devices.map(x => x.id === id ? { ...x, ...fields } : x) };
}

type EditResult =
  | { kind: "unchanged" }
  | { kind: "preview"; index: number; step: Step; error: string }
  | { kind: "invalid"; error: string }
  | { kind: "ready"; next: Diagram };

// Only apply the draft after all decisions and validation have succeeded.
export function prepareEdit(base: Diagram, p: Partial<Diagram>, textOnly = false, remove = new Set<number>()): EditResult {
  const next = { ...base, ...p };
  if (JSON.stringify(next) === JSON.stringify(base)) return { kind: "unchanged" };
  if (!textOnly && (p.wires || p.steps || p.devices)) {
    try {
      const steps: Step[] = [];
      for (let [i, s] of next.steps.entries()) {
        const resolved = forStep(next, s);
        if (s.actions && (p.wires || p.devices || s !== base.steps[i]))
          s = {
            ...s,
            actions: s.actions.map((a) => {
              // References to something that is gone go with it.
              const kept = (key: "targets" | "leads", list: string[]) => list.length !== a[key]!.length && { [key]: list };
              a = {
                ...a,
                ...(a.targets && kept("targets", a.targets.filter((t) => targetExists(resolved, t)))),
                ...(a.leads && kept("leads", a.leads.filter((l) => resolved.wires.some((w) => w.id === l)))),
              };
              if (
                !a.wire ||
                resolved.wires.some(
                  (w) =>
                    w.id === a.wire &&
                    [w.from, w.to].some((k) => k.startsWith(a.device + ":")),
                )
              )
                return a;
              const { wire, ...rest } = a;
              return rest;
            }),
          };
        if (s.preview) {
          try {
            checkOutput(resolved, s);
          } catch (e) {
            if (!remove.has(i)) return { kind: "preview", index: i, step: s, error: String(e) };
            const { preview, ...rest } = s;
            s = rest;
          }
        }
        steps.push(s);
      }
      next.steps = steps;
      validate(next);
    } catch (e) {
      return { kind: "invalid", error: String(e) };
    }
  }
  if (!textOnly && next.steps.length && (p.wires || p.devices || p.steps || p.power))
    next.reviewRequired = true;
  next.steps = next.steps.map(unmark);
  return { kind: "ready", next };
}

type History = { past: Diagram[]; base: Diagram; future: Diagram[] };

export function remember({ past, base }: History, next: Diagram, typing: boolean): History {
  return { past: typing ? past : [...past.slice(-59), base], base: next, future: [] };
}

export function travel({ past, base, future }: History, redo: boolean): History | undefined {
  const next = (redo ? future : past).at(-1);
  if (!next) return;
  return redo
    ? { past: [...past, base], base: next, future: future.slice(0, -1) }
    : { past: past.slice(0, -1), base: next, future: [...future, base] };
}
