// Controller boards of shared/devBoard.ts: pin order, seats, clearance, rules.
import test from "node:test";
import assert from "node:assert/strict";
import { checked } from "../../../fixtures/check.mjs";
import { emptyState } from "../../current.ts";
import { analyze, model } from "../../model.ts";
import { electrical } from "../../electrical.ts";
import { contacts, espObstructions, footprint } from "../../layout.ts";
import { seatAt } from "../../solder.ts";
import { partList } from "../../workshop.ts";
import { isDevBoard, partOf, registry } from "./registry.ts";

// Contact, GPIO number or role, from the maker's pinout. Rows of holes that
// take the first row of the board, in the BB830.
const boards = {
  rp2350w: {
    count: 40, rows: [20, 20], ground: "3", supply: "39", gpio: "7", usb: "USB", breadboard: "bcd",
    pins: { 1: 0, 2: 1, 3: "GND", 4: 2, 5: 3, 6: 4, 7: 5, 8: "GND", 9: 6, 10: 7, 11: 8, 12: 9, 13: "GND", 14: 10, 15: 11, 16: 12, 17: 13, 18: "GND", 19: 14, 20: 15,
      21: 16, 22: 17, 23: "GND", 24: 18, 25: 19, 26: 20, 27: 21, 28: "GND", 29: 22, 30: "RST", 31: 26, 32: 27, 33: "AGND", 34: 28, 35: "VREF", 36: "3V3", 37: "EN", 38: "GND", 39: "VSYS", 40: "5V" },
  },
  esp32c6firebeetle: {
    count: 32, rows: [18, 14], ground: "P1.3", supply: "P1.1", gpio: "P1.8", usb: "USB", breadboard: "b",
    pins: { "P2.1": "RST", "P2.2": "3V3", "P2.3": "NC", "P2.4": "GND", "P2.5": "NC", "P2.6": 23, "P2.7": 22, "P2.8": 21, "P2.9": 20, "P2.10": 19, "P2.11": 9, "P2.12": 18, "P2.13": 1, "P2.14": "NC", "P2.15": 14, "P2.16": 8, "P2.17": 16, "P2.18": 17,
      "P1.1": "VIN", "P1.2": "3V3", "P1.3": "GND", "P1.4": 20, "P1.5": 19, "P1.6": 5, "P1.7": 4, "P1.8": 3, "P1.9": 2, "P1.10": "NC", "P1.11": 15, "P1.12": 6, "P1.13": 7, "P1.14": "NC" },
  },
  esp32c6xiao: {
    count: 14, rows: [7, 7], ground: "13", supply: "14", gpio: "1", usb: "USB", breadboard: "bcde",
    pins: { 1: 0, 2: 1, 3: 2, 4: 21, 5: 22, 6: 23, 7: 16, 8: 17, 9: 19, 10: 20, 11: 18, 12: "3V3", 13: "GND", 14: "5V" },
  },
  esp32c6devkitlipo: {
    count: 22, rows: [11, 11], ground: "EXT2.2", supply: "EXT1.1", gpio: "EXT1.3", usb: "USB-UART1", breadboard: "b",
    pins: { "EXT1.1": "5V", "EXT1.2": "RST", "EXT1.3": 0, "EXT1.4": 1, "EXT1.5": 2, "EXT1.6": 3, "EXT1.7": 4, "EXT1.8": 5, "EXT1.9": 6, "EXT1.10": 7, "EXT1.11": 8,
      "EXT2.1": "3V3", "EXT2.2": "GND", "EXT2.3": 9, "EXT2.4": 14, "EXT2.5": 15, "EXT2.6": 18, "EXT2.7": 19, "EXT2.8": 20, "EXT2.9": 21, "EXT2.10": 22, "EXT2.11": 23 },
  },
  esp32s3firebeetle: {
    count: 32, rows: [18, 14], ground: "P4.15", supply: "P3.1", gpio: "P3.6", usb: "USB", breadboard: "b",
    pins: { "P4.18": "RST", "P4.17": "3V3", "P4.16": "NC", "P4.15": "GND", "P4.14": "NC", "P4.13": 17, "P4.12": 15, "P4.11": 16, "P4.10": 2, "P4.9": 1, "P4.8": 0, "P4.7": 9, "P4.6": 18, "P4.5": 7, "P4.4": 38, "P4.3": 3, "P4.2": 43, "P4.1": 44, "P3.1": "VCC", "P3.2": 20, "P3.3": 19, "P3.4": 47, "P3.5": 11, "P3.6": 10, "P3.7": 8, "P3.8": 6, "P3.9": 5, "P3.10": 4, "P3.11": 21, "P3.12": 12, "P3.13": 13, "P3.14": 14 },
  },
  esp32s3xiao: {
    count: 14, rows: [7, 7], ground: "13", supply: "14", gpio: "1", usb: "USB", breadboard: "bcde",
    pins: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 43, 8: 44, 9: 7, 10: 8, 11: 9, 12: "3V3", 13: "GND", 14: "5V" },
  },
};
// The same circuit board without headers.
boards.rp2350wBare = boards.rp2350w;
const rig = (parts, links = [], extra = {}) =>
  checked({
    ...emptyState(), kind: "walkthrough",
    devices: Object.entries(parts).map(([id, x], i) => ({ id, x: i * 1200, y: 0, ...(typeof x === "string" ? { type: x } : x) })),
    wires: links.map(([from, to], i) => ({ id: "w" + i, kind: "circuit", from, to, color: "#ffffff" })),
    ...extra,
  });
