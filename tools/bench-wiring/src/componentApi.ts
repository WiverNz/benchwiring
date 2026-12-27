import { breadboards, isHoled, plugKind, socketKind } from "./catalog.ts";
import { isDevBoard, partOf, registry, typesWith } from "./components/hardware/registry.ts";
import type { Example, Part, Pin, Port } from "./components/hardware/shared/contract.ts";
import { forms } from "./components/hardware/shared/forms.ts";
import { firmware, inventory, levels, ownershipOf, ownerships, provenHardware } from "./equipment.ts";
import { technical, type Language } from "./i18n.ts";
import { footprint, hosts, seatCable } from "./layout.ts";
import { analyze, model, type Device, type Diagram } from "./model.ts";
import { hex } from "./values.ts";

// Read-only component API. Everything here is computed from the hardware
// registry, so a new module appears without another entry. A fact that no
// module records is left out or null and never filled in.

const order: Language[] = ["en", "ru", "de", "es"];
const say = (s: string, lang: Language) => (lang === "en" ? s : technical(s, lang));
const unique = <T,>(list: T[]) => [...new Set(list)];
const collator = new Intl.Collator("en", { numeric: true });
// Leaves out what is not recorded.
const only = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

// How far a value can be trusted. Repeated in every answer.
export const evidence = {
  sourced: "The value names the document it was read in.",
  recorded: "Taken from the hardware module. The documents are listed, but not linked to this value.",
  estimated: "From a photo or a typical part. Do not build from it.",
  unverified: "Open or contradictory in the documents, or dependent on the delivered unit. Check it.",
};

// ---- Interfaces ----

const gpioOf = (p: Pin) => p.signal.match(/^GPIO(\d+)/)?.[1];
const spoken: [name: string, test: (p: Pin) => boolean][] = [
  ["GPIO", (p) => !!gpioOf(p)],
  ["I2C", (p) => /I²C|I2C/.test(p.signal)],
  ["SPI", (p) => /\bSPI\d? /.test(p.signal)],
  ["UART", (p) => /\bUART/.test(p.signal)],
  ["ADC", (p) => !!gpioOf(p) && /\bADC\d/.test(p.signal)],
  ["RS485", (p) => !!p.bus],
  ["USB", (p) => !!p.usb || /\bUSB\b/.test(p.signal) && p.volts === undefined],
  ["BNC", (p) => /\bBNC input/.test(p.signal)],
  ["DC barrel", (p) => !!p.connector],
  ["FPC", (p) => !!p.ribbon && p.form === "FPC"],
];
function interfaces(part: Part) {
  const found = new Map<string, { name: string; contacts: string[]; note?: string; source?: string }>();
  const at = (name: string) => found.get(name) ?? found.set(name, { name, contacts: [] }).get(name)!;
  for (const p of part.model.pins) for (const [name, test] of spoken) if (test(p)) at(name).contacts.push(p.id);
  if (part.i2c) at("I2C").source = part.i2c.source;
  if (part.modbus) Object.assign(at("Modbus RTU"), { contacts: at("RS485").contacts, source: part.modbus.source });
  for (const { name, pins = [], note, source } of part.interfaces ?? []) {
    const x = at(name);
    Object.assign(x, only({ note, source }), { contacts: unique([...x.contacts, ...pins]) });
  }
  return [...found.values()];
}

// ---- Contacts ----

