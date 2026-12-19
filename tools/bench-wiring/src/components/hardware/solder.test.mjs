import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checked, devices as api } from "../../../schema.mjs";
import { emptyState } from "../../current.ts";
import { compare } from "../../compare.ts";
import { electrical } from "../../electrical.ts";
import { contacts, footprint, place, position } from "../../layout.ts";
import { wiringKey } from "../../measurements.ts";
import { analyze, model } from "../../model.ts";
import { intendedNets, netReport, openWork, solderProposal } from "../../solderPlan.ts";
import { offGrid, seatAt, sideX, unsoldered } from "../../solder.ts";
import { checklist, checklistText, partList, partsCsv } from "../../workshop.ts";
import { partOf, registry, typesWith } from "./registry.ts";

const read = (name) => JSON.parse(readFileSync("fixtures/" + name + ".json"));
const draft = (devices, links = [], more = {}) => checked({
  ...emptyState(), kind: "walkthrough", devices,
  wires: links.map(([from, to, x], i) => ({ id: "w" + i, kind: "circuit", from, to, color: "#ffffff", ...x })), ...more,
});
const board = (more = {}) => ({ id: "B", type: "perfboard", x: 0, y: 0, ...more });
const at = (...holes) => holes.map((hole) => ({ hole }));
const codes = (d) => electrical(d).findings.map((f) => f.code);
const seat = (x, b, hole) => {
  const next = seatAt({ x: 0, y: 0, ...x }, b, hole);
  assert.ok(next, x.type + " at " + hole);
  return next;
};
const resistor = (a, b) => ({ id: "R", type: "resistor", x: 0, y: 0, ohms: 1000, mount: "B", leadHoles: [a, b] });