const codes = (d) => electrical(d).findings.map((f) => f.code);
const seats = (x, b) => model(b).pins.map((p) => [p.id, seatAt(x, b, p.id)]).filter(([, s]) => s);

test("Controller boards bring out the pins of their makers", () => {
  for (const [type, { pins, count }] of Object.entries(boards)) {
    const header = model({ id: "u", type }).pins.filter((p) => p.contact === "pad");
    assert.equal(header.length, count, type);
    assert.deepEqual(header.map((p) => p.id).sort(), Object.keys(pins).sort(), type);
    for (const p of header) {
      const want = pins[p.id];
      if (typeof want === "number") assert.match(p.signal, new RegExp("^GPIO" + want + " · 3\\.3 V "), type + " " + p.id);
      else if (["GND", "3V3", "5V", "VIN", "RST"].includes(want)) assert.equal(p.group, want, type + " " + p.id);
      else assert.ok(!p.signal.startsWith("GPIO"), type + " " + p.id);
    }
  }
  // Only these boards and the first one are finished controllers.
  assert.deepEqual(registry.filter((p) => isDevBoard(p.type)).map((p) => p.type).sort(), ["esp", ...Object.keys(boards)].sort());
});

test("Controller boards seat across the gap of a breadboard and leave a hole beside each pin", () => {
  for (const [type, { breadboard, count }] of Object.entries(boards)) {
    const board = { id: "b", type: "bb830", x: 0, y: 0 };
    const x = { id: "u", type, x: 0, y: 0, rotation: 90 };
    const { rows } = partOf(type).mount.across;
    const good = seats(x, board).filter(([, s]) => [...contacts(s, board).values()].every((k) => rows.test(k.slice(2))));
    assert.ok(good.length, type);
    assert.deepEqual([...new Set(good.map(([hole]) => hole[0]))].sort().join(""), breadboard, type);
    for (const [, s] of good) {
      const d = checked({ ...emptyState(), devices: [board, s] });
      const { mounts, net } = analyze(d);
      assert.equal(mounts.size, count);
      // Opposite rows stay apart.
      assert.notEqual(net("u:" + model({ id: "u", type }).pins[0].id), net("u:" + boards[type].ground), type);
    }
  }
});