function role(p: Pin) {
  if (p.connector) return "barrel";
  if (p.ribbon) return "ribbon";
  if (p.usb) return "usb";
  if (p.volts === 0) return "ground";
  if (p.bus) return "rs485-" + p.bus.toLowerCase();
  if (p.source) return "supply-output";
  if (p.range) return "supply-input";
  if (p.dir === "supply") return "supply-output";
  if (p.volts !== undefined) return "supply";
  if (gpioOf(p)) return "gpio";
  return p.dir ? { in: "input", out: "output", io: "bidirectional", od: "open-drain" }[p.dir] : "unspecified";
}
export const roles = {
  barrel: "Whole barrel connector. Mate it with one wire, or use its two pole contacts.",
  ribbon: "Whole flat cable or board-to-board connector. Join it with one wire to the matching connector. ribbon lists its lines.",
  usb: "Whole USB connector.",
  ground: "0 V of its domain. Different domains are not one ground.",
  "rs485-a": "Line A of an RS485 pair.",
  "rs485-b": "Line B of an RS485 pair.",
  "supply-output": "Feeds other parts.",
  "supply-input": "Takes a voltage inside supplyRange.",
  supply: "Supply rail. The module does not record whether it is an input or an output.",
  gpio: "Controller pin. The logic level is 3.3 V, the function depends on firmware.",
  input: "Signal input.",
  output: "Signal or switched output.",
  bidirectional: "Input and output.",
  "open-drain": "Only pulls low. Needs a pull-up.",
  unspecified: "Passive contact, or no electrical role recorded. Read signal.",
};
// A second pad of the same net carries the role of the documented one.
function rolesOf(pins: Pin[], net: (key: string) => string) {
  const known = new Map<string, string>();
  const at = (p: Pin) => net("x:" + p.id);
  for (const p of pins) if (role(p) !== "unspecified" && !known.has(at(p))) known.set(at(p), role(p));
  return (p: Pin) => (role(p) === "unspecified" && known.get(at(p))) || role(p);
}
const doubtful = (s: string) => /unverified|\bverify\b|polarity open/i.test(s);
function contact(part: Part, p: Pin, seats: Set<string>, lang: Language, meaning: (p: Pin) => string) {
  const alias = part.roles?.[p.id];
  return only({
    id: p.id,
    name: p.label,
    aliases: unique([alias, p.label !== p.id ? p.label : undefined].filter((s) => s !== undefined && s !== p.id)),
    role: meaning(p),
    signal: say(p.signal, lang),
    gpio: gpioOf(p) === undefined ? undefined : Number(gpioOf(p)),
    volts: p.volts,
    supplyRange: p.range,
    logicVolts: gpioOf(p) === undefined ? undefined : 3.3,
    highLevelFollows: p.follows,
    domain: p.domain,
    connector: p.connector,
    ribbon: p.ribbon && {
      kind: p.ribbon.kind, gender: p.ribbon.gender,
      lines: p.ribbon.lines.map(([line, net], i) => only({ contact: i + 1, line, net, gpio: net?.match(/^GPIO(\d+)$/) ? Number(net.slice(4)) : undefined, volts: p.ribbon!.volts?.[line] })),
    },
    line: p.line,
    usb: p.usb,
    attachment: p.contact,
    form: p.form && { id: p.form, name: forms[p.form].name },
    conductorEnd: p.wireEnd,
    insertable: seats.has(p.id) || undefined,
    unverified: doubtful(p.signal) || undefined,
    position: [p.x, p.y],
  });
}

// ---- Compact notation for boards with hundreds of holes ----

const split = (id: string) => id.match(/^(.*?)(\d+)$/);
export function ranges(ids: string[]) {
  const out: string[] = [];
  const groups = new Map<string, number[]>();
  for (const id of ids) {
    const m = split(id);
    if (!m) out.push(id);
    else groups.set(m[1], [...(groups.get(m[1]) ?? []), Number(m[2])]);
  }
  for (const [prefix, list] of groups) {
    const n = list.sort((a, b) => a - b);
    for (let i = 0; i < n.length; i++) {
      const from = n[i];
      while (n[i + 1] === n[i] + 1) i++;
      out.push(from === n[i] ? prefix + from : `${prefix}${from}..${prefix}${n[i]}`);
    }
  }
  return out;
}
// "a1 b1 c1 d1 e1" for every column becomes one rule.
function compact(nets: string[][]) {
  const rules = new Map<string, number[]>();
  const rest: string[][] = [];
  for (const net of nets) {
    const parts = net.map(split);
    const n = parts[0]?.[2];
    if (n && parts.every((m) => m?.[2] === n)) {
      const key = parts.map((m) => m![1]).sort().join(" ");
      rules.set(key, [...(rules.get(key) ?? []), Number(n)]);
    } else rest.push(ranges(net));
  }
  return {
    perNumber: [...rules].map(([key, n]) => ({ rows: key.split(" "), numbers: ranges(n.map(String)) })),
    groups: rest,
  };
}

// ---- Nets inside the part ----

// Grounds the maker keeps apart. Domains that share copper inside count as one.
function groundsOf(pins: Pin[], net: (key: string) => string) {
  const list: { domains: string[]; contacts: string[] }[] = [];
  for (const p of pins.filter((p) => p.volts === 0 && p.domain)) {
    const same = (g: (typeof list)[number]) => g.domains.includes(p.domain!) || g.contacts.some((id) => net("x:" + id) === net("x:" + p.id));
    const merged = list.filter(same);
    const rest = list.filter((g) => !same(g));
    list.splice(0, list.length, ...rest, {
      domains: unique([...merged.flatMap((g) => g.domains), p.domain!]),
      contacts: [...merged.flatMap((g) => g.contacts), p.id],
    });
  }
  return list;
}
const alone = (x: Device): Diagram => ({ version: 1, title: "-", verification: "-", power: "off", warnings: [], devices: [x], wires: [], steps: [] });
function connectivity(part: Part, x: Device, pins: Pin[], full: boolean) {
  const { net } = analyze(alone(x));
  const nets = new Map<string, string[]>();
  for (const p of pins) nets.set(net("x:" + p.id), [...(nets.get(net("x:" + p.id)) ?? []), p.id]);
  const joined = [...nets.values()].filter((l) => l.length > 1);
  const grounds = groundsOf(pins, net);
  const protection = part.protection && { ends: part.protection.ends, passesCurrent: !!part.protection.current };
  return only({
    joined: full ? joined : undefined,
    joinedRules: full ? undefined : compact(joined),
    // Function of the part: a shunt, contact, switch, converter or isolator.
    passesThrough: (part.through ?? []).map(([from, to]) => ({ from, to })),
    separateGrounds: grounds.length > 1 ? grounds : undefined,
    barrelPoles: pins.filter((p) => p.connector).map((p) => ({ connector: p.id, center: p.connector!.center, sleeve: p.connector!.sleeve })),
    protection,
    note: (part.solder
      ? "Copper as delivered. A lead or wire end joins it only in a hole listed in joints."
      : "Contacts that are not listed together in joined are not joined inside the part.")
      + " passesThrough lists what the part transfers, for example through a shunt, relay contact, switch, converter or isolator. It is no joint and says nothing about isolation.",
  });
}

