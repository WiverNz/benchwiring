import { isBoard, rated, type Pin } from "./catalog.ts";
import { analyze, instrument, locate, model, plumbing, visible, type Device, type Diagram, type Step } from "./model.ts";
import { forStep } from "./stepLayout.ts";
import { rules, type Exclusion, type Finding } from "./ruleset.ts";

type Entry = { key: string; pin: Pin; device: Device };
// Types with rules of their own. Other parts only get the general net checks.
const ruled = new Set([
  "esp", "usb", "resistor", "dfr0845", "sen0601", "fit0737", "dfr0523", "dfr0457",
  "dc5", "dc12", "dc595", "diode", "tvs", "fuse",
]);
const drivers = [
  { type: "dfr0523", input: "D", supply: "+", ground: "-" },
  { type: "dfr0457", input: "control", supply: "VIN", ground: "GND" },
];
const gpioOf = (p: Pin) => p.signal.match(/^GPIO\d+/)?.[0];

// The drawing with every recorded link counted as made. It finds mistakes on
// links nobody has tested. It never satisfies a required net in analyze().
export function asDrawn(d: Diagram): Diagram {
  const plain = <T extends { evidence?: unknown }>({ evidence, ...x }: T) => x as T;
  return {
    ...d,
    kind: "walkthrough",
    devices: d.devices.map(plain),
    wires: d.wires.map(plain),
    steps: [],
  };
}

export type Coverage = {
  // Contacts in use, and those without voltage, direction or rating data.
  contacts: number;
  unknownContacts: string[];
  partsWithoutRules: string[];
  links: number;
  unverifiedLinks: number;
};
export type Check = { findings: Finding[]; coverage: Coverage };