test("Controller boards fit soldered boards, directly and in female headers", () => {
  for (const [type, { count, rows }] of Object.entries(boards)) {
    for (const base of [{ type: "perfboard", outline: [100, 80], holes: [36, 28] }, { type: "permaProtoFull" }]) {
      if (!partOf(base.type)) continue;
      const board = { id: "b", x: 0, y: 0, ...base };
      const fit = [0, 90].flatMap((rotation) => seats({ id: "u", type, x: 0, y: 0, rotation }, board));
      assert.ok(fit.length, type + " on " + base.type);
      const seated = { ...fit[0][1], socketed: true };
      const d = checked({ ...emptyState(), devices: [board, seated] });
      assert.equal(analyze(d).mounts.size, count);
      const strips = partList(d, "en").filter((r) => /Female header/.test(JSON.stringify(r))).flatMap((r) => JSON.stringify(r).match(/\d+ contacts/g));
      assert.deepEqual([...new Set(strips)].sort(), [...new Set(rows.map((n) => n + " contacts"))].sort(), type);
    }
    // Separate strips of the same length exist too.
    for (const ways of rows) {
      const strip = checked({ ...emptyState(), devices: [{ id: "J", type: "socketStrip", x: 0, y: 0, ways }] }).devices[0];
      assert.equal(footprint(strip).length, ways);
    }
  }
});

test("A USB plug and an overhanging antenna cover holes of a controller board", () => {
  for (const [type, { usb }] of Object.entries(boards)) {
    const board = { id: "b", type: "bb830", x: 0, y: 0 };
    const all = seats({ id: "u", type, x: 0, y: 0, rotation: 90 }, board);
    const x = all[Math.floor(all.length / 2)][1];
    const count = (wires, reason) => [...espObstructions([board, x], wires)].filter(([, r]) => r === reason).length;
    const cable = [{ id: "w", kind: "circuit", from: "c:USB", to: "u:" + usb, color: "#ffffff" }];
    assert.equal(count([], "usb"), 0, type);
    assert.ok(count(cable, "usb"), type);
    assert.equal(count([], "antenna") > 0, type === "esp32c6devkitlipo", type);
  }
  // Each port of a board with two covers its own holes.
  const shade = partOf("esp32c6devkitlipo").shade;
  assert.equal(shade(120, 300, ["USB-UART1"]), "usb");
  assert.equal(shade(40, 300, ["USB-UART1"]), undefined);
});

test("Rules of the first controller board hold for the others", () => {
  for (const [type, { ground, supply, gpio, usb }] of Object.entries(boards)) {
    const u = { u: type }, cable = { c: { type: type.startsWith("rp2350w") ? "usb" : "usbCCable", usbPower: "on" } }, on = { power: "on" };
    const plug = ["c:USB", "u:" + usb];
    assert.ok(!codes(rig({ ...u, ...cable }, [plug], on)).some((c) => ["esp-inputs", "esp-second-supply", "usb-plug"].includes(c)), type);
    assert.ok(codes(rig({ ...u, ...cable, d: "dc5" }, [plug, ["d:+", "u:" + supply]], on)).includes("esp-inputs"), type);
    assert.ok(codes(rig({ ...u, ...cable, t: "tps63070" }, [plug, ["t:OUT", "u:" + supply]], on)).includes("esp-second-supply"), type);
    assert.ok(codes(rig({ ...u, c: "usb3" }, [["c:MicroB3", "u:" + usb]])).includes("usb-plug"), type);
    assert.ok(codes(rig({ ...u, d: "dc5" }, [["d:+", "u:" + gpio], ["d:-", "u:" + ground]], on)).includes("gpio-overvoltage"), type);
    // A pin or rail of the board must not feed a pump.
    assert.ok(codes(rig({ ...u, p: "dfr0457" }, [["u:" + supply, "p:VIN"]])).includes("pump-path"), type);
  }
  const low = (type, pin, ground) => codes(rig({ u: type, R: { type: "resistor", ohms: 10000 } }, [["u:" + pin, "R:1"], ["R:2", "u:" + ground]]));
  assert.ok(low("esp32c6firebeetle", "P2.16", "P1.3").includes("strap-low"));
  assert.ok(low("esp32c6devkitlipo", "EXT2.3", "EXT2.2").includes("strap-low"));
  // GPIO2 and GPIO8 select the boot mode on some ESP chips, not here.
  assert.ok(!low("esp32c6devkitlipo", "EXT1.5", "EXT2.2").includes("strap-low"));
  assert.ok(!low("rp2350w", "11", "3").includes("strap-low"));
  // GPIO8 low blocks only the download mode of the ESP32-C6, GPIO9 the start.
  const text = (pin, ground) => electrical(rig({ u: "esp32c6devkitlipo", R: { type: "resistor", ohms: 10000 } }, [["u:" + pin, "R:1"], ["R:2", "u:" + ground]])).findings.find((f) => f.code === "strap-low").message;
  assert.match(text("EXT1.11", "EXT2.2"), /download mode is blocked/);
  assert.match(text("EXT2.3", "EXT2.2"), /may not start/);
});