// ---- Connectors and limits ----

const facts = (p: Port) =>
  Object.fromEntries(
    Object.entries(p)
      .filter(([k]) => k !== "name" && k !== "pins")
      .map(([k, v]) => [k, { ...(v as { value: unknown; source: string }), status: "sourced" }]),
  );
// A module may name only the first and the last contact of a long connector.
function connectorPins(port: Port, pins: Pin[]) {
  const ids = pins.map((p) => p.id);
  const n = port.contacts?.value;
  if (n === undefined || port.pins.length >= n || port.pins.length !== 2) return { contacts: port.pins, complete: n === undefined || port.pins.length >= n };
  const [a, b] = port.pins.map((id) => ids.indexOf(id));
  const between = ids.slice(Math.min(a, b), Math.max(a, b) + 1);
  if (between.length === n) return { contacts: between, complete: true };
  // Listed in another order: take what lies on the line between both.
  const [p, q] = [pins[a], pins[b]];
  const along = (r: Pin) => (r.x - p.x) * (q.x - p.x) + (r.y - p.y) * (q.y - p.y);
  const row = pins
    .filter((r) => Math.abs((r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x)) < 1 && along(r) >= 0 && along(r) <= along(q))
    .sort((r, s) => along(r) - along(s))
    .map((r) => r.id);
  return row.length === n ? { contacts: row, complete: true } : { contacts: port.pins, complete: false };
}
function connectors(part: Part, pins: Pin[]) {
  const list: Record<string, unknown>[] = (part.model.ports ?? []).map((port) => ({ name: port.name, ...connectorPins(port, pins), facts: facts(port) }));
  if (part.socket) list.push({ name: socketKind(part.type) + " socket by position", contacts: part.socket, complete: true, takes: typesWith("cable").filter((t) => plugKind(t) === socketKind(part.type)), facts: {} });
  return list;
}
function limits(part: Part, pins: Pin[]) {
  const list: Record<string, unknown>[] = [];
  for (const p of pins) if (p.range) list.push({ contacts: [p.id], quantity: "supply voltage", min: p.range[0], max: p.range[1], unit: "V", status: "recorded" });
  for (const port of part.model.ports ?? [])
    for (const [key, unit, quantity] of [["maxVolts", "V", "voltage"], ["maxAmps", "A", "current"]] as const) {
      const f = port[key];
      if (f) list.push({ contacts: connectorPins(port, pins).contacts, connector: port.name, quantity, max: f.value, unit, status: "sourced", source: f.source });
    }
  for (const [rows, quantity] of [[part.draws, "current taken"], [part.gives, "current available"]] as const)
    for (const { pin, ma, source } of rows ?? []) list.push({ contacts: [pin], quantity, max: ma, unit: "mA", status: "sourced", source });
  if (pins.some((p) => gpioOf(p))) list.push({ contacts: ranges(pins.filter((p) => gpioOf(p)).map((p) => p.id)), quantity: "GPIO voltage", max: 3.3, unit: "V", status: "recorded" });
  return list;
}

// ---- Protocols, wiring rules and documents ----

