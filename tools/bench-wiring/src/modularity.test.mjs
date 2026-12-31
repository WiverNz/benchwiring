import { deviceText, editPatch, prepareEdit, remember, travel } from "./editing.ts";
import { gpioOf } from "./components/hardware/shared/contract.ts";
import { partOf } from "./components/hardware/registry.ts";
import { electrical } from "./electrical.ts";
import { production } from "./production.ts";
import { pinRole } from "./chain.ts";
import { forStep } from "./stepLayout.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checked } from "../fixtures/check.mjs";
import { analyze } from "./model.ts";
import { schematic } from "./schematic.ts";
import { intendedNets, netReport } from "./solderPlan.ts";

const fixture = () => checked(JSON.parse(readFileSync("fixtures/screw-terminal-flow.json")));
test("Barrel plugs preserve separate power nets across analysis, schematic and solder plan", () => {
  for (const reverse of [false, true]) {
    const d = fixture();
    const mate = d.wires.find(w => w.id === "mate");
    if (reverse) [mate.from, mate.to] = [mate.to, mate.from];
    const sheet = [...schematic(d, d.wires).nets.values()];
    const { net } = analyze(d);
    const plan = intendedNets(d);
    for (const [a,b] of d.requiredNets) {
      assert.equal(net(a), net(b));
      assert.ok(sheet.some(n => n.contacts.includes(a) && n.contacts.includes(b)), a);
      assert.ok(plan.some(n => n.includes(a) && n.includes(b)), a);
    }
    assert.ok(!sheet.some(n => n.contacts.includes("supply:+") && n.contacts.includes("supply:-")));
    assert.deepEqual(netReport(d).nets.map(n => n.state), Array(4).fill("drawn"));
  }
});

test("Barrel plugs cannot verify a mismatch and support named poles", () => {
  const d = fixture();
  d.devices[0].type = "dc595";
  d.wires = [{ ...d.wires[0], evidence: "verified" }];
  d.requiredNets = [["supply:plug", "adapter:jack"]];
  assert.ok(analyze(checked(d)).findings.some(f => f.code === "barrel-mismatch"));
  assert.equal(netReport(d).nets[0].state, "open");
  d.devices[1].type = "dcJackCable25";
  d.requiredNets = [["supply:+","adapter:center"], ["supply:-","adapter:sleeve"]];
  assert.deepEqual(netReport(checked(d)).nets.map(n => n.state), ["verified","verified"]);
});

test("Editing is atomic across preview decisions, step changes and device text", () => {
  const d = checked(JSON.parse(readFileSync("fixtures/gpio5-boot-check.json")));
  const first = d.steps[0];
  first.completed = true;
  const before = structuredClone(d);
  const steps = [{ ...first, preview: { ...first.preview, kind: "invalid" } }, ...d.steps.slice(1)];
  assert.equal(prepareEdit(d, { steps }).kind, "preview");
  assert.deepEqual(d, before);
  const accepted = prepareEdit(d, { steps }, false, new Set([0]));
  assert.equal(accepted.kind, "ready");
  assert.equal(accepted.next.steps[0].preview, undefined);
  assert.equal(accepted.next.steps[0].completed, undefined);
  assert.equal(accepted.next.reviewRequired, true);
  const renamed = deviceText(d, "R1", { name: "R" });
  assert.equal(renamed.steps[0].completed, true);
  assert.equal(renamed.reviewRequired, d.reviewRequired);
  const moved = forStep(d, first).devices.map(x => x.id === "R1" ? { ...x, x: x.x + 10 } : x);
  const patch = editPatch(d, { devices: moved }, 0);
  const result = prepareEdit(d, patch);
  assert.equal(result.kind, "ready");
  assert.deepEqual(forStep(result.next, result.next.steps[0]).devices, moved);
  assert.deepEqual(result.next.devices, before.devices);
  assert.deepEqual(d, before);
});