export function electrical(base: Diagram, s?: Step): Check {
  const view = forStep(base, s);
  const step = s && { ...s, layout: undefined };
  const first = analyze(base, s);
  const g = analyze(asDrawn(view), step);
  const wires = visible(view, s);
  const findings: Finding[] = [];
  const id = (f: Finding) => f.code + "|" + JSON.stringify(f.message);

  const asIs = new Set(g.findings.map(id));
  for (const f of first.findings)
    findings.push(
      // Open only because a drawn link was never tested.
      ["required-net-open", "clip-open"].includes(f.code) && !asIs.has(id(f))
        ? { ...f, severity: "unknown", certainty: "unknown" }
        : f,
    );
  const known = new Set(findings.map(id));
  for (const f of g.findings)
    if (!known.has(id(f)))
      findings.push({ ...f, certainty: f.certainty === "unknown" ? "unknown" : "drawn" });

  const part = new Map(view.devices.map((x) => [x.id, x]));
  const nets = new Map<string, Entry[]>();
  const carried = new Map<string, Set<string>>();
  for (const [key, pin] of g.pins) {
    const device = part.get(key.split(":")[0])!,
      n = g.net(key);
    if (plumbing(device.type) || instrument(device.type)) {
      if (!carried.has(n)) carried.set(n, new Set());
      carried.get(n)!.add(device.type);
      continue;
    }
    if (!nets.has(n)) nets.set(n, []);
    nets.get(n)!.push({ key, pin, device });
  }
  const at = (key: string) => nets.get(g.net(key)) || [];
  // Other parts on the net of a contact.
  const others = (key: string) => at(key).filter((e) => e.device.id !== key.split(":")[0]);
  const same = (a: string, b: string) => g.net(a) === g.net(b);
  const volts = (key: string) => [
    ...new Set(at(key).flatMap((e) => (e.pin.volts === undefined ? [] : [e.pin.volts]))),
  ];
  const all = (...types: string[]) => view.devices.filter((x) => types.includes(x.type));
  function report(code: string, text: string, keys: string[], patch: Partial<Finding> = {}) {
    findings.push({ ...locate(view, g, wires, code, text, keys, true), ...patch });
  }
  const name = (e: Entry) => `${e.key} (${gpioOf(e.pin)})`;

  for (const list of nets.values()) {
    const outs = list.filter((e) => e.pin.dir === "out");
    if (outs.length > 1)
      report("output-conflict", outs.map((e) => e.key).join(" ↔ ") + " · Two outputs on one net.", [outs[0].key]);
    const io = list.filter((e) => gpioOf(e.pin));
    if (io.length > 1)
      report("gpio-joined", io.map(name).join(" ↔ ") + " · GPIOs are joined. Firmware must not drive both.", [io[0].key]);
  }
  // Level a resistor pulls this net to. Undefined when no resistor reaches a rail.
  const pulls = (key: string) =>
    at(key)
      .filter((e) => e.device.type === "resistor")
      .map((e) => ({
        key: e.key,
        resistor: e.device,
        level: volts(e.device.id + ":" + (e.pin.id === "1" ? "2" : "1"))[0],
      }));

  for (const x of all("esp")) {
    for (const e of model(x).pins.map((pin) => ({ key: x.id + ":" + pin.id, pin, device: x }))) {
      const io = gpioOf(e.pin);
      const list = others(e.key);
      if (io && list.length) {
        if (["GPIO2", "GPIO8", "GPIO9"].includes(io)) {
          const pull = pulls(e.key);
          const loads = list.filter((o) => o.device.type !== "resistor");
          if (volts(e.key).includes(0) || pull.some((p) => p.level === 0))
            report("strap-low", name(e) + " · Strapping pin is pulled low. The board may not start or flash normally.", [e.key]);
          else if (loads.length || pull.some((p) => p.level === undefined))
            report("strap-load", name(e) + " · Strapping pin has a load. Check its level at reset.", [e.key]);
        }
        if (["GPIO18", "GPIO19"].includes(io))
          report("native-usb", name(e) + " · USB-JTAG uses this pin by default. Firmware must set it up as a normal pin.", [e.key]);
      }
    }
    const cable = others(x.id + ":USB").find((e) => e.device.type === "usb");
    for (const pin of ["J1.2", "J1.13"]) {
      const key = x.id + ":" + pin;
      const feed = others(key).find((e) => e.device.type !== "usb" && (e.pin.source || e.pin.dir === "supply"));
      if (cable && feed)
        report(
          "esp-second-supply",
          feed.key + " → " + key + " · Second ESP32 supply while the USB cable is attached. Use only one.",
          [key],
          cable.device.usbPower === "on" ? { severity: "error" } : {},
        );
    }
  }

  // Two required pairs that meet crosswise, for example T and R or A and B.
  const pairs = view.requiredNets || [];
  pairs.forEach(([a, b], i) => {
    for (const [c, d] of pairs.slice(i + 1))
      for (const [u, v] of [[c, d], [d, c]])
        if (!same(a, b) && !same(u, v) && !same(a, u) && same(a, v) && same(u, b)) {
          report("required-net-swapped", `${a} ↔ ${v}, ${u} ↔ ${b} · Required connections are swapped.`, [a, b, u, v]);
          return;
        }
  });

  for (const e of [...nets.values()].flat()) {
    const { range } = e.pin;
    if (!range || !others(e.key).length) continue;
    const found = volts(e.key);
    const bad = found.filter((v) => v < range[0] || v > range[1]);
    // DFR0523 has an older rule with its own text.
    if (bad.length && e.device.type !== "dfr0523")
      report("supply-range", `${e.key} (${range.join("-")} V) ← ${bad.join(" / ")} V · Supply is outside the documented range.`, [e.key]);
    if (!found.length)
      report("supply-unknown", e.key + " · Supply voltage is not known from the diagram.", [e.key]);
  }

  // Both bus lines by part. A transceiver names the ground of its bus side.
  const bus = [...nets.values()].flat().filter((e) => e.pin.bus);
  const ports = [...new Set(bus.map((e) => e.device))].map((x) => {
    const line = (l: "A" | "B") => bus.find((e) => e.device === x && e.pin.bus === l)!.key;
    return { x, A: line("A"), B: line("B"), ground: x.id + ":GND" };
  });
  ports.forEach((p, i) => {
    if (same(p.A, p.B)) report("bus-short", p.A + " ↔ " + p.B + " · RS485 A and B are joined.", [p.A]);
    for (const q of ports.slice(i + 1)) {
      if (same(p.A, p.B) || same(q.A, q.B)) continue;
      const straight = [same(p.A, q.A), same(p.B, q.B)].filter(Boolean).length;
      const crossed = [same(p.A, q.B), same(p.B, q.A)].filter(Boolean).length;
      if (crossed)
        report("bus-swapped", `${p.x.id} ↔ ${q.x.id} · RS485 A and B are swapped.`, [p.A, p.B, q.A, q.B]);
      if (straight + crossed === 1)
        report("bus-open", `${p.x.id} ↔ ${q.x.id} · Only one RS485 line is connected.`, [p.A, p.B, q.A, q.B]);
      if (!straight && !crossed) continue;
      for (const [sensor, host] of [[p, q], [q, p]]) {
        if (sensor.x.type !== "sen0601" || host.x.type === "sen0601") continue;
        if (!others(sensor.x.id + ":VCC").length)
          report("sensor-supply", sensor.x.id + ":VCC · Sensor supply is not drawn.", [sensor.x.id + ":VCC"]);
        if (host.x.type === "dfr0845" && at(sensor.ground).some((e) => e.pin.domain === "logic"))
          report("sensor-ground", sensor.ground + " · Sensor ground is on the logic side. Use the isolated GND of the DFR0845.", [sensor.ground]);
        else if (!same(sensor.ground, host.ground))
          report("bus-reference", `${sensor.ground} ↔ ${host.ground} · No common ground on the RS485 side.`, [sensor.ground, host.ground]);
      }
    }
  });
  for (const x of all("dfr0845")) {
    for (const [pin, wrong] of [["T", "GPIO20"], ["R", "GPIO21"]]) {
      const key = x.id + ":" + pin;
      const io = others(key).find((e) => gpioOf(e.pin));
      if (!io) continue;
      if (gpioOf(io.pin) === wrong)
        report("uart-swapped", `${name(io)} ↔ ${key} · UART T and R look swapped. T takes the controller TX.`, [key]);
      else if (!["GPIO20", "GPIO21"].includes(gpioOf(io.pin)!))
        report(
          "uart-direction",
          `${name(io)} ↔ ${key} · ` + (pin === "T" ? "Firmware must use this GPIO as UART TX." : "Firmware must use this GPIO as UART RX."),
          [key],
        );
    }
    if (["A", "B"].some((l) => others(x.id + ":" + l).length))
      report("termination-unknown", x.id + " · The 120 Ω switch position is not stored. Check it on the board.", [x.id + ":A", x.id + ":B"]);
    const feed = others(x.id + ":12V").find((e) => e.pin.source && !e.pin.diode);
    if (feed) report("dual-feed", feed.key + " → " + x.id + " · External 12 V feeds the same rail as the internal supply.", [x.id + ":12V"]);
  }

  for (const t of drivers)
    for (const x of all(t.type)) {
      const [input, supply, ground] = [t.input, t.supply, t.ground].map((p) => x.id + ":" + p);
      const io = others(input).filter((e) => gpioOf(e.pin));
      const down = pulls(input).filter((p) => p.level === 0);
      const fed = others(supply).length > 0;
      if (!down.length && io.length)
        report("control-floating", `${io.map(name).join(", ")} → ${input} · No pull-down. The input floats while the ESP32 resets.`, [input]);
      else if (!down.length && fed)
        report("control-open", input + " · Control input has no drawn pull-down.", [input]);
      for (const p of down)
        if (p.resistor.ohms == null)
          report("pulldown-unknown", p.resistor.id + " · Pull-down resistance is not recorded.", [p.key]);
      for (const e of io)
        if (!same(ground, e.device.id + ":J1.1"))
          report("control-reference", `${ground} ↔ ${e.device.id} GND · Driver and ESP32 have no common ground.`, [ground, e.device.id + ":J1.1"]);
      if (!fed) continue;
      report("load-rating", x.id + " · Current ratings of the supply, wiring and load are not recorded.", [supply]);
      const path = carried.get(g.net(supply)) || new Set();
      if (
        t.type === "dfr0457" &&
        ([...path].some((c) => isBoard(c) || c === "jumper" || c === "post") || at(supply).some((e) => e.device.type === "esp"))
      )
        report("pump-path", supply + " · Keep load current off breadboards, jumpers and the ESP32.", [supply]);
    }

  // 0 for a ground, a voltage if known, "+" for a supply of unknown voltage.
  const level = (key: string) => {
    const known = volts(key);
    if (known.length) return known.length === 1 ? known[0] : undefined;
    return at(key).some((e) => e.pin.dir === "supply" || e.pin.range) ? "+" : undefined;
  };
  for (const x of all("diode", "tvs", "fuse")) {
    const [a, b] = x.type === "fuse" ? ["1", "2"] : ["K", "A"];
    const [k, n] = [x.id + ":" + a, x.id + ":" + b];
    if (!others(k).length && !others(n).length) continue;
    const { volts: limit, amps, bidirectional } = x.rating || {};
    const [up, low] = [level(k), level(n)];
    const positive = (v: typeof up) => v === "+" || (typeof v === "number" && v > 0);
    if (x.type !== "fuse" && !bidirectional) {
      const onto = others(n).some((e) => e.pin.range) && !others(n).some((e) => e.pin.volts || e.pin.dir === "supply");
      const numbers = typeof up === "number" && typeof low === "number";
      if ((up === 0 && positive(low)) || (numbers && low > up))
        report("protection-reversed", `${k} ↔ ${n} · Polarity is reversed. The band belongs on the positive side.`, [k, n]);
      else if (x.type === "diode" && typeof up === "number" && up > 0 && onto)
        report("protection-reversed", `${k} → ${n} · The diode blocks this supply. The band belongs on the load side.`, [k, n]);
    }
    const across =
      x.type === "fuse"
        ? Math.max(0, ...volts(k))
        : typeof up === "number" && typeof low === "number"
          ? bidirectional ? Math.abs(up - low) : up - low
          : 0;
    if (limit !== undefined && across > limit)
      report("rating-exceeded", `${x.id} (${limit} V) ← ${across} V · Voltage is above the entered rating.`, [k, n]);
    // A TVS is chosen by its stand-off voltage, the others also by current.
    if (limit === undefined || (x.type !== "tvs" && amps === undefined))
      report("rating-unknown", x.id + " · Rating is not entered. Read it from the part.", [k, n]);
  }

  for (const f of findings) {
    const match = base.exclusions?.find((x) => excludes(x, f));
    if (match) f.excluded = match.reason;
  }

  const touched = new Set(wires.flatMap((w) => [g.net(w.from), g.net(w.to)]));
  const used = [...nets].filter(([n]) => touched.has(n)).flatMap(([, list]) => list);
  const data = ({ pin: p, device: x }: Entry) =>
    x.type === "resistor"
      ? x.ohms != null
      : rated.includes(x.type)
        ? x.rating?.volts !== undefined
      : p.volts !== undefined || !!p.dir || !!p.range || !!p.bus || !!p.connector;
  const links = [...wires, ...view.devices.filter((x) => x.mount)];
  return {
    findings,
    coverage: {
      contacts: used.length,
      unknownContacts: used.filter((e) => !data(e)).map((e) => e.key),
      partsWithoutRules: [...new Set(used.filter((e) => !ruled.has(e.device.type)).map((e) => e.device.id))],
      links: links.length,
      unverifiedLinks: links.filter((x) => x.evidence !== "verified").length,
    },
  };
}

// An error stays an error whatever somebody wrote about it. Any change of the
// contacts makes the exclusion stop matching.
export const excludes = (x: Exclusion, f: Finding) =>
  f.severity !== "error" &&
  x.code === f.code &&
  x.contacts.length === f.contacts.length &&
  f.contacts.every((k) => x.contacts.includes(k));

// Every step separately, because leads and layout differ between them.
export function reviewElectrical(base: Diagram) {
  const views: (Step | undefined)[] = base.steps.length ? base.steps : [undefined];
  const steps = views.map((s, i) => ({ ...(s && { step: i + 1 }), ...electrical(base, s) }));
  return { steps, expiredExclusions: expired(base, steps.flatMap((s) => s.findings)) };
}
export const expired = (base: Diagram, findings: Finding[]) =>
  (base.exclusions || []).filter((x) => !findings.some((f) => excludes(x, f)));