function protocols(part: Part) {
  const list: Record<string, unknown>[] = [];
  if (part.i2c)
    list.push({
      protocol: "I2C", contacts: { data: "SDA", clock: "SCL" },
      defaultAddress: part.i2c.addresses[0], defaultAddressHex: hex(part.i2c.addresses[0]),
      addresses: part.i2c.addresses, addressesHex: part.i2c.addresses.map(hex),
      setting: part.i2c.addresses.length > 1 ? "address" : null, status: "sourced", source: part.i2c.source,
    });
  if (part.modbus) {
    const { address, range, baud, rates, source } = part.modbus;
    list.push({ protocol: "Modbus RTU", layer: "RS485", defaultAddress: address, addressRange: range, defaultBaud: baud, baudRates: rates, setting: ["address", "baud"], status: "sourced", source });
  }
  return list;
}
function requirements(part: Part, pins: Pin[], net: (key: string) => string) {
  const list: { rule: string; contacts: string[]; text: string }[] = [];
  const add = (rule: string, contacts: string[], text: string) => list.push({ rule, contacts, text });
  for (const p of pins) if (p.range) add("supply-range", [p.id], `Supply ${p.range[0]}-${p.range[1]} V.`);
  for (const supply of unique(pins.flatMap((p) => p.follows ?? []))) add("signal-level", pins.filter((p) => p.follows === supply).map((p) => p.id), `The high level can reach the voltage at ${supply}. A 3.3 V GPIO needs 3.3 V there or a level shifter.`);
  const grounds = groundsOf(pins, net);
  if (grounds.length > 1) add("separate-grounds", grounds.flatMap((g) => g.contacts), `Separate grounds: ${grounds.map((g) => g.contacts.join(", ")).join(" / ")}. Do not join them without a reason.`);
  if (part.i2c) add("common-ground", ["SDA", "SCL"], "Share ground with the controller. Every unit on the bus needs its own address.");
  if (part.modbus) add("bus-settings", pins.filter((p) => p.bus).map((p) => p.id), "All units on one bus need the same baud rate and separate addresses. Record them in address and baud.");
  if (part.driver) {
    const { input, supply, ground, reference = ground } = part.driver;
    add("control-reference", [input, reference], `The control signal at ${input} needs the controller ground at ${reference}.`);
    add("control-default", [input], "The input can float while the controller starts. Add a resistor that keeps the load off.");
    add("load-current", [supply, ground], "Keep the load current off breadboards, jumpers and the controller.");
  }
  if (part.signalOnly) add("signal-only", [], "Do not lead a load current through this part.");
  if (part.looseHeaders) add("loose-headers", pins.filter((p) => p.form === "hole").map((p) => p.id), "Sold without soldered headers. Set headers to true once they are soldered.");
  if (part.polar) add("polarity-open", ["center", "sleeve"], "The maker states no polarity. Measure it and record polarity.");
  if (part.maleHeader) add("male-header", footprint({ type: part.type } as Device).map((p) => p.id), "Male header. It takes female contacts only.");
  if (part.solder) add("joints", [], "List a joint for every lead and wire end, otherwise nothing is connected.");
  if (part.mount?.solderOnly) add("solder-only", [], "Fits soldered boards, not a breadboard.");
  return list;
}
function documents(part: Part) {
  const found = new Map<string, { title: string; url: string }>();
  const add = (title: string, url?: string) => url && /^https?:/.test(url) && !found.has(url) && found.set(url, { title, url });
  // Links may hold brackets of their own.
  for (const s of [part.artwork?.source, part.breakout?.board, part.breakout?.chip])
    for (const [, title, url] of (s ?? "").matchAll(/\[([^\]]+)\]\((https?:(?:[^()\s]|\([^()\s]*\)|\)(?=[-\w%]))+)\)/g)) add(title, url);
  add("Product or manual page", part.model.url);
  for (const x of part.similar ?? []) add(`${x.manufacturer} ${x.mpn}`, x.source);
  add("Overview source", part.overview.source);
  add("Help source", part.help?.source);
  add("I²C address", part.i2c?.source);
  add("Modbus settings", part.modbus?.source);
  add("Printed board", part.board?.photo);
  for (const x of part.interfaces ?? []) add(x.name, x.source);
  for (const x of part.modes ?? []) add(x.name, x.source);
  for (const x of part.model.ports ?? []) for (const f of Object.values(facts(x))) add(x.name, f.source);
  for (const x of part.needs ?? []) add(x.title[0], x.source);
  return [...found.values()].map(({ title, url }) => {
    const s = title + " " + url;
    const kind = /kicad|board file|-PCB\b|\.brd|\.step|cad/i.test(s) ? "cad" : /schematic/i.test(s) ? "schematic" : /data ?sheet|specification|\/ds\//i.test(s) ? "datasheet" : /dimension|drawing/i.test(s) ? "drawing" : /\.(jpe?g|png|webp)$/i.test(url) ? "image" : "page";
    return { title, url, kind };
  });
}

// ---- Examples ----

const wireColor = (p?: Pin) =>
  p?.connector ? "#c7cdd2" : p?.volts === 0 ? "#161c27" : p && /^supply/.test(role(p)) ? "#d73b3b" : p?.bus === "A" ? "#f2cf2c" : p?.bus === "B" ? "#2b6fd6" : "#2fa65a";
// A complete diagram from a suggestion of a module. Parts stand in a row.
export function exampleDiagram(e: Example): Diagram {
  let x = 0;
  const devices = Object.entries(e.parts).map(([id, settings]) => {
    const d = { id, x, y: 0, ...settings } as Device;
    x += Math.ceil(model(d).w) + 240;
    return d;
  }).map((d, _, all) => {
    const host = d.mount && all.find((b) => b.id === d.mount);
    return host && partOf(d.type)?.cable ? seatCable(d, host) : d;
  });
  const pinAt = (key: string) => {
    const [id, name] = key.split(":");
    return model(devices.find((d) => d.id === id)!).pins.find((p) => p.id === name);
  };
  return {
    version: 1,
    kind: "temporary",
    title: e.title,
    verification: { en: "Suggested wiring, not built or measured", ru: "Предложенная схема, не собрана и не измерена" },
    power: "off",
    warnings: [{ en: "Keep every supply unplugged while wiring.", ru: "Не подключайте питание во время монтажа." }, ...e.notes],
    devices,
    wires: e.links.map(([from, to], i) => {
      const ends = [pinAt(from), pinAt(to)];
      const color = ends.map(wireColor).find((c) => c !== "#2fa65a") ?? "#2fa65a";
      return { id: "w" + (i + 1), kind: "circuit" as const, from, to, color };
    }),
    steps: [],
  };
}
const examplesOf = (type: string) =>
  registry.flatMap((p) => (p.examples ?? []).filter((e) => Object.values(e.parts).some((x) => x.type === type)));