test("A GPIO on two header pins is not a conflict with itself", () => {
  const joined = (a, b) => codes(rig({ u: "esp32c6firebeetle" }, [["u:" + a, "u:" + b]])).includes("gpio-joined");
  assert.ok(!joined("P1.4", "P2.9"));
  assert.ok(joined("P1.4", "P2.10"));
});

test("A USB cable fits only a port of its own form", () => {
  const ports = [["esp", "USB", "Micro-B"], ["rp2350w", "USB", "Micro-B"], ["rp2350wBare", "USB", "Micro-B"], ["esp32c6firebeetle", "USB", "USB-C"], ["esp32c6xiao", "USB", "USB-C"], ["esp32c6devkitlipo", "USB-UART1", "USB-C"], ["esp32c6devkitlipo", "USB-JTAG1", "USB-C"]];
  const plugs = [["usb", "USB", "Micro-B"], ["usbCCable", "USB", "USB-C"], ["usbCToC", "USB", "USB-C"], ["usb3", "MicroB3", "wide"], ["usb3", "A", "USB-A"], ["usbExtension", "A", "USB-A"]];
  for (const [type, port, takes] of ports)
    for (const [cable, end, form] of plugs)
      for (const flip of [false, true]) {
        const link = ["c:" + end, "u:" + port];
        const found = electrical(rig({ u: type, c: cable }, [flip ? link.reverse() : link])).findings.filter((f) => f.code === "usb-plug");
        assert.equal(found.length, takes === form ? 0 : 1, [type, port, cable, end].join(" "));
        if (found.length) assert.equal(found[0].severity, "error");
      }
  // The power state is a field of both host cables and of nothing else.
  assert.equal(rig({ c: { type: "usbCCable", usbPower: "off" } }).devices[0].usbPower, "off");
  assert.throws(() => rig({ c: { type: "usb3", usbPower: "off" } }));
  assert.ok(codes(rig({ c: { type: "usbCCable", usbPower: "on" } })).includes("usb-power-state"));
});

const formOf = (type, id, more) => model({ id: "u", type, ...more }).pins.find((p) => p.id === id).form;
test("Connectors carry the contacts of the maker and their mechanical form", () => {
  const signals = (type, prefix, n) => Array.from({ length: n }, (_, i) => {
    const p = model({ id: "u", type }).pins.find((p) => p.id === prefix + (i + 1));
    return p.signal.match(/^GPIO(\d+)/)?.[1] ?? p.label;
  });
  // GDI of the FireBeetle, schematic P3 from contact 1. UEXT of the Olimex board.
  assert.deepEqual(signals("esp32c6firebeetle", "P3.", 18), ["X2", "X1", "BUSY", "7", "19", "20", "6", "FCS", "18", "1", "14", "8", "21", "22", "23", "GND", "15", "VCC"]);
  assert.deepEqual(signals("esp32c6devkitlipo", "UEXT1.", 10), ["3.3V", "GND", "5", "4", "7", "6", "14", "1", "0", "8"]);
  for (const [type, id, form] of [
    ["rp2350w", "1", "header"], ["rp2350w", "SWDIO", "JST-SH"], ["esp32c6firebeetle", "P3.4", "FPC"], ["esp32c6firebeetle", "P4.1", "JST-2.0"], ["esp32c6firebeetle", "P1.1", "hole"],
    ["esp32c6xiao", "1", "hole"], ["esp32c6xiao", "BAT+", "pad"], ["esp32c6xiao", "B.MTMS", "pad"], ["esp32c6devkitlipo", "UEXT1.3", "boxed"], ["esp32c6devkitlipo", "BAT1.1", "JST-2.0"], ["esp32c6devkitlipo", "EXT1.3", "header"],
  ]) assert.equal(formOf(type, id), form, type + " " + id);
  assert.equal(formOf("esp32c6xiao", "1", { headers: true }), "header");
  assert.equal(formOf("esp32c6xiao", "BAT+", { headers: true }), "pad");
  // Pads of the XIAO that are on no header.
  const pads = Object.fromEntries(model({ id: "u", type: "esp32c6xiao" }).pins.filter((p) => p.id.startsWith("B.")).map((p) => [p.label, p.signal.match(/^GPIO\d+/)?.[0]]));
  assert.deepEqual(pads, { MTDI: "GPIO5", MTDO: "GPIO7", EN: undefined, GND: undefined, MTMS: "GPIO4", MTCK: "GPIO6", BOOT: "GPIO9", "3V3": undefined });
  // Headers are recorded only where the maker leaves them out.
  assert.throws(() => rig({ u: { type: "rp2350w", headers: true } }));
  assert.throws(() => rig({ u: { type: "esp32c6xiao", usbData: "data" } }));
});

