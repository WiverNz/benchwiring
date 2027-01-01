import { gpioOf } from "./components/hardware/shared/contract.ts";
import { actionStep } from "./guide.ts";
import { isBoard, type Pin } from "./catalog.ts";
import { isSolderBoard } from "./solder.ts";
import { collect, partOf, typesWith } from "./components/hardware/registry.ts";
import { bodyBox, cornerBox, footprint, isPlug, position } from "./layout.ts";
import { forms } from "./components/hardware/shared/forms.ts";
import { chemistries, said } from "./components/hardware/shared/battery.ts";
import { analyze, instrument, locate, model, plugEnds, plumbing, visible, type Device, type Diagram, type Step } from "./model.ts";
import { forStep } from "./stepLayout.ts";
import { hex } from "./values.ts";
import { rules, type Exclusion, type Finding } from "./ruleset.ts";
import { hasBody } from "./cord.ts";
// What the part itself does. A piece cut off its cord is only a cable.
const own = (x: Device) => (hasBody(x) ? partOf(x.type) : undefined);

type Entry = { key: string; pin: Pin; device: Device };

// The drawing with every recorded link counted as made. It finds mistakes on
// links nobody has tested. It never satisfies a required net in analyze().
export function asDrawn(d: Diagram): Diagram {
  const plain = <T extends { evidence?: unknown }>({ evidence, ...x }: T) => x as T;
  return {
    ...d,
    analysisContext: "design",
    kind: "procedure",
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
    // One output may leave the board on several contacts.
    const outs = list.filter((e) => e.pin.dir === "out").filter((e, i, all) => !e.pin.group || all.findIndex((o) => o.device === e.device && o.pin.group === e.pin.group) === i);
    if (outs.length > 1)
      report("output-conflict", outs.map((e) => e.key).join(" ↔ ") + " · Two outputs on one net.", [outs[0].key]);
    // A board may bring one GPIO out twice.
    const io = list.filter((e, i) => gpioOf(e.pin) && list.findIndex((o) => o.device === e.device && gpioOf(o.pin) === gpioOf(e.pin)) === i);
    if (io.length > 1)
      report("gpio-joined", io.map(name).join(" ↔ ") + " · GPIOs are joined. Firmware must not drive both.", [io[0].key]);
  }
  // Jobs of one GPIO. Bus lines may meet on every part of the bus, and one signal
  // may switch several drivers. Chip select and camera lines belong to one part.
  const job = ({ pin, device }: Entry) => {
    const part = partOf(device.type);
    return pin.line ?? (part?.i2c && /^(SDA|SCL)$/.test(pin.id) ? "I²C " + pin.id : part?.driver?.input === pin.id ? "Control" : pin.dir === "out" ? "Signal" : undefined);
  };
  for (const list of nets.values()) {
    const io = list.find((e) => gpioOf(e.pin));
    if (!io) continue;
    const users = list.flatMap((e) => (job(e) ? [{ e, does: job(e)! }] : []));
    const jobs = new Set(users.map((u) => u.does));
    const alone = [...jobs].find((j) => /^SPI CS$|^Camera /.test(j) && new Set(users.filter((u) => u.does === j).map((u) => u.e.device)).size > 1);
    if (jobs.size > 1 || alone)
      report("gpio-shared", `${name(io)} ← ${users.map((u) => `${u.e.key} (${u.does})`).join(", ")} · One GPIO cannot do both jobs. Use separate pins.`, [io.key, ...users.map((u) => u.e.key)]);
  }
  // Level a resistor pulls this net to. Undefined when no resistor reaches a rail.
  const pulls = (key: string) =>
    at(key)
      .filter((e) => partOf(e.device.type)?.resistive)
      .map((e) => ({
        key: e.key,
        resistor: e.device,
        level: volts(e.device.id + ":" + (e.pin.id === "1" ? "2" : "1"))[0],
      }));

  // USB data on the net, also behind one series resistor.
  const usbData = (key: string) =>
    others(key).some((e) =>
      [e, ...(partOf(e.device.type)?.resistive ? others(e.device.id + ":" + (e.pin.id === "1" ? "2" : "1")) : [])].some((o) =>
        o.pin.signal.startsWith("USB D"),
      ),
    );
  for (const x of all(...typesWith("mcu"))) {
    const { boot = [], download = [], usbData: native = [], usb = [], supplies = [], battery = [], inputOnly = [], outputOnly = [], usbOnly = [], onboard = [] } = partOf(x.type)!.mcu!;
    for (const pin of model(x).pins)
      if ((pin.label === "NC" || pin.signal.startsWith("Not connected")) && wires.some((w) => [w.from, w.to].includes(x.id + ":" + pin.id)))
        report("nc-pad", x.id + ":" + pin.id + " · This pad is not connected inside the module.", [x.id + ":" + pin.id]);
    for (const e of model(x).pins.map((pin) => ({ key: x.id + ":" + pin.id, pin, device: x }))) {
      const io = gpioOf(e.pin);
      const list = others(e.key);
      if (io && list.length) {
        if (boot.includes(io) || download.includes(io)) {
          const pull = pulls(e.key);
          const loads = list.filter((o) => !partOf(o.device.type)?.resistive && !partOf(o.device.type)?.idle);
          if (volts(e.key).includes(0) || pull.some((p) => p.level === 0))
            report("strap-low", name(e) + (boot.includes(io) ? " · Strapping pin is pulled low. The board may not start or flash normally." : " · Strapping pin is pulled low. The program starts, but the download mode is blocked."), [e.key]);
          else if (loads.length || pull.some((p) => p.level === undefined))
            report("strap-load", name(e) + " · Strapping pin has a load. Check its level at reset.", [e.key]);
        }
        if (onboard.includes(io) && list.some((o) => !partOf(o.device.type)?.idle))
          report("gpio-onboard", name(e) + " · An LED or button on the board uses this pin too.", [e.key]);
        if (native.includes(io) && !usbData(e.key))
          report("native-usb", name(e) + " · USB-JTAG uses this pin by default. Firmware must set it up as a normal pin.", [e.key]);
      }
    }
    const cable = usb.flatMap((pin) => others(x.id + ":" + pin)).find((e) => partOf(e.device.type)?.usbPower);
    for (const pin of supplies) {
      const key = x.id + ":" + pin;
      const feed = others(key).find((e) => !partOf(e.device.type)?.usbPower && (e.pin.source || e.pin.dir === "supply"));
      if (cable && feed)
        report(
          "esp-second-supply",
          feed.key + " → " + key + " · Second controller supply while the USB cable is attached. Use only one.",
          [key],
          cable.device.usbPower === "on" ? { severity: "error" } : {},
        );
    }
    if (cable?.device.usbData === "charge")
      report("usb-charge-only", cable.key + " · This cable only charges. It cannot load a program or show messages.", [cable.key]);
    // Direction of the supply contacts, as the maker of this board states it.
    const feeds = (key: string) => others(key).some((e) => e.pin.source || e.pin.dir === "supply");
    const drawn = (pins: string[]) => pins.map((pin) => x.id + ":" + pin).filter((key) => others(key).length);
    // Only a part with a documented supply input counts as a load.
    const loaded = (pins: string[]) => drawn(pins).filter((key) => !feeds(key) && others(key).some((e) => e.pin.range));
    for (const key of loaded(inputOnly))
      report("supply-direction", key + " · This contact is only an input. It supplies no other part.", [key]);
    for (const key of drawn(outputOnly))
      if (feeds(key)) report("supply-direction", key + " · This contact is only an output. Do not feed it.", [key]);
    if (!cable && drawn(battery).length)
      for (const key of loaded(usbOnly))
        report("supply-direction", key + " · This contact has voltage only while USB is attached.", [key]);
  }

  // Loose headers, connectors and pads. Dupont ends that do not fit are errors
  // of `analyze`. Here nobody said how the wire ends.
  for (const x of view.devices) {
    const board = view.devices.find((b) => b.id === x.mount);
    if (partOf(x.type)?.looseHeaders && !x.headers && board && (isBoard(board.type) || x.socketed))
      report("headers-missing", x.id + " · This board comes without soldered headers. Solder them before plugging it in, then record it.", [x.id + ":" + footprint(x)[0].id]);
    // Parts next to an antenna on the same board.
    const antenna = partOf(x.type)?.antenna;
    if (!board || !antenna || !partOf(x.type)?.mcu?.usb) continue;
    const [u, v, w, h] = antenna.area, c = antenna.clearance;
    const zone = cornerBox(x, { x: u - c, y: v - c, w: w + 2 * c, h: h + 2 * c });
    for (const y of view.devices) {
      if (y === x || y.mount !== x.mount || isPlug(y)) continue;
      // Bent leads say where such a part is, its stored position does not.
      const holes = model(y).pins.map((p) => g.mounts.get(y.id + ":" + p.id)?.split(":")[1]);
      const spots = y.leadHoles
        ? model(board).pins.filter((p) => holes.includes(p.id)).map((p) => position(board, p)).map(([l, t]) => ({ l, t, r: l, b: t }))
        : [bodyBox(y)];
      if (spots.some((s) => s.l < zone.r && s.r > zone.l && s.t < zone.b && s.b > zone.t))
        report("antenna-near", y.id + " → " + x.id + " · Part inside the free space recommended around the antenna.", model(y).pins.slice(0, 1).map((p) => y.id + ":" + p.id));
    }
  }
  for (const w of wires)
    for (const side of ["from", "to"] as const) {
      const key = w[side], { form, contact } = g.pins.get(key) ?? {};
      // The header holes of a seated board are soldered to that board.
      // Two sockets of one form are joined by a ready-made cable.
      // A ribbon or board in its own socket is right. A wrong one has its own rule.
      const far = g.pins.get(w[side === "from" ? "to" : "from"])?.form;
      if (!form || g.pins.get(key)?.ribbon || (form === far && form.startsWith("JST")) || forms[form].dupont || plugEnds(view.devices, w)[side] || (form === "hole" && contact === "pad" && part.get(key.split(":")[0])?.mount)) continue;
      report("connector-fit", key + " · " + forms[form].misfit, [key]);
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
    if (bad.length && !partOf(e.device.type)?.ownRange)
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
        const supply = partOf(sensor.x.type)?.bus?.supply;
        if (!supply || partOf(host.x.type)?.bus?.supply) continue;
        const feed = sensor.x.id + ":" + supply;
        if (!others(feed).length) report("sensor-supply", feed + " · Sensor supply is not drawn.", [feed]);
        if (partOf(host.x.type)?.bus?.isolated && at(sensor.ground).some((e) => e.pin.domain === "logic"))
          report("sensor-ground", sensor.ground + " · Sensor ground is on the logic side. Use the isolated GND of the DFR0845.", [sensor.ground]);
        else if (!same(sensor.ground, host.ground))
          report("bus-reference", `${sensor.ground} ↔ ${host.ground} · No common ground on the RS485 side.`, [sensor.ground, host.ground]);
      }
    }
  });
  // Bus addresses and speeds. A value nobody entered is only the factory one, so
  // it can raise a question but never prove a conflict.
  const shares = (x: Device, y: Device, lines: string[], every: boolean) =>
    lines[every ? "every" : "some"]((l) => same(x.id + ":" + l, y.id + ":" + l));
  view.devices.forEach((x, i) => {
    for (const y of view.devices.slice(i + 1)) {
      const [a, b] = [partOf(x.type), partOf(y.type)];
      const both = x.id + " ↔ " + y.id;
      const compare = (one: number, two: number, known: boolean, text: string, lines: string[]) => {
        if (one === two)
          report(known ? "address-conflict" : "address-unknown", `${both} (${text}) · ` + (known ? "Both parts have the same bus address." : "Both parts have the same factory address. Record or change one."), [x.id + ":" + lines[0], y.id + ":" + lines[0]]);
      };
      const set = (d: Device, options = 0) => d.address !== undefined || options === 1;
      if (a?.i2c && b?.i2c && shares(x, y, ["SDA", "SCL"], true)) {
        const at = x.address ?? a.i2c.addresses[0];
        compare(at, y.address ?? b.i2c.addresses[0], set(x, a.i2c.addresses.length) && set(y, b.i2c.addresses.length), hex(at), ["SDA"]);
      }
      if (a?.modbus && b?.modbus && shares(x, y, ["A", "B"], false)) {
        const at = x.address ?? a.modbus.address;
        compare(at, y.address ?? b.modbus.address, set(x) && set(y), String(at), ["A"]);
        const [one, two] = [x.baud ?? a.modbus.baud, y.baud ?? b.modbus.baud];
        if (one !== two) {
          const known = x.baud !== undefined && y.baud !== undefined;
          report(known ? "baud-mismatch" : "baud-unknown", `${both} (${one} / ${two} Bd) · ` + (known ? "The baud rates differ. Set both to the same rate." : "The baud rates differ unless the factory setting was changed. Record both."), [x.id + ":A", y.id + ":A"]);
        }
      }
    }
  });
  // Pull-ups of every part on an I²C bus lie in parallel. A drawn resistor to a
  // supply counts too. 0.4 V at 3 mA is the limit of a standard output.
  const buses = new Map<string, Device[]>();
  for (const x of view.devices)
    if (partOf(x.type)?.i2c && at(x.id + ":SDA").some((e) => gpioOf(e.pin)) && at(x.id + ":SCL").some((e) => gpioOf(e.pin))) {
      const n = g.net(x.id + ":SDA");
      buses.set(n, [...(buses.get(n) ?? []), x]);
    }
  for (const list of buses.values()) {
    const line = list[0].id + ":SDA";
    // A camera has none of its own. The board with its socket can have them.
    const sockets = wires.flatMap((w) => [w.from, w.to]).flatMap((k) => g.pins.get(k)?.ribbon?.pullups ?? []);
    const flat = (x: Device) => model(x).pins.some((p) => p.ribbon?.gender === "plug" && others(x.id + ":" + p.id).length);
    const own = list.flatMap((x) => [partOf(x.type)!.i2c!.pullups?.value, ...(flat(x) ? sockets : [])]);
    const drawn = pulls(line).filter((p) => p.level).map((p) => p.resistor.ohms ?? undefined);
    const ohms = [...own, ...drawn].filter((r) => !!r) as number[];
    const total = 1 / ohms.reduce((sum, r) => sum + 1 / r, 0);
    if (ohms.length && total < (3.3 - 0.4) / 0.003)
      report("pullup-strong", `${list.map((x) => x.id).join(", ")} (${Math.round(total)} Ω) · The pull-ups on this I²C bus are too strong together. Disconnect some of them.`, [line]);
    if (!ohms.length && !drawn.length)
      report("pullup-unknown", list.map((x) => x.id).join(", ") + " · No pull-up is recorded on this I²C bus. It needs one on SDA and one on SCL.", [line]);
  }
  // Voltages that a socket puts on the lines of a ribbon.
  for (const w of wires)
    for (const [socket, plug] of [[w.from, w.to], [w.to, w.from]]) {
      const [a, b] = [g.pins.get(socket)?.ribbon, g.pins.get(plug)?.ribbon];
      if (!a?.volts || !b || a.kind !== b.kind || a.gender === b.gender) continue;
      const module = part.get(plug.split(":")[0])!;
      for (const [line, volts] of Object.entries(a.volts)) {
        const group = b.lines.find(([l]) => l === line)?.[1];
        const pin = group && model(module).pins.find((p) => p.group === group && p.range);
        if (pin && (volts < pin.range![0] || volts > pin.range![1]))
          report("ribbon-supply", `${socket} (${volts} V) → ${module.id}:${pin.id} (${pin.range!.join("-")} V) · The board supplies this line outside the range of the module. Check the revision of both.`, [socket, module.id + ":" + pin.id]);
      }
    }
  // A rechargeable battery on a charger. Values carry their basis: recorded for
  // this unit, from a product profile, or typical for the chemistry.
  const batteries = (key: string) =>
    others(key).filter((e, i, all) => partOf(e.device.type)?.rechargeable && all.findIndex((o) => o.device === e.device) === i);
  // What a converter can give on battery, by output contact.
  const onBattery = new Map<string, number>();
  for (const x of view.devices) {
    const c = partOf(x.type)?.charger, b = partOf(x.type)?.boost;
    const plus = c && x.id + ":" + c.plus, minus = c && x.id + ":" + c.minus;
    if (c && plus && minus)
      for (const e of [...batteries(plus), ...batteries(minus)].filter((e, i, all) => all.findIndex((o) => o.device === e.device) === i)) {
        const r = partOf(e.device.type)!.rechargeable!, s = r.specs(e.device.variant);
        const [bp, bm] = [e.device.id + ":" + r.plus, e.device.id + ":" + r.minus];
        if (g.net(bp) === g.net(minus) || g.net(bm) === g.net(plus)) {
          report("battery-reversed", `${bp} → ${minus} · Battery + meets the charger's - contact. Swap the leads before power.`, [bp, minus]);
          continue;
        }
        if (s.polarity?.value === "reversed")
          report("battery-reversed", `${bp} → ${plus} · The plug of this battery is recorded as reversed against the board. Do not plug it in this way.`, [bp, plus]);
        else if (s.polarity?.value !== "checked")
          report("battery-polarity", `${bp} → ${plus} · Battery plugs are sold with both pin orders. Measure + and - on the plug before plugging it in.`, [bp, plus]);
        const missing = [
          !s.chemistry && "chemistry", !s.cells && "cells", !s.chargeAmps && "chargeAmps",
        ].filter(Boolean);
        if (missing.length)
          report("battery-facts", `${e.device.id} (${missing.join(", ")}) · The charger cannot be checked against this battery. Record these values or pick a profile.`, [bp]);
        if (s.chemistry && s.cells && (!c.chemistries.includes(s.chemistry.value) || s.cells.value !== c.cells))
          report("battery-chemistry", `${e.device.id} (${chemistries[s.chemistry.value].name} ${s.cells.value}S) → ${x.id} (${c.chemistries.map((k) => chemistries[k].name).join(", ")} ${c.cells}S) · The charger is not made for this battery. Do not charge it here.`, [bp, plus]);
        const ends = c.chemistries.flatMap((k) => chemistries[k].full ?? []);
        const volts = c.volts ?? (ends.length ? { value: +(Math.max(...ends) * c.cells).toFixed(3), source: "" } : undefined);
        if (volts && s.chargeVolts && s.chargeVolts.value < volts.value - 0.01)
          report("battery-charge-voltage", `${x.id} (${volts.value} V${c.volts ? "" : ", typical"}) → ${e.device.id} (${said(s.chargeVolts, "V")}) · The charger ends above the charge voltage of this battery and would overcharge it.`, [bp, plus]);
        if (s.chargeAmps && c.amps.value > s.chargeAmps.value)
          report("battery-charge-current", `${x.id} (${c.amps.value} A) → ${e.device.id} (${said(s.chargeAmps, "A")}) · The charger can push more current than this battery takes. Check whether its charge current can be lowered.`, [bp, plus]);
      }
    // On battery the output takes its power from the cell at its lowest voltage.
    if (b) {
      const input = x.id + ":" + b.input, output = x.id + ":" + b.output;
      for (const e of batteries(input)) {
        const s = partOf(e.device.type)!.rechargeable!.specs(e.device.variant);
        if (!s.cutoffVolts || !s.dischargeAmps) continue;
        const eff = b.efficiency.value, full = b.volts * b.amps.value / (eff * s.cutoffVolts.value);
        const ma = Math.floor((eff * s.cutoffVolts.value * s.dischargeAmps.value * 1000) / b.volts);
        if (full > s.dischargeAmps.value) {
          onBattery.set(output, Math.min(onBattery.get(output) ?? Infinity, ma));
          report("battery-discharge", `${output} (${ma} mA of ${b.amps.value * 1000} mA) ← ${e.device.id} (${said(s.dischargeAmps, "A")} at ${said(s.cutoffVolts, "V")}, ${Math.round(eff * 100)} % efficiency) · On battery the output gives less than its rating, because the battery may not give the current that full output needs.`, [output, e.device.id + ":" + partOf(e.device.type)!.rechargeable!.plus]);
        }
      }
    }
  }
  // Documented currents against what a supply can give, also behind a shunt or
  // switch. A converter starts a budget of its own, on battery no more than the
  // battery allows.
  for (const x of view.devices)
    for (const { pin, ma: rated } of own(x)?.gives ?? []) {
      const start = x.id + ":" + pin;
      const ma = Math.min(rated, onBattery.get(start) ?? Infinity);
      // The return side carries the same current again and may meet other grounds.
      if (at(start).some((e) => e.pin.volts === 0)) continue;
      const seen = new Set([g.net(start)]), queue = [start];
      const loads: Entry[] = [];
      for (let k = queue.pop(); k; k = queue.pop())
        for (const e of others(k)) {
          if (e.device === x) continue;
          loads.push(e);
          for (const [a, b] of partOf(e.device.type)?.through ?? []) {
            const next = e.device.id + ":" + b, far = g.pins.get(next);
            if (a !== e.pin.id || far?.volts !== undefined || seen.has(g.net(next)) || !(e.pin.range || !e.pin.dir)) continue;
            seen.add(g.net(next));
            queue.push(next);
          }
        }
      const known = loads.flatMap((e) => (own(e.device)?.draws ?? []).filter((d) => d.pin === e.pin.id).map((d) => ({ e, ma: d.ma })));
      const sum = known.reduce((s, k) => s + k.ma, 0);
      if (sum > ma)
        report("power-budget", `${start} (${ma} mA) → ${known.map((k) => `${k.e.device.id} ${k.ma}`).join(" + ")} mA · These parts can take more current than the supply gives.`, [start, ...known.map((k) => k.e.key)]);
      const open = loads.filter((e) => e.pin.range && !(own(e.device)?.draws ?? []).some((d) => d.pin === e.pin.id) && !(partOf(e.device.type)?.through ?? []).some(([a]) => a === e.pin.id));
      if (open.length && sum <= ma)
        report("power-unknown", `${start} (${ma} mA) → ${[...new Set(open.map((e) => e.device.id))].join(", ")} · The current of these parts is not recorded. Check the budget by hand.`, [start]);
    }
  // A load of half an ampere or more belongs on wires and terminals. A sense or
  // ground wire that only branches off to a breadboard carries none of it.
  const weak = (type?: string) => !!type && (isBoard(type) || !!partOf(type)?.signalOnly);
  const heavy = analyze(asDrawn({ ...view, wires: wires.filter((w) => ![w.from, w.to].some((k) => weak(part.get(k.split(":")[0])?.type))) }), step);
  for (const x of view.devices)
    for (const { pin, ma } of own(x)?.draws ?? []) {
      const key = x.id + ":" + pin;
      if (ma < 500 || !others(key).length || partOf(x.type)?.driver) continue;
      const path = carried.get(g.net(key)) ?? new Set();
      const sources = at(key).filter((e) => e.device !== x && (e.pin.dir === "supply" || !!e.pin.source || !!partOf(e.device.type)?.driver || own(e.device)?.gives?.some((s) => s.pin === e.pin.id)));
      if (([...path].some(weak) || at(key).some((e) => weak(e.device.type))) && !sources.some((e) => heavy.net(e.key) === heavy.net(key)))
        report("pump-path", key + " · Keep load current off breadboards, jumpers and the controller.", [key]);
    }
  // The high level of an output or pull-up equals the supply of its part.
  for (const list of nets.values()) {
    const io = list.find((e) => gpioOf(e.pin));
    if (!io) continue;
    for (const e of list) {
      if (!e.pin.follows) continue;
      const feed = e.device.id + ":" + e.pin.follows;
      const known = volts(feed);
      const top = known.length ? Math.max(...known) : (g.pins.get(feed)?.range?.[0] ?? 0);
      if (top > 3.3)
        report("signal-level", `${e.key} (${top} V) → ${name(io)} · The signal can reach the supply voltage of this part. The GPIO takes 3.3 V.`, [e.key]);
    }
  }
  for (const x of view.devices) {
    const key = (pin: string) => x.id + ":" + pin;
    own(x)?.review?.({
      key,
      device: x,
      volts: (pin) => volts(key(pin)),
      others: (pin) => others(key(pin)).map((e) => ({ key: e.key, pin: e.pin, gpio: gpioOf(e.pin) })),
      report: (code, text, pins) => report(code, text, pins.map(key)),
    });
  }

  for (const [type, t] of Object.entries(collect("driver")))
    for (const x of all(type)) {
      const [input, supply, ground] = [t.input, t.supply, t.reference ?? t.ground].map((p) => x.id + ":" + p);
      const io = others(input).filter((e) => gpioOf(e.pin));
      const down = pulls(input).filter((p) => p.level === 0);
      const fed = others(supply).length > 0;
      if (!down.length && io.length)
        report("control-floating", `${io.map(name).join(", ")} → ${input} · No pull-down. The input floats while the controller resets.`, [input]);
      else if (!down.length && fed)
        report("control-open", input + " · Control input has no drawn pull-down.", [input]);
      for (const p of down)
        if (p.resistor.ohms == null)
          report("pulldown-unknown", p.resistor.id + " · Pull-down resistance is not recorded.", [p.key]);
      for (const e of io) {
        const own = e.device.id + ":" + model(e.device).pins.find((p) => p.volts === 0)!.id;
        if (!same(ground, own))
          report("control-reference", `${ground} ↔ ${e.device.id} GND · Driver and controller have no common ground.`, [ground, own]);
      }
      if (!fed) continue;
      report("load-rating", x.id + " · Current ratings of the supply, wiring and load are not recorded.", [supply]);
      const path = carried.get(g.net(supply)) || new Set();
      if (
        t.checkPath &&
        ([...path].some((c) => isBoard(c) || partOf(c)?.signalOnly) || at(supply).some((e) => partOf(e.device.type)?.signalOnly))
      )
        report("pump-path", supply + " · Keep load current off breadboards, jumpers and the controller.", [supply]);
    }

  // 0 for a ground, a voltage if known, "+" for a supply of unknown voltage.
  const level = (key: string) => {
    const known = volts(key);
    if (known.length) return known.length === 1 ? known[0] : undefined;
    return at(key).some((e) => e.pin.dir === "supply" || e.pin.range) ? "+" : undefined;
  };
  for (const x of all(...typesWith("protection"))) {
    const { ends: [a, b], band, blocks, current } = partOf(x.type)!.protection!;
    const [k, n] = [x.id + ":" + a, x.id + ":" + b];
    if (!others(k).length && !others(n).length) continue;
    const { volts: limit, amps, bidirectional } = x.rating || {};
    const [up, low] = [level(k), level(n)];
    const positive = (v: typeof up) => v === "+" || (typeof v === "number" && v > 0);
    if (band && !bidirectional) {
      const onto = others(n).some((e) => e.pin.range) && !others(n).some((e) => e.pin.volts || e.pin.dir === "supply");
      const numbers = typeof up === "number" && typeof low === "number";
      if ((up === 0 && positive(low)) || (numbers && low > up))
        report("protection-reversed", `${k} ↔ ${n} · Polarity is reversed. The band belongs on the positive side.`, [k, n]);
      else if (blocks && typeof up === "number" && up > 0 && onto)
        report("protection-reversed", `${k} → ${n} · The diode blocks this supply. The band belongs on the load side.`, [k, n]);
    }
    const across =
      !band
        ? Math.max(0, ...volts(k))
        : typeof up === "number" && typeof low === "number"
          ? bidirectional ? Math.abs(up - low) : up - low
          : 0;
    if (limit !== undefined && across > limit)
      report("rating-exceeded", `${x.id} (${limit} V) ← ${across} V · Voltage is above the entered rating.`, [k, n]);
    if (limit === undefined || (current && amps === undefined))
      report("rating-unknown", x.id + " · Rating is not entered. Read it from the part.", [k, n]);
  }

  for (const f of findings) {
    const match = base.exclusions?.find((x) => excludes(x, f));
    if (match) f.excluded = match.reason;
  }

  const touched = new Set(wires.flatMap((w) => [g.net(w.from), g.net(w.to)]));
  const used = [...nets].filter(([n]) => touched.has(n)).flatMap(([, list]) => list);
  const data = ({ pin: p, device: x }: Entry) =>
    partOf(x.type)?.resistive
      ? x.ohms != null
      : partOf(x.type)?.capacitive
      ? x.farads != null
      : partOf(x.type)?.idle
      ? true
      : partOf(x.type)?.protection
        ? x.rating?.volts !== undefined
      : p.volts !== undefined || !!p.dir || !!p.range || !!p.bus || !!p.connector;
  // A joint stands for the seat of a part on a soldered board.
  const links = [...wires, ...view.devices.filter((x) => x.mount && !isSolderBoard(view.devices.find((b) => b.id === x.mount)?.type)), ...view.devices.flatMap((x) => [...(x.joints || []), ...(x.cuts || [])])];
  return {
    findings,
    coverage: {
      contacts: used.length,
      unknownContacts: used.filter((e) => !data(e)).map((e) => e.key),
      partsWithoutRules: [...new Set(used.filter((e) => !partOf(e.device.type)?.ruled).map((e) => e.device.id))],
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
  const steps = views.map((s, i) => {
    const result = { ...(s && { step: i + 1 }), ...electrical(base, s) };
    // Leads that belong to one action only exist during it.
    const seen = new Set(result.findings.map((f) => f.code + JSON.stringify(f.message)));
    s?.actions?.forEach((a, n) => {
      if (!a.leads) return;
      for (const f of electrical(base, actionStep(s, n)).findings) {
        const id = f.code + JSON.stringify(f.message);
        if (!seen.has(id)) result.findings.push({ ...f, action: n + 1 });
        seen.add(id);
      }
    });
    return result;
  });
  return { steps, expiredExclusions: expired(base, steps.flatMap((s) => s.findings)) };
}
export const expired = (base: Diagram, findings: Finding[]) =>
  (base.exclusions || []).filter((x) => !findings.some((f) => excludes(x, f)));