// ---- Boards that a part works with ----

const signals = (part: Part, test: RegExp) => part.model.pins.filter((p) => p.line && test.test(p.line));
const headerPins = (board: Part) => {
  const insertable = footprint({ type: board.type } as Device);
  return new Set((insertable.length ? insertable : board.model.pins).map(gpioOf).filter(Boolean)).size;
};
const ribbonKind = (part: Part, gender: "plug" | "socket") => part.model.pins.flatMap((p) => (p.ribbon?.gender === gender ? [p.ribbon.kind] : []));
const mates = (plug: Part, socket: Part) => ribbonKind(plug, "plug").some((k) => ribbonKind(socket, "socket").includes(k));
// Computed from connectors, examples and interfaces, never from a claim of a shop.
function boardsFor(part: Part) {
  const none = { list: [], note: "No statement. The part has no signal connection of its own to a controller, or its needs are not recorded." };
  if (part.mcu) return { list: [], note: "This part is a controller itself." };
  const low = part.model.pins.filter((p) => p.range).every((p) => p.range![0] <= 3.3 && p.range![1] >= 3.3);
  const parallel = signals(part, /^Camera (PCLK|VSYNC|HREF|D\d)$/).length;
  const flat = ribbonKind(part, "plug").length > 0;
  const bus = part.bus?.supply ? registry.filter((p) => p.bus && !p.bus.supply).map((p) => p.type) : [];
  const wired = low && !parallel && !flat && (!!part.i2c || signals(part, /^(SPI|UART) /).length > 0);
  const list = registry.filter((b) => isDevBoard(b.type)).flatMap((board) => {
    const row = (basis: string, via: string[] = []) => [{ type: board.type, name: board.model.name, basis, ...(via.length && { via }), status: "unverified" }];
    if (flat) {
      if (mates(part, board)) return row("connector");
      const between = registry.filter((p) => !p.mcu && p !== part && mates(part, p) && mates(p, board)).map((p) => p.type);
      return between.length ? row("connector", between) : [];
    }
    if (examplesOf(part.type).some((e) => Object.values(e.parts).some((x) => x.type === board.type))) return row("example");
    if (parallel) return board.interfaces?.some((i) => i.name === "DVP") && headerPins(board) >= parallel + 2 ? row("interface") : [];
    if (bus.length) return row("interface", bus);
    return wired || part.driver ? row("interface") : [];
  });
  return list.length ? { list, note: "connector: plug and socket match. example: a suggested circuit exists. interface: supply and signals fit by the documents, pins still have to be chosen. None of them was built." } : none;
}

// ---- Status ----

// Four separate questions. A drawing answers only the first two.
function verification(part: Part) {
  const known = documents(part).length > 0;
  const circuits = examplesOf(part.type).length;
  return {
    documented: { reached: known && part.about.level !== "partial", basis: !known ? "No document is recorded." : part.about.level === "partial" ? "Documents exist, but some contacts or values are open. See unverified." : "Contacts and limits come from the listed documents." },
    wiringValidated: { reached: circuits > 0, basis: circuits ? "The suggested circuits pass the electrical check of this program without an error. Nobody built or measured them for this status." : "No suggested circuit." },
    firmwareSupported: { reached: firmware.types.includes(part.type), basis: firmware.source },
    hardwareVerified: { reached: provenHardware.types.includes(part.type), basis: provenHardware.source },
  };
}

// ---- Configuration ----