test("Perma-Proto holes and copper equal the board files of the maker", () => {
  const source = JSON.parse(readFileSync("src/components/hardware/shared/perma-proto-holes.json"));
  for (const type of ["permaProtoHalf", "permaProtoFull"]) {
    const m = model({ type });
    const name = ([x, y]) => [Math.round(x * 100), Math.round(y * 100)].join();
    // Local units to mm from the centre, y up as in the board file.
    const mine = new Map(m.pins.map((p) => [name([((p.x - m.w / 2) * 2.54) / 16, ((m.h / 2 - p.y) * 2.54) / 16]), p]));
    assert.equal(mine.size, m.pins.length);
    assert.equal(source[type].flat().length, m.pins.length);
    const groups = source[type].map((net) => new Set(net.map((v) => mine.get(name(v)).group)));
    assert.ok(groups.every((g) => g.size === 1), type + " joins holes of different nets");
    assert.equal(new Set(groups.map((g) => [...g][0])).size, source[type].length, type + " merges nets");
  }
  // Print: J above A, and minus before plus in both pairs from top to bottom.
  const y = (id) => model({ type: "permaProtoHalf" }).pins.find((p) => p.id === id).y;
  assert.ok(y("T-1") < y("T+1") && y("T+1") < y("j1") && y("j1") < y("a1") && y("a1") < y("B-1") && y("B-1") < y("B+1"));
  assert.deepEqual([model({ type: "permaProtoHalf" }).size.mm, model({ type: "permaProtoFull" }).size.mm], [[81.28, 50.8], [157.48, 50.8]]);
});
test("Perfboards take a size and the hole count of the real board", () => {
  const grid = (x) => { const m = model(board(x)); return [m.pins.length, m.pins[0].id, m.pins.at(-1).id]; };
  // BusBoard PAD1 fills its size, PAD3U has one row less than would fit.
  assert.deepEqual(grid({}), [589, "A1", "S31"]);
  assert.deepEqual(grid({ outline: [160, 100], holes: [62, 38] }), [2356, "A1", "AL62"]);
  for (const x of [{}, { outline: [160, 100], holes: [62, 38] }, { outline: [33.3, 47.1] }]) {
    const { w, h, pins } = model(board(x));
    assert.ok(pins.every((p) => Number.isInteger(p.x) && Number.isInteger(p.y) && p.group === undefined));
    assert.equal(pins[1].x - pins[0].x, 16);
    assert.equal(pins[0].x, w - pins.at(-1).x);
    assert.equal(pins[0].y, h - pins.at(-1).y);
  }
  for (const bad of [{ outline: [5, 50] }, { outline: [80, 201] }, { holes: [32, 19] }, { holes: [0, 1] }, { holes: [3.5, 2] }, { outline: [200, 200] }])
    assert.throws(() => draft([board(bad)]), JSON.stringify(bad));
  assert.throws(() => draft([{ id: "P", type: "permaProtoHalf", x: 0, y: 0, outline: [50, 50] }]));
});
test("Neighbouring perfboard holes stay apart until something joins them", () => {
  const net = (joints, links) => analyze(draft([board({ joints })], links)).net;
  const apart = net(at("A1", "A2", "B1"), []);
  assert.equal(new Set(["A1", "A2", "B1"].map((h) => apart("B:" + h))).size, 3);
  const link = [["B:A1", "B:C5"]];
  assert.notEqual(net([], link)("B:A1"), net([], link)("B:C5"));
  assert.notEqual(net(at("A1"), link)("B:A1"), net(at("A1"), link)("B:C5"));
  const done = net(at("A1", "C5"), link);
  assert.equal(done("B:A1"), done("B:C5"));
  // The wire runs over B3, and B3 is not part of it.
  assert.notEqual(done("B:A1"), done("B:B3"));
  const bridge = net([], [["B:A1", "B:A2", { link: "bridge", side: "bottom" }]]);
  assert.equal(bridge("B:A1"), bridge("B:A2"));
  // A step sees the same rule.
  assert.equal(analyze(draft([board()], [["B:A1", "B:A2", { link: "bridge" }]])).warnings.length, 0);
});
test("A lead joins the copper only where it is soldered", () => {
  const part = (joints) => draft([board({ joints }), resistor("C3", "C8")], []);
  const net = (d) => analyze(d).net;
  assert.notEqual(net(part([]))("R:1"), net(part([]))("B:C3"));
  const half = net(part(at("C3")));
  assert.equal(half("R:1"), half("B:C3"));
  assert.notEqual(half("R:2"), half("B:C8"));
  const missing = electrical(part(at("C3"))).findings.find((f) => f.code === "joint-missing");
  assert.match(missing.message, /^R · C8 · Not soldered/);
  assert.ok(!codes(part(at("C3", "C8"))).includes("joint-missing"));
  // On a Perma-Proto the joint connects the whole strip, not the next column.
  const perma = analyze(draft([{ id: "B", type: "permaProtoHalf", x: 0, y: 0, joints: at("a3", "a8") }, resistor("a3", "a8")])).net;
  assert.equal(perma("R:1"), perma("B:e3"));
  assert.notEqual(perma("R:1"), perma("B:f3"));
  assert.notEqual(perma("R:1"), perma("B:a4"));
  assert.equal(perma("B:T+1"), perma("B:T+30"));
  assert.notEqual(perma("B:T+1"), perma("B:B+1"));
});
test("Evidence of joints follows the rules of wires", () => {
  const joined = (kind, evidence) => {
    const d = { ...draft([board({ joints: [{ hole: "C3", ...(evidence && { evidence }) }, { hole: "C8" }] }), resistor("C3", "C8")]), kind };
    const { net } = analyze(d);
    return net("R:1") === net("B:C3");
  };
  assert.deepEqual(["verified", undefined, "observed", "unverified"].map((e) => joined("walkthrough", e)), [true, true, false, false]);
  assert.deepEqual(["verified", undefined, "observed", "unverified"].map((e) => joined("current-state", e)), [true, false, false, false]);
  for (const joints of [at("Z99"), at("C3", "C3"), [{ hole: "C3", evidence: "sure" }], ["C3"]]) assert.throws(() => draft([board({ joints })]));
  assert.throws(() => draft([{ id: "b", type: "bb830", x: 0, y: 0, joints: at("a1") }]));
});
test("The solder side mirrors columns and nothing else", () => {
  for (const x of [board(), board({ outline: [33.3, 47.1] }), { id: "B", type: "permaProtoHalf", x: 0, y: 0 }]) {
    const { w, pins } = model(x);
    const row = pins.filter((p) => p.y === pins[0].y);
    const seen = row.map((p) => sideX(w, p.x, true));
    assert.deepEqual(seen, row.map((p) => p.x).reverse());
    for (const p of pins) {
      assert.equal(sideX(w, sideX(w, p.x, true), true), p.x);
      assert.equal(sideX(w, p.x, false), p.x);
    }
  }
});
test("Parts sit on soldered boards and keep to the hole pitch", () => {
  const perma = { id: "B", type: "permaProtoHalf", x: 40, y: 30 };
  for (const b of [perma, board({ outline: [100, 60] }), { ...perma, rotation: 90 }]) {
    const esp = seat({ id: "U", type: "esp", rotation: (270 + (b.rotation || 0)) % 360 }, b, b.type === "perfboard" ? "L3" : "b3");
    const holes = [...contacts(esp, b).values()];
    assert.equal(new Set(holes).size, 30);
    assert.equal(draft([b, esp]).devices[1].mount, "B");
  }
  for (const [type, n] of [["pinHeader", 4], ["socketStrip", 4], ["terminal508", 2], ["post", 1], ["diode", 2]])
    assert.equal(contacts(seat({ id: "J", type }, board(), "E5"), board()).size, n, type);
  const terminal = [...contacts(seat({ id: "J", type: "terminal508" }, board(), "E5"), board()).values()];
  assert.deepEqual(terminal, ["B:E5", "B:E7"]);
  // 3.5 mm does not fit, is refused, and is named when it lies on the board.
  const narrow = { id: "J", type: "terminal350", x: 100, y: 100 };
  assert.ok(offGrid(narrow) && !offGrid({ ...narrow, type: "terminal508" }));
  assert.equal(seatAt(narrow, board(), "E5"), undefined);
  assert.ok(codes(draft([board(), narrow])).includes("pin-spacing"));
  assert.ok(!codes(draft([board(), { ...narrow, type: "terminal508" }])).includes("pin-spacing"));
  assert.throws(() => draft([{ id: "b", type: "bb830", x: 0, y: 0 }, { id: "J", type: "terminal508", x: 0, y: 0, mount: "b" }]));
  // Moving and turning the board carries the parts and leaves them in their holes.
  const d = draft([perma, seat({ id: "J", type: "pinHeader" }, perma, "c4")]);
  for (const next of [{ ...perma, x: 333, y: -70 }, { ...perma, rotation: 90 }]) {
    const moved = place(d, next);
    assert.deepEqual([...contacts(moved.devices[1], moved.devices[0]).values()], ["B:c4", "B:c5", "B:c6", "B:c7"]);
  }
});
test("Checks name shorts, double holes, far bridges and bare crossings", () => {
  const intent = { requiredNets: [["B:A1", "B:A5"], ["B:C1", "B:C5"]] };
  const links = [["B:A1", "B:A5"], ["B:C1", "B:C5"]];
  const joints = at("A1", "A5", "C1", "C5", "A3", "B3", "C3");
  const good = draft([board({ joints })], links, intent);
  for (const code of ["solder-short", "required-net-open", "hole-conflict", "bare-contact", "bridge-gap"]) assert.ok(!codes(good).includes(code), code);
  const short = draft([board({ joints })], [...links, ["B:A1", "B:C1", { side: "bottom" }]], intent);
  const found = electrical(short).findings.find((f) => f.code === "solder-short");
  assert.equal(found.severity, "error");
  assert.ok(codes(draft([board({ joints: at("A1") })], links, intent)).includes("required-net-open"));
  // Two leads in one hole conflict. A wire on the solder side only shares the pad.
  const twice = (more) => codes(draft([board({ joints: at("C3", "C8", "F3") }), resistor("C3", "C8")], [["B:C3", "B:F3", more]]));
  assert.ok(twice({}).includes("hole-conflict"));
  assert.ok(!twice({ side: "bottom" }).includes("hole-conflict"));
  assert.ok(codes(draft([board()], [["B:A1", "B:A3", { link: "bridge" }]])).includes("bridge-gap"));
  assert.ok(codes(draft([board()], [["B:A1", "B:B2", { link: "bridge" }]])).includes("bridge-gap"));
  // A bare wire over a used pad is a risk, an insulated one or an empty pad is not.
  const over = (link, extra) => codes(draft([board({ joints: at("A1", "A5", ...extra) })], [["B:A1", "B:A5", { link, side: "bottom" }]])).includes("bare-contact");
  assert.deepEqual([over("bare", ["A3"]), over("bare", []), over("insulated", ["A3"])], [true, false, false]);
  const cross = (side) => codes(draft([board({ joints: at("A1", "E5", "A5", "E1") })], [["B:A1", "B:E5", { link: "bare", side: "bottom" }], ["B:A5", "B:E1", { link: "bare", side }]])).includes("bare-contact");
  assert.deepEqual([cross("bottom"), cross("top")], [true, false]);
  // On a Perma-Proto even an unused strip is copper.
  assert.ok(codes(draft([{ id: "B", type: "permaProtoHalf", x: 0, y: 0, joints: at("a1", "a4") }], [["B:a1", "B:a4", { link: "bare" }]])).includes("bare-contact"));
  // Dupont ends do not solder.
  assert.ok(codes(draft([board({ joints: at("A1", "A5") })], [["B:A1", "B:A5", { fromConnector: "pin" }]])).includes("connector-gender"));
});
test("Side and kind belong to wires between two holes of one board", () => {
  const two = [board(), { ...board(), id: "C", x: 900 }, { id: "b", type: "bb830", x: 0, y: 900 }];
  for (const [from, to] of [["B:A1", "C:A1"], ["b:a1", "b:a2"], ["B:A1", "b:a1"]])
    for (const more of [{ side: "bottom" }, { link: "bare" }]) assert.throws(() => draft(two, [[from, to, more]]), from + to);
  assert.throws(() => draft(two, [["B:A1", "B:A2", { side: "left" }]]));
  // Changes of joints and of the kind of a link are changes of the wiring.
  const a = draft([board({ joints: at("A1", "A2") })], [["B:A1", "B:A2"]]);
  const b = draft([board({ joints: at("A1") })], [["B:A1", "B:A2", { side: "bottom", link: "bare" }]]);
  assert.deepEqual(compare(a, b).changes.map((c) => [c.kind, c.change]), [["device", "settings"], ["wire", "settings"]]);
  assert.deepEqual(compare(a, structuredClone(a)).changes, []);
  assert.notEqual(wiringKey(a), wiringKey({ ...a, devices: b.devices }));
});
test("A proposal keeps the nets and decides nothing", () => {
  const source = read("gravity-cable");
  const copy = structuredClone(source);
  for (const board of [{ type: "permaProtoHalf" }, { type: "perfboard", outline: [100, 60] }]) {
    const p = checked(solderProposal(source, board, undefined, "gravity-cable"));
    assert.deepEqual(source, copy);
    assert.deepEqual([p.derivedFrom, p.kind, p.steps.length], ["gravity-cable", "walkthrough", 0]);
    assert.ok(!p.devices.some((x) => ["bb830", "post", "loose"].includes(x.type)));
    assert.ok(p.devices.every((x) => !x.joints && x.evidence === undefined));
    assert.equal(p.devices.find((x) => x.type === "esp").mount, undefined);
    // Every intended net is asked for and open, because nothing was routed.
    const work = openWork(p);
    assert.deepEqual([work.unplaced, work.openNets, work.nets.length, work.joined], [["esp"], 4, 4, []]);
    assert.equal(codes(p).filter((c) => c === "required-net-open").length, 8);
    const nets = (d) => intendedNets(d).map((n) => n.filter((k) => !k.startsWith("esp")).sort().join()).sort();
    assert.deepEqual(netReport(p, source).nets.map((n) => n.contacts.filter((k) => !k.startsWith("esp")).sort().join()).sort(), nets(source));
  }
  assert.throws(() => solderProposal(source, { type: "bb830" }));
  assert.throws(() => solderProposal({ ...source, devices: source.devices.filter((x) => x.type === "bb830"), wires: [] }, { type: "perfboard" }));
});
test("Comparison tells open, planned, verified and wrong nets apart", () => {
  const source = read("gravity-cable"), plan = checked(read("soldered-gravity"));
  const states = (d, o = source) => { const r = netReport(d, o); return [r.nets.map((n) => n.state).join(), r.joined.length]; };
  assert.deepEqual(states(plan), ["drawn,drawn,drawn,drawn", 0]);
  assert.deepEqual(states(plan, undefined), ["drawn,drawn,drawn,drawn", 0]);
  const change = (f) => { const d = structuredClone(plan); f(d.devices.find((x) => x.id === "PB1"), d); return d; };
  assert.match(states(change((b) => (b.joints = b.joints.filter((j) => j.hole !== "a3"))))[0], /open/);
  assert.equal(states(change((b, d) => d.wires.push({ id: "x", kind: "circuit", color: "#ffffff", from: "PB1:c25", to: "PB1:c26", link: "bridge" })))[1], 1);
  const proven = change((b, d) => { for (const x of [...b.joints, ...d.wires, d.devices.find((x) => x.id === "cable")]) x.evidence = "verified"; });
  assert.deepEqual(states(proven), ["verified,verified,verified,verified", 0]);
  assert.match(netReport({ ...plan, devices: plan.devices.filter((x) => x.id !== "cable"), wires: plan.wires.filter((w) => !w.from.startsWith("cable")) }, source).nets[0].missing.join(), /cable/);
  // Swapped T and R are two open nets and two wrong joins.
  const swapped = change((b, d) => { const [a, c] = ["rx", "tx"].map((id) => d.wires.find((w) => w.id === id)); [a.to, c.to] = [c.to, a.to]; });
  assert.deepEqual([netReport(swapped, source).nets.filter((n) => n.state === "open").length, netReport(swapped, source).joined.length], [2, 2]);
});
test("Workshop papers name every part, link and test", () => {
  const plan = checked(read("soldered-gravity"));
  for (const lang of ["en", "ru", "de", "es"]) {
    const rows = partList(plan, lang), text = checklistText(plan, lang), csv = partsCsv(plan, lang);
    assert.ok(rows.some((r) => r.ids.includes("PB1") && r.value === "81.28 × 50.8 mm"));
    const headers = rows.find((r) => r.count === 2 && r.ids.every((id) => id === "esp"));
    assert.match(headers.value, /15/);
    for (const id of ["plus", "ground", "rx", "tx", "J1", "esp"]) assert.ok(text.includes(id + " · "), lang + " " + id);
    assert.equal(csv.trim().split("\r\n").length, rows.length + 1);
    assert.equal(checklist(plan, lang).length, 6);
  }
  assert.notEqual(checklistText(plan, "en"), checklistText(plan, "ru"));
  const before = checklist(draft([board(), resistor("C3", "C8")]), "en")[0].items.join();
  assert.match(before, /Still without a joint in the plan: B:C3 B:C8/);
  assert.ok(!/approved|verified circuit/.test(checklistText(plan, "en")));
});
test("Soldered boards are described for the API and older files stay as they are", () => {
  assert.deepEqual(typesWith("solder"), ["perfboard", "permaProtoHalf", "permaProtoFull"]);
  for (const type of typesWith("solder")) assert.equal(api[type].solderBoard.pitchMm, 2.54);
  assert.equal(api.terminal508.capabilities.breadboardMount, false);
  for (const p of registry.filter((p) => p.solder)) assert.equal(p.board, undefined, p.type);
  const old = read("gravity-cable");
  assert.ok(!JSON.stringify(old).match(/"(joints|side|link|holes)"/));
  assert.deepEqual(checked(structuredClone(old)), old);
  assert.equal(unsoldered(old, { id: "x", type: "perfboard", x: 0, y: 0 }).length, 0);
  assert.ok(footprint({ id: "J", type: "socketStrip", x: 0, y: 0 }).every((p) => position({ id: "J", type: "socketStrip", x: 0, y: 0 }, p)));
  assert.ok(partOf("terminal508").mount.solderOnly);
});
