import type { Device, Diagram, Step, Wire } from "./model.ts";
import { modeForDial } from "./controls.ts";

export const deviceKeys = [
  "x",
  "y",
  "rotation",
  "sizePercent",
  "mount",
  "carrier",
  "clipPosition",
  "cableEnd",
  "usbPower",
  "evidence",
  "connector",
  "leadHoles",
  "leadVia",
  "splitRails",
  "ratio",
  "ohms",
  "farads",
  "outline",
  "holes",
  "joints",
  "cuts",
  "drills",
  "address",
  "baud",
  "polarity",
  "socketed",
  "headers",
  "usbData",
  "rating",
  "settings",
  "span",
  "conductors",
  "stripped",
  "length",
] as const;
export const wireKeys = [
  "from",
  "fromConnector",
  "toConnector",
  "to",
  "color",
  "via",
  "side",
  "link",
  "gauge",
  "evidence",
  "placementConfirmed",
] as const;
type Change<T extends { id: string }, K extends keyof T> = { id: string } & {
  [P in K]?: T[P] | null;
};
export type Layout = {
  devices?: Change<Device, (typeof deviceKeys)[number]>[];
  wires?: Change<Wire, (typeof wireKeys)[number]>[];
  added?: Wire[];
  removed?: string[];
  absent?: string[];
};

function apply<T extends { id: string }, K extends keyof T>(
  items: T[],
  changes: Change<T, K>[] | undefined,
  keys: readonly K[],
) {
  if (!changes?.length) return items;
  const byId = new Map(changes.map((item) => [item.id, item]));
  return items.map((item) => {
    const override = byId.get(item.id);
    if (!override) return item;
    const next = { ...item };
    for (const k of keys)
      if (Object.hasOwn(override, k)) {
        const v = override[k];
        if (v === null) delete next[k];
        else next[k] = v as T[K];
      }
    return next;
  });
}
// Always start from the shared diagram. Other steps never contribute geometry.
export function forStep(base: Diagram, s?: Step): Diagram {
  if (!s) return base;
  const full = stepLayout(base, s);
  if (!s.layout?.absent?.length) return full;
  const absent = new Set(s.layout.absent);
  // A mounted part cannot remain on the canvas without its support.
  for (const id of absent)
    for (const x of full.devices)
      if (x.mount === id || x.carrier === id) absent.add(x.id);
  const present = (key: string) => !absent.has(key.split(":")[0]);
  return {
    ...full,
    devices: full.devices.filter(x => !absent.has(x.id)),
    wires: full.wires.filter(w => present(w.from) && present(w.to)),
    ...(full.requiredNets && { requiredNets: full.requiredNets.filter(pair => pair.every(present)) }),
  };
}

