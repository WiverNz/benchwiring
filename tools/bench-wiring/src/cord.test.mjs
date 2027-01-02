import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, validate } from "./model.ts";
import { model } from "./contacts.ts";
import { electrical } from "./electrical.ts";
import { forStep } from "./stepLayout.ts";
import { guideDevices } from "./guide.ts";
import { cutDevice, joinPiece, splitConductor } from "./cutting.ts";
import { cordProblem, hasBody, stagedDevices } from "./cord.ts";
import { preparation } from "./preparation.ts";

// A supply whose DC cable is cut: the supply side feeds a switch, the plug side
// with the original plug goes from the switch to the lamp.
const lamp = () => ({
  version: 2,
  kind: "procedure",
  title: { en: "Cut cable" },
  verification: { en: "Test only" },
  power: "off",
  warnings: [],
  devices: [
    { id: "PS1", type: "com20", x: 0, y: 0, span: [0, 0.5], stripped: ["b"] },
    { id: "P", type: "com20", x: 900, y: 0, piece: "PS1", span: [0.5, 1], stripped: ["a"] },
    { id: "SW1", type: "dfr0457", x: 600, y: 400 },
    { id: "L1", type: "cop20fs", x: 1400, y: 0 },
  ],
  wires: [
    { id: "vin", kind: "circuit", color: "#d62728", from: "PS1:center", to: "SW1:VIN" },
    { id: "gnd", kind: "circuit", color: "#161c27", from: "PS1:sleeve", to: "SW1:GND" },
    { id: "out", kind: "circuit", color: "#d62728", from: "SW1:VOUT", to: "P:center" },
    { id: "bar", kind: "circuit", color: "#64748b", from: "P:plug", to: "L1:jack" },
  ],
  steps: [],
});

test("A cut cord leaves two pieces with the contact IDs of the part", () => {
  const d = validate(lamp());
  const near = model(d.devices[0]), far = model(d.devices[1]);
  assert.deepEqual(near.pins.map((p) => p.id).sort(), ["center", "sleeve"]);
  assert.deepEqual(far.pins.map((p) => p.id).sort(), ["center", "plug", "sleeve"]);
  // The supply side keeps what the supply does, the plug side is only cable.
  assert.ok(near.pins.every((p) => p.cutEnd?.side === "b"));
  assert.ok(hasBody(d.devices[0]) && !hasBody(d.devices[1]));
  assert.equal(far.pins.find((p) => p.id === "center").source, undefined);
  assert.ok(far.piece.keep.length && near.piece.keep.length);
  const { net } = analyze(d);
  assert.equal(net("PS1:center"), net("SW1:VIN"));
  assert.notEqual(net("PS1:center"), net("P:center"));
  // The original plug still mates the lamp and carries the switched conductor.
  assert.equal(net("SW1:VOUT"), net("L1:" + model(d.devices[3]).pins.find((p) => p.connector).connector.center));
});

test("An unstripped cut end joins nothing", () => {
  const d = lamp();
  d.devices[1].stripped = undefined;
  const r = analyze(validate(d));
  assert.notEqual(r.net("SW1:VOUT"), r.net("P:center"));
  assert.match(r.warnings.join(), /P:center · This cut end is still insulated/);
  const f = electrical(d).findings.find((f) => f.code === "cut-end-insulated");
  assert.deepEqual([f.severity, f.contacts], ["error", ["P:center"]]);
  assert.ok(!electrical(lamp()).findings.some((f) => f.code === "cut-end-insulated" || f.code === "cord-overlap"));
});

test("Pieces of one cord are reported when they overlap and only cord parts are cut", () => {
  const d = lamp();
  d.devices[1].span = [0.4, 1];
  assert.match(analyze(validate(d)).warnings.join(), /PS1 ↔ P · Both pieces hold the same part/);
  assert.equal(electrical(d).findings.find((f) => f.code === "cord-overlap")?.severity, "error");
  assert.match(cordProblem({ id: "x", type: "dfr0457", x: 0, y: 0, span: [0, 0.5] }, []), /Only a part with a cord/);
  assert.match(cordProblem({ id: "x", type: "com20", x: 0, y: 0, stripped: ["a"] }, []), /open cut end/);
  assert.match(cordProblem({ id: "x", type: "com20", x: 0, y: 0, piece: "PS1" }, []), /span or some conductors/);
});