test("A wire end has to fit the form of the contact", () => {
  const wire = (type, pin, toConnector, more = {}) => {
    const d = rig({ u: { type, ...more }, R: "resistor" }, [["R:1", "u:" + pin]]);
    if (toConnector) d.wires[0].toConnector = toConnector;
    return codes(checked(d)).filter((c) => ["connector-gender", "connector-fit"].includes(c)).join();
  };
  for (const [type, pin] of [["rp2350w", "SWCLK"], ["esp32c6firebeetle", "P3.5"], ["esp32c6firebeetle", "P4.1"], ["esp32c6xiao", "BAT+"], ["esp32c6xiao", "1"], ["esp32c6devkitlipo", "BAT1.1"]]) {
    assert.equal(wire(type, pin), "connector-fit", type + " " + pin);
    for (const plug of ["pin", "socket"]) assert.equal(wire(type, pin, plug), "connector-gender", [type, pin, plug].join(" "));
  }
  for (const [type, pin, more] of [["rp2350w", "1"], ["esp32c6xiao", "1", { headers: true }], ["esp32c6devkitlipo", "UEXT1.3"], ["esp32c6devkitlipo", "EXT1.3"]]) {
    assert.equal(wire(type, pin, undefined, more), "");
    assert.equal(wire(type, pin, "socket", more), "");
    assert.equal(wire(type, pin, "pin", more), "connector-gender");
  }
});

test("Supply contacts keep the direction their maker states", () => {
  const load = { i: "ina260" }, odd = (parts, links) => codes(rig({ ...load, ...parts }, links)).filter((c) => c === "supply-direction").length;
  assert.equal(odd({ u: "esp32c6firebeetle" }, [["u:P1.1", "i:VCC"]]), 1);
  assert.equal(odd({ u: "esp32c6firebeetle", d: "dc5" }, [["u:P1.1", "i:VCC"], ["d:+", "u:P1.1"]]), 0);
  assert.equal(odd({ u: "esp32c6firebeetle", s: "solar" }, [["s:+", "u:P1.1"]]), 0);
  assert.equal(odd({ u: "esp32c6devkitlipo", d: "dc5" }, [["d:+", "u:EXT2.1"]]), 1);
  // On battery power 5 V is missing. With a USB cable it is there.
  for (const [type, five, battery, usb] of [["esp32c6xiao", "14", "BAT+", "USB"], ["esp32c6devkitlipo", "EXT1.1", "BAT1.1", "USB-JTAG1"]]) {
    const cell = { b: "terminalBlock" }, links = [["u:" + five, "i:VCC"], ["b:1a", "u:" + battery]];
    // A bare terminal is no part of the circuit, so a second meter board stands for the cell.
    assert.equal(odd({ u: type, ...cell, c: "ina260" }, [...links, ["c:VIN+", "b:1b"]]), 1, type);
    assert.equal(odd({ u: type, ...cell, c: "ina260", k: "usbCCable" }, [...links, ["c:VIN+", "b:1b"], ["k:USB", "u:" + usb]]), 0, type);
  }
});