type Json = Record<string, any>;
const listed = (t: Json | undefined, type: string) => !t || (t.const !== undefined ? t.const === type : !t.enum || t.enum.includes(type));
// Properties of a device in the diagram schema that this type accepts. The
// conditions of the schema decide, so this list cannot drift from it.
function options(part: Part, schema: Json) {
  const { type } = part;
  const device = schema.definitions?.device ?? schema.properties.devices.items;
  const never: Record<string, boolean> = {
    ratio: type !== "probe", mode: !part.model.panel?.controls.dial, ohms: !part.resistive, splitRails: !part.board,
    part: true, ports: true, socketed: footprint({ type } as Device).length < 2 || !!part.cable,
  };
  const out: Record<string, Json> = {};
  for (const [key, spec] of Object.entries<Json>(device.properties)) {
    if (["id", "type", "x", "y", "label", "description"].includes(key) || never[key]) continue;
    const rules = (device.allOf as Json[]).filter((r) => r.if.required?.includes(key) && listed(r.if.properties?.type, type));
    if (!rules.every((r) => listed(r.then.properties?.type, type))) continue;
    const { $ref, ...rest } = spec;
    out[key] = $ref ? spec : Object.assign(rest, ...rules.map((r) => r.then.properties?.[key] ?? {}));
  }
  if (part.i2c && out.address) Object.assign(out.address, { enum: part.i2c.addresses });
  if (part.modbus && out.address) Object.assign(out.address, { minimum: part.modbus.range[0], maximum: part.modbus.range[1] });
  if (part.modbus && out.baud) out.baud.enum = part.modbus.rates;
  const panel = (device.allOf as Json[]).find((r) => r.if.properties?.type?.const === type && r.then.properties?.settings);
  if (panel && out.settings) out.settings = panel.then.properties.settings;
  return out;
}
function mounting(part: Part) {
  const x = { id: "x", type: part.type, x: 0, y: 0 } as Device;
  const insertable = footprint(x).map((p) => p.id);
  const on = insertable.length ? registry.filter((b) => b.type !== part.type && hosts(x, { id: "b", type: b.type, x: 0, y: 0 } as Device)).map((b) => b.type) : [];
  return {
    rotations: [0, 90, 180, 270],
    insertableContacts: insertable,
    mountsOn: on,
    breadboard: on.some((t) => Object.hasOwn(breadboards, t)),
    solderedBoard: on.some((t) => !!partOf(t)?.solder),
    // Lies on such a board without contact to it.
    visualCarriers: part.carrier === "pcb" ? typesWith("outline") : part.carrier === "breadboard" ? Object.keys(breadboards) : [],
    carriesParts: isHoled(part.type) || !!part.outline || !!part.socket,
    note: insertable.length ? "Set mount to the ID of the board. Coordinates must put every insertable contact on a hole." : "Not insertable. Connect it with wires.",
  };
}

// ---- Answers ----

const about = (part: Part, lang: Language) => ({
  type: part.type,
  name: say(part.model.name, lang),
  manufacturer: part.about.manufacturer,
  model: part.about.model,
  mpn: part.mpn ?? [],
  similarProducts: part.similar ?? [],
  mainChip: part.about.ic ?? null,
  category: part.about.category,
  description: say(part.caption, lang),
  interfaces: interfaces(part).map((i) => i.name),
  supportLevel: part.about.level,
});
const stock = (type: string) =>
  inventory.filter(([, t]) => t === type).map(([id, , quantity, variant]) => only({ id, quantity, variant }));
const plain = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "");
export const filters = ["category", "manufacturer", "interface", "q", "lang"];

export function componentList(base: string, query: URLSearchParams, lang: Language) {
  const want = (key: string) => plain(query.get(key) ?? "");
  const components = registry
    .map((part) => ({ part, row: about(part, lang) }))
    .filter(({ part, row }) => {
      const words = (query.get("q") ?? "").split(/\s+/).map(plain).filter(Boolean);
      const text = [row.type, row.name, part.model.name, row.manufacturer, row.model, ...row.mpn, ...row.similarProducts.map((s) => s.mpn), row.mainChip, row.category, row.description, part.caption, part.overview.summary[0], ...row.interfaces, ...stock(part.type).map((s) => s.variant)].join(" ").split(/\s+/).map(plain).join(" ");
      return (
        (!want("category") || plain(row.category) === want("category")) &&
        (!want("manufacturer") || plain(row.manufacturer).includes(want("manufacturer"))) &&
        (!want("interface") || row.interfaces.some((i) => plain(i) === want("interface"))) &&
        words.every((w) => text.includes(w))
      );
    })
    .map(({ part, row }) => ({ ...row, ownership: ownershipOf(row.type), verification: Object.entries(verification(part)).filter(([, v]) => v.reached).map(([k]) => k), url: `${base}/api/catalog/components/${row.type}`, pictureUrl: `${base}/api/catalog/components/${row.type}/picture` }));
  return {
    count: components.length,
    total: registry.length,
    categories: unique(registry.map((p) => p.about.category)).sort(collator.compare),
    interfaces: unique(registry.flatMap((p) => interfaces(p).map((i) => i.name))).sort(collator.compare),
    filters,
    supportLevels: levels,
    ownerships,
    components,
    responseSchemaUrl: base + "/api/catalog/response-schema",
    placeholder: "For hardware that is not listed use type unknown with part and ports. Never pass it off as another type.",
  };
}

