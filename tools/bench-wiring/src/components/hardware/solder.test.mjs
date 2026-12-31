import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checked, devices as api } from "../../../fixtures/check.mjs";
import { emptyState } from "../../current.ts";
import { compare } from "../../compare.ts";
import { electrical } from "../../electrical.ts";
import { contacts, footprint, place, position } from "../../layout.ts";
import { wiringKey } from "../../measurements.ts";
import { analyze, model } from "../../model.ts";
import { intendedNets, netReport, openWork, solderProposal } from "../../solderPlan.ts";
import { cutName, drillsOf, drilledHoles, segments } from "../../copper.ts";
import { offGrid, seatAt, sideX, unsoldered, withWays } from "../../solder.ts";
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
  for (const type of ["permaProtoHalf", "permaProtoFull", "permaProtoQuarter", "permaProtoMint", "permaProtoSmall"]) {
    const m = model({ type });
    const name = ([x, y]) => [Math.round(x * 100), Math.round(y * 100)].join();
    // Local units to mm from the centre, y up as in the board file.
    const mine = new Map(m.pins.map((p) => [name([((p.x - m.w / 2) * 2.54) / 16, ((m.h / 2 - p.y) * 2.54) / 16]), p]));
    assert.equal(mine.size, m.pins.length);
    assert.equal(source[type].flat().length, m.pins.length);
    const groups = source[type].map((net) => new Set(net.map((v) => mine.get(name(v)).group ?? name(v))));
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
  assert.deepEqual(typesWith("solder"), ["perfboard", "permaProtoHalf", "permaProtoFull", "stripboard", "permaProtoQuarter", "permaProtoMint", "permaProtoSmall", "permaProtoHat"]);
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
test("The Perma-Proto HAT follows its board file, with the nets of the Pi", () => {
  const nets = JSON.parse(readFileSync("src/components/hardware/shared/perma-proto-holes.json")).permaProtoHat;
  const m = model({ type: "permaProtoHat" });
  const mm = (p) => [((p.x - m.w / 2) * 2.54) / 16, ((m.h / 2 - p.y) * 2.54) / 16];
  // Whole units round the field by less than 0.1 mm.
  const used = new Set();
  const groups = nets.map((net) => {
    const found = net.map(([x, y]) => m.pins.find((p) => Math.hypot(mm(p)[0] - x, mm(p)[1] - y) < 0.1));
    assert.ok(found.every(Boolean), JSON.stringify(net.filter((_, i) => !found[i])));
    found.forEach((p) => used.add(p.id));
    return new Set(found.map((p) => p.group));
  });
  // Contacts 27 and 28 also lead to the empty pads of an EEPROM.
  assert.equal(used.size, m.pins.length);
  assert.ok(groups.every((g) => g.size === 1));
  assert.equal(new Set(groups.map((g) => [...g][0])).size, nets.length);
  const net = analyze(draft([{ id: "B", type: "permaProtoHat", x: 0, y: 0 }])).net;
  for (const [a, b] of [["P1", "T+23"], ["P2", "B+3"], ["P6", "B-15"], ["P39", "T-1"], ["P3", "SDA"], ["P40", "IO21"]]) assert.equal(net("B:" + a), net("B:" + b), a);
  assert.ok(codes(draft([{ id: "B", type: "permaProtoHat", x: 0, y: 0 }], [["B:T+5", "B:B+5", { link: "bare", side: "bottom" }]])).every((c) => c !== "rail-short"));
  assert.ok(codes(draft([{ id: "B", type: "permaProtoHat", x: 0, y: 0, joints: at("T+5", "B+5") }], [["B:T+5", "B:B+5"]])).includes("rail-short"));
});
test("Boards have the size and mounting holes of their files", () => {
  const mm = (type) => drillsOf({ type }).map(([x, y, r]) => { const { w, h } = model({ type }); return [x - w / 2, h / 2 - y, 2 * r].map((n) => +((n * 2.54) / 16).toFixed(2)); });
  assert.deepEqual(mm("permaProtoQuarter"), [[-17.78, 0, 3.2], [17.78, 0, 3.2]]);
  assert.deepEqual(mm("permaProtoSmall")[0], [-22.86, 12.7, 3.2]);
  assert.deepEqual(mm("permaProtoMint")[3], [38.1, -20.83, 3]);
  assert.deepEqual(["Quarter", "Mint", "Small", "Hat"].map((n) => model({ type: "permaProto" + n }).size.mm), [[43.18, 50.8], [91.44, 56.896], [53.34, 33.02], [65, 56.5]]);
  // No hole of the maker is lost to a mounting hole of the maker.
  for (const type of typesWith("solder")) {
    const part = partOf(type);
    for (const p of part.model.pins) for (const [x, y, r] of drillsOf({ type })) assert.ok(Math.hypot(p.x - x, p.y - y) > r + part.solder.holeMm * 3.15, type + " " + p.id);
    assert.equal(new Set(part.model.pins.map((p) => p.id)).size, part.model.pins.length);
  }
});
test("A cut separates exactly its two sides", () => {
  const perma = (cuts) => analyze(draft([{ id: "B", type: "permaProtoHalf", x: 0, y: 0, ...(cuts && { cuts }) }])).net;
  const size = (net, hole, all) => all.filter((h) => net("B:" + h) === net("B:" + hole)).length;
  const rail = Array.from({ length: 30 }, (_, i) => "T+" + (i + 1)), strip = [..."abcde"].map((r) => r + 7);
  assert.equal(size(perma(), "T+1", rail), 30);
  const one = perma([{ between: ["T+12", "T+13"] }, { between: ["c7", "b7"] }]);
  assert.deepEqual([size(one, "T+1", rail), size(one, "T+30", rail), size(one, "a7", strip), size(one, "e7", strip)], [12, 18, 2, 3]);
  assert.equal(one("B:T-1"), one("B:T-30"));
  assert.equal(one("B:a8"), one("B:e8"));
  const two = perma([{ between: ["T+12", "T+13"] }, { between: ["T+20", "T+21"] }]);
  assert.deepEqual(["T+1", "T+15", "T+30"].map((h) => size(two, h, rail)), [12, 8, 10]);
  assert.notEqual(two("B:T+1"), two("B:T+30"));
  // Stripboard joins a row. A cutter takes the pad with it.
  const board = (more) => ({ id: "B", type: "stripboard", x: 0, y: 0, ...more });
  const row = Array.from({ length: 31 }, (_, i) => "C" + (i + 1));
  const net = analyze(draft([board({ cuts: [{ hole: "C10" }] })])).net;
  assert.deepEqual([size(net, "C1", row), size(net, "C10", row), size(net, "C31", row)], [9, 1, 21]);
  assert.notEqual(net("B:C1"), net("B:D1"));
  const count = (cuts) => segments(board({ cuts })).length;
  assert.deepEqual([count(), count([{ hole: "C10" }]), count([{ between: ["C1", "C2"] }])], [570, 568, 569]);
  // A resistor along a strip is shorted until the strip is cut under it.
  const part = { ...resistor("C3", "C8") };
  const bridged = (cuts) => { const { net } = analyze(draft([board({ joints: at("C3", "C8"), cuts }), part])); return net("R:1") === net("R:2"); };
  assert.deepEqual([bridged(undefined), bridged([{ hole: "C5" }]), bridged([{ between: ["C5", "C6"] }]), bridged([{ hole: "C9" }])], [true, false, false, true]);
  for (const c of [{ hole: "C5" }, { between: ["C5", "C6"] }]) assert.equal(netReport({ ...draft([board({ joints: at("C3", "C8"), cuts: [c] }), part]), requiredNets: [["R:1", "R:2"]] }).nets[0].state, "open");
});
test("Cuts need real neighbours, a pad and a check", () => {
  const perma = (cuts, type = "permaProtoHalf") => draft([{ id: "B", type, x: 0, y: 0, cuts }]);
  for (const bad of [[{ between: ["a1", "c1"] }], [{ between: ["a1", "a2"] }], [{ between: ["e1", "f1"] }], [{ hole: "a1" }], [{}], [{ hole: "a1", between: ["a1", "b1"] }], [{ between: ["a1", "b1"] }, { between: ["b1", "a1"] }], [{ between: ["a1", "b1"], evidence: "sure" }]])
    assert.throws(() => perma(bad), JSON.stringify(bad));
  assert.throws(() => perma([{ between: ["A1", "A2"] }], "perfboard"));
  // Its ground copper branches, so a cut there would be a guess.
  assert.throws(() => perma([{ between: ["T-4", "T-5"] }], "permaProtoHat"));
  assert.ok(perma([{ between: ["a4", "b4"] }], "permaProtoHat"));
  const strip = (more, kind = "walkthrough") => ({ ...draft([{ id: "B", type: "stripboard", x: 0, y: 0, ...more }]), kind });
  assert.ok(codes(strip({ joints: at("C10"), cuts: [{ hole: "C10" }] })).includes("no-pad"));
  // On a recorded bench a cut counts once somebody verified it.
  const parted = (evidence, kind) => { const { net } = analyze(strip({ cuts: [{ hole: "C10", ...(evidence && { evidence }) }] }, kind)); return net("B:C1") !== net("B:C31"); };
  assert.deepEqual([parted(), parted("observed"), parted("verified")], [true, false, true]);
  assert.deepEqual([parted(undefined, "current-state"), parted("verified", "current-state")], [false, true]);
  assert.ok(codes(strip({ cuts: [{ hole: "C10" }] }, "current-state")).includes("cut-unchecked"));
  assert.ok(!codes(strip({ cuts: [{ hole: "C10" }] })).includes("cut-unchecked"));
  // Without copper on top a bridge needs the solder side.
  const link = (side) => draft([{ id: "B", type: "stripboard", x: 0, y: 0 }], [["B:C1", "B:D1", { link: "bridge", side }]]);
  assert.ok(codes(link("top")).includes("no-copper") && !codes(link("bottom")).includes("no-copper"));
  const same = (side) => { const { net } = analyze(link(side)); return net("B:C1") === net("B:D1"); };
  assert.deepEqual([same("top"), same("bottom")], [false, true]);
  // Cuts are wiring, for a comparison and for readings.
  const [a, b] = [strip({}), strip({ cuts: [{ hole: "C10" }] })];
  assert.deepEqual(compare(a, b).changes.map((c) => c.change), ["settings"]);
  assert.notEqual(wiringKey(a), wiringKey(b));
  assert.equal(cutName({ between: ["b1", "a1"] }), cutName({ between: ["a1", "b1"] }));
  assert.match(checklistText(b, "en"), /B:C10: cut the strip at this hole/);
});
test("Mounting holes take pads away and stand in the way", () => {
  // BusBoard ST1: 2.8 and 1.6 inch apart on the hole grid.
  const drills = partOf("stripboard").pose.drills;
  const st1 = { id: "B", type: "stripboard", x: 0, y: 0, drills };
  assert.deepEqual([...drilledHoles(st1)].sort(), ["B2", "B30", "R2", "R30"]);
  const { net } = analyze(draft([st1]));
  assert.ok(net("B:B1") !== net("B:B3") && net("B:B3") === net("B:B29") && net("B:A1") === net("B:A31"));
  // A drill that leaves part of the strip does not part it.
  const small = { ...st1, drills: [[4.44, 4.68, 1.5]] };
  const left = analyze(draft([small])).net;
  assert.ok(drilledHoles(small).has("B2") && left("B:B1") === left("B:B3"));
  const pb = board({ drills: [[40, 25, 3.2]] });
  assert.ok(drilledHoles(pb).size > 0 && drilledHoles(board()).size === 0);
  const [hole] = drilledHoles(pb);
  assert.ok(codes(draft([{ ...pb, joints: at(hole) }])).includes("no-pad"));
  const [, r, c] = hole.match(/([A-Z]+)(\d+)/);
  const over = draft([{ ...pb, joints: at(r + (c - 3), r + (+c + 3)) }], [["B:" + r + (c - 3), "B:" + r + (+c + 3)]]);
  assert.ok(codes(over).includes("mounting-hole"));
  const sensor = seat({ id: "M", type: "ina260" }, pb, "P12");
  assert.ok(codes(draft([pb, sensor])).includes("mounting-hole"));
  assert.ok(!codes(draft([board(), sensor])).includes("mounting-hole"));
  for (const bad of [[[90, 5, 3]], [[5, 5, 0.2]], [[5, 5]], "x"]) assert.throws(() => draft([board({ drills: bad })]));
  assert.throws(() => draft([{ id: "B", type: "permaProtoHalf", x: 0, y: 0, drills: [[5, 5, 3]] }]));
});
test("Modules sit by the header of their board file", () => {
  // Header holes in mm from the first one, x to the right and y down.
  const row = (n, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + i * 2.54, y]);
  const column = (n, x) => Array.from({ length: n }, (_, i) => [x, i * 2.54]);
  const files = {
    ina260: [["VCC", "GND", "SCL", "SDA", "Alert", "VBus", "VIN+2", "VIN-2"], row(8)],
    tps63070: [["IN2", "EN", "GND3", "PS", "GND4", "PG", "OUT2"], row(7)],
    bq25185: [["TH", "VS", "IS", "S1", "S2", "CE", "GND", "DCIN", "GND2", "LOAD2", "GND3", "BATT2"], [...column(6, 0), ...column(6, 25.4)]],
  };
  for (const [type, [ids, mm]] of Object.entries(files)) {
    const x = { id: "M", type, x: 0, y: 0 };
    const pins = ids.map((id) => model(x).pins.find((p) => p.id === id));
    assert.deepEqual(pins.map((p) => [p.x - pins[0].x, p.y - pins[0].y].map((n) => +((n * 2.54) / 16).toFixed(2))), mm.map((p) => p.map((n) => +n.toFixed(2))), type);
    assert.deepEqual(footprint(x).map((p) => p.id).sort(), [...ids].sort());
    const big = board({ outline: [100, 80] });
    for (const rotation of [0, 90, 180, 270]) {
      const placed = seat({ ...x, rotation }, big, "P20");
      assert.equal(contacts(placed, big).size, ids.length);
      assert.ok(!codes(draft([big, placed])).includes("pin-spacing"));
    }
    // It never lands on a solderless board, and lying beside one is no error.
    const bench = draft([{ id: "b", type: "bb830", x: 0, y: 0 }, { ...x, y: 900 }], [], { requiredNets: [["M:GND", "b:a1"]] });
    assert.ok(!codes(bench).includes("not-on-board"));
    assert.throws(() => draft([{ id: "b", type: "bb830", x: 0, y: 0 }, { ...x, mount: "b" }]));
  }
  const inside = (type, a, b) => { const { net } = analyze(draft([{ id: "M", type, x: 0, y: 0 }])); return net("M:" + a) === net("M:" + b); };
  assert.ok(inside("ina260", "VIN+", "VIN+2") && inside("ina260", "VIN-", "VIN-2") && !inside("ina260", "VIN+", "VIN-"));
  assert.ok(inside("bq25185", "LOAD", "LOAD2") && inside("bq25185", "BATT", "BATT2") && !inside("bq25185", "LOAD", "DCIN"));
  assert.ok(inside("tps63070", "IN", "IN2") && inside("tps63070", "OUT", "OUT2") && inside("tps63070", "GND", "GND4"));
});
test("Header strips take a chosen number of contacts", () => {
  for (const type of ["pinHeader", "socketStrip"]) {
    const x = { id: "J", type, x: 0, y: 0 };
    assert.deepEqual(model({ ...x, ways: 4 }), model(x));
    assert.deepEqual(model({ ...x, ways: 12 }).pins.slice(0, 4).map(({ group, ...p }) => p), model(x).pins.slice(0, 4).map(({ group, ...p }) => p));
    const b = board();
    const long = seat({ ...x, ways: 15 }, b, "E5");
    assert.deepEqual([contacts(long, b).size, model(long).size.mm[0], long.x % 1], [15, 38.1, 0]);
    assert.ok(codes(draft([b, long])).includes("joint-missing"));
    // Contact 1 keeps its hole, in every orientation.
    for (const rotation of [0, 90, 180, 270]) {
      const four = seat({ ...x, rotation }, b, "J15"), d = draft([b, four]);
      const next = withWays(d, four, 7);
      assert.deepEqual(contacts(next, b).get("J:1a"), "B:J15");
      assert.equal(contacts(next, b).size, 7);
      assert.equal(withWays(d, next, 4).ways, undefined);
    }
    // No free holes, or a used contact, refuse the length.
    const d = draft([b, seat(x, b, "E5")], [["B:E11", "B:G11"]]);
    assert.equal(withWays(d, d.devices[1], 6).ways, 6);
    assert.equal(withWays(d, d.devices[1], 7), undefined);
    assert.equal(withWays(d, d.devices[1], 40), undefined);
    const wired = draft([{ ...x }], [["J:4b", "J:1b"]]);
    assert.equal(withWays(wired, wired.devices[0], 3), undefined);
    assert.throws(() => draft([{ ...x, ways: 3 }], [["J:4b", "J:1b"]]));
    for (const ways of [0, 41, 2.5]) assert.throws(() => draft([{ ...x, ways }]));
  }
  assert.throws(() => draft([{ id: "R", type: "resistor", x: 0, y: 0, ways: 4 }]));
  const rows = partList(draft([board(), seat({ id: "J", type: "socketStrip", ways: 15 }, board(), "E5")]), "en");
  assert.deepEqual(rows.filter((r) => r.ids.includes("J")).map((r) => [r.name, r.value]), [["Female header, 2.54 mm", "15 contacts"]]);
});
