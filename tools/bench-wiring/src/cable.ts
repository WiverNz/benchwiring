import { catalog, gravityConductors } from "./catalog.ts";
import { position, seatCable } from "./layout.ts";
import { endpoint, type Device, type Diagram, type Wire } from "./model.ts";

const isCable = (x?: Device) => x?.type === "gravityCable";
const isCrimp = (pin: string) => Object.hasOwn(gravityConductors, pin);

// Conductor end fixed in the white housing. Only an unused crimp position
// (after deleting its conductor) can take a new wire.
export function crimpEnd(devices: Device[], key = "") {
  const [id, pin] = key.split(":");
  return isCrimp(pin) && isCable(devices.find((x) => x.id === id));
}
export function crimped(d: Pick<Diagram, "devices" | "wires">, key: string) {
  return (
    crimpEnd(d.devices, key) &&
    d.wires.some((w) => w.from === key || w.to === key)
  );
}

// The supplied cable is a plug, four conductors and four free Dupont sockets.
// Each conductor is an ordinary wire, so routing, steps and JSON need no new rules.
export function cableKit(d: Diagram, part: Device) {
  const used = new Set([...d.devices, ...d.wires].map((x) => x.id));
  const unique = (name: string) => {
    let id = name;
    for (let n = 2; used.has(id); n++) id = name + "-" + n;
    used.add(id);
    return id;
  };
  const devices: Device[] = [part],
    wires: Wire[] = [];
  Object.entries(gravityConductors).forEach(([name, color], i) => {
    const at = (x: number, y: number) => position(part, { x, y }).map(Math.round);
    const id = unique(part.id + "-" + name + "-end");
    const p = catalog.loose.pins[0];
    // Ends fan out below the plug in its own orientation.
    const end: Device = {
      id,
      type: "loose",
      connector: "socket",
      rotation: part.rotation || 0,
      x: 0,
      y: 0,
    };
    const [x, y] = at(-30 + i * 46, 246 + (i % 2) * 16);
    const [u, v] = position(end, p);
    end.x = Math.round(x - u);
    end.y = Math.round(y - v);
    devices.push(end);
    wires.push({
      id: unique(part.id + "-" + name),
      kind: "circuit",
      color,
      from: part.id + ":" + name,
      to: endpoint(end, p),
      toConnector: "socket",
      via: [at(30 + i * 8, 100), at(62 + i * 8, 158), at(-18 + i * 38, 208)],
    });
  });
  return { devices, wires };
}
// Ends that exist only for this cable disappear with it.
export function cableEnds(d: Diagram, cable: Device) {
  if (!isCable(cable)) return [];
  const own = (w: Wire) =>
    [w.from, w.to].some((k) => k.startsWith(cable.id + ":"));
  return d.devices.filter((x) => {
    if (x.type !== "loose") return false;
    const links = d.wires.filter((w) => [w.from, w.to].includes(x.id + ":test"));
    return links.length > 0 && links.every(own);
  });
}
// Pull the housing straight out of the socket. Conductor ends stay in place.
export function unplug(x: Device): Device {
  const [a, b] = position(x, { x: 0, y: 0 }),
    [u, v] = position(x, { x: 0, y: 64 });
  return {
    ...x,
    x: Math.round(x.x + u - a),
    y: Math.round(x.y + v - b),
    mount: undefined,
    evidence: undefined,
  };
}
export { seatCable };