export type Extras = {
  schema: Json;
  // Complete diagrams that use the type, found by the server.
  guides: (type: string) => { title: string; section: string }[];
  saved: (type: string) => { slug: string; title: unknown }[];
};
export function componentDetail(type: string, base: string, query: URLSearchParams, lang: Language, { schema, guides, saved }: Extras) {
  const part = partOf(type);
  if (!part) return;
  const { model: m } = part;
  const x = { id: "x", type, x: 0, y: 0 } as Device;
  // Hundreds of equal holes would hide everything else.
  const full = !isHoled(type) || query.get("pins") === "all";
  const place = mounting(part);
  const seats = new Set(place.insertableContacts);
  const { net } = analyze(alone(x));
  const meaning = rolesOf(m.pins, net);
  const size = m.size!;
  const estimated = size.source === "estimated";
  const at = order.indexOf(lang);
  const placed = { id: type.replace(/[^A-Za-z0-9]/g, "") + "1", type, x: 0, y: 0 };
  const status = part.about.level === "partial" ? "unverified" : "recorded";
  const guide = part.model.pins.length ? `${placed.id}:${m.pins[0].id}` : null;
  return {
    ...about(part, lang),
    pictureUrl: `${base}/api/catalog/components/${type}/picture`,
    summary: part.overview.summary[at],
    uses: part.overview.uses[at],
    evidenceLevels: evidence,
    dimensions: {
      widthMm: size.mm[0], heightMm: size.mm[1],
      status: size.source === "verified" ? "sourced" : estimated ? "estimated" : "unverified",
      basis: size.source, reference: size.ref,
      canvas: { width: m.w, height: m.h, unitsPer: "16 units are 2.54 mm on boards. Drawings of other parts can be shortened, see basis." },
    },
    mounting: place,
    pins: {
      count: m.pins.length,
      complete: full,
      ids: full ? undefined : ranges(m.pins.map((p) => p.id)),
      allUrl: full ? undefined : `${base}/api/catalog/components/${type}?pins=all`,
      list: full ? m.pins.map((p) => contact(part, p, seats, lang, meaning)) : [],
      roles,
    },
    connectors: connectors(part, m.pins),
    electrical: {
      supply: { text: part.about.supply, status },
      limits: limits(part, m.pins),
      connectivity: connectivity(part, x, m.pins, full),
      limitsNote: "A limit that is missing here is not recorded. It is not unlimited.",
    },
    interfaceDetails: interfaces(part),
    protocols: protocols(part),
    operatingModes: part.modes?.map((o) => ({ ...o, status: "sourced" })) ?? [],
    wiring: {
      requirements: requirements(part, m.pins, net),
      care: part.overview.care[at],
      examples: examplesOf(type).map((e) => ({ title: e.title, status: "unverified", diagram: exampleDiagram(e) })),
      guideExamples: guides(type),
      savedDiagrams: saved(type).map((d) => ({ ...d, apiUrl: `${base}/api/files/${d.slug}` })),
    },
    documents: documents(part),
    ownership: { status: ownershipOf(type), meaning: ownerships[ownershipOf(type)] },
    verification: verification(part),
    compatibleBoards: boardsFor(part),
    limitations: part.about.limitations,
    warnings: m.note ? [say(m.note, lang)] : [],
    unverified: [
      ...(part.open ?? []),
      ...(part.about.level === "partial" ? [levels.partial] : []),
      ...(estimated ? ["Size: " + size.ref] : []),
      ...(size.source === "compact" ? ["Drawn size: " + size.ref] : []),
      ...m.pins.filter((p) => doubtful(p.signal)).map((p) => `Contact ${p.id}: ${p.signal}`),
      ...(documents(part).length ? [] : ["No document is recorded for this part."]),
    ],
    instantiation: {
      device: placed,
      required: ["id", "type", "x", "y"],
      options: options(part, schema),
      endpoint: "deviceId:pinId",
      endpointExample: guide,
      wireExample: guide && { id: "wire1", kind: "circuit", from: guide, to: "otherDevice:pinId", color: "#d73b3b" },
      schemaUrl: base + "/api/schema",
      submit: "POST {diagram, step?, assembly?} to " + base + "/api/proposals",
    },
    inventory: stock(type),
  };
}

// ---- Response schema ----