test("Loose headers and antenna space are checked on every board they are seated on", () => {
  const plate = { id: "b", type: "perfboard", x: 0, y: 0, outline: [100, 80], holes: [36, 28] };
  const seat = (type, more = {}) => ({ ...seats({ id: "u", type, x: 0, y: 0, rotation: 0 }, plate)[0][1], ...more });
  const has = (devices, code) => codes(checked({ ...emptyState(), devices })).includes(code);
  for (const type of ["esp32c6xiao", "esp32c6firebeetle", "rp2350wBare"]) {
    // Soldered straight in, the board needs no female header, and no headers either.
    assert.ok(!has([plate, seat(type)], "headers-missing"), type);
    assert.ok(has([plate, seat(type, { socketed: true })], "headers-missing"), type);
    assert.ok(!has([plate, seat(type, { socketed: true, headers: true })], "headers-missing"), type);
  }
  assert.ok(!has([plate, seat("rp2350w", { socketed: true })], "headers-missing"));
});

test("Both versions of the Pico 2 W share one circuit and differ only in headers and debug contacts", () => {
  const [wh, bare] = ["rp2350w", "rp2350wBare"].map((type) => model({ id: "u", type }));
  const circuit = (m) => m.pins.map(({ x, y, form, ...p }) => p);
  assert.deepEqual(circuit(wh), circuit(bare));
  assert.deepEqual([wh.w, wh.h], [bare.w, bare.h]);
  const pads = (m) => m.pins.filter((p) => p.contact === "pad");
  assert.deepEqual(pads(wh).map((p) => [p.id, p.x, p.y]), pads(bare).map((p) => [p.id, p.x, p.y]));
  assert.ok(pads(wh).every((p) => p.form === "header") && pads(bare).every((p) => p.form === "hole"));
  // Soldering the long headers leaves the debug holes empty.
  const fitted = model({ id: "u", type: "rp2350wBare", headers: true });
  assert.ok(pads(fitted).every((p) => p.form === "header"));
  for (const id of ["SWCLK", "SWGND", "SWDIO"]) assert.deepEqual([wh, bare, fitted].map((m) => m.pins.find((p) => p.id === id).form), ["JST-SH", "hole", "hole"]);
  // Datasheet, figure 3, in mm from the upper left corner. 16 units are 2.54 mm.
  const mm = (m, id) => { const p = m.pins.find((p) => p.id === id); return [p.x, p.y].map((n) => (n * 2.54) / 16); };
  const near = (m, id, x, y) => mm(m, id).forEach((n, i) => assert.ok(Math.abs(n - [x, y][i]) < 0.1, m.name + " " + id + " " + mm(m, id)));
  for (const m of [wh, bare]) { near(m, "1", 1.61, 1.37); near(m, "20", 1.61, 49.63); near(m, "21", 19.39, 49.63); near(m, "40", 19.39, 1.37); }
  near(bare, "SWGND", 21 - 7.376, 51 - 19.8);
});

test("A Pico 2 WH snaps to the numbered holes of a breadboard in both directions", () => {
  const board = { id: "b", type: "bb830", x: 0, y: 0 };
  const holes = (rotation, first) => {
    const s = seatAt({ id: "u", type: "rp2350w", x: 0, y: 0, rotation }, board, first);
    const d = checked({ ...emptyState(), devices: [board, s] });
    const { mounts, findings } = analyze(d);
    assert.deepEqual(findings.filter((f) => f.severity === "error"), []);
    return (pin) => mounts.get("u:" + pin).slice(2);
  };
  // USB to the right, seen from above: pin 1 is the upper right one.
  const right = holes(90, "c30");
  for (let n = 0; n < 20; n++) assert.deepEqual([right(1 + n), right(40 - n)], ["c" + (30 - n), "h" + (30 - n)]);
  // USB to the left: pin 1 is the lower left one.
  const left = holes(270, "h30");
  for (let n = 0; n < 20; n++) assert.deepEqual([left(1 + n), left(40 - n)], ["h" + (30 + n), "c" + (30 + n)]);
  // Upright, the pins of one row would share strips.
  assert.equal(seats({ id: "u", type: "rp2350w", x: 0, y: 0, rotation: 0 }, board).length, 0);
});