test("A spool, an extension and a multicore cable keep their contacts", () => {
  // A length cut from a spool has both ends of the spool.
  const spool = { id: "spool", type: "litze4", x: 0, y: 0, span: [0.1, 1] };
  const length = { id: "len", type: "litze4", x: 0, y: 300, piece: "spool", span: [0, 0.1], stripped: ["b"] };
  const ids = (x) => model(x).pins.map((p) => p.id).sort();
  assert.deepEqual(ids(length), ["A.1", "A.2", "A.3", "A.4", "B.1", "B.2", "B.3", "B.4"]);
  assert.deepEqual(ids(spool), ids(length));
  assert.ok(model(length).pins.filter((p) => p.cutEnd).every((p) => p.id.startsWith("B.") && p.cutEnd.stripped));
  // A male-female lead cut in two: each half keeps its own crimped end.
  const a = { id: "J", type: "jumper", x: 0, y: 0, span: [0, 0.5] }, b = { id: "J2", type: "jumper", x: 0, y: 100, piece: "J", span: [0.5, 1] };
  assert.deepEqual(ids(a), ["1", "2"]);
  assert.equal(model(a).pins.find((p) => p.id === "2").cutEnd.side, "b");
  assert.equal(model(b).pins.find((p) => p.id === "1").cutEnd.side, "a");
  // One conductor split off a multicore cable goes its own way.
  const red = { id: "red", type: "litze4", x: 0, y: 0, piece: "spool", conductors: ["3"] };
  assert.deepEqual(ids(red), ["A.3", "B.3"]);
  const d = validate({ ...lamp(), devices: [{ ...spool, span: undefined, conductors: ["1", "2", "4"] }, red], wires: [] });
  const { net } = analyze(d);
  assert.equal(net("red:A.3"), net("red:B.3"));
  assert.ok(!model(d.devices[0]).pins.some((p) => p.id.endsWith(".3")));
});

test("Cutting from a step keeps earlier steps whole and the guide stages cut and strip", () => {
  const whole = lamp();
  whole.devices = [{ id: "PS1", type: "com20", x: 0, y: 0 }, whole.devices[2], whole.devices[3]];
  whole.wires = [];
  whole.steps = [
    { id: "check", title: { en: "Check" }, instruction: { en: "Check" }, expected: { en: "-" }, stop: { en: "-" }, power: "off", leads: [] },
    { id: "cut", title: { en: "Cut" }, instruction: { en: "Cut" }, expected: { en: "-" }, stop: { en: "-" }, power: "off", leads: [] },
  ];
  const { next, piece } = cutDevice(validate(whole), "PS1", 1);
  validate(next);
  assert.equal(piece, "PS1-cut");
  assert.equal(forStep(next, next.steps[0]).devices.find((x) => x.id === "PS1").span, undefined);
  assert.ok(!forStep(next, next.steps[0]).devices.some((x) => x.id === piece));
  assert.deepEqual(forStep(next, next.steps[1]).devices.find((x) => x.id === "PS1").span, [0, 0.5]);
  // Two actions: cut, then strip. Before the cut the cable is drawn whole.
  const staged = structuredClone(next);
  staged.devices = staged.devices.map((x) => (x.id === "PS1" ? { ...x, stripped: ["b"] } : x.id === piece ? { ...x, stripped: ["a"] } : x));
  staged.steps[1].actions = [
    { id: "cut", instruction: { en: "Cut" }, cut: [piece], targets: ["PS1", piece] },
    { id: "strip", instruction: { en: "Strip" }, strip: ["PS1", piece] },
    { id: "done", instruction: { en: "Done" } },
  ];
  validate(staged);
  const view = forStep(staged, staged.steps[1]).devices;
  const first = guideDevices(staged, 1, 0, view);
  assert.ok(first.some((x) => x.id === piece) && first.every((x) => !x.stripped));
  const second = guideDevices(staged, 1, 1, view);
  assert.ok(second.find((x) => x.id === "PS1").stripped);
  assert.deepEqual(stagedDevices(view, [{ cut: [piece] }]).map((x) => x.id), ["PS1", "SW1", "L1"]);
  assert.equal(stagedDevices(view, [{ cut: [piece] }])[0].span, undefined);
  // Joining a piece back restores the whole cable.
  const joined = joinPiece(next, piece);
  assert.ok(!joined.devices.some((x) => x.id === piece) && !joined.devices[0].span);
  assert.ok(!joined.steps[0].layout.absent.includes(piece));
  // Splitting off a conductor needs two of them.
  assert.equal(splitConductor(whole, "PS1", "center").next.devices.filter((x) => x.type === "com20").length, 2);
});

test("A piece is prepared as its part, not as another unit", () => {
  const d = lamp();
  d.steps = [{ id: "s", title: { en: "S" }, instruction: { en: "S" }, expected: { en: "-" }, stop: { en: "-" }, power: "off", leads: [] }];
  const rows = preparation(validate(d));
  const supply = rows.filter((r) => r.type === "com20");
  assert.equal(supply.length, 1);
  assert.deepEqual(supply[0].ids, ["PS1"]);
  assert.ok(!rows.some((r) => r.ids.includes("bar")));
});

test("Preparation counts individual wires but not a direct barrel connection in either direction", () => {
  const d = lamp();
  d.steps = [{ id: "s", title: { en: "S" }, instruction: { en: "S" }, expected: { en: "-" }, stop: { en: "-" }, power: "off", leads: [] }];
  d.devices = [{ id: "PS1", type: "com20", x: 0, y: 0 }, d.devices[3], d.devices[2]];
  const mate = d.wires[3];
  const wire = d.wires[0];
  for (const [from, to] of [["PS1:plug", "L1:jack"], ["L1:jack", "PS1:plug"]]) {
    d.wires = [{ ...mate, from, to }];
    assert.ok(!preparation(validate(d)).some((r) => r.ids.includes("bar")));
  }
  d.wires = [wire];
  assert.ok(preparation(validate(d)).some((r) => r.ids.includes(wire.id)));
});
