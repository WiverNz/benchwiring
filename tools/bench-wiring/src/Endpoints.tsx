import { gpioOf } from "./components/hardware/shared/contract.ts";
import { partOf } from "./components/hardware/registry.ts";
import { isHoled } from "./catalog.ts";
import { analyze, model, endpoint, type Diagram, type Wire } from "./model.ts";
import { ui, local, technical } from "./i18n.ts";
import { covered } from "./layout.ts";
import { crimped, fixedEnd, fixedText } from "./cable.ts";

// Use only permanent paths, excluding the edited wire, when naming a test point.
// A clip must never make the point it touches look like a known ground.
export function endpointGroups(d: Diagram, visible: Wire[], wire: Wire) {
  const { pins, mounts, net } = analyze({
    ...d,
    wires: visible.filter((w) => w.kind === "circuit" && w.id !== wire.id),
  });
  const occupied = new Set([
    ...mounts.values(),
    ...visible.filter((w) => w.id !== wire.id).flatMap((w) => [w.from, w.to]),
  ]);
  const seated = new Set(mounts.values());
  const groups = new Map<string, Map<string, string>>();
  function add(group: string, key: string, text: string) {
    if (!groups.has(group)) groups.set(group, new Map());
    groups.get(group)!.set(key, text);
  }
  const posts = d.devices.filter((x) => x.type === "post");
  const boards = d.devices.filter((x) => isHoled(x.type));
  const free = new Map<string, string[]>();
  const strip = (key: string) => {
    return key.split(":")[0] + ":" + (pins.get(key)!.group ?? pins.get(key)!.id);
  };
  const covers = d.devices.filter((x) => partOf(x.type)?.shade && x.mount);
  for (const b of boards)
    for (const pin of model(b).pins) {
      const key = endpoint(b, pin);
      if (occupied.has(key)) continue;
      if (covered(b, pin, covers, visible, d.devices)) continue;
      const group = strip(key);
      if (!free.has(group)) free.set(group, []);
      free.get(group)!.push(key);
    }
  const linked = new Map<string, Map<string, string>>();
  for (const a of d.devices) {
    if (isHoled(a.type) || a.type === "post") continue;
    const group = a.id + " · " + (a.name?.trim() || local(a.label) || ui(model(a).name));
    for (const p of model(a).pins) {
      const key = endpoint(a, p),
        hole = mounts.get(key);
      // A plugged cable covers these contacts. Its crimps hold their own wire.
      if (seated.has(key) || (key !== wire.from && key !== wire.to && crimped(d, key, wire.kind)))
        continue;
      const name =
        a.id +
        " · " +
        (gpioOf(p) || p.label) +
        (p.label !== p.id ? " (" + p.id + ")" : "");
      if (!hole) {
        add(group, key, name + " · " + technical(p.signal));
        continue;
      }
      const root = net(key);
      if (!linked.has(root)) linked.set(root, new Map());
      const label = gpioOf(p) || p.label;
      linked.get(root)!.set(a.id + ":" + label, a.id + " · " + label);
      for (const k of free.get(strip(hole)) || [])
        add(group, k, name + " → " + k);
    }
  }
  const result = new Map<string, Map<string, string>>();
  const points = new Map<string, string>();
  for (const p of posts) {
    const key = p.id + ":test",
      hole = mounts.get(p.id + ":leg");
    const names = linked.get(net(key));
    const nearby =
      hole &&
      [...mounts].find(
        ([k, h]) => k !== p.id + ":leg" && strip(h) === strip(hole),
      );
    const details =
      nearby && gpioOf(pins.get(nearby[0]))
        ? nearby[0] + " " + gpioOf(pins.get(nearby[0]))
        : names && [...names.values()].join(" / ");
    points.set(key, [p.id, hole, details].filter(Boolean).join(" · "));
  }
  if (points.size) result.set(ui("Test points"), points);
  for (const [group, items] of groups) result.set(group, items);
  for (const b of boards) {
    const holes = new Map<string, string>();
    for (const [group, keys] of free)
      if (group.startsWith(b.id + ":"))
        for (const key of keys)
          holes.set(key, key + " · " + technical(pins.get(key)!.signal));
    result.set(b.id + " · " + model(b).name, holes);
  }
  return result;
}
export function Endpoints({
  d,
  wires,
  wire,
  change,
  pick,
}: {
  d: Diagram;
  wires: Wire[];
  wire: Wire;
  change: (side: "from" | "to", key: string) => void;
  pick: (side: "from" | "to") => void;
}) {
  const groups = endpointGroups(d, wires, wire);
  return (
    <>
      {(["from", "to"] as const).map((side) => {
        const name = ui(side === "from" ? "From" : "To"),
          opposite = wire[side === "from" ? "to" : "from"];
        const seen = new Set<string>();
        const fixed = fixedEnd(d.devices, wire, wire[side]);
        return (
          <div key={side} className="ends">
            <button
              disabled={fixed}
              onClick={() => pick(side)}
              title={ui(fixed ? fixedText(d.devices, wire[side]) : "Pick on canvas")}
            >
              {name} · {wire[side].replace(":", " · ")}
            </button>
            <select
              aria-label={name}
              data-end={side}
              disabled={fixed}
              value={wire[side]}
              onChange={(e) => change(side, e.target.value)}
            >
              {![...groups.values()].some((items) => items.has(wire[side])) && (
                <option value={wire[side]}>{wire[side]}</option>
              )}
              {[...groups].map(([group, items]) => (
                <optgroup key={group} label={group}>
                  {[...items].map(([key, text]) => {
                    if (seen.has(key) || key === opposite) return null;
                    seen.add(key);
                    return (
                      <option key={key} value={key}>
                        {text}
                      </option>
                    );
                  })}
                </optgroup>
              ))}
            </select>
          </div>
        );
      })}
    </>
  );
}