const text = { type: "string" }, num = { type: "number" }, bool = { type: "boolean" };
const list = (items: Json) => ({ type: "array", items });
const obj = (required: Json, optional: Json = {}) => ({ type: "object", properties: { ...required, ...optional }, required: Object.keys(required) });
const status = { enum: Object.keys(evidence) };
const strings = list(text);
const pairText = obj({ en: text, ru: text });
const row = {
  type: { ...text, description: "Stable type ID for devices[].type." },
  name: text, manufacturer: text, model: text,
  mpn: { ...strings, description: "Order numbers of the maker. Empty when none is recorded." },
  similarProducts: { ...list(obj({ manufacturer: text, mpn: text, source: text })), description: "Real products a generic part follows. They tell nothing about the unit the user owns." },
  mainChip: { type: ["string", "null"] },
  category: text, description: text, interfaces: strings,
  supportLevel: { enum: Object.keys(levels) },
};
const free = { type: "object" };
const ownership = { enum: Object.keys(ownerships), description: "owned and ordered follow the inventory. A part in the catalog is not a part on the bench." };
const stages = ["documented", "wiringValidated", "firmwareSupported", "hardwareVerified"];
const stage = obj({ reached: bool, basis: text });
export const responseSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "Bench Wiring component catalog",
  description: "Published fields keep name and meaning. New fields can appear, so ignore unknown ones. A missing optional field means not recorded.",
  definitions: {
    componentList: obj({
      count: num, total: num, categories: strings, interfaces: strings, filters: strings, supportLevels: free, ownerships: free,
      components: list(obj({ ...row, ownership, verification: { ...list({ enum: stages }), description: "Statuses that this part has reached." }, url: text, pictureUrl: text })), responseSchemaUrl: text, placeholder: text,
    }),
    component: obj({
      ...row, pictureUrl: { ...text, description: "Standalone SVG in the coordinates of pins.list[].position. Its viewBox can start below 0." }, summary: text, uses: text, evidenceLevels: free,
      dimensions: obj({ widthMm: num, heightMm: num, status, basis: { enum: ["verified", "estimated", "compact", "pcb"] }, reference: text, canvas: obj({ width: num, height: num, unitsPer: text }) }),
      mounting: obj({ rotations: list(num), insertableContacts: strings, mountsOn: strings, breadboard: bool, solderedBoard: bool, visualCarriers: strings, carriesParts: bool, note: text }),
      pins: obj({
        count: num,
        complete: { ...bool, description: "False when list is empty because of its size. Then ids holds ranges and allUrl the full list." },
        list: list(obj(
          { id: { ...text, description: "Use it in deviceId:pinId." }, name: text, aliases: strings, role: { enum: Object.keys(roles) }, signal: text, position: list(num) },
          {
            gpio: num, volts: { ...num, description: "Fixed voltage of a rail. 0 is a ground of its domain." }, supplyRange: list(num), logicVolts: num,
            highLevelFollows: { ...text, description: "Supply contact that sets the high level of this signal." }, domain: text,
            connector: obj({ kind: text, gender: text, center: text, sleeve: text }),
            ribbon: obj({ kind: text, gender: text, lines: list(obj({ contact: num, line: text }, { net: text, gpio: num, volts: num })) }),
            line: { ...text, description: "Job of the signal. Two different jobs never share one GPIO." }, usb: obj({ form: text, end: text }),
            attachment: { enum: ["screw", "lead", "pad", "port", "smd"] }, form: obj({ id: text, name: text }), conductorEnd: text,
            insertable: bool, unverified: bool,
          },
        )),
        roles: free,
      }, { ids: strings, allUrl: text }),
      connectors: list(obj({ name: text, contacts: strings, complete: bool, facts: { type: "object", additionalProperties: obj({ value: {}, source: text, status }) } }, { takes: strings })),
      electrical: obj({
        supply: obj({ text, status }),
        limits: list(obj({ contacts: strings, quantity: text, max: num, unit: text, status }, { min: num, source: text, connector: text })),
        connectivity: obj({ passesThrough: list(obj({ from: text, to: text })), barrelPoles: list(obj({ connector: text, center: text, sleeve: text })), note: text }, {
          joined: list(strings),
          joinedRules: obj({ perNumber: list(obj({ rows: strings, numbers: strings })), groups: list(strings) }),
          separateGrounds: list(obj({ domains: strings, contacts: strings })),
          protection: obj({ ends: strings, passesCurrent: bool }),
        }),
        limitsNote: text,
      }),
      interfaceDetails: list(obj({ name: text, contacts: strings }, { note: text, source: text })),
      protocols: list(obj({ protocol: text, defaultAddress: num, status, source: text, setting: {} }, {
        contacts: free, defaultAddressHex: text, addresses: list(num), addressesHex: strings, layer: text, addressRange: list(num), defaultBaud: num, baudRates: list(num),
      })),
      operatingModes: list(obj({ name: text, how: text, source: text, status })),
      wiring: obj({
        requirements: list(obj({ rule: text, contacts: strings, text })),
        care: text,
        examples: list(obj({ title: pairText, status, diagram: free })),
        guideExamples: list(obj({ title: text, section: text })),
        savedDiagrams: list(obj({ slug: text, title: {}, apiUrl: text })),
      }),
      documents: list(obj({ title: text, url: text, kind: { enum: ["cad", "schematic", "datasheet", "drawing", "image", "page"] } })),
      ownership: obj({ status: ownership, meaning: text }),
      verification: { ...obj(Object.fromEntries(stages.map((s) => [s, stage]))), description: "Independent of each other. hardwareVerified alone means that a real unit was tested." },
      compatibleBoards: obj({ list: list(obj({ type: text, name: text, basis: { enum: ["connector", "example", "interface"] }, status }, { via: { ...strings, description: "Parts needed in between, any one of them." } })), note: text }),
      limitations: text, warnings: strings, unverified: strings,
      instantiation: obj({
        device: obj({ id: text, type: text, x: num, y: num }), required: strings, options: free,
        endpoint: text, endpointExample: { type: ["string", "null"] }, wireExample: { type: ["object", "null"] }, schemaUrl: text, submit: text,
      }),
      inventory: list(obj({ id: text, quantity: text }, { variant: text })),
    }),
  },
};