test("Edits remove orphaned targets and typing forms one undo entry", () => {
  const base = fixture();
  const instruction = { en: "Inspect", ru: "Осмотр" };
  base.steps = [{ title: instruction, instruction, expected: instruction, stop: instruction, power: "off", leads: [],
    actions: [{ instruction, targets: ["mate", "soil"] }] }];
  const change = prepareEdit(base, { wires: base.wires.slice(1) });
  assert.equal(change.kind, "ready", change.error);
  assert.deepEqual(change.next.steps[0].actions[0].targets, ["soil"]);
  const one = remember({ base, past: [], future: [] }, deviceText(base, "soil", { name: "A" }), false);
  const two = remember(one, deviceText(one.base, "soil", { name: "AB" }), true);
  const undo = travel(two, false);
  assert.equal(undo.base, base);
  assert.equal(travel(undo, false), undefined);
  assert.equal(travel(undo, true).base, two.base);
  assert.deepEqual(remember(undo, change.next, false).future, []);
});

test("GPIO identity survives alternate labels and accepts zero", () => {
  const pin = { gpio: 0, signal: "Alternate name" };
  assert.equal(gpioOf(pin), "GPIO0");
  assert.equal(pinRole("unknown", pin), "GPIO0");
  assert.equal(gpioOf({ signal: "GPIO17 input" }), "GPIO17");
  assert.equal(pinRole("unknown", { signal: "GPIO" }), "");
  assert.equal(gpioOf({ signal: "Battery" }), undefined);
});

test("Renaming controller signals preserves voltage, assignment and production checks", t => {
  const load = name => checked(JSON.parse(readFileSync("fixtures/" + name + ".json")));
  const proto = load("gravity-cable"), board = load("production-esp32c3-mini");
  const d = checked({
    ...fixture(), requiredNets: [],
    devices: ["esp", "arducamMini2mp", "arducamMini2mp"].map((type, i) => ({ id: "p" + i, type, x: i * 500, y: 0 })),
    wires: [["p0:J1.13","p0:J3.10"], ["p0:J1.10","p1:CS"], ["p0:J1.10","p2:CS"]].map(([from,to], i) =>
      ({ id: "w" + i, from, to, kind: "circuit", color: "#123456" })),
  });
  const inspect = () => ({
    codes: electrical(d).findings.map(f => f.code),
    moves: production(board, undefined, proto).comparison.moves,
  });
  const before = inspect();
  assert.ok(before.codes.includes("gpio-overvoltage") && before.codes.includes("gpio-shared"));
  assert.equal(before.moves.length, 2);
  for (const type of ["esp", "esp32c3mini1"]) {
    const part = partOf(type);
    const pins = part.model.pins.map(p => gpioOf(p) ? { ...p, signal: "Alternate name" } : p);
    t.mock.property(part.model, "pins", pins);
  }
  assert.deepEqual(inspect(), before);
});

test("Core geometry and guide runtime imports stay independent of model and analysis", () => {
  // Follow local value imports and re-exports, ignoring erased TypeScript types.
  function dependencies(file, seen = new Set()) {
    if (seen.has(file)) return seen;
    seen.add(file);
    const url = new URL(file, import.meta.url);
    const source = readFileSync(url, "utf8");
    for (const [, bindings, path] of source.matchAll(/^(?:import|export)\s+(?!type\b)([^;"']*?\sfrom\s*)?["'](\.[^"']+)["']/gm)) {
      if (bindings?.startsWith("{") && bindings.split("}")[0].slice(1).split(",").every(s => !s.trim() || s.trim().startsWith("type "))) continue;
      const target = new URL(path.endsWith(".ts") ? path : path + ".ts", url);
      dependencies(target.href, seen);
    }
    return seen;
  }
  for (const name of ["guide", "layout", "solder", "contacts", "connections"]) {
    const seen = dependencies(new URL("./" + name + ".ts", import.meta.url).href);
    for (const blocked of ["model", "electrical", ...(name === "layout" ? ["solder"] : [])])
      assert.ok(!seen.has(new URL("./" + blocked + ".ts", import.meta.url).href), name + " loads " + blocked);
  }
});
