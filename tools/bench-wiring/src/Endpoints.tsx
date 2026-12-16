import { analyze, model, endpoint, type Diagram, type Wire } from "./model.ts";
import { ui, local, technical } from "./i18n.ts";
import { center, position, scale, turn } from "./layout.ts";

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
  const groups = new Map<string, Map<string, string>>();
  function add(group: string, key: string, text: string) {
    if (!groups.has(group)) groups.set(group, new Map());
    groups.get(group)!.set(key, text);
  }
  const posts = d.devices.filter((x) => x.type === "post");
  const boards = d.devices.filter((x) => x.type === "bb830");
  const free = new Map<string, string[]>();
  const strip = (key: string) => {
    const [board, hole] = key.split(":");
    const split = boards.find((b) => b.id === board)?.splitRails;
    return (
      board +
      ":" +
      pins.get(key)?.group +
      (split && /^[TB]/.test(hole) && Number(hole.slice(2)) > 25
        ? "-right"
        : "")
    );
  };
  const covers = d.devices.filter((x) => x.type === "esp" && x.mount);
  for (const b of boards)
    for (const pin of model(b).pins) {
      const key = endpoint(b, pin);
      if (occupied.has(key)) continue;
      const [x, y] = position(b, pin);
      if (
        covers.some((a) => {
          if (a.mount !== b.id) return false;
          const [cx, cy] = center(a),
            [u, v] = turn(x - cx, y - cy, (360 - (a.rotation || 0)) % 360);
          return (
            Math.abs(u) < (model(a).w * scale(a)) / 2 &&
            Math.abs(v) < (model(a).h * scale(a)) / 2
          );
        })
      )
        continue;
      const group = strip(key);
      if (!free.has(group)) free.set(group, []);
      free.get(group)!.push(key);
    }
  const linked = new Map<string, Map<string, string>>();
  for (const a of d.devices) {
    if (a.type === "bb830" || a.type === "post") continue;
    const group = a.id + " · " + (local(a.label) || ui(model(a).name));
    for (const p of model(a).pins) {
      const key = endpoint(a, p),
        hole = mounts.get(key);
      const name =
        a.id +
        " · " +
        (p.signal.match(/^GPIO\d+/)?.[0] || p.label) +
        (p.label !== p.id ? " (" + p.id + ")" : "");
      if (!hole) {
        add(group, key, name + " · " + technical(p.signal));
        continue;
      }
      const root = net(key);
      if (!linked.has(root)) linked.set(root, new Map());
      const label = p.signal.match(/^GPIO\d+/)?.[0] || p.label;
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
      nearby && pins.get(nearby[0])?.signal.startsWith("GPIO")
        ? nearby[0] + " " + pins.get(nearby[0])!.signal.split(" ")[0]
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
    result.set(b.id + " · BB830", holes);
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
        return (
          <div key={side} className="ends">
            <button onClick={() => pick(side)} title={ui("Pick on canvas")}>
              {name} · {wire[side].replace(":", " · ")}
            </button>
            <select
              aria-label={name}
              data-end={side}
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