// Keep inactive overrides available for validation and subsequent edits.
export function stepLayout(base: Diagram, s: Step): Diagram {
  const layout = s.layout;
  const devices = apply(base.devices, layout?.devices, deviceKeys).map((x) => {
    if (x.id !== s.meter) return x;
    const dial = x.settings?.dial;
    if (
      dial &&
      modeForDial(dial) !== s.mode &&
      !layout?.devices?.some((a) => a.id === x.id && a.settings?.dial)
    ) {
      const { dial, ...settings } = x.settings!;
      return { ...x, mode: s.mode, settings };
    }
    return { ...x, mode: s.mode };
  });
  // A different pair of contacts cannot inherit a shared confirmation.
  const wires = apply(base.wires, layout?.wires, wireKeys)
    .map((w, i) => {
      const original = base.wires[i];
      if (
        w.placementConfirmed &&
        (original.from !== w.from ||
          original.to !== w.to ||
          original.fromConnector !== w.fromConnector ||
          original.toConnector !== w.toConnector) &&
        !layout?.wires?.find((c) => c.id === w.id)?.placementConfirmed
      )
        return { ...w, placementConfirmed: undefined };
      return w;
    })
    .filter((w) => !layout?.removed?.includes(w.id));
  return {
    ...base,
    power: s.power,
    devices,
    wires: wires.concat(layout?.added || []),
  };
}
function changes<T extends { id: string }, K extends keyof T>(
  base: T[],
  items: T[],
  keys: readonly K[],
) {
  const shared = new Map(base.map((x) => [x.id, x]));
  const list: Change<T, K>[] = [];
  for (const item of items) {
    const original = shared.get(item.id);
    if (!original) continue;
    const fields = keys.filter(
      (k) => JSON.stringify(original[k]) !== JSON.stringify(item[k]),
    );
    if (fields.length)
      list.push({
        id: item.id,
        ...Object.fromEntries(fields.map((k) => [k, item[k] ?? null])),
      } as Change<T, K>);
  }
  return list;
}
export function editLayout(base: Diagram, view: Diagram, step: Step): Step {
  const layout: Layout = {};
  if (step.layout?.absent?.length) {
    layout.absent = step.layout.absent;
    const full = stepLayout(base, step);
    const active = forStep(base, step);
    // Absence is reversible. Only deletions from the active view are edits.
    const merge = <T extends { id: string }>(all: T[], shown: T[], edited: T[]) => {
      const ids = new Set(shown.map(x => x.id));
      const updates = new Map(edited.map(x => [x.id, x]));
      const result = all.flatMap(x => {
        if (!ids.has(x.id)) return [x];
        const item = updates.get(x.id);
        updates.delete(x.id);
        return item ? [item] : [];
      });
      return result.concat([...updates.values()]);
    };
    view = { ...view,
      devices: merge(full.devices, active.devices, view.devices),
      wires: merge(full.wires, active.wires, view.wires),
    };
  }
  const devices = changes(
    forStep(base, { ...step, layout: undefined }).devices,
    view.devices,
    deviceKeys,
  );
  const wires = changes(base.wires, view.wires, wireKeys);
  for (const override of wires) {
    if (
      (override.from || override.to) &&
      view.wires.find((w) => w.id === override.id)?.placementConfirmed
    )
      override.placementConfirmed = true;
  }
  const added = view.wires.filter(
    (w) => !base.wires.some((x) => x.id === w.id),
  );
  const removed = base.wires
    .filter(
      (w) => w.kind === "circuit" && !view.wires.some((x) => x.id === w.id),
    )
    .map((w) => w.id);
  if (devices.length) layout.devices = devices;
  if (wires.length) layout.wires = wires;
  if (added.length) layout.added = added;
  if (removed.length) layout.removed = removed;
  const leads = step.leads.filter((id) => view.wires.some((w) => w.id === id));
  for (const w of added)
    if (w.kind === "lead" && !leads.includes(w.id)) leads.push(w.id);
  const next = {
    ...step,
    power: view.power === "unknown" ? step.power : view.power,
    leads,
  };
  if (Object.keys(layout).length) next.layout = layout;
  else delete next.layout;
  return next;
}

// A range is an editor shortcut. Each step remains independently resolvable.
export function setPresence(steps: Step[], id: string, present: (index: number) => boolean): Step[] {
  return steps.map((step, index) => {
    const absent = new Set(step.layout?.absent);
    if (present(index) === !absent.has(id)) return step;
    if (absent.has(id)) absent.delete(id);
    else absent.add(id);
    const layout = { ...step.layout };
    if (absent.size) layout.absent = [...absent];
    else delete layout.absent;
    const next: Step = { ...step, layout };
    if (!Object.keys(layout).length) delete next.layout;
    return next;
  });
}

export function checkLayout(base: Diagram, layout: Layout) {
  const valid = (ok: unknown) => {
    if (!ok) throw Error("Invalid step layout");
  };
  valid(
    layout &&
      typeof layout === "object" &&
      !Array.isArray(layout) &&
      Object.keys(layout).every((k) =>
        ["devices", "wires", "added", "removed", "absent"].includes(k),
      ),
  );
  valid(Object.values(layout).every((v) => Array.isArray(v)));
  const absent = layout.absent ?? [];
  valid(new Set(absent).size === absent.length &&
    absent.every(id => base.devices.some(x => x.id === id)));
  const removed = layout.removed ?? [];
  valid(
    Array.isArray(removed) &&
      new Set(removed).size === removed.length &&
      removed.every((id) =>
        base.wires.some((w) => w.id === id && w.kind === "circuit"),
      ),
  );
  valid(
    layout.added === undefined ||
      (Array.isArray(layout.added) &&
        layout.added.every(
          (w) =>
            w &&
            !base.wires.some((b) => b.id === w.id) &&
            w.label === undefined,
        )),
  );
  for (const group of ["devices", "wires"] as const) {
    const entries = layout[group] ?? [];
    const allowed: string[] = [
      "id",
      ...(group === "devices" ? deviceKeys : wireKeys),
    ];
    const seen = new Set();
    valid(Array.isArray(entries));
    for (const entry of entries) {
      valid(
        entry &&
          Object.keys(entry).every(
            (k) =>
              allowed.includes(k) &&
              (!["x", "y", "from", "to", "color"].includes(k) ||
                entry[k as keyof typeof entry] !== null),
          ) &&
          !seen.has(entry.id) &&
          base[group].some((x) => x.id === entry.id),
      );
      seen.add(entry.id);
    }
  }
}
