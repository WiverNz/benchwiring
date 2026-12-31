import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyze, validate, importFile } from "./src/model.ts";
const d = validate(JSON.parse(readFileSync("fixtures/gpio5-boot-check.json")));
test("walkthrough and malformed references", () => {
  for (const s of d.steps) assert.deepEqual(analyze(d, s).warnings, []);
  assert.throws(() =>
    validate({ ...d, steps: [{ ...d.steps[0], leads: ["missing"] }] }),
  );
  assert.throws(() =>
    validate({ ...d, wires: [{ ...d.wires[0], to: "esp:missing" }] }),
  );
  assert.match(
    analyze(d, { ...d.steps[0], power: "on" }).warnings.join(),
    /Disconnect power/,
  );
});
test("breadboard paths and protective earth", () => {
  const x = {
    ...d,
    devices: [...d.devices, { id: "bb", type: "bb830", x: 0, y: 0 }],
    wires: [],
  };
  const connect = (from, to) => x.wires.push({ from, to });
  connect("esp:J1.13", "bb:a2");
  connect("bb:e2", "esp:J3.10");
  const { net, warnings } = analyze(x);
  assert.notEqual(net("bb:e2"), net("bb:f2"));
  assert.equal(net("bb:T+1"), net("bb:T+50"));
  assert.notEqual(net("bb:T+1"), net("bb:B+1"));
  assert.match(warnings.join(), /Overvoltage/);
  connect("P1:clip", "esp:J1.3");
  assert.match(analyze(x).warnings.join(), /ground clip/);
});
test("Wokwi preserves unknown endpoints", () => {
  const x = importFile({
    parts: [
      { type: "board-esp32-c3-devkitm-1", id: "board" },
      { type: "other", id: "obj" },
    ],
    connections: [["board:5", "obj:X", "red"]],
  });
  assert.equal(x.wires[0].from, "board:J3.10");
  assert.equal(x.wires[0].to, "obj:X");
  assert.ok(analyze(x).warnings.length);
});
test("isolation, powered meter, shorts and source conflicts", () => {
  const x = {
    ...d,
    devices: [
      ...d.devices,
      ...["dc5", "dfr0845"].map((type) => ({ type, id: type, x: 0, y: 0 })),
    ],
    wires: [],
  };
  function link(from, to) {
    x.wires.push({ from, to });
  }
  link("esp:J1.1", "dfr0845:GND");
  link("esp:J1.2", "esp:J1.1");
  link("pc:USB", "esp:USB");
  link("dc5:+", "esp:J1.13");
  link("DMM:10A", "esp:J1.13");
  link("DMM:COM", "esp:J1.1");
  const issues = analyze(x).warnings.join();
  for (const r of [
    /isolation/,
    /Short/,
    /one controller power input/,
    /Current input across rails/,
  ])
    assert.match(issues, r);
});
import { place, contacts } from "./src/layout.ts";
test("mounted contacts, move, lift and rail breaks", () => {
  const board = d.devices.find((x) => x.id === "board"),
    esp = d.devices.find((x) => x.id === "esp");
  const links = contacts(esp, board);
  assert.equal(links.size, 30);
  assert.equal(links.get("esp:J3.10"), "board:i30");
  assert.equal(links.get("esp:J1.2"), "board:b38");
  const { net, mounts } = analyze(d, d.steps[0]);
  assert.equal(mounts.get("R1:1"), "board:h44");
  assert.equal(mounts.get("R1:2"), "board:h51");
  assert.equal(net("R1:1"), net("esp:J3.10"));
  assert.equal(net("R1:2"), net("esp:J3.12"));
  assert.notEqual(net("R1:1"), net("R1:2"));
  const moved = place(d, {
    ...board,
    x: 81,
    y: 56,
    rotation: 90,
    splitRails: true,
  });
  const after = analyze(validate(moved), d.steps[0]);
  assert.deepEqual(after.warnings, []);
  assert.notEqual(after.net("board:T+25"), after.net("board:T+26"));
  assert.equal(after.net("board:T+26"), after.net("board:T+50"));
  const shifted = place(d, { ...esp, x: esp.x + 15 });
  assert.equal(analyze(shifted).mounts.get("esp:J3.10"), "board:i31");
  assert.match(analyze(shifted).warnings.join(), /Disconnected/);
  assert.ok(analyze(place(d, { ...board, y: 800 }, true)).warnings.length);
});

// Check the standalone specification alongside the existing diagram tests.
import "./authoring-guide.mjs";

test("Repeated contact lookups follow board geometry, markings and identity", () => {
  const board = { ...d.devices.find((x) => x.id === "board") };
  const esp = d.devices.find((x) => x.id === "esp");
  const first = () => contacts(esp, board).get("esp:J3.10");
  assert.equal(first(), "board:i30");
  board.x += 1;
  assert.equal(first(), undefined);
  board.x -= 1;
  assert.equal(first(), "board:i30");
  board.reversedMarkings = !board.reversedMarkings;
  assert.equal(first(), "board:b30");
  board.id = "other";
  assert.equal(first(), "other:b30");
  board.rotation = 90;
  assert.equal(first(), undefined);
});

test("Instrument targets, action references and compensation contacts", () => {
  const demo = validate(
    JSON.parse(readFileSync("fixtures/rigol-compensation.json")),
  );
  const first = demo.steps[0];
  const invalid = (patch) =>
    assert.throws(() =>
      validate({
        ...demo,
        steps: [{ ...first, actions: [{ ...first.actions[0], ...patch }] }],
      }),
    );
  invalid({ control: "missing" });
  invalid({ control: "trigger", value: "CH5" });
  invalid({ wire: "signal" });
  const short = {
    ...demo,
    wires: [
      ...demo.wires,
      {
        id: "short",
        from: "DHO814:COMP",
        to: "DHO814:GND",
        kind: "circuit",
        color: "#222222",
      },
    ],
  };
  assert.match(analyze(short).warnings.join(), /Compensation output shorted/);
  const meter = validate(
    JSON.parse(readFileSync("fixtures/peaktech-gpio5.json")),
  );
  const step = meter.steps.find((s) =>
    s.actions.some((a) => a.control === "dial.ohms"),
  );
  assert.throws(() =>
    validate({ ...meter, steps: [{ ...step, mode: "voltage" }] }),
  );
});

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { previews } from "./previews.mjs";
import { checked } from "./schema.mjs";

test("Preview survives reopen and expires exactly 168 hours from creation", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "bw-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  let now = Date.UTC(2026, 1, 1);
  const store = previews(dir, () => now);
  const original = store.save(d);
  now += 7 * 24 * 3600000 - 1;
  const reopened = previews(dir, () => now);
  const changed = reopened.save(
    { title: "Edited" },
    original.id,
    original.revision,
    true,
  );
  assert.equal(changed.created, original.created);
  const start = new Date(Date.UTC(2026, 1, 1)).toISOString();
  assert.deepEqual([original.diagram.createdAt, original.diagram.updatedAt], [start, start]);
  assert.equal(changed.diagram.createdAt, start);
  assert.equal(changed.diagram.updatedAt, new Date(now).toISOString());
  assert.deepEqual(reopened.get(original.id).diagram.title, {
    ...d.title,
    en: "Edited",
  });
  assert.throws(() => reopened.save(d, original.id, original.revision), {
    status: 412,
  });
  assert.throws(() => reopened.save(d, original.id), { status: 428 });
  const later = store.save(d);
  now++;
  assert.throws(() => store.get(original.id), { status: 404 });
  assert.deepEqual(
    store.list().map((x) => x.id),
    [later.id],
  );
  store.remove(later.id);
  assert.throws(() => store.get(later.id), { status: 404 });
  assert.throws(() => store.get("../diagrams/gpio5-boot-check"), {
    status: 404,
  });
});
test("Schema and catalog checks apply to nested and cross-device references", () => {
  assert.throws(() => checked({ ...d, extra: true }), { status: 422 });
  assert.throws(
    () => checked({ ...d, steps: [{ ...d.steps[0], typo: true }] }),
    { status: 422 },
  );
  assert.throws(
    () => checked({ ...d, wires: [{ ...d.wires[0], to: "esp:missing" }] }),
    { status: 422 },
  );
  assert.throws(
    () => checked({ ...d, wires: [{ ...d.wires[0], via: [[1]] }] }),
    { status: 422 },
  );
});

import { activeOutput, readingText, samples, waves } from "./src/outputs.ts";
test("Step readouts follow the action and meter settings", () => {
  const example = checked(
    JSON.parse(readFileSync("fixtures/peaktech-gpio5.json")),
  );
  const step = example.steps[2];
  assert.equal(activeOutput(step, 1), undefined);
  assert.equal(readingText(activeOutput(step, 2)), "9.60 kΩ");
  assert.equal(readingText(example.steps[4].preview), "NO TONE");
  for (const fields of [
    { unit: "V" },
    { precision: 7 },
    { value: 20 },
    { state: "OL" },
    { fromAction: 4 },
    { dial: "ac" },
  ]) {
    assert.throws(
      () =>
        checked({
          ...example,
          steps: [{ ...step, preview: { ...step.preview, ...fields } }],
        }),
      { status: 422 },
    );
  }
  for (const [dial, mode, unit] of [
    ["hz", "frequency", "Hz"],
    ["mA", "current", "mA"],
    ["ac", "voltage", "V"],
  ]) {
    const preview = { kind: "meter", value: 1, unit, dial };
    checked({
      ...example,
      steps: [{ ...step, mode, actions: [], leads: [], preview }],
    });
  }
});
test("Scope geometry and timing use trigger-relative seconds and volts", () => {
  const p = checked(
    JSON.parse(readFileSync("fixtures/rigol-compensation.json")),
  ).steps.at(-1).preview;
  const square = p.channels[0];
  const pts = samples(square, p);
  assert(pts.some(([t, v]) => t === 0 && v === square.high));
  assert(pts.some(([t, v]) => t === 0.0005 && v === square.low));
  assert(pts.some(([t, v]) => t === 0.001 && v === square.high));
  const boot = d.steps[6].preview;
  const ramp = boot.channels.find((c) => c.channel === 2);
  const [, [a], [b]] = samples(ramp, boot);
  assert(Math.abs((-a / (b - a)) * ramp.high - boot.trigger.level) < 1e-8);
  assert(
    samples(
      boot.channels.find((c) => c.channel === 1),
      boot,
    ).every(([, v]) => v === 0),
  );
  for (const wave of waves) {
    const c = { channel: 1, vDiv: 1, wave, low: 0, high: 3.3 };
    if (["pulse", "reset", "ramp"].includes(wave)) c.duration = 0.0005;
    if (["train", "square", "uart"].includes(wave)) c.period = 0.001;
    if (wave === "custom")
      c.points = [
        [0, 0],
        [0.001, 3.3],
      ];
    const preview = {
      kind: "scope",
      device: "rigol",
      timeDiv: 0.0002,
      channels: [c],
    };
    checked({ ...d, steps: [{ ...d.steps[6], preview }] });
    assert(samples(c, preview).flat().every(Number.isFinite));
  }
  assert.throws(() =>
    checked({
      ...d,
      steps: [{ ...d.steps[6], preview: { ...boot, channels: [ramp, ramp] } }],
    }),
  );
});

import { resolveText } from "./src/language.ts";
test("Localized display fallback and validation retain legacy strings", () => {
  const title = { en: "Test", ru: "Тест", es: "Prueba", "pt-BR": "Teste" };
  assert.equal(resolveText(title, "de"), title.en);
  assert.equal(resolveText(title, "es"), title.es);
  assert.equal(resolveText({ fr: "Essai" }, "ru"), "Essai");
  assert.equal(resolveText("original", "ru"), "original");
  assert.deepEqual(checked({ ...d, title }).title, title);
  for (const bad of [
    {},
    { en: " " },
    { en: 34 },
    { bad_tag: "Test" },
    { ru: "A", RU: "B" },
  ]) {
    assert.throws(() => checked({ ...d, title: bad }), { status: 422 });
  }
});
test("Device names and multiline descriptions survive v1 storage without changing wiring", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "bw-names-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const copy = structuredClone(d);
  const first = copy.devices[0];
  const name = "Стол 2 / A+B";
  first.name = copy.devices[1].name = name;
  first.description = { en: "Shelf A\nNear the window", ru: "Полка А\nУ окна" };
  copy.devices[1].description = "Plain\ntext";
  assert.deepEqual(importFile(JSON.parse(JSON.stringify(checked(copy)))), copy);
  const before = snapshot(d, d.steps[0], true);
  const after = snapshot(copy, copy.steps[0], true);
  assert.deepEqual(checked(after).devices[0].description, first.description);
  assert.equal(after.devices[0].name, name);
  assert.deepEqual(compare(before, after, { layout: true }).changes, []);
  assert.equal(wiringKey(before), wiringKey(after));
  const a = analyze(before), b = analyze(after);
  assert.deepEqual(b.warnings, a.warnings);
  assert.deepEqual(b.findings, a.findings);
  assert.deepEqual([...b.pins.keys()].map(b.net), [...a.pins.keys()].map(a.net));
  const item = previews(dir).save(copy);
  const reopened = previews(dir);
  const { devices } = reopened.get(item.id).diagram;
  assert.deepEqual(devices, copy.devices);
  devices[0].description = { de: "Am Fenster" };
  devices[0].name = "D01-N01 C3 Odin";
  const result = reopened.save({ devices }, item.id, item.revision, true).diagram;
  assert.deepEqual(result.devices[0], { ...first, name: devices[0].name, description: { ...first.description, de: "Am Fenster" } });
  for (const bad of [{ name: 7 }, { description: ["bad"] }]) {
    const invalid = { ...copy, devices: [{ ...first, ...bad }, ...copy.devices.slice(1)] };
    assert.throws(() => checked(invalid));
    assert.throws(() => importFile(invalid));
  }
});

test("PATCH preserves language entries, including nested preview notes", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "bw-lang-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const store = previews(dir);
  const item = store.save(d);
  const steps = structuredClone(d.steps);
  steps[0].preview.note = { fr: "Exemple" };
  const changed = store.save(
    { steps, title: { de: "Prüfung" } },
    item.id,
    item.revision,
    true,
  ).diagram;
  assert.deepEqual(changed.steps[0].preview.note, {
    ...d.steps[0].preview.note,
    fr: "Exemple",
  });
  assert.deepEqual(changed.title, { ...d.title, de: "Prüfung" });
});

import { forStep, editLayout } from "./src/stepLayout.ts";
test("Step layout isolates wire ends, routing, placement and power", () => {
  const original = structuredClone(d);
  const s = d.steps[0];
  const view = forStep(d, s);
  view.devices = view.devices.map((a) =>
    a.id === "DMM" ? { ...a, x: a.x + 42 } : a,
  );
  view.wires = view.wires.map((w) =>
    w.id === "red" ? { ...w, to: "board:i44", via: undefined } : w,
  );
  view.power = "on";
  const edited = editLayout(d, view, s);
  const saved = checked(
    JSON.parse(JSON.stringify({ ...d, steps: [edited, ...d.steps.slice(1)] })),
  );
  const restored = forStep(saved, saved.steps[0]);
  assert.equal(restored.wires.find((w) => w.id === "red").to, "board:i44");
  assert.equal(restored.wires.find((w) => w.id === "red").via, undefined);
  assert.deepEqual(restored.devices, view.devices);
  assert.match(
    analyze(saved, saved.steps[0]).warnings.join(),
    /Disconnect power/,
  );
  assert.deepEqual(
    forStep(saved, saved.steps[1]).devices,
    forStep(d, d.steps[1]).devices,
  );
  assert.deepEqual(d, original);
});
test("Step-only circuits resolve before net analysis and reject invalid references", () => {
  const layout = {
    removed: ["pull"],
    added: [{ ...d.wires[0], id: "local", to: "board:i44" }],
  };
  const sample = (layout) => ({ ...d, steps: [{ ...d.steps[0], layout }] });
  const local = checked(sample(layout));
  assert.deepEqual(analyze(local, local.steps[0]).warnings, []);
  assert.match(
    analyze(d, {
      ...d.steps[0],
      layout: { removed: ["pull"] },
    }).warnings.join(),
    /Disconnected/,
  );
  for (const bad of [
    { wires: [{ id: "red", to: "board:no" }] },
    { wires: [{ id: "missing" }] },
    { devices: [{ id: "esp", mount: "missing" }] },
    { removed: ["red"] },
    { added: [d.wires[0]] },
    { devices: [{ id: "DMM", settings: { bad: "x" } }] },
  ])
    assert.throws(() => checked(sample(bad)), { status: 422 });
});

import { helpFor } from "./src/help.ts";
import { catalog } from "./src/catalog.ts";
import { languages } from "./src/language.ts";
test("Offline help covers all panel controls, ESP buttons and headers", () => {
  for (const type of ["meter", "scope", "probe", "esp"]) {
    const keys =
      type === "esp"
        ? ["RST", "BOOT", ...catalog.esp.pins.map((p) => p.id)]
        : Object.keys(catalog[type].panel.controls);
    for (const key of keys)
      for (const lang of Object.keys(languages)) {
        const h = helpFor({ type }, key, lang);
        assert.ok(
          h?.text && h.heading && h.source?.startsWith("https://"),
          type + " " + key + " " + lang,
        );
      }
  }
  assert.match(helpFor({ type: "scope" }, "cursor", "ru").text, /ΔX/);
  assert.match(helpFor({ type: "esp" }, "J1.7", "ru").text, /CHIP_PU/);
});

import { snapshot, emptyState } from "./src/current.ts";
test("Step completion persists in preview JSON and never changes bench evidence", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "bw-progress-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const store = previews(dir);
  const original = store.save(d);
  const saved = structuredClone(d);
  saved.steps[0].completed = true;
  saved.steps[1].completed = false;
  const updated = store.save(saved, original.id, original.revision);
  assert.notEqual(updated.revision, original.revision);
  const { createdAt: made, updatedAt: last, ...loaded } = store.get(original.id).diagram;
  assert.ok(Date.parse(made) <= Date.parse(last));
  assert.deepEqual(importFile(JSON.parse(JSON.stringify(loaded))), saved);
  assert.deepEqual(snapshot(loaded, loaded.steps[0], true, "/preview/test"),
    snapshot(d, d.steps[0], true, "/preview/test"));
  const { createdAt, updatedAt, ...stored } = store.save(d, original.id, updated.revision).diagram;
  assert.deepEqual(stored, d);
  for (const completed of ["true", 1, null]) {
    const bad = { ...d, steps: [{ ...d.steps[0], completed }] };
    assert.throws(() => checked(bad), { status: 422 });
    assert.throws(() => importFile(bad));
  }
});

test("current state flattens one step and never inherits a procedure", () => {
  const blank = checked(emptyState());
  assert.equal(blank.kind, "current-state");
  assert.throws(() => checked({ ...d, kind: "current-state" }));
  assert.throws(() => checked({ ...blank, kind: "other" }));
  const step = {
    ...d.steps[6],
    layout: { devices: [{ id: d.devices[0].id, x: 111 }] },
  };
  const result = checked(snapshot(d, step, true, "/diagrams/gpio5-boot-check"));
  assert.equal(result.devices[0].x, 111);
  assert.equal(result.power, step.power);
  assert.deepEqual(result.steps, []);
  assert.deepEqual(
    result.wires
      .filter((w) => w.kind === "lead")
      .map((w) => w.id)
      .sort(),
    [...step.leads].sort(),
  );
  assert.equal(result.verification.en, blank.verification.en);
  assert.deepEqual(importFile(JSON.parse(JSON.stringify(result))), result);
  assert.ok(snapshot(d, step, false).wires.every((w) => w.kind === "circuit"));
});

import { coords } from "./src/layout.ts";
import { rewire, asProcedure } from "./src/model.ts";

test("Observed, inferred and loose wires cannot satisfy continuity", () => {
  const board = { id: "bb", type: "bb830", x: 0, y: 0 };
  const wire = {
    id: "w",
    kind: "circuit",
    from: "bb:a1",
    to: "bb:j5",
    color: "#123456",
  };
  const diagram = {
    ...emptyState(),
    devices: [
      board,
      { id: "end", type: "loose", connector: "bare", x: 20, y: 80 },
    ],
    wires: [wire],
    requiredNets: [[wire.from, wire.to]],
  };
  for (const evidence of [
    undefined,
    "observed",
    "inferred",
    "unverified",
    "verified",
  ]) {
    const data = checked({ ...diagram, wires: [{ ...wire, evidence }] });
    const { net, warnings } = analyze(data);
    assert.equal(net("bb:a1") === net("bb:j5"), evidence === "verified");
    assert.equal(warnings.length, evidence === "verified" ? 0 : 1);
  }
  const open = rewire({ ...wire, evidence: "verified" }, "to", "end:test");
  assert.equal(open.evidence, "inferred");
  assert.throws(() =>
    checked({ ...diagram, wires: [{ ...open, evidence: "verified" }] }),
  );
  const { net } = analyze(
    checked({
      ...diagram,
      kind: "temporary",
      wires: [{ ...open, evidence: undefined }],
    }),
  );
  assert.notEqual(net(wire.from), net(open.to));
  assert.equal(asProcedure(diagram).wires[0].evidence, "unverified");
});

test("Bent resistor legs follow exact holes while the OLED rides on the board without joining it", () => {
  const board = { id: "bb", type: "bb830", x: 0, y: 0 };
  const r = {
    id: "R",
    type: "resistor",
    x: 305,
    y: 120,
    rotation: 270,
    mount: "bb",
    leadHoles: ["c15", "T+8"],
    evidence: "inferred",
  };
  const oled = { id: "display", type: "sh1106", carrier: "bb", x: 600, y: 40 };
  const data = checked({ ...emptyState(), devices: [board, r, oled] });
  const moved = place(data, { ...r, x: 410 });
  const rotated = place(moved, { ...board, rotation: 90 });
  for (const d of [data, moved, rotated]) {
    const pts = coords(d.devices),
      { net, mounts } = analyze(d);
    assert.deepEqual(pts.get("R:1"), pts.get("bb:c15"));
    assert.deepEqual(pts.get("R:2"), pts.get("bb:T+8"));
    assert.equal(mounts.size, 2);
    assert.notEqual(net("R:1"), net("bb:c15"));
  }
  assert.equal(rotated.devices[2].rotation, 90);
  assert.throws(() =>
    checked({ ...data, devices: [board, { ...r, leadHoles: ["h0", "i1"] }] }),
  );
  assert.throws(() =>
    checked({ ...data, devices: [board, { ...oled, mount: "bb" }] }),
  );
});

import { devices as equipmentCatalog, discovery } from "./schema.mjs";
test("Every catalog contact is addressable in snapshots and procedures", () => {
  assert.equal(discovery.count, Object.keys(catalog).length);
  assert.equal(discovery.coverage.inventoryRows, 119);
  assert.equal(discovery.coverage.representedRows, 101);
  for (const [type, entry] of Object.entries(equipmentCatalog)) {
    assert.ok(
      entry.model &&
        entry.manufacturer &&
        entry.level &&
        entry.capabilities.rotation.length === 4,
    );
    assert.equal(new Set(entry.pins.map((p) => p.id)).size, entry.pins.length);
    const data = {
      ...emptyState(),
      devices: [
        { type, id: "dut", rotation: 90, x: 5, y: -1, name: "Unit A", description: "Line 1\nLine 2" },
        { type: "probe", id: "P", x: 20, y: 10 },
      ],
      wires: entry.pins.map((p, i) => ({
        id: "check" + i,
        kind: "lead",
        from: "P:tip",
        to: "dut:" + p.id,
        color: "#e08a47",
      })),
    };
    assert.deepEqual(
      importFile(JSON.parse(JSON.stringify(checked(data)))),
      data,
    );
    const points = coords(data.devices);
    for (const w of data.wires)
      assert.ok(points.get(w.to)?.every(Number.isFinite));
    // A mechanical part has no contact a lead could use.
    const step = { ...d.steps[0], leads: entry.pins.length ? ["check0"] : [] };
    assert.equal(entry.capabilities.wiring, entry.pins.length > 0);
    delete step.meter;
    delete step.mode;
    delete step.actions;
    delete step.preview;
    delete step.layout;
    checked({ ...data, kind: "walkthrough", steps: [step] });
  }
});
test("Supply compatibility, isolated bus, connector mismatch and repeated sensors", () => {
  const data = {
    ...emptyState(),
    kind: "temporary",
    devices: [
      "dc12",
      "dfr0523",
      "usb3",
      "esp",
      "dfr0845",
      "pico",
      "sen0601",
      "sen0601",
      "sen0601",
    ].map((type, i) => ({ id: "d" + i, type, x: i * 300, y: 0 })),
    wires: [
      ["d0:+", "d1:+"],
      ["d2:MicroB3", "d3:USB"],
      ["d4:GND", "d5:GND"],
    ].map(([from, to], i) => ({
      from,
      to,
      kind: "circuit",
      id: "w" + i,
      color: "#afefdb",
    })),
  };
  const warnings = analyze(checked(data)).warnings.join();
  assert.match(warnings, /DFR0523 requires/);
  assert.match(warnings, /does not fit/);
  assert.match(warnings, /bypasses RS485/);
});

import { reviewLayout } from "./src/photo.ts";
const photoFixture = () =>
  checked(JSON.parse(readFileSync("fixtures/photo-reconstruction.json")));
test("Photo reference retains exact contact locations and visual evidence", () => {
  const data = photoFixture();
  assert.deepEqual(reviewLayout(data), {
    warnings: [],
    screenshotReviewRequired: true,
  });
  assert.equal(data.wires.filter((w) => w.kind === "circuit").length, 9);
  assert.ok(data.wires.every((w) => w.evidence && w.evidence !== "verified"));
  const points = coords(data.devices);
  for (const [k, v] of Object.entries({
    "esp:J3.10": [272, 578],
    "R1:1": [512, 562],
    "R1:2": [624, 578],
    "brown:test": [792, 241],
    "hidden:test": [654, 509],
    "oled:SCL": [888, 408],
  }))
    assert.deepEqual(points.get(k), v);
  const { net } = analyze(data);
  assert.notEqual(net("board:j16"), net("board:j31"));
  assert.notEqual(net("esp:J3.10"), net("board:i16"));
});
test("Layout review flags valid but implausible drawings without editing them", () => {
  const data = photoFixture();
  data.wires[0].via = [
    [-240, 594],
    [-240, 1150],
    [1296, 1150],
    [1296, 594],
  ];
  data.wires[1].via = [
    [380, 594],
    [450, 594],
  ];
  data.wires[1].to = "board:h31";
  data.devices.find((x) => x.id === "esp").x++;
  data.devices.find((x) => x.id === "brown").x -= 500;
  const before = structuredClone(data);
  const codes = reviewLayout(checked(data)).warnings.map((w) => w.code);
  for (const code of [
    "detour",
    "outside",
    "fit",
    "bends",
    "hole-conflict",
    "misaligned",
    "distant-end",
  ])
    assert.ok(codes.includes(code), code);
  assert.deepEqual(data, before);
});
test("Unattached devices are reported and separate guide steps do not double-book a hole", () => {
  const data = photoFixture();
  delete data.devices.find((x) => x.id === "esp").mount;
  data.wires = [0, 1].map((n) => ({
    id: "test" + n,
    from: "P" + (n + 1) + ":tip",
    to: "board:j16",
    kind: "lead",
    color: "#ffaacc",
    evidence: "observed",
  }));
  data.steps = data.wires.map((w) => ({
    power: "off",
    leads: [w.id],
    title: "Review",
    instruction: "Check",
    expected: "Open",
    stop: "Stop",
  }));
  const warnings = reviewLayout(checked(data)).warnings;
  for (const code of ["no-mount", "carrier-only", "orphan"])
    assert.ok(
      warnings.some((w) => w.code === code),
      code,
    );
  assert.ok(!warnings.some((w) => w.code === "hole-conflict"));
});

test("Manual mounts and jumpers reserve holes before establishing continuity", () => {
  const b = { id: "board", type: "bb830", x: 0, y: 0 };
  const x = { id: "post", type: "post", x: 0, y: 0 };
  const p = catalog.post.pins[0];
  const base = {
    ...d,
    devices: [b, x],
    wires: [],
    steps: [],
    requiredNets: [],
  };
  const placed = place(base, { ...x, x: 32 - p.x, y: 78 - p.y });
  assert.equal(placed.devices[1].evidence, "unverified");
  const w = {
    id: "wire",
    from: "board:a1",
    to: "board:j2",
    kind: "circuit",
    color: "#123456",
    evidence: "unverified",
  };
  const draft = checked({ ...placed, wires: [w] });
  const { warnings, net } = analyze(draft);
  assert.ok(warnings.includes("board:a1 occupied twice."));
  assert.equal(net("board:a1"), net("board:e1"));
  assert.notEqual(net("board:a1"), net("board:j2"));
  assert.notEqual(net("board:a1"), net("post:leg"));
  assert.equal(
    rewire({ ...w, evidence: undefined }, "to", "board:b2").evidence,
    "unverified",
  );
});

import { dropTarget, hasDupontEnds, movedRoute } from "./src/wireMove.ts";
test("Exact endpoint snaps respect occupancy and keep physical confirmation out of continuity", () => {
  const board = { type: "bb830", id: "board", x: 0, y: 0, rotation: 90 };
  const w = {
    id: "green",
    kind: "circuit",
    from: "board:j6",
    to: "board:j21",
    color: "#16a34a",
    placementConfirmed: true,
    evidence: "observed",
  };
  const other = { ...w, id: "blue", from: "board:j9", to: "board:f22" };
  const data = checked({
    ...d,
    devices: [board],
    wires: [w, other],
    steps: [],
    requiredNets: [],
  });
  const analysis = analyze(data),
    points = coords(data.devices);
  const resolve = (k) =>
    dropTarget(
      points.get(k),
      points,
      data,
      data.wires,
      w,
      "to",
      analysis,
      true,
    );
  assert.equal(resolve("board:j22").key, "board:j22");
  assert.equal(resolve("board:j22").problem, undefined);
  assert.equal(resolve("board:f22").problem, "Occupied contact");
  assert.notEqual(analysis.net(w.from), analysis.net(w.to));
  const moved = rewire(w, "to", "board:j22");
  assert.equal(moved.placementConfirmed, undefined);
  assert.equal(moved.from, w.from);
  assert.equal(other.placementConfirmed, true);
  assert.equal(
    movedRoute(
      { ...w, via: [[3000, 5000]] },
      "to",
      points.get("board:j22"),
      points,
    ),
    undefined,
  );
  assert.throws(() =>
    checked({ ...data, wires: [{ ...w, placementConfirmed: "true" }] }),
  );
  const s = {
    ...d.steps[0],
    layout: { wires: [{ id: w.id, to: "board:j22" }] },
  };
  assert.equal(forStep(data, s).wires[0].placementConfirmed, undefined);
});

test("Independent axial tips keep terminal identity, bends and floating coordinates", () => {
  const board = { id:"board", type:"bb830", x:0,y:360 };
  const r={id:"R1",type:"resistor",x:363,y:490,rotation:270,mount:"board",leadHoles:["h21",[416,582]],leadVia:[[[352,550]],[[416,550]]],evidence:"verified"};
  const data = checked({...emptyState(),devices:[board,r]});
  const moved=place(data,{...r,x:410,y:462,rotation:90});
  for(const view of [data,moved,checked(importFile(JSON.parse(JSON.stringify(moved))))]){
    const {net,mounts}=analyze(view);
    assert.equal(net("R1:1"),net("board:j21"));
    assert.notEqual(net("R1:2"),net("board:h25"));
    assert.equal(mounts.size,1);
    assert.deepEqual(coords(view.devices).get("R1:2"),[416,582]);
    assert.deepEqual(view.devices[1].leadVia,r.leadVia);
  }
  const both={...r,leadHoles:["h21","h25"]};
  const {net}=analyze(checked({...data,devices:[board,both]}));
  assert.equal(net("R1:2"),net("board:f25"));
  assert.notEqual(net("R1:1"),net("R1:2"));
  const far={...r,leadVia:[[[800,550]],[]]};
  assert.ok(reviewLayout({...data,devices:[board,far]}).warnings.some(w=>w.code==="lead-reach"));
  for (const props of [{leadHoles:["h21","h21"]},{leadHoles:[[1,2],[3,4]]},{leadVia:[[[1]],[]]}])
    assert.throws(()=>checked({...data,devices:[board,{...r,...props}]}));
  const legacy={id:"R",type:"resistor",mount:"board",x:755,y:522,rotation:270};
  assert.deepEqual(place({...data,devices:[board,legacy]},{...legacy,x:500}).devices[1].leadHoles,["h44","h51"]);
});

import { oledSeat } from "./src/layout.ts";
test("OLED occupies row i, jumpers use j, standalone sockets retain terminal identity",()=>{
 const board={id:"board",type:"bb830",x:0,y:360};
 const screen={id:"oled",type:"sh1106",x:0,y:0};
 const oled=oledSeat(screen,board,"i54");
 assert.deepEqual([oled.x,oled.y,oled.rotation],[744,396,180]);
 const source={...emptyState(),devices:[board,oled]};
 const {mounts,net}=analyze(checked(source));
 for(const [i,p] of catalog.sh1106.pins.entries()){
  const pin="oled:"+p.id;
  assert.equal(mounts.get(pin),"board:i"+(54-i));
  assert.notEqual(net(pin),net("board:j"+(54-i)));
 }
 const verified=analyze(checked({...source,devices:[board,{...oled,evidence:"verified"}]}));
 assert.equal(verified.net("oled:SCL"),verified.net("board:j52"));
 assert.notEqual(verified.net("oled:SCL"),verified.net("board:j53"));
 assert.equal(analyze({...source,devices:[board,{...oled,x:745}]}).mounts.size,0);
 const wire={id:"w",kind:"circuit",from:"oled:VCC",to:"board:j54",fromConnector:"socket",toConnector:"pin",color:"#16a34a",evidence:"verified"};
 for(const style of [{},{fromConnector:"pin"},{toConnector:"socket"}]){
  const analysis=analyze(checked({...source,devices:[board,screen],wires:[{...wire,...style}]}));
  assert.equal(analysis.net("oled:VCC")===analysis.net("board:i54"),!Object.keys(style).length);
 }
});
test("Recorded USB state and movable probe clip survive a native round trip",()=>{
 const usb={type:"usb",id:"u",x:10,y:30,usbPower:"on"};
 const probe={type:"probe",id:"P",x:300,y:400,clipPosition:[108,92]};
 const data=checked(importFile(JSON.parse(JSON.stringify({...emptyState(),devices:[usb,probe]}))));
 assert.ok(analyze(data).warnings.some(w=>String(w).includes("USB marked ON")));
 assert.deepEqual(coords(data.devices).get("P:clip"),[408,492]);
 assert.deepEqual(coords(data.devices).get("P:tip"),[488,424]);
 assert.equal(analyze({...data,devices:[{...usb,usbPower:"off"}]}).pins.get("u:USB").source,false);
 assert.throws(()=>checked({...data,devices:[{...usb,clipPosition:[0,1]}]}));
});

import { flipMarkings } from "./src/layout.ts";
import { oppositeMarking } from "./src/catalog.ts";
test("BB830 alternate markings preserve all coordinates, step wiring and strip membership", () => {
  const example = structuredClone(d);
  const board = example.devices.find(x => x.id === "board");
  const esp = example.devices.find(x => x.id === "esp");
  const r = example.devices.find(x => x.id === "R1");
  Object.assign(esp, { x:board.x+21, y:board.y-44, rotation:90 });
  r.leadHoles = ["h44","h51"];
  example.requiredNets = [["board:j6","board:i6"]];
  example.steps[0].layout = {
    devices: [{id:"R1",leadHoles:["g43","h51"]}],
    added:[{id:"rail",kind:"circuit",from:"board:T+3",to:"board:B-4",color:"#123456",evidence:"observed"}],
    wires:[{id:example.wires[0].id,from:"board:j6"}],
  };
  const reversed = checked(flipMarkings(checked(example),"board"));
  const old = coords(example.devices), next = coords(reversed.devices);
  for(const p of catalog.bb830.pins)
    assert.deepEqual(next.get("board:"+oppositeMarking(p.id)),old.get("board:"+p.id));
  const view = forStep(reversed,reversed.steps[0]);
  const {mounts,net} = analyze(reversed,reversed.steps[0]);
  assert.equal(mounts.get("esp:J3.10"),"board:b6");
  assert.equal(mounts.get("esp:J1.15"),"board:i1");
  assert.equal(net("board:a6"),net("board:b6"));
  assert.notEqual(net("board:a6"),net("board:j6"));
  assert.equal(mounts.get("R1:1"),"board:d43");
  assert.equal(view.wires[0].from,"board:a6");
  assert.equal(view.wires.at(-1).from,"board:T-3");
  assert.equal(view.wires.at(-1).to,"board:B+4");
  assert.deepEqual(reversed.requiredNets,[["board:a6","board:b6"]]);
  assert.deepEqual(flipMarkings(reversed,"board"),example);
  const b=reversed.devices.find(x=>x.id==="board");
  const oled=oledSeat({id:"display",type:"sh1106",x:0,y:0},b,"i1");
  assert.equal(contacts(oled,b).get("display:SDA"),"board:i4");
  assert.throws(()=>checked({...example, devices:[{...esp,reversedMarkings:true},board]}));
});

import { espObstructions, covered, snap, reservedHoles } from "./src/layout.ts";
import { leadDrop } from "./src/wireMove.ts";
import { clearanceFixture } from "./clearance-fixture.mjs";
test("Antenna fixture keeps observed wire separate and resistor tips independent", () => {
  const fixture = clearanceFixture();
  const copy = checked(importFile(JSON.parse(JSON.stringify(fixture))));
  assert.deepEqual(copy, fixture);
  const { net } = analyze(copy);
  assert.equal(net("board:j31"), net("R1:1"));
  assert.notEqual(net("R1:1"), net("R1:2"));
  assert.notEqual(net("esp:J3.10"), net("R1:1"));
  const planned = analyze({ ...copy, wires: copy.wires.map(({ evidence, ...wire }) => wire) });
  assert.equal(planned.net("esp:J3.10"), planned.net("R1:1"));
  assert.notEqual(planned.net("R1:1"), planned.net("R1:2"));
});

test("BB830 readable 63 to 1, ESP antenna excludes only its projected holes", () => {
  const [b, esp] = clearanceFixture().devices;
  const devices=[b,esp,oledSeat({id:"oled",type:"sh1106",x:0,y:0},b,"b10")];
  const base=checked({...emptyState(),power:"unknown",devices});
  const a=analyze(base), points=coords(devices);
  for(const [key,hole] of Object.entries({"esp:J3.10":"i53","esp:J3.7":"i50","esp:J1.2":"b45","oled:VCC":"b10","oled:GND":"b9","oled:SCL":"b8","oled:SDA":"b7"}))
    assert.equal(a.mounts.get(key),"board:"+hole);
  const antennaHoles = parts => new Set([...espObstructions(parts, [])].filter(([,r])=>r==="antenna").map(([k])=>k));
  const mask=antennaHoles(devices);
  assert.equal(mask.size,12);
  for(const col of [41,42,43]) for(const row of "cdefgh") {
    const k="board:"+row+col, blocked="defg".includes(row);
    assert.equal(mask.has(k),blocked,k);
    assert.equal(covered(b,a.pins.get(k),[esp]),blocked,k);
    const p=points.get(k);
    assert.equal(!!dropTarget(p,points,base,[],{from:"board:a1"},"to",a,true).problem,blocked);
    assert.equal(!!leadDrop(p,points,base,[],"R1:1",a).problem,blocked);
    assert.equal(!!snap({id:"post",type:"post",x:p[0]-8,y:p[1]-28},devices).mount,!blocked);
  }
  assert.deepEqual(antennaHoles(place(base,{...b,rotation:90}).devices),mask);
  assert.ok(antennaHoles([b,{...esp,x:esp.x+48}]).has("board:e38"));
  const bad=checked({...base,wires:[{id:"w",kind:"circuit",from:"board:e41",to:"board:a1",color:"#111111"}]});
  assert.ok(reviewLayout(bad).warnings.some(w=>w.code==="blocked-hole"));
  assert.equal(analyze(bad).net("board:e41"),analyze(bad).net("board:a41"));
  assert.throws(()=>checked({...d,steps:[{...d.steps[0],power:"unknown"}]}));
});

import { boardDefaults, boardHoleIds } from "./src/catalog.ts";

for (const [type, split, dims, firstX, gap] of [
  ["bb830", false, [165.1, 54.6, 8.5], 32, 32],
  ["prt12615", true, [165.1, 54.29, 9.68], 24, 48],
  ["mb102", false, [165, 55, 10], 1016, 32],
]) {
  test(
    type + " breadboard physical grid, independent strips and rail segments",
    () => {
      const { pins, placement } = equipmentCatalog[type];
      assert.deepEqual(placement.dimensionsMm, dims);
      assert.equal(placement.splitRails, split);
      assert.deepEqual(new Set(pins.map((p) => p.id)), boardHoleIds);
      assert.equal(new Set(pins.map((p) => p.x + "," + p.y)).size, 830);
      const board = { type, id: "b", x: 0, y: 0 };
      const data = checked({ ...emptyState(), devices: [board] });
      const xy = coords(data.devices);
      assert.equal(xy.get("b:a1")[0], firstX);
      assert.equal(xy.get("b:f1")[1] - xy.get("b:e1")[1], 48);
      const { net } = analyze(data);
      const strips = new Set();
      for (let i = 1; i <= 63; i++) {
        for (const rows of ["abcde", "fghij"]) {
          const root = net("b:" + rows[0] + i);
          for (const row of rows) assert.equal(net("b:" + row + i), root);
          strips.add(root);
        }
      }
      assert.equal(strips.size, 126);
      for (const rail of ["T+", "T-", "B+", "B-"]) {
        const prefix = "b:" + rail;
        assert.equal(xy.get(prefix + 26)[0] - xy.get(prefix + 25)[0], gap);
        for (let i = 1; i <= 50; i++)
          assert.equal(
            net(prefix + i),
            net(prefix + (split && i > 25 ? 26 : 1)),
          );
        assert.equal(net(prefix + 25) !== net(prefix + 26), split);
      }
      assert.equal(
        new Set(pins.map((p) => net("b:" + p.id))).size,
        split ? 134 : 130,
      );
      const override = checked({
        ...data,
        devices: [{ ...board, splitRails: !split }],
      });
      const other = analyze(override);
      assert.equal(other.net("b:T-25") === other.net("b:T-26"), split);
      if (type !== "bb830")
        assert.throws(() =>
          checked({ ...data, devices: [{ ...board, reversedMarkings: true }] }),
        );
    },
  );

  test(
    type +
      " breadboard mounting, blocked drops and all socket IDs through rotation",
    () => {
      const fixture = clearanceFixture(type);
      const [board, esp, resistor] = fixture.devices;
      const spark = type === "prt12615";
      // A new PRT-12615 lies turned like the owner's board. This fixture
      // starts unturned, the rotation follows below.
      assert.deepEqual({ ...board, ...boardDefaults(type) }, spark ? { ...board, rotation: 180 } : board);
      const first = spark ? "i11" : "i53";
      const blocked = spark ? "board:e22" : "board:e42";
      const oled = oledSeat(
        { id: "lcd", type: "sh1106", x: 0, y: 0 },
        board,
        spark ? "b54" : "b10",
      );
      const data = checked({ ...fixture, devices: [...fixture.devices, oled] });
      const initial = analyze(data);
      assert.equal(initial.mounts.get("esp:J3.10"), "board:" + first);
      assert.equal(
        initial.mounts.get("lcd:SDA"),
        spark ? "board:b57" : "board:b7",
      );
      assert.equal(initial.mounts.size, 36);
      assert.equal(
        initial.mounts.get("R1:1"),
        "board:" + resistor.leadHoles[0],
      );
      const [wire] = data.wires;
      const planned = analyze({
        ...data,
        wires: [{ ...wire, evidence: "verified" }],
      });
      assert.equal(planned.net("R1:1"), planned.net("esp:J3.10"));
      assert.notEqual(planned.net("R1:2"), planned.net("esp:J3.10"));
      const wrong = analyze({
        ...data,
        wires: [{ ...wire, fromConnector: "socket", evidence: "verified" }],
      });
      assert.notEqual(wrong.net(wire.from), wrong.net(wire.to));
      assert.match(wrong.warnings.join(), /male pin/);
      const base = coords(data.devices);
      let view = data;
      for (const angle of [90, 180, 270, 360]) {
        const next = {
          ...board,
          rotation: ((board.rotation || 0) + angle) % 360,
        };
        view = place(view, next);
        const saved = JSON.stringify(view);
        view = checked(importFile(JSON.parse(saved)));
        assert.equal(JSON.stringify(view), saved);
        const a = analyze(view),
          points = coords(view.devices);
        assert.deepEqual(a.mounts, initial.mounts);
        assert.equal(view.wires[0].from, wire.from);
        assert.equal(view.wires[0].to, wire.to);
        const part = view.devices.find((x) => x.id === esp.id);
        const snapped = snap(
          { ...part, mount: undefined, x: part.x + 2 },
          view.devices,
        );
        assert.equal(snapped.mount, "board");
        assert.equal(
          contacts(snapped, next).get("esp:J3.10"),
          "board:" + first,
        );
        for (const id of boardHoleIds) {
          const key = "board:" + id;
          const [x, y] = base.get(key);
          const dx = x - 528,
            dy = y - 526;
          const [u, v] = [
            [-dy, dx],
            [-dx, -dy],
            [dy, -dx],
            [dx, dy],
          ][angle / 90 - 1];
          assert.deepEqual(points.get(key), [528 + u, 526 + v], key);
        }
        for (const key of [
          blocked,
          "board:" + resistor.leadHoles[0],
          "board:a32",
        ]) {
          const p = points.get(key);
          const drop = dropTarget(
            p,
            points,
            view,
            view.wires,
            wire,
            "from",
            a,
            true,
          );
          const lead = leadDrop(p, points, view, view.wires, "R1:2", a);
          for (const result of [drop, lead]) {
            assert.equal(a.mounts.get(result.key) ?? result.key, key);
            assert.equal(!!result.problem, key !== "board:a32");
          }
        }
        for (const key of [
          wire.from,
          "board:" + resistor.leadHoles[0],
          blocked,
        ]) {
          const [u, v] = points.get(key);
          const post = { type: "post", id: "tp", x: u - 8, y: v - 28 };
          assert.equal(snap(post, view.devices, view.wires).mount, undefined);
        }
        const [x, y] = points.get("board:a32");
        const post = snap(
          { type: "post", id: "post", x: x - 8, y: y - 28 },
          view.devices,
        );
        assert.equal(contacts(post, next).get("post:leg"), "board:a32");
      }
      assert.deepEqual(view.wires, data.wires);
      const bad = { ...data, wires: [{ ...wire, to: blocked }] };
      assert.ok(
        reviewLayout(bad).warnings.some((w) => w.code === "blocked-hole"),
      );
    },
  );
}

test("Mixed breadboards isolate sockets and step-specific rail overrides", () => {
  const view = clearanceFixture("prt12615");
  const board = view.devices[0];
  const base = checked({
    ...view,
    devices: [
      board,
      { id: "other", type: "mb102", x: 1200, y: 0 },
      { id: "oled", type: "sh1106", carrier: "other", x: 1400, y: 50 },
    ],
    wires: [
      {
        ...view.wires[0],
        from: "board:T+1",
        to: "other:T+1",
        evidence: "verified",
      },
    ],
  });
  const a = analyze(base);
  assert.equal(a.mounts.size, 0);
  assert.notEqual(a.net("board:a1"), a.net("other:a1"));
  assert.equal(a.net("board:T+1"), a.net("other:T+50"));
  assert.notEqual(a.net("board:T+26"), a.net("other:T+50"));
  const step = {
    power: "off",
    leads: [],
    layout: {
      devices: [
        { id: "board", splitRails: false },
        { id: "other", splitRails: true },
      ],
    },
  };
  const b = analyze(base, step);
  assert.equal(b.net("board:T+26"), b.net("other:T+25"));
  assert.notEqual(b.net("board:T+26"), b.net("other:T+26"));
  for (const id of ["board", "other"])
    assert.equal(
      b.pins.get(id + ":T+1").group === b.pins.get(id + ":T+50").group,
      id === "board",
    );
  assert.throws(() =>
    checked({ ...base, wires: [{ ...base.wires[0], from: "board:a0" }] }),
  );
});

import { usbFixture } from "./clearance-fixture.mjs";
test("USB clearance follows the physical plug, without changing sockets or nets", () => {
  const d = usbFixture(), [board, esp] = d.devices;
  const mask = espObstructions(d.devices, d.wires);
  const loose = espObstructions(d.devices, []);
  const a = analyze(d), points = coords(d.devices);
  const reserved = reservedHoles(d.devices, "", d.wires);
  assert.equal(a.mounts.get("esp:J1.15"), "board:b58");
  assert.equal(a.mounts.get("esp:J3.1"), "board:i44");
  assert.equal(a.net("board:e62"), a.net("board:a62"));
  assert.notEqual(a.net("board:e62"), a.net("board:f62"));
  assert.equal([...mask.values()].filter(r=>r==="pcb").length, 90);
  assert.equal([...mask.values()].filter(r=>r==="usb").length, 10);
  assert.equal(mask.get("board:e58"), "pcb");
  assert.equal(mask.has("board:b58"), false);
  for (let col = 59; col <= 63; col++) for (const row of "abcdefghij") {
    const k = "board:" + row + col, p = points.get(k);
    const usb = "ef".includes(row);
    assert.equal(mask.get(k), usb ? "usb" : undefined,k);
    assert.equal(loose.has(k), false,k);
    assert.equal(reserved.has(k), usb,k);
    assert.equal(!!dropTarget(p,points,d,d.wires,d.wires[0],"to",a,true).problem,usb,k);
    assert.equal(!!leadDrop(p,points,d,d.wires,"R1:1",a).problem,usb,k);
    assert.equal(!!snap({type:"post",id:"tp",x:p[0]-8,y:p[1]-28},d.devices,d.wires).mount,!(usb),k);
  }
  for(const rotation of [0,90,270]){
    const view=place(d,{...board,rotation});
    assert.deepEqual(espObstructions(view.devices,view.wires),mask);
  }
  const moved=espObstructions([board,{...esp,x:esp.x+96}],d.wires);
  assert.equal(moved.get("board:f53"),"usb");
  assert.equal(moved.has("board:f59"),false);
  const rotated=espObstructions([board,{...esp,rotation:270}],d.wires);
  assert.equal(rotated.get("board:e43"),"usb");
  assert.equal(rotated.get("board:f59"),"antenna");
  const bad={...d,wires:[...d.wires,{...d.wires[0],id:"conflict",from:"board:e59",to:"board:a12"}]};
  assert.ok(reviewLayout(bad).warnings.some(w=>w.code==="blocked-hole" && w.message.includes("USB plug")));
  assert.ok(analyze(bad).warnings.some(w=>String(w).includes("USB plug")));
  const guide={...bad,steps:[{leads:[]},{leads:["plug"]}]};
  assert.deepEqual(reviewLayout(guide).warnings.filter(w=>w.code==="blocked-hole").map(w=>w.step),[2]);
});

test("Dupont jumper ends stay editable when a scope probe grips either end", () => {
  const devices = ["probe", "scope", "meter", "usb", "bb830"].map(type => ({ id: type, type }));
  const supports = (from, to, kind = "circuit") =>
    hasDupontEnds(devices, { from, to, kind });
  assert.ok(supports("bb830:j50", "bb830:f30"));
  assert.ok(supports("bb830:a45", "probe:tip"));
  assert.ok(supports("probe:tip", "bb830:h35"));
  assert.ok(!supports("probe:tip", "bb830:h35", "lead"));
  for (const end of ["probe:BNC", "probe:clip", "scope:CH1", "meter:COM", "usb:USB"]) {
    assert.ok(!supports("bb830:a45", end));
    assert.ok(!supports(end, "probe:tip"));
  }
});
import { meterLeadRoute } from "./src/layout.ts";
test("Meter leads are handheld: drawn below the meter and touching exposed metal", () => {
  const meter = { id: "M", type: "meter", x: 0, y: 0 };
  // Socket (127,294) to a target above-left: down, around the left side, up.
  assert.deepEqual(
    meterLeadRoute([meter], { from: "M:COM", to: "x:y" }, [[127, 294], [-300, -100]]),
    [[127, 294], [127, 378], [-34, 378], [-34, -100], [-300, -100]],
  );
  // Meter at the far end, target to the right: mirrored on the right side.
  assert.deepEqual(
    meterLeadRoute([meter], { from: "x:y", to: "M:VΩ" }, [[600, 100], [162, 294]]),
    [[600, 100], [234, 100], [234, 362], [162, 362], [162, 294]],
  );
  // A route already leaving below the body is drawn as stored.
  const below = [[127, 294], [127, 500]];
  assert.deepEqual(meterLeadRoute([meter], { from: "M:COM", to: "x:y" }, below), below);

  const x = structuredClone(d);
  x.wires.push(
    { id: "touch", kind: "lead", from: "DMM:COM", to: "esp:J3.15", color: "#161c27" },
    { id: "onjumper", kind: "lead", from: "DMM:VΩ", to: "board:j30", color: "#ff4e59" },
  );
  x.steps = [{ ...d.steps[0], leads: ["touch", "onjumper"], actions: [] }];
  delete x.steps[0].preview;
  const issues = analyze(validate(x), x.steps[0]).warnings.join();
  assert.doesNotMatch(issues, /is inserted|occupied twice/);
  const review = reviewLayout(validate(x)).warnings;
  assert.ok(!review.some((w) => w.code === "inserted-pin" || w.code === "hole-conflict"));
  // A permanent jumper on the same inserted pin still needs a free contact.
  const jumper = structuredClone(x);
  jumper.wires.push({ id: "jump", kind: "circuit", from: "esp:J3.15", to: "board:a1", color: "#16a34a" });
  assert.match(analyze(validate(jumper), jumper.steps[0]).warnings.join(), /esp:J3\.15 is inserted/);
  // A tip still cannot reach a socket covered by the ESP PCB.
  const covered = structuredClone(x);
  covered.wires.push({ id: "under", kind: "lead", from: "DMM:VΩ", to: "board:e30", color: "#ff4e59" });
  covered.steps[0].leads = ["touch", "under"];
  assert.ok(
    reviewLayout(validate(covered)).warnings.some((w) => w.code === "blocked-hole" && w.id === "under"),
  );
});
import { meterRanges } from "./src/controls.ts";
import { meterRange, overRange, readingUnits } from "./src/outputs.ts";
test("A meter result names diode or continuity at the shared position and the lit symbols", () => {
  const at = (preview) => {
    const x = structuredClone(d);
    Object.assign(x.steps[0], { mode: "continuity", actions: [], preview });
    return x;
  };
  const both = (preview) => { validate(at(preview)); checked(at(preview)); };
  const neither = (preview, reason) => {
    assert.throws(() => validate(at(preview)), reason);
    assert.throws(() => checked(at(preview)), { status: 422 });
  };
  both({ kind: "meter", dial: "continuity", function: "diode", state: "OL", annunciators: ["USB"] });
  both({ kind: "meter", dial: "continuity", function: "diode", value: 0.62, unit: "V", precision: 3 });
  both({ kind: "meter", dial: "continuity", function: "continuity", state: "OL" });
  both({ kind: "meter", dial: "continuity", value: 0.2, unit: "Ω", precision: 1, annunciators: ["USB", "HOLD", "MAX"] });
  // A diode test reads volts and never sounds.
  neither({ kind: "meter", dial: "continuity", function: "diode", value: 0.2, unit: "Ω" }, /reading, unit or range/);
  neither({ kind: "meter", dial: "continuity", function: "diode", state: "continuity" }, /continuity selector/);
  neither({ kind: "meter", dial: "continuity", value: 0.6, unit: "V" }, /reading, unit or range/);
  neither({ kind: "meter", dial: "continuity", state: "OL", annunciators: ["MAX", "MIN"] }, /annunciators/);
  neither({ kind: "meter", dial: "continuity", state: "OL", annunciators: ["AUTO"] }, /annunciators/);
  // Only the shared position has a function.
  const ohms = structuredClone(d);
  ohms.steps[0].preview = { ...ohms.steps[0].preview, function: "diode" };
  assert.throws(() => validate(ohms), /function needs the continuity selector/);
  assert.throws(() => checked(ohms), { status: 422 });
  assert.deepEqual(readingUnits({ dial: "continuity", function: "diode" }), ["V"]);
  assert.deepEqual(readingUnits({ dial: "continuity" }), ["Ω"]);
});
test("Meter RANGE follows the PeakTech manual and rejects readings that would show OL", () => {
  const at = (value) => {
    const x = structuredClone(d);
    x.steps[0].actions = [
      { device: "DMM", control: "range", value, instruction: "Range" },
    ];
    return x;
  };
  // Fixture step 0 expects about 9.6 kΩ on the Ω position.
  assert.equal(d.steps[0].preview.unit, "kΩ");
  assert.equal(meterRange(d, d.steps[0]), undefined);
  validate(at("auto"));
  validate(at("60 kΩ"));
  assert.throws(() => validate(at("6 kΩ")), /exceeds the manual range 6 kΩ/);
  assert.throws(() => validate(at("6 V")), /does not exist at this selector/);
  assert.ok(meterRanges.ohms.includes("60 MΩ") && meterRanges.dc[0] === "600 mV");
  assert.equal(overRange(5.999, "kΩ", "6 kΩ"), false);
  assert.equal(overRange(6, "kΩ", "6 kΩ"), true);
  assert.equal(overRange(-41, "mV", "600 mV"), false);
  assert.equal(overRange(10, "A", "10 A"), false);
});

// IDs published before contacts moved onto the drawn connectors.
const moduleIds = {
  dfr0845: "T R - + 12V GND A B IN+ IN-", sen0601: "VCC GND A B",
  fit0737: "A B USB", dfr0523: "D + - M+ M-", dfr0457: "VIN GND VOUT control",
  ina260: "VCC GND SDA SCL VIN+ VIN- Alert VBus", dc12: "+ -", dc595: "+ -",
  dc5: "+ -", float: "1 2", jumper: "1 2", sen0454: "V+ GND COM NO NC",
  tps63070: "IN OUT GND EN PG", bq25185: "DCIN BATT LOAD GND USB", solar: "+ -",
  pico: "A B AWG USB GND", xvf3800: "USB AUX SPK", usb3: "A MicroB3",
  usbExtension: "A socket",
};
test("Drawn contacts keep legacy IDs, stay inside the part and can be clicked separately", () => {
  for (const [type, ids] of Object.entries(moduleIds)) {
    const now = catalog[type].pins.map((p) => p.id);
    for (const id of ids.split(" ")) assert.ok(now.includes(id), type + ":" + id);
  }
  for (const [type, m] of Object.entries(catalog)) {
    if (!m.pins.some((p) => p.contact)) continue;
    for (const [i, p] of m.pins.entries()) {
      // A breadboard can mix grouped holes with external terminals.
      assert.ok(p.contact || (isBoard(type) && p.group), type + ":" + p.id);
      assert.ok(p.x >= 7 && p.x <= m.w - 7 && p.y >= 7 && p.y <= m.h - 7, type + ":" + p.id);
      for (const q of m.pins.slice(i + 1))
        // One breadboard pitch, as for neighbouring holes.
        assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 15.5, type + ":" + p.id + "/" + q.id);
    }
  }
  // The recorded bench uses this cable. Its box and contact must not move.
  assert.deepEqual([catalog.usb.w, catalog.usb.h, catalog.usb.pins[0].x, catalog.usb.pins[0].y], [148, 44, 144, 22]);
});
test("Barrel plugs join both poles of a matching jack and terminal ways stay separate", () => {
  const flow = () => checked(JSON.parse(readFileSync("fixtures/screw-terminal-flow.json")));
  const { net, warnings } = analyze(flow());
  assert.doesNotMatch(warnings.join(), /Disconnected|Barrel|barrel plug needs/);
  assert.equal(net("supply:+"), net("soil:VCC"));
  assert.equal(net("supply:-"), net("soil:GND"));
  assert.notEqual(net("supply:+"), net("supply:-"));
  assert.equal(new Set([1, 2, 3, 4].map((n) => net("splice:" + n + "a"))).size, 4);

  const photo = flow();
  photo.wires[0].evidence = "observed";
  assert.notEqual(analyze(photo).net("supply:+"), analyze(photo).net("adapter:+"));

  const wrong = flow();
  wrong.devices[0].type = "dc595";
  assert.match(analyze(checked(wrong)).warnings.join(), /do not match[\s\S]*Disconnected|Disconnected[\s\S]*do not match/);
  assert.notEqual(analyze(wrong).net("supply:+"), analyze(wrong).net("adapter:+"));

  const bare = flow();
  bare.wires[0].to = "adapter:+";
  assert.match(analyze(checked(bare)).warnings.join(), /needs a matching jack/);

  const pump = flow();
  pump.devices.push({ id: "pump", type: "dfr0523", x: 900, y: 0 });
  pump.wires.push({ id: "bad", kind: "circuit", from: "adapter:+", to: "pump:+", color: "#d73b3b" });
  assert.match(analyze(checked(pump)).warnings.join(), /DFR0523 requires/);
});

import { cableKit, cableEnds, unplug } from "./src/cable.ts";
import { seatCable } from "./src/layout.ts";
const gravity = () => checked(JSON.parse(readFileSync("fixtures/gravity-cable.json")));
test("Gravity cable joins four separate conductors by socket position only while plugged", () => {
  const d = gravity();
  const { net, mounts, warnings } = analyze(d);
  assert.doesNotMatch(warnings.join(), /Disconnected|disconnected|occupied|needs a/);
  const order = { T: "green", R: "blue", "-": "black", "+": "red" };
  Object.entries(order).forEach(([pin, color], i) => {
    assert.equal(mounts.get("cable:" + (i + 1)), "iso:" + pin);
    assert.equal(net("iso:" + pin), net("cable:" + color));
  });
  assert.equal(new Set(Object.values(order).map((c) => net("cable:" + c))).size, 4);
  assert.equal(net("iso:T"), net("esp:J3.13"));
  assert.equal(net("iso:R"), net("esp:J3.14"));

  // Recoloring a wire cannot change a function.
  const recolored = gravity();
  recolored.wires[0].color = "#d9302c";
  assert.equal(analyze(recolored).net("iso:T"), analyze(recolored).net("esp:J3.13"));

  const out = gravity();
  const i = out.devices.findIndex((x) => x.id === "cable");
  out.devices[i] = unplug(out.devices[i]);
  const open = analyze(checked(JSON.parse(JSON.stringify(out))));
  assert.equal(open.warnings.filter((w) => /^Disconnected/.test(w)).length, 4);
  assert.equal(open.net("cable:green"), open.net("esp:J3.13"));
  assert.notEqual(open.net("cable:green"), open.net("iso:T"));

  for (const change of [{ rotation: 180 }, { x: 604 }]) {
    const bad = gravity();
    Object.assign(bad.devices[i], change);
    assert.equal(contacts(bad.devices[i], bad.devices[6]).size, 0);
  }
  const state = { ...gravity(), kind: "current-state" };
  assert.notEqual(analyze(state).net("iso:T"), analyze(state).net("cable:green"));
  assert.throws(() => checked({ ...gravity(), devices: gravity().devices.map((x) => x.id === "cable" ? { ...x, mount: "board" } : x) }));
  assert.throws(() => checked({ ...gravity(), devices: gravity().devices.map((x) => x.id === "tx" ? { ...x, mount: "iso" } : x) }));
});
test("Gravity cable snaps in every rotation, follows its module and avoids used sockets", () => {
  for (const rotation of [0, 90, 180, 270]) {
    const iso = { id: "iso", type: "dfr0845", x: 100, y: 50, rotation };
    const seat = seatCable({ id: "c", type: "gravityCable", x: 0, y: 0 }, iso);
    assert.equal(contacts(seat, iso).size, 4);
    const near = { ...seat, mount: undefined, rotation: 0, x: seat.x + 9, y: seat.y - 7 };
    const d = { ...emptyState(), kind: "temporary", devices: [iso, near] };
    const placed = place(d, near);
    assert.equal(placed.devices[1].mount, "iso");
    assert.equal(placed.devices[1].evidence, undefined);
    assert.equal(place({ ...d, kind: "current-state" }, near).devices[1].evidence, "unverified");
    const moved = place(placed, { ...iso, x: 300, y: -20, rotation: (rotation + 90) % 360 });
    assert.equal(contacts(moved.devices[1], moved.devices[0]).size, 4);
    const pulled = place(placed, { ...placed.devices[1], x: placed.devices[1].x + 70 });
    assert.equal(pulled.devices[1].mount, undefined);
    const kit = cableKit({ ...d, devices: [iso] }, placed.devices[1]);
    const wired = { ...d, devices: [iso, ...kit.devices], wires: kit.wires };
    const away = place(wired, { ...placed.devices[1], y: placed.devices[1].y + 80 });
    assert.equal(away.wires[0].via[0][1], kit.wires[0].via[0][1] + 80);
    assert.deepEqual(away.wires[0].via.slice(1), kit.wires[0].via.slice(1));
    assert.deepEqual(place(away, placed.devices[1]).wires, kit.wires);
    const wire = { id: "w", from: "iso:R", to: "c:green", color: "#ffffff", kind: "circuit" };
    assert.equal(snap(near, d.devices, [wire]).mount, undefined);
    const second = { ...near, id: "c2" };
    assert.equal(snap(second, [...placed.devices, second], []).mount, undefined);
  }
});
test("Gravity cable kit has four loose female ends with editable free ends and fixed crimps", () => {
  const iso = { id: "iso", type: "dfr0845", x: 0, y: 0 };
  const base = { ...emptyState(), kind: "temporary", devices: [iso] };
  const kit = cableKit(base, seatCable({ id: "c", type: "gravityCable", x: 0, y: 0 }, iso));
  const d = checked({ ...base, devices: [iso, ...kit.devices], wires: kit.wires });
  assert.deepEqual(d.wires.map((w) => w.from), ["c:green", "c:blue", "c:black", "c:red"]);
  assert.ok(d.wires.every((w) => w.toConnector === "socket"));
  assert.equal(d.devices.filter((x) => x.type === "loose" && x.connector === "socket").length, 4);
  assert.equal(cableEnds(d, d.devices[1]).length, 4);
  const again = cableKit(d, { id: "c", type: "gravityCable", x: 500, y: 0 });
  const ids = [...d.wires, ...d.devices].map((x) => x.id);
  assert.ok(again.wires.every((w) => !ids.includes(w.id)));

  const data = { ...d, devices: [...d.devices, { id: "P", type: "pico", x: 600, y: 0 }] };
  const points = coords(data.devices), state = analyze(data), w = data.wires[0];
  const drop = (key, side) => dropTarget(points.get(key), points, data, data.wires, w, side, state, true);
  assert.equal(drop("P:A", "to").problem, undefined);
  assert.equal(drop("P:A", "to").key, "P:A");
  assert.match(drop("P:A", "from").problem, /Crimped/);
  assert.match(drop("c:blue", "to").problem, /Crimped/);
  assert.equal(drop("iso:T", "to").problem, "Occupied contact");

  const hole = gravity();
  hole.wires[0].to = "board:j20";
  assert.match(analyze(checked(hole)).warnings.join(), /needs a male pin/);
});

import { stamped, modified } from "./previews.mjs";
import { finished } from "./src/model.ts";
test("Saved dates belong to the server and completion needs every step", (t) => {
  const forged = { ...d, createdAt: "1999-01-01T00:00:00Z", updatedAt: "2099-01-01T00:00:00Z" };
  const first = stamped(forged, 0, 1000);
  assert.equal(first.createdAt, "1970-01-01T00:00:00.000Z");
  assert.equal(first.updatedAt, "1970-01-01T00:00:01.000Z");
  checked(first);
  // Older files have no known creation date. Do not invent one.
  assert.ok(!Object.hasOwn(stamped(forged, undefined, 1000), "createdAt"));
  assert.throws(() => checked({ ...d, createdAt: "yesterday" }), { status: 422 });
  const dir = mkdtempSync(join(tmpdir(), "bw-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const store = previews(dir, () => 5000);
  const saved = store.save(forged);
  assert.equal(saved.diagram.createdAt, "1970-01-01T00:00:05.000Z");
  const patched = store.save({ createdAt: forged.createdAt }, saved.id, saved.revision, true);
  assert.equal(patched.diagram.createdAt, "1970-01-01T00:00:05.000Z");
  assert.equal(store.list()[0].updated, patched.diagram.updatedAt);
  const file = join(dir, saved.id + ".json");
  assert.ok(Date.now() - Date.parse(modified(d, file)) < 60000);

  const steps = (marks) => ({ steps: marks.map((completed) => ({ ...d.steps[0], completed })) });
  assert.equal(finished(steps([true, true])), true);
  assert.equal(finished(steps([true, undefined])), false);
  assert.equal(finished({ steps: [] }), false);
});

import { unitsPerMm } from "./src/catalog.ts";
import { pcbUnitsPerMm } from "./src/components/hardware/shared/pcb.ts";
import { extent, position, scale, worldBox } from "./src/layout.ts";
import { seatAt } from "./src/solder.ts";
import { model } from "./src/model.ts";
test("Parts are drawn at their real size next to the breadboard pitch", () => {
  assert.ok(Math.abs(unitsPerMm * 2.54 - 16) < 1e-9);
  for (const [type, m] of Object.entries(catalog)) {
    assert.ok(m.size?.ref, type + " size source");
    if (m.size.source === "compact") continue;
    const k = scale({ type });
    // Parts of a custom board share their own, exact scale.
    if (m.size.source === "pcb") {
      m.size.mm.forEach((mm, i) => assert.ok(Math.abs(m.size.at[i + 2] - mm * pcbUnitsPerMm) < 0.02, type));
      continue;
    }
    m.size.mm.forEach((mm, i) => {
      const ratio = (m.size.at[i + 2] * k) / (mm * unitsPerMm);
      assert.ok(ratio > 0.93 && ratio < 1.08, type + " axis " + i + " " + ratio.toFixed(2));
    });
  }
  // Keep the exceptions explicit so new parts cannot silently opt out of scale checks.
  const compact = [
    "debugCable", "gravityCable", "loose", "meter", "post", "probe", "scope", "sen0601",
    // Functional connector maps with illustrative spacing.
    "grovePico", "dfr0848", "dfr0924", "groveXiao", "xiaoExpansion", "max17048", "pca9548",
    "sbcBuck02", "zy12pdg", "zy12pdn", "dfr0095",
    // Shortened cables and holder, enlarged blades.
    "qtCable", "qtMale", "debugMale", "debugFemale", "litze4", "delock83043", "bh18650w", "miniFuse3A",
  ];
  assert.deepEqual(Object.keys(catalog).filter(t => catalog[t].size.source === "compact").sort(), compact.sort());
});
test("Resized parts keep saved connector positions and mounted cables", () => {
  const at = (type, id) => { const p = catalog[type].pins.find((p) => p.id === id); return [p.x, p.y]; };
  assert.deepEqual(["T", "R", "-", "+"].map((id) => at("dfr0845", id)), [[126, 242], [150, 242], [174, 242], [198, 242]]);
  assert.deepEqual(["VCC", "GND", "A", "B"].map((id) => at("sen0601", id)), [[420, 23], [420, 53], [420, 83], [420, 113]]);
  assert.deepEqual([catalog.dfr0845.w, catalog.dfr0845.h, catalog.sen0601.w, catalog.sen0601.h], [320, 256, 430, 136]);
  for (const rotation of [0, 90, 180, 270]) {
    const soil = { id: "s", type: "sen0601", x: 100, y: 50, rotation };
    const e = extent(soil), b = worldBox(soil);
    assert.ok(Math.abs(Math.max(b.r - b.l, b.b - b.t) - e.w) < 1e-6 && e.x < 0);
  }
});
import { chain, drawn, pinRole, proof, wireRole } from "./src/chain.ts";
const rolesOf = (d) => {
  const g = drawn(d, d.wires);
  return Object.fromEntries(d.wires.map((w) => [w.id, wireRole(g, w).join(" · ")]));
};
test("Wire roles name the function instead of the color", () => {
  const cable = rolesOf(gravity());
  assert.deepEqual(cable, {
    "cable-green": "UART TX · GPIO18", "cable-blue": "UART RX · GPIO19",
    "cable-black": "GND", "cable-red": "3.3 V",
  });
  const recolored = gravity();
  recolored.wires.forEach((w) => (w.color = "#ffffff"));
  assert.deepEqual(rolesOf(recolored), cable);
  const tag = (id) => pinRole("dfr0845", catalog.dfr0845.pins.find((p) => p.id === id));
  // The module prints 12V and GND twice and has a third ground on the logic side.
  assert.equal(new Set(["12V", "IN+", "GND", "IN-", "-"].map(tag)).size, 5);
  const flow = JSON.parse(readFileSync("fixtures/screw-terminal-flow.json"));
  assert.equal(rolesOf(flow).busA, "RS485 A");
  // Meter leads of separate tests share a socket without joining nets.
  const d = gravity();
  d.devices.push({ id: "DMM", type: "meter", x: 1200, y: 0 });
  for (const to of ["v33:test", "gnd:test"])
    d.wires.push({ id: "m" + to[0], kind: "lead", from: "DMM:COM", to, color: "#000000" });
  assert.equal(rolesOf(d)["cable-red"], "3.3 V");
  assert.equal(rolesOf(d).mg, "COM · GND");
});
test("Signal chain crosses modules but leaves unrelated parts out", () => {
  const d = gravity();
  d.devices.push({ id: "soil", type: "sen0601", x: -900, y: -60 }, { id: "oled", type: "sh1106", x: 1400, y: 0 });
  for (const [from, to] of [["iso:A", "soil:A"], ["iso:B", "soil:B"], ["iso:12V", "soil:VCC"], ["iso:GND", "soil:GND"], ["oled:SDA", "board:a11"], ["oled:GND", "board:b40"]])
    d.wires.push({ id: from.replace(":", "-"), from, to, kind: "circuit", color: "#ffffff" });
  const g = drawn(d, d.wires);
  for (const device of ["iso", "soil"]) {
    const c = chain(g, { device });
    assert.deepEqual(c.order.map((l) => l.map((x) => x.id)), [["esp"], ["iso"], ["soil"]], device);
    assert.ok(!c.devices.has("oled") && !c.wires.has("oled-SDA"));
  }
  const one = chain(g, { pins: ["cable:green", "tx:test"] });
  assert.ok(one.wires.has("cable-green") && one.wires.has("iso-A") && !one.wires.has("cable-red"));
  assert.equal(chain(g, { device: "board" }), undefined);
  // Focus follows the drawing. It must not look like continuity.
  d.wires[0].evidence = "unverified";
  assert.ok(chain(drawn(d, d.wires), { device: "iso" }).wires.has("cable-green"));
  assert.notEqual(analyze(d).net("cable:green"), analyze(d).net("tx:test"));
  assert.deepEqual(proof({ evidence: "inferred" }), { electrical: false, physical: false, photo: false, drawn: true });
  assert.equal(proof({ evidence: "inferred", placementConfirmed: true }).drawn, false);
});
import { crossings, tidy, wireLength } from "./src/tidy.ts";
test("Tidy changes free geometry only and shortens an untidy layout", () => {
  for (const file of ["photo-reconstruction", "gravity-cable", "screw-terminal-flow", "peaktech-gpio5", "gpio5-boot-check"]) {
    const d = checked(JSON.parse(readFileSync("fixtures/" + file + ".json")));
    const before = structuredClone(d);
    for (const move of [false, true]) {
      const e = checked(tidy(d, d.wires, { move, jumpers: false }));
      assert.deepEqual(d, before, "input untouched");
      const bare = (x) => ({
        ...x,
        devices: x.devices.map(({ x, y, ...rest }) => rest),
        wires: x.wires.map(({ via, ...rest }) => rest),
        steps: x.steps.map(({ layout, ...rest }) => rest),
      });
      assert.deepEqual(bare(e), bare(d), file);
      assert.deepEqual([...analyze(e, e.steps[0]).mounts], [...analyze(d, d.steps[0]).mounts]);
      for (const [i, x] of d.devices.entries())
        if (!move || x.mount === "board" || x.type === "bb830" || ["probe", "post"].includes(x.type))
          assert.deepEqual([e.devices[i].x, e.devices[i].y], [x.x, x.y], file + " " + x.id);
      for (const [i, w] of d.wires.entries())
        if (w.from.startsWith("board:") && w.to.startsWith("board:")) assert.deepEqual(e.wires[i].via, w.via);
    }
  }
  const mess = gravity();
  mess.wires.forEach((w, i) => (w.via = [[900 - i * 90, -300 + i * 40], [1400 + i * 50, 900 - i * 60], [-300 + i * 80, 900 - i * 30]]));
  const clean = tidy(mess, mess.wires, { move: false, jumpers: false });
  assert.ok(wireLength(clean, clean.wires) < wireLength(mess, mess.wires) / 2);
  assert.ok(crossings(clean, clean.wires) < crossings(mess, mess.wires));
  // Absolute step positions travel with their moved module.
  const guide = gravity();
  guide.devices.find((x) => x.id === "iso").x += 2000;
  guide.devices.find((x) => x.id === "cable").x += 2000;
  const cable = guide.devices.find((x) => x.id === "cable");
  guide.steps = [{ title: "a", instruction: "a", expected: "a", stop: "a", power: "off", leads: [],
    layout: { devices: [{ id: "cable", mount: null, x: cable.x, y: cable.y + 70 }] } }];
  const moved = checked(tidy(checked(guide), guide.wires, { move: true, jumpers: false }));
  const now = moved.devices.find((x) => x.id === "cable");
  assert.notEqual(now.x, cable.x);
  assert.deepEqual([moved.steps[0].layout.devices[0].x, moved.steps[0].layout.devices[0].y], [now.x, now.y + 70]);
});

import { measurements } from "./measurements.mjs";
import { meterContacts, wiringKey } from "./src/measurements.ts";
import { revision as hashOf } from "./previews.mjs";
const meterGuide = () => checked(JSON.parse(readFileSync("fixtures/peaktech-gpio5.json")));
function bench(t) {
  const dir = mkdtempSync(join(tmpdir(), "bw-measured-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  let diagram = meterGuide(), clock = Date.UTC(2026, 5, 1);
  const load = () => {
    const text = JSON.stringify(diagram);
    return { diagram, text, revision: hashOf(text) };
  };
  const store = measurements(dir + "/measurements", () => clock++);
  const input = (more = {}) => ({
    source: { kind: "diagram", id: "guide", revision: load().revision },
    step: 3, quantity: "resistance", value: 9.91, unit: "kΩ", from: "board:j30", to: "board:j21", ...more,
  });
  return { store, load, input, dir, edit: (f) => f(diagram) };
}
test("Measurements keep the reading, step and exact revision", (t) => {
  const { store, load, input, edit, dir } = bench(t);
  assert.deepEqual(store.list(), []);
  const before = load().text;
  const saved = store.create(input({ verdict: "pass", power: "off", note: "R1 in circuit", measuredAt: "2026-05-31T10:00:00+02:00" }), load);
  assert.deepEqual([saved.value, saved.unit, saved.from, saved.to, saved.power, saved.origin], [9.91, "kΩ", "board:j30", "board:j21", "off", "manual"]);
  assert.equal(saved.measuredAt, "2026-05-31T08:00:00.000Z");
  assert.deepEqual(saved.step, { index: 3, title: meterGuide().steps[2].title });
  assert.equal(load().text, before, "Recording never edits the diagram");
  // A later edit leaves the record and its stored diagram alone.
  edit((d) => { d.title = "Edited"; d.wires.pop(); });
  const reopened = measurements(dir + "/measurements");
  assert.deepEqual(reopened.get(saved.id), saved);
  assert.equal(JSON.stringify(reopened.diagram(saved.id)), before);
  assert.throws(() => store.create({ ...input(), source: saved.source }, load), { status: 412 });
  const second = store.create(input(), load);
  assert.equal(second.verdict, undefined, "No verdict unless the author gives one");
  assert.equal(second.power, "unknown");
  assert.equal(store.list({ kind: "diagram", id: "guide" }).length, 2);
  assert.equal(store.list({ kind: "preview", id: "guide" }).length, 0);
  store.remove(saved.id);
  assert.throws(() => store.get(saved.id), { status: 404 });
  assert.throws(() => store.get("../guide"), { status: 404 });
});
test("Measurements refuse incomplete, invented or misplaced readings", (t) => {
  const { store, load, input } = bench(t);
  const bad = [
    [{ value: undefined }, /value you read/], [{ state: "overload" }, /value you read/],
    [{ value: "9.9" }, /number/], [{ value: NaN }, /number/], [{ unit: "V" }, /unit/], [{ unit: undefined }, /unit/],
    [{ quantity: undefined }, /quantity/], [{ quantity: "smell" }, /quantity/],
    [{ from: "board:z99" }, /Unknown contact/], [{ to: undefined }, /both measured contacts/], [{ to: "board:j30" }, /both measured contacts/],
    [{ step: 99 }, /guide step/], [{ step: 0 }, /guide step/], [{ verdict: "verified" }, /verdict/], [{ power: "maybe" }, /power/],
    [{ measuredAt: "2031-01-01T00:00:00Z" }, /future/], [{ measuredAt: "soon" }, /time/],
    [{ expected: 10 }, /Unknown measurement field/], [{ evidence: "verified" }, /Unknown measurement field/], [{ id: "x" }, /Unknown measurement field/],
    [{ quantity: "continuity", value: 0, unit: undefined }, /unit/],
  ];
  for (const [change, message] of bad)
    assert.throws(() => store.create(input(change), load), (e) => e.status === 422 && message.test(e.message), JSON.stringify(change));
  assert.throws(() => store.create({ ...input(), source: undefined }, load), { status: 422 });
  assert.deepEqual(store.list(), []);
  const nothing = { quantity: undefined, value: undefined, unit: undefined, from: undefined, to: undefined };
  assert.throws(() => store.create(input(nothing), load), /reading or a note/);
  assert.equal(store.create(input({ ...nothing, note: "Smell of heat near U2" }), load).value, undefined);
  assert.equal(store.create(input({ quantity: "continuity", value: undefined, unit: undefined, state: "open" }), load).state, "open");
});
test("Only real wiring changes separate a measurement from the drawing", () => {
  const d = meterGuide(), step = d.steps[2], key = wiringKey(d, step);
  const changed = (f) => { const e = structuredClone(d); f(e); return wiringKey(e, e.steps[2]); };
  for (const f of [
    (e) => (e.steps[2].completed = true), (e) => (e.title = "x"), (e) => (e.updatedAt = "2026-01-01T00:00:00Z"),
    (e) => (e.wires[0].via = [[1, 2]]), (e) => (e.wires[0].evidence = "verified"), (e) => (e.wires[0].color = "#ffffff"),
    (e) => e.wires.reverse(), (e) => e.devices.reverse(), (e) => (e.devices.find((x) => x.type === "meter").x += 50),
    (e) => Object.assign(e.wires[0], { from: e.wires[0].to, to: e.wires[0].from }),
  ]) assert.equal(changed(f), key, String(f));
  for (const f of [
    (e) => e.wires.splice(e.wires.findIndex((w) => w.kind === "circuit"), 1),
    (e) => (e.wires.find((w) => w.kind === "circuit").to = "board:a60"),
    (e) => (e.devices.find((x) => x.type === "resistor").ohms = 4700),
    (e) => (e.devices.find((x) => x.type === "esp").x += 16),
  ]) assert.notEqual(changed(f), key, String(f));
  const { from, to } = meterContacts(d, step);
  const meter = step.meter + ":", ends = d.wires.filter((w) => step.leads.includes(w.id)).flatMap((w) => [w.from, w.to]);
  assert.ok(ends.includes(from) && ends.includes(to) && !from.startsWith(meter) && from !== to);
  assert.deepEqual(meterContacts(d, undefined), {});
});

import { captureFixture, asFiles } from "./capture-fixture.mjs";
import { readCapture, slots } from "./src/capture.ts";
import { channelContact } from "./src/measurements.ts";
import { deflateSync } from "node:zlib";
test("Scope captures keep true limits and narrow spikes without private metadata", async () => {
  const folder = captureFixture();
  const { analysis } = JSON.parse(folder["metadata.json"]).captures[0].channels[0];
  const csv = { ...folder };
  delete csv["capture-0001-CH1.u16le"];
  delete csv["capture-0001-CH2.u16le"];
  const [raw, text] = [await readCapture(asFiles(folder)), await readCapture(asFiles(csv))];
  for (const c of [raw, text]) {
    assert.deepEqual(c.channels.map((x) => x.name), ["CH1", "CH2"]);
    const [ch] = c.channels;
    assert.ok(Math.abs(ch.min - analysis.min_v) < 1e-9 && Math.abs(ch.max - analysis.max_v) < 1e-9);
    assert.equal(ch.samples, 50000);
    assert.ok(ch.low.length <= slots && ch.low.length === ch.high.length);
    // Two samples out of 50000 stay visible, in one slot only.
    assert.equal(ch.high.filter((v) => v > 4.9).length, 1);
    assert.ok(Math.abs(ch.start + 0.0002) < 1e-12);
    assert.deepEqual(c.trigger, { source: "CH1", edge: "rising", level: 1.5, forced: false });
    assert.equal(c.capturedAt, "2026-06-01T10:00:00.000Z");
    assert.doesNotMatch(JSON.stringify(c), /secret/i);
  }
  assert.equal(raw.files.length, 3);
  assert.equal(raw.files[1].sha256, hashOf(folder["capture-0001-CH1.u16le"]));

  const refuse = async (change, message) => {
    const next = { ...folder }, meta = JSON.parse(folder["metadata.json"]);
    change(next, meta);
    if (next["metadata.json"]) next["metadata.json"] = Buffer.from(JSON.stringify(meta));
    await assert.rejects(readCapture(asFiles(next)), message);
  };
  await refuse((f) => delete f["metadata.json"], /metadata\.json/);
  await refuse((f) => (f["capture-0001-CH1.u16le"] = f["capture-0001-CH1.u16le"].subarray(0, 100)), /incomplete/);
  await refuse((f) => { delete f["capture-0001-CH2.u16le"]; delete f["capture-0001-CH2.csv"]; }, /Also select capture-0001-CH2/);
  await refuse((f) => (f["capture-0001-CH1.u16le"] = f["capture-0001-CH2.u16le"].map(() => 0)), /does not match/);
  await refuse((f, m) => { m.status = "FAILED"; m.captured = false; m.captures = []; }, /no valid capture/);
  await refuse((f, m) => (m.backend = "other"), /not a capture/);
  await refuse((f, m) => (m.captures[0].channels[0].analysis.lost_data = true), /lost samples/);

  // PicoScope runs list many captures. Exactly one has to be chosen.
  const shot = (n) => ({ status: "CAPTURED", valid: true, triggered: null, trigger_direction: "none", sample_count: 3, sample_interval_s: 1e-6,
    nominal_pretrigger_samples: 0, completed_utc: "2026-06-01T10:00:00Z", raw_csv: `capture-000${n}.csv`, analysis: { min_v: 0, max_v: n, lost_data: false } });
  const run = {
    "metadata.json": Buffer.from(JSON.stringify({ schema_version: 1, backend: "windows-ps2000", status: "CAPTURED", captured: true, model: "2205A", channel: "A", probe_attenuation: 10, captures: [shot(1), shot(2)] })),
    "capture-0001.csv": Buffer.from("sample_index,probe_tip_v\r\n0,0\r\n1,1\r\n2,0.5\r\n"),
    "capture-0002.csv": Buffer.from("sample_index,probe_tip_v\n0,0\n1,2\n2,0.5\n"),
  };
  await assert.rejects(readCapture(asFiles(run)), /one capture/);
  delete run["capture-0001.csv"];
  const pico = await readCapture(asFiles(run));
  assert.deepEqual([pico.instrument, pico.channels[0].name, pico.channels[0].max, pico.channels[0].probe, pico.trigger], ["PicoScope 2205A", "A", 2, 10, undefined]);
});
test("An imported capture is stored as measured data and checked again", async (t) => {
  const { store, load, input } = bench(t);
  const capture = await readCapture(asFiles(captureFixture(4000)));
  capture.channels[0].at = "board:j30";
  const only = (change = {}) => ({ source: input().source, step: 3, capture: { ...structuredClone(capture), ...change } });
  const saved = store.create(only(), load);
  assert.deepEqual([saved.origin, saved.measuredAt, saved.value, saved.verdict], ["capture", capture.capturedAt, undefined, undefined]);
  assert.deepEqual(store.get(saved.id).capture, capture);
  const broken = (f) => { const c = structuredClone(capture); f(c); return () => store.create(only(c), load); };
  for (const f of [
    (c) => (c.channels[0].max = 99), (c) => c.channels[0].low.pop(), (c) => (c.channels[0].high[0] = -5), (c) => (c.serial = "x"),
    (c) => (c.channels[0].at = "nowhere:1"), (c) => (c.files[0].name = "../x"), (c) => (c.channels[1].name = "CH1"),
    (c) => (c.channels[0].low = Array(slots + 1).fill(0)), (c) => delete c.channels[0].low,
  ]) assert.throws(broken(f), { status: 422 }, String(f));
  const guide = checked(JSON.parse(readFileSync("fixtures/gpio5-boot-check.json")));
  const step = guide.steps.find((s) => channelContact(guide, s, "CH1"));
  assert.match(channelContact(guide, step, "CH1"), /:/);
  assert.equal(channelContact(guide, step, "CH4"), undefined);
});
// Smallest valid image, so no binary file is needed in the repository.
const pixel = (() => {
  const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = ~0; for (const v of b) c = crcTable[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const part = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), head = Buffer.alloc(4), tail = Buffer.alloc(4);
    head.writeUInt32BE(data.length); tail.writeUInt32BE(crc(body));
    return Buffer.concat([head, body, tail]);
  };
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), part("IHDR", Buffer.from("00000001000000010802000000", "hex")),
    part("IDAT", deflateSync(Buffer.from([0, 200, 30, 30]))), part("IEND", Buffer.alloc(0))]);
})();
test("Images are checked by content and stay beside an unchanged record", (t) => {
  const { store, load, input, dir } = bench(t);
  const saved = store.create(input(), load);
  const file = dir + "/measurements/" + saved.id + ".json", before = readFileSync(file, "utf8");
  const withImage = store.attach(saved.id, pixel, "image/png");
  const [image] = withImage.attachments;
  assert.deepEqual([image.type, image.size, image.sha256], ["image/png", pixel.length, hashOf(pixel)]);
  assert.equal(readFileSync(file, "utf8"), before);
  assert.deepEqual(store.image(saved.id, image.name).bytes, pixel);
  assert.equal(store.attach(saved.id, pixel, "image/png").attachments.length, 1, "The same image is stored once");
  assert.deepEqual(store.list()[0].attachments, [image]);
  for (const [bytes, type, status] of [
    [Buffer.from("<svg onload=alert(1)>"), "image/png", 415], [Buffer.from("<html>"), "image/webp", 415], [pixel, "image/jpeg", 415],
    [Buffer.alloc(0), "image/png", 413], [Buffer.concat([pixel, Buffer.alloc(10_000_001)]), "image/png", 413],
  ]) assert.throws(() => store.attach(saved.id, bytes, type), { status });
  for (const name of ["../" + saved.id + ".json", "x.png", "0".repeat(64) + ".png"])
    assert.throws(() => store.image(saved.id, name), { status: 404 });
  assert.throws(() => store.attach("../x", pixel, "image/png"), { status: 404 });
  store.remove(saved.id);
  assert.throws(() => readFileSync(dir + "/measurements/files/" + saved.id + "/" + image.name), { code: "ENOENT" });
});

import { compareReading, expectedTrace } from "./src/measurements.ts";
test("Expected limits are compared on display only and never become a pass", (t) => {
  const { store, load, input } = bench(t);
  const d = meterGuide(), step = d.steps[2], key = wiringKey(d, step);
  assert.deepEqual([step.preview.range, step.preview.unit, step.power], [[9.2, 10], "kΩ", "off"]);
  const read = (change, s = step) => compareReading(store.create(input({ power: "off", ...change }), load), s, key);
  assert.equal(read({}).result, "inside");
  assert.equal(read({ value: 9910, unit: "Ω" }).result, "inside");
  assert.equal(read({ value: 10, unit: "kΩ" }).result, "inside");
  assert.equal(read({ value: 0.2 }).result, "outside");
  for (const [change, reason] of [
    [{ power: undefined }, /power state/], [{ power: "on" }, /another power state/], [{ value: undefined, unit: undefined, state: "overload" }, /no number/],
    [{ quantity: "voltage", unit: "V", value: 9.5 }, /another quantity/],
  ]) {
    const c = read(change);
    assert.equal(c.result, "none", JSON.stringify(change));
    assert.match(c.reason, reason);
  }
  assert.equal(compareReading(store.create(input({ power: "off" }), load), step, "other").result, "none");
  // No limits, no result.
  const { preview, min, max, ...plain } = step;
  assert.equal(read({}, plain), undefined);
  assert.equal(read({ quantity: "voltage", unit: "V", value: 3.28 }, { ...plain, min: 3.2, unit: "V" }).result, "inside");
  assert.equal(read({ quantity: "voltage", unit: "mV", value: 3700 }, { ...plain, max: 3.6, unit: "V" }).result, "outside");
  for (const m of store.list()) assert.ok(!("verdict" in m) && !("comparison" in m));
});
test("An expected trace shares the time axis only with the same trigger", async () => {
  const guide = checked(JSON.parse(readFileSync("fixtures/gpio5-boot-check.json")));
  const step = guide.steps.find((s) => s.preview?.kind === "scope" && s.preview.trigger);
  const capture = await readCapture(asFiles(captureFixture(4000)));
  const source = "CH" + step.preview.trigger.source;
  const on = expectedTrace(step, { ...capture, trigger: { source, edge: "rising", forced: false } });
  assert.ok(on.length && on.some((c) => c.points.length > 1));
  for (const trigger of [undefined, { source, forced: true }, { source: "CH4", forced: false }])
    assert.ok(expectedTrace(step, { ...capture, trigger }).every((c) => !c.points.length));
  assert.deepEqual(expectedTrace(undefined, capture), []);
});

import { threads } from "./src/measurements.ts";
test("History groups readings by contact and quantity whatever happened to the step", async (t) => {
  const { store, load, input, edit } = bench(t);
  const one = store.create(input(), load);
  edit((d) => (d.steps[2].title = "Renamed"));
  const two = store.create(input({ value: 9.7 }), load);
  edit((d) => d.steps.splice(2, 1));
  const volts = store.create(input({ step: undefined, quantity: "voltage", value: 3.31, unit: "V" }), load);
  const capture = await readCapture(asFiles(captureFixture(4000)));
  capture.channels[0].at = "board:j30";
  capture.channels[1].at = "board:j21";
  const wave = store.create({ source: input().source, capture }, load);
  const note = store.create({ source: input().source, note: "Observation" }, load);
  const list = threads(store.list()).map((g) => [g.quantity, g.at, g.records.map((m) => m.id)]);
  assert.deepEqual(list, [
    ["waveform", "board:j21", [wave.id]],
    ["resistance", "board:j30", [two.id, one.id]],
    ["voltage", "board:j30", [volts.id]],
    ["waveform", "board:j30", [wave.id]],
    ["note", undefined, [note.id]],
  ]);
  assert.equal(store.diagram(one.id).steps.length, store.diagram(note.id).steps.length + 1);
});


import { electrical, reviewElectrical } from "./src/electrical.ts";
import { rules, severities } from "./src/ruleset.ts";
import { isBoard } from "./src/catalog.ts";
import { messages } from "./src/messages.ts";
const rig = (parts, links, extra = {}) =>
  checked({
    ...emptyState(), kind: "walkthrough",
    devices: Object.entries(parts).map(([id, x], i) => ({ id, x: i * 1200, y: 0, ...(typeof x === "string" ? { type: x } : x) })),
    wires: links.map(([from, to, more], i) => ({ id: "w" + i, kind: "circuit", from, to, color: "#ffffff", ...more })),
    ...extra,
  });
const found = (d, s) => electrical(d, s).findings;
const pick = (d, code, s) => found(d, s).filter((f) => f.code === code);
const esp = { esp: "esp" }, iso = { iso: "dfr0845" }, soil = { soil: "sen0601" };
const usbCable = (usbPower) => ({ usb: { type: "usb", usbPower } });
const uart = [["esp:J3.13", "iso:T"], ["esp:J3.14", "iso:R"], ["esp:J1.1", "iso:-"], ["esp:J1.2", "iso:+"]];
const sensor = [["iso:12V", "soil:VCC"], ["iso:GND", "soil:GND"], ["iso:A", "soil:A"], ["iso:B", "soil:B"]];
const pumpOk = [["esp:J3.10", "p:D"], ["esp:J1.1", "p:-"], ["R:1", "p:D"], ["R:2", "esp:J1.1"]];
const R = { R: { type: "resistor", ohms: 10000 } }, P = { p: "dfr0523" };
// A UPS board and a rechargeable battery plugged straight into its socket.
const ups = { u: "dfr0528" }, cell = (variant) => ({ type: "rechargeableBattery", ...(variant && { variant }) });
const plugged = [["c:+", "u:BAT+"], ["c:-", "u:BAT-"]];
// Turned so that both header rows cross the gap, in the middle of the board.
const seated = (type, more = {}) => {
  const board = { id: "b", type: "bb830", x: 0, y: 0 };
  const seats = model(board).pins.map((p) => seatAt({ id: "m", type, x: 0, y: 0, rotation: 90, ...more }, board, p.id)).filter((s) => s && analyze(checked({ ...emptyState(), devices: [board, s] })).findings.every((f) => f.severity !== "error"));
  const { id, ...seat } = seats[Math.floor(seats.length / 2)];
  return seat;
};
// A free pair of holes less than 15 mm in front of the antenna.
const near = (() => {
  const b = { id: "b", type: "bb830", x: 0, y: 0 }, m = { id: "m", ...seated("esp32c6devkitlipo") };
  const at = (hole) => position(b, model(b).pins.find((p) => p.id === hole)), [x, y] = position(m, { x: 80, y: -33 });
  const n = Array.from({ length: 58 }, (_, i) => i + 1).find((n) => Math.hypot(at("e" + n)[0] - x, at("e" + n)[1] - y) < 80 &&
    analyze(checked({ ...emptyState(), devices: [b, m, { id: "R", type: "resistor", x: 0, y: 0, mount: "b", leadHoles: ["e" + n, "e" + (n + 5)] }] })).findings.every((f) => f.severity !== "error"));
  return ["e" + n, "e" + (n + 5)];
})();
const i2c = (first, ...rest) => rest.flatMap((x) => [[first + ":SDA", x + ":SDA"], [first + ":SCL", x + ":SCL"]]);
const pair = (a, b) => [[a + ":A", b + ":A"], [a + ":B", b + ":B"]];
const lamps = { p: { type: "com20", polarity: "center-positive" }, a: { type: "cop20fs", polarity: "center-positive" }, b: { type: "cop20fs", polarity: "center-positive" } };
// [code, severity, certainty with untested links, diagram that has it, diagram that must not]
const ruleCases = [
  ["output-conflict", "error", "drawn", rig({ a: "dfr0845", b: "dfr0845" }, [["a:R", "b:R"]]), rig({ a: "dfr0845", b: "dfr0845" }, [["a:R", "b:T"]])],
  ["output-conflict", "error", "drawn", rig(P, [["p:M+", "p:M-"]]), rig({ ...P, i: "ina260", j: "ina260" }, [["i:Alert", "j:Alert"]])],
  ["gpio-joined", "risk", "unknown", rig(esp, [["esp:J3.10", "esp:J3.11"]]), rig({ ...esp, ...R }, [["esp:J3.10", "R:1"], ["R:2", "esp:J3.11"]])],
  ["strap-low", "risk", "drawn", rig({ ...esp, ...R }, [["esp:J3.5", "R:1"], ["R:2", "esp:J1.1"]]), rig({ ...esp, ...R }, [["esp:J3.5", "R:1"], ["R:2", "esp:J1.2"]])],
  ["strap-load", "risk", "unknown", rig({ ...esp, o: "sh1106" }, [["esp:J1.4", "o:SDA"]]), rig({ ...esp, o: "sh1106" }, [["esp:J1.5", "o:SDA"]])],
  ["strap-load", "risk", "unknown", rig({ ...esp, o: "sh1106" }, [["esp:J3.6", "o:SDA"]]), rig({ ...esp, q: "probe" }, [["esp:J3.6", "q:tip"]])],
  ["native-usb", "risk", "unknown", rig({ ...esp, ...iso }, uart), rig({ ...esp, ...iso }, [["esp:J3.8", "iso:T"], ["esp:J3.9", "iso:R"]])],
  ["nc-pad", "risk", "drawn", rig({ m: "esp32c3mini1", r: "smdResistor" }, [["m:4", "r:1"]]), rig({ m: "esp32c3mini1", r: "smdResistor" }, [["m:5", "r:1"]])],
  ["esp-second-supply", "risk", "drawn", rig({ ...esp, ...usbCable("off"), t: "tps63070" }, [["usb:USB", "esp:USB"], ["t:OUT", "esp:J1.2"]]), rig({ ...esp, t: "tps63070" }, [["t:OUT", "esp:J1.2"]])],
  ["esp-second-supply", "error", "drawn", rig({ ...esp, ...usbCable("on"), t: "tps63070" }, [["usb:USB", "esp:USB"], ["t:OUT", "esp:J1.2"]], { power: "on" }), rig({ ...esp, ...usbCable("on") }, [["usb:USB", "esp:USB"]], { power: "on" })],
  ["uart-swapped", "risk", "unknown", rig({ ...esp, ...iso }, [["esp:J3.3", "iso:T"], ["esp:J3.2", "iso:R"]]), rig({ ...esp, ...iso }, [["esp:J3.2", "iso:T"], ["esp:J3.3", "iso:R"]])],
  ["uart-direction", "unknown", "unknown", rig({ ...esp, ...iso }, uart), rig({ ...esp, ...iso }, [["esp:J3.2", "iso:T"], ["esp:J3.3", "iso:R"]])],
  ["bus-swapped", "error", "drawn", rig({ ...iso, ...soil, s: "terminalBlock" }, [["iso:A", "s:1a"], ["iso:B", "s:2a"], ["s:1b", "soil:B"], ["s:2b", "soil:A"]]), rig({ ...iso, ...soil, s: "terminalBlock" }, [["iso:A", "s:1a"], ["iso:B", "s:2a"], ["s:1b", "soil:A"], ["s:2b", "soil:B"]])],
  ["bus-short", "error", "drawn", rig(iso, [["iso:A", "iso:B"]]), rig({ ...iso, ...soil }, sensor)],
  ["bus-open", "risk", "drawn", rig({ ...iso, ...soil }, sensor.slice(0, 3)), rig({ ...iso, ...soil }, sensor)],
  ["bus-reference", "risk", "drawn", rig({ ...iso, ...soil }, sensor.filter((w) => w[0] !== "iso:GND")), rig({ ...iso, ...soil }, sensor)],
  ["sensor-supply", "risk", "drawn", rig({ ...iso, ...soil }, sensor.slice(1)), rig({ ...iso, ...soil }, sensor)],
  ["sensor-ground", "error", "drawn", rig({ ...esp, ...iso, ...soil }, [...sensor.slice(2), ["esp:J1.1", "soil:GND"]]), rig({ ...esp, ...iso, ...soil }, sensor)],
  ["supply-range", "error", "drawn", rig({ ...esp, ...soil }, [["esp:J1.2", "soil:VCC"]]), rig({ ...iso, ...soil }, sensor)],
  ["supply-range", "error", "drawn", rig({ ...iso, ...soil }, [["iso:GND", "soil:VCC"]]), rig({ d: "dc5", ...soil }, [["d:+", "soil:VCC"]])],
  ["supply-unknown", "unknown", "unknown", rig({ t: "tps63070", ...soil }, [["t:OUT", "soil:VCC"]]), rig(soil, [])],
  ["dual-feed", "note", "drawn", rig({ ...iso, d: "dc12" }, [["d:+", "iso:IN+"], ["d:-", "iso:IN-"]]), rig({ ...iso, ...soil }, sensor)],
  ["termination-unknown", "unknown", "unknown", rig({ ...iso, ...soil }, sensor), rig({ ...esp, ...iso }, uart)],
  ["control-floating", "risk", "drawn", rig({ ...esp, ...P }, [["esp:J3.10", "p:D"]]), rig({ ...esp, ...P, ...R }, pumpOk)],
  ["control-floating", "risk", "drawn", rig({ ...esp, p: "dfr0457", ...R }, [["esp:J3.10", "p:control"], ["R:1", "p:control"], ["R:2", "esp:J1.2"]]), rig({ ...esp, p: "dfr0457", ...R }, [["esp:J3.10", "p:control"], ["R:1", "p:control"], ["R:2", "p:GND"], ["p:GND", "esp:J1.1"]])],
  ["control-open", "risk", "drawn", rig({ ...P, d: "dc5" }, [["d:+", "p:+"]]), rig({ ...P, ...R, d: "dc5" }, [["d:+", "p:+"], ["R:1", "p:D"], ["R:2", "p:-"]])],
  ["pulldown-unknown", "unknown", "unknown", rig({ ...esp, ...P, R: "resistor" }, pumpOk), rig({ ...esp, ...P, ...R }, pumpOk)],
  ["control-reference", "risk", "drawn", rig({ ...esp, ...P }, [["esp:J3.10", "p:D"]]), rig({ ...esp, ...P, ...R }, pumpOk)],
  ["load-rating", "unknown", "unknown", rig({ ...P, d: "dc595" }, [["d:+", "p:+"]]), rig({ ...esp, ...P, ...R }, pumpOk)],
  ["pump-path", "error", "drawn", rig({ ...esp, p: "dfr0457" }, [["esp:J1.13", "p:VIN"]]), rig({ d: "dc12", p: "dfr0457" }, [["d:+", "p:VIN"]])],
  ["pump-supply", "error", "drawn", rig({ ...P, d: "dc12" }, [["d:+", "p:+"]]), rig({ ...P, d: "dc595" }, [["d:+", "p:+"]])],
  ["required-net-swapped", "error", "drawn",
    rig({ ...esp, ...iso }, [["esp:J3.14", "iso:T"], ["esp:J3.13", "iso:R"]], { requiredNets: [["esp:J3.13", "iso:T"], ["iso:R", "esp:J3.14"]] }),
    rig({ ...esp, ...iso }, uart, { requiredNets: [["esp:J3.13", "iso:T"], ["iso:R", "esp:J3.14"]] })],
  ["required-net-open", "error", "drawn", rig({ ...esp, ...iso }, [], { requiredNets: [["esp:J3.13", "iso:T"]] }), rig({ ...esp, ...iso }, uart, { requiredNets: [["esp:J3.13", "iso:T"]] })],
  ["rail-short", "error", "drawn", rig(esp, [["esp:J1.1", "esp:J1.2"]]), rig(esp, [["esp:J1.1", "esp:J1.6"]])],
  ["gpio-overvoltage", "error", "drawn", rig(esp, [["esp:J1.13", "esp:J3.10"]]), rig(esp, [["esp:J1.2", "esp:J3.10"]])],
  ["signal-level", "risk", "drawn", rig({ ...esp, s: "sht45" }, [["esp:J1.13", "s:VIN"], ["s:SDA", "esp:J3.10"]]), rig({ ...esp, s: "sht45" }, [["esp:J1.2", "s:VIN"], ["s:SDA", "esp:J3.10"]])],
  ["address-conflict", "error", "drawn", rig({ a: "ina260", b: { type: "ina260", address: 65 }, c: { type: "ina260", address: 65 } }, i2c("a", "b", "c")), rig({ b: { type: "ina260", address: 65 }, c: { type: "ina260", address: 68 } }, i2c("b", "c"))],
  ["address-unknown", "unknown", "unknown", rig({ a: "ina260", b: "ina260" }, i2c("a", "b")), rig({ a: "ina260", b: { type: "ina260", address: 65 }, s: "sht45", v: "veml7700" }, i2c("a", "b", "s", "v"))],
  ["baud-mismatch", "error", "drawn", rig({ a: { type: "sen0601", address: 1, baud: 9600 }, b: { type: "sen0641", address: 2, baud: 4800 } }, pair("a", "b")), rig({ a: { type: "sen0601", address: 1, baud: 4800 }, b: { type: "sen0641", address: 2, baud: 4800 } }, pair("a", "b"))],
  ["baud-unknown", "unknown", "unknown", rig({ a: "sen0601", b: "sen0641" }, pair("a", "b")), rig({ a: "sen0601", b: "sen0601" }, pair("a", "b"))],
  ["factory-jumper", "risk", "unknown", rig({ i: "ina260", d: "dc12" }, [["d:+", "i:VBus"]]), rig({ i: "ina260", d: "dc12" }, [["d:+", "i:VIN+"], ["d:+", "i:VBus"]])],
  ["isolation-bypass", "error", "drawn", rig(iso, [["iso:-", "iso:GND"]]), rig({ ...esp, ...iso }, uart)],
  ["multiple-sources", "error", "drawn", rig({ a: "dc5", b: "dc5" }, [["a:+", "b:+"]]), rig({ a: "dc5", b: "dc5" }, [["a:-", "b:-"]])],
  ["logic-supply", "error", "drawn", rig({ ...esp, ...iso }, [...uart.slice(0, 3), ["esp:J1.13", "iso:+"]]), rig({ ...esp, ...iso }, uart)],
  ["esp-inputs", "error", "drawn", rig({ ...esp, ...usbCable("on"), d: "dc5" }, [["usb:USB", "esp:USB"], ["d:+", "esp:J1.13"]], { power: "on" }), rig({ ...esp, ...usbCable("on") }, [["usb:USB", "esp:USB"]], { power: "on" })],
  ["usb-plug", "error", "drawn", rig({ ...esp, c: "usb3" }, [["c:MicroB3", "esp:USB"]]), rig({ ...esp, ...usbCable("off") }, [["usb:USB", "esp:USB"]])],
  ["connector-fit", "risk", "drawn", rig({ m: "rp2350w", ...R }, [["m:SWCLK", "R:1"]]), rig({ m: "rp2350w", ...R }, [["m:1", "R:1"]])],
  ["headers-missing", "risk", "drawn", rig({ b: "bb830", m: seated("esp32c6xiao") }, []), rig({ b: "bb830", m: seated("esp32c6xiao", { headers: true }) }, [])],
  ["antenna-near", "note", "drawn", rig({ b: "bb830", m: seated("esp32c6devkitlipo"), R: { type: "resistor", mount: "b", leadHoles: near } }, []), rig({ b: "bb830", m: seated("esp32c6devkitlipo") }, [])],
  ["supply-direction", "risk", "drawn", rig({ m: "esp32c6firebeetle", i: "ina260" }, [["m:P1.1", "i:VCC"]]), rig({ m: "esp32c6firebeetle", i: "ina260" }, [["m:P1.2", "i:VCC"]])],
  ["usb-charge-only", "note", "drawn", rig({ ...esp, usb: { type: "usb", usbData: "charge" } }, [["usb:USB", "esp:USB"]]), rig({ ...esp, usb: { type: "usb", usbData: "data" } }, [["usb:USB", "esp:USB"]])],
  ["usb-power-state", "risk", "drawn", rig({ ...esp, ...usbCable("on") }, []), rig({ ...esp, ...usbCable("on") }, [], { power: "on" })],
  ["barrel-mismatch", "error", "drawn", rig({ d: "dc595", j: "dcJackScrew" }, [["d:plug", "j:jack"]]), rig({ d: "dc12", j: "dcJackScrew" }, [["d:plug", "j:jack"]])],
  ["connector-gender", "error", "drawn", rig({ b: "bb830", ...esp }, [["b:a1", "esp:J3.10", { fromConnector: "socket" }]]), rig({ b: "bb830", ...esp }, [["b:a1", "esp:J3.10", { fromConnector: "pin" }]])],
  ["hole-conflict", "error", "drawn", rig({ b: "bb830", ...esp }, [["b:a1", "esp:J3.10"], ["b:a1", "esp:J3.11"]]), rig({ b: "bb830", ...esp }, [["b:a1", "esp:J3.10"], ["b:b1", "esp:J3.11"]])],
  ["not-on-board", "error", "drawn", rig({ b: "bb830", ...esp }, [], { requiredNets: [["esp:J3.10", "b:a1"]] }), rig({ b: "bb830", ...esp }, [])],
  ["mount-misaligned", "error", "drawn", rig({ b: "bb830", R: { type: "resistor", mount: "b", x: 5 } }, []), rig({ b: "bb830", R: { type: "resistor", mount: "b", leadHoles: ["a1", "a6"] } }, [])],
  ["clip-open", "risk", "drawn", rig({ ...esp, q: "probe" }, [["q:clip", "esp:J3.10"]]), rig({ ...esp, q: "probe" }, [["q:clip", "esp:J1.1"]])],
  ["clip-ground", "risk", "drawn", rig({ ...esp, q: "probe" }, [["q:clip", "esp:J1.2"]]), rig({ ...esp, q: "probe" }, [["q:clip", "esp:J1.1"]])],
  ["compensation-short", "error", "drawn", rig({ o: "scope" }, [["o:COMP", "o:GND"]]), rig({ o: "scope", q: "probe" }, [["o:COMP", "q:tip"]])],
  ["meter-powered", "error", "drawn", rig({ m: { type: "meter", mode: "resistance" }, d: "dc5" }, [["m:VΩ", "d:+"], ["m:COM", "d:-"]], { power: "on" }), rig({ m: { type: "meter", mode: "resistance" }, f: "float", d: "dc5", g: "leverSplice" }, [["m:VΩ", "f:1"], ["m:COM", "f:2"], ["d:+", "g:1"]], { power: "on" })],
  ["meter-power-elsewhere", "risk", "drawn", rig({ m: { type: "meter", mode: "resistance" }, f: "float", d: "dc5", g: "leverSplice" }, [["m:VΩ", "f:1"], ["m:COM", "f:2"], ["d:+", "g:1"]], { power: "on" }), rig({ m: { type: "meter", mode: "resistance" }, f: "float" }, [["m:VΩ", "f:1"], ["m:COM", "f:2"]])],
  ["meter-sockets", "error", "drawn", rig({ m: { type: "meter", mode: "voltage" }, ...esp }, [["m:10A", "esp:J1.2"]]), rig({ m: { type: "meter", mode: "current" }, ...esp }, [["m:10A", "esp:J3.10"], ["m:COM", "esp:J3.11"]])],
  ["meter-short", "error", "drawn", rig({ m: { type: "meter", mode: "current" }, ...esp }, [["m:10A", "esp:J1.2"], ["m:COM", "esp:J1.1"]]), rig({ m: { type: "meter", mode: "voltage" }, ...esp }, [["m:VΩ", "esp:J1.2"], ["m:COM", "esp:J1.1"]])],
  ["battery-reversed", "error", "drawn", rig({ ...ups, c: cell({ profile: "LA123067", polarity: "checked" }) }, [["c:+", "u:BAT-"], ["c:-", "u:BAT+"]]), rig({ ...ups, c: cell({ profile: "LA123067", polarity: "checked" }) }, plugged)],
  ["battery-reversed", "error", "drawn", rig({ ...ups, c: cell({ profile: "LA123067", polarity: "reversed" }) }, plugged), rig({ ...ups, c: cell({ profile: "LA123067", polarity: "checked" }) }, plugged)],
  ["battery-polarity", "unknown", "unknown", rig({ ...ups, c: cell({ profile: "LA123067" }) }, plugged), rig({ ...ups, c: cell({ profile: "LA123067", polarity: "checked" }) }, plugged)],
  ["battery-facts", "unknown", "unknown", rig({ ...ups, c: cell() }, plugged), rig({ ...ups, c: cell({ profile: "LA123067" }) }, plugged)],
  ["battery-chemistry", "error", "unknown", rig({ ...ups, c: cell({ chemistry: "lifepo4", cells: 1, chargeAmps: 2 }) }, plugged), rig({ ...ups, c: cell({ chemistry: "lipo", cells: 1, chargeAmps: 2 }) }, plugged)],
  ["battery-chemistry", "error", "unknown", rig({ ...ups, c: cell({ chemistry: "lipo", cells: 2, chargeAmps: 2 }) }, plugged), rig({ ...ups, c: cell({ chemistry: "li-ion", cells: 1, chargeAmps: 2 }) }, plugged)],
  ["battery-charge-voltage", "error", "unknown", rig({ ...ups, c: cell({ chemistry: "lipo", cells: 1, chargeVolts: 4.1, chargeAmps: 2 }) }, plugged), rig({ ...ups, c: cell({ chemistry: "lipo", cells: 1, chargeAmps: 2 }) }, plugged)],
  ["battery-charge-current", "risk", "unknown", rig({ ...ups, c: cell({ profile: "LA123067", chargeAmps: 0.5 }) }, plugged), rig({ ...ups, c: cell({ profile: "LA123067" }) }, plugged)],
  ["battery-discharge", "risk", "unknown", rig({ ...ups, c: cell({ profile: "LA123067" }) }, plugged), rig({ ...ups, c: cell({ profile: "LA123067", dischargeAmps: 5 }) }, plugged)],
  ["meter-current", "risk", "unknown", rig({ m: { type: "meter", mode: "current" }, ...esp }, []), rig({ m: { type: "meter", mode: "voltage" }, ...esp }, [])],
  ["ribbon-mismatch", "error", "drawn", rig({ m: "esp32s3firebeetle", c: "dvpOv2640" }, [["m:GDI", "c:FPC"]]), rig({ m: "esp32s3firebeetle", c: "dvpOv2640" }, [["m:CAM", "c:FPC"]])],
  ["ribbon-mismatch", "error", "drawn", rig({ m: "esp32s3firebeetle", ...R }, [["m:CAM", "R:1"]]), rig({ m: "esp32s3xiao", e: "xiaoSenseCamera" }, [["m:B2B", "e:B2B"]])],
  ["ribbon-supply", "risk", "unknown", rig({ m: "esp32s3firebeetle", c: "dvpOv5640" }, [["m:CAM", "c:FPC"]]), rig({ m: "esp32s3xiao", e: "xiaoSenseCamera", c: "dvpOv5640" }, [["m:B2B", "e:B2B"], ["e:CAM", "c:FPC"]])],
  ["gpio-shared", "error", "drawn", rig({ m: "esp32s3firebeetle", c: "dvpOv2640", ...P }, [["m:CAM", "c:FPC"], ["m:P3.9", "p:D"]]), rig({ m: "esp32s3firebeetle", c: "dvpOv2640", ...P }, [["m:CAM", "c:FPC"], ["m:P3.5", "p:D"]])],
  ["gpio-shared", "error", "drawn", rig({ ...esp, a: "arducamMini2mp", b: "arducamMini2mp" }, [["esp:J1.10", "a:CS"], ["esp:J1.10", "b:CS"]]), rig({ ...esp, a: "arducamMini2mp", b: "arducamMini2mp" }, [["esp:J3.11", "a:SCK"], ["esp:J3.11", "b:SCK"]])],
  ["gpio-onboard", "note", "drawn", rig({ m: "esp32s3firebeetle", ...P }, [["m:P3.11", "p:D"]]), rig({ m: "esp32s3firebeetle", ...P }, [["m:P3.5", "p:D"]])],
  ["pullup-strong", "risk", "drawn", rig({ ...esp, s: "sht45", R: { type: "resistor", ohms: 820 } }, [["esp:J3.9", "s:SDA"], ["esp:J3.8", "s:SCL"], ["R:1", "s:SDA"], ["R:2", "esp:J1.2"]]), rig({ ...esp, s: "sht45", R: { type: "resistor", ohms: 4700 } }, [["esp:J3.9", "s:SDA"], ["esp:J3.8", "s:SCL"], ["R:1", "s:SDA"], ["R:2", "esp:J1.2"]])],
  ["pullup-unknown", "unknown", "unknown", rig({ ...esp, o: "sh1106" }, [["esp:J3.9", "o:SDA"], ["esp:J3.8", "o:SCL"]]), rig({ ...esp, o: "sh1106", s: "sht45" }, [["esp:J3.9", "o:SDA"], ["esp:J3.8", "o:SCL"], ...i2c("o", "s")])],
  ["power-budget", "error", "drawn", rig(lamps, [["p:center", "a:center"], ["p:center", "b:center"]]), rig(lamps, [["p:center", "a:center"]])],
  ["power-budget", "error", "drawn", rig({ ...lamps, i: "ina260", s: "dfr0457" }, [["p:center", "i:VIN+"], ["i:VIN-", "s:VIN"], ["s:VOUT", "a:center"], ["i:VIN-", "b:center"]]), rig({ ...lamps, i: "ina260", s: "dfr0457" }, [["p:center", "i:VIN+"], ["i:VIN-", "s:VIN"], ["s:VOUT", "a:center"]])],
  ["power-unknown", "unknown", "unknown", rig({ m: "esp32s3xiao", i: "ina260" }, [["m:12", "i:VCC"]]), rig({ m: "esp32s3xiao", c: "arducamMini2mp" }, [["m:12", "c:VCC"]])],
  ["pump-path", "error", "drawn", rig({ bb: "bb830", ...lamps }, [["p:center", "bb:a1"], ["bb:b1", "a:center"]]), rig({ ...lamps, t: "terminalBlock" }, [["p:center", "t:1a"], ["t:1b", "a:center"]])],
  // A ground that branches off to the controller is no load path.
  ["pump-path", "error", "drawn", rig({ bb: "bb830", ...lamps }, [["p:center", "a:center"], ["p:sleeve", "bb:a1"], ["bb:b1", "a:sleeve"]]), rig({ bb: "bb830", ...esp, ...lamps }, [["p:center", "a:center"], ["p:sleeve", "a:sleeve"], ["p:sleeve", "bb:a1"], ["bb:b1", "esp:J1.1"]])],
  ["author-warning", "note", "unknown", rig(esp, [], { warnings: ["Careful"] }), rig(esp, [])],
  ["part-note", "note", "unknown", rig(iso, []), rig(esp, [])],
];
test("Electrical rules each have a case that raises them and one that does not", () => {
  for (const [code, severity, certainty, bad, good] of ruleCases) {
    const [f] = pick(bad, code);
    assert.ok(f, code + " not raised");
    assert.deepEqual([f.severity, f.certainty], [severity, certainty], code);
    assert.ok(f.contacts.every((k) => bad.devices.some((x) => k.startsWith(x.id + ":"))), code);
    assert.deepEqual(pick(good, code), [], code + " raised without reason");
  }
  // Blocked holes need the mounted board of the photo tests.
  // Protection rules have their own test below.
  const tested = new Set([...ruleCases.map(([code]) => code), "blocked-hole", "inserted-pin", "protection-reversed", "rating-exceeded", "rating-unknown",
    // Soldered boards are tested in components/hardware/solder.test.mjs.
    "joint-missing", "solder-short", "bridge-gap", "bare-contact", "pin-spacing", "no-pad", "no-copper", "mounting-hole", "cut-unchecked"]);
  assert.deepEqual(Object.keys(rules).filter((c) => !tested.has(c)), []);
  for (const r of Object.values(rules)) assert.ok(severities.includes(r.severity) && r.about);
});
test("A resistance test is an error only where the probes reach a supply", () => {
  const meter = { m: { type: "meter", mode: "continuity" } };
  const board = (links) => rig({ ...meter, ...esp, ...usbCable("on"), f: "float", R: { type: "resistor", ohms: 1000 } }, [["usb:USB", "esp:USB"], ...links]);
  const codes = (x) => found(x).map((f) => f.code).filter((c) => c.startsWith("meter-power"));
  // The controller runs from USB, the float switch is wired to nothing.
  assert.deepEqual(codes(board([["m:VΩ", "f:1"], ["m:COM", "f:2"]])), ["meter-power-elsewhere"]);
  // Through a resistor to the powered controller, or on the controller itself.
  assert.deepEqual(codes(board([["m:VΩ", "R:1"], ["R:2", "esp:J3.10"], ["m:COM", "esp:J1.1"]])), ["meter-powered"]);
  assert.deepEqual(codes(board([["m:VΩ", "f:1"], ["f:2", "esp:J3.10"], ["m:COM", "esp:J1.1"]])), ["meter-powered"]);
  // A cable marked off supplies nothing.
  const off = rig({ ...meter, ...esp, ...usbCable("off"), d: "dc5", g: "leverSplice" }, [["usb:USB", "esp:USB"], ["m:VΩ", "esp:J3.10"], ["m:COM", "esp:J1.1"], ["d:+", "g:1"]], { power: "on" });
  assert.deepEqual(codes(off), ["meter-power-elsewhere"]);
  // Power on without a wired supply: nothing is known to be isolated.
  assert.deepEqual(codes(rig({ ...meter, f: "float" }, [["m:VΩ", "f:1"], ["m:COM", "f:2"]], { power: "on" })), ["meter-powered"]);
  assert.deepEqual(codes(rig({ ...meter, f: "float", d: "dc5" }, [["m:VΩ", "f:1"], ["m:COM", "f:2"]], { power: "on" })), ["meter-powered"]);
  // A module rail is no outside supply, and a drawn supply link counts whatever its evidence.
  assert.deepEqual(codes(rig({ ...meter, ...iso, f: "float" }, [["iso:T", "iso:R"], ["m:VΩ", "f:1"], ["m:COM", "f:2"]], { power: "on" })), ["meter-powered"]);
  assert.deepEqual(codes(board([["usb:USB", "esp:USB", { evidence: "observed" }], ["m:VΩ", "f:1"], ["m:COM", "f:2"]])), ["meter-power-elsewhere"]);
  // A link without evidence of continuity still counts in the drawing.
  const seen = board([["m:VΩ", "f:1"], ["f:2", "esp:J3.10", { evidence: "observed" }], ["m:COM", "esp:J1.1"]]);
  assert.ok(found(seen).some((f) => f.code === "meter-powered" && f.severity === "error"));
});
test("Electrical findings keep every old warning and its text", () => {
  const mounted = structuredClone(d);
  mounted.wires.push({ id: "bad", kind: "circuit", from: d.devices.find((x) => x.type === "esp").id + ":J3.10", to: d.devices.find((x) => isBoard(x.type)).id + ":f42", color: "#ffffff" });
  const codes = new Set(analyze(mounted).findings.map((f) => f.code));
  assert.ok(codes.has("inserted-pin") && codes.has("blocked-hole"), [...codes].join());
  for (const x of [mounted, ...ruleCases.map((c) => c[3])]) {
    const { warnings, findings } = analyze(x);
    assert.deepEqual([...new Set(findings.map((f) => f.message))], warnings);
    const all = electrical(x).findings.map((f) => f.message);
    assert.ok(warnings.every((w) => all.includes(w)));
  }
});
test("Electrical findings are certain only when every link was verified", () => {
  const links = (a, b) => rig(esp, [["esp:J1.1", "esp:J3.10", { evidence: a }], ["esp:J3.10", "esp:J1.2", { evidence: b }]]);
  const sure = (x) => pick(x, "rail-short").map((f) => f.certainty);
  assert.deepEqual(sure(links("verified", "verified")), ["certain"]);
  for (const weak of ["observed", "inferred", "unverified", undefined])
    assert.deepEqual(sure(links("verified", weak)), ["drawn"], String(weak));
  // An untested link is checked, but it is neither continuity nor a warning.
  const seen = links("verified", "observed");
  assert.doesNotMatch(analyze(seen).warnings.join(), /Short/);
  for (const [, , , bad] of ruleCases)
    for (const f of found({ ...bad, kind: "current-state" })) assert.notEqual(f.certainty, "certain", f.code);
  const untested = rig({ ...esp, ...iso }, [["esp:J3.13", "iso:T", { evidence: "observed" }]], { requiredNets: [["esp:J3.13", "iso:T"]] });
  assert.deepEqual(pick(untested, "required-net-open").map((f) => [f.severity, f.certainty]), [["unknown", "unknown"]]);
});
test("Electrical rules follow the M10 chain through the Gravity cable", () => {
  const good = gravity();
  assert.deepEqual(found(good).filter((f) => f.severity === "error"), []);
  assert.deepEqual(pick(good, "uart-direction").map((f) => f.contacts.sort()), [["esp:J3.13", "iso:T"], ["esp:J3.14", "iso:R"]]);
  const bad = gravity();
  [bad.wires[0].to, bad.wires[1].to] = [bad.wires[1].to, bad.wires[0].to];
  assert.equal(pick(checked(bad), "required-net-swapped").length, 1);
  for (const w of bad.wires) w.evidence = "observed";
  assert.equal(pick(checked(bad), "required-net-swapped")[0].certainty, "drawn");
  assert.match(pick(ruleCases.find((c) => c[0] === "control-floating")[3], "control-floating")[0].message, /GPIO5/);
});
test("Electrical coverage counts what nobody could check", () => {
  const none = rig({ o: "sh1106", x: "xvf3800", m: "meter" }, [["o:VCC", "x:SPK"]]);
  const { findings, coverage } = electrical(none);
  assert.deepEqual(findings.filter((f) => f.code !== "part-note"), []);
  assert.deepEqual(coverage, { contacts: 2, unknownContacts: ["o:VCC", "x:SPK"], partsWithoutRules: ["o", "x"], links: 1, unverifiedLinks: 1 });
});
test("Electrical exclusions need a reason, never hide an error and expire", () => {
  const base = rig({ ...esp, ...iso }, uart);
  const [f] = pick(base, "native-usb");
  const exclusions = [{ code: f.code, contacts: [...f.contacts].reverse(), reason: { en: "USB-JTAG is off" } }];
  const ok = checked({ ...base, exclusions });
  assert.deepEqual(pick(ok, "native-usb").map((x) => !!x.excluded), [true, false]);
  assert.deepEqual(reviewElectrical(ok).expiredExclusions, []);
  assert.deepEqual(checked(importFile(JSON.parse(JSON.stringify(ok)))), ok);
  // Any other part on the same net brings the finding back.
  const more = checked({ ...ok, devices: [...ok.devices, { id: "b", type: "ina260", x: 9000, y: 0 }], wires: [...ok.wires, { id: "n", kind: "circuit", from: "b:Alert", to: "iso:T", color: "#ffffff" }] });
  assert.ok(pick(more, "native-usb").every((x) => !x.excluded));
  assert.deepEqual(reviewElectrical(more).expiredExclusions, exclusions);
  // Deleting a part must not make the file invalid.
  checked({ ...ok, devices: ok.devices.filter((x) => x.id !== "iso"), wires: [] });
  const short = rig(esp, [["esp:J1.1", "esp:J1.2"]]);
  const [e] = pick(short, "rail-short");
  const tried = checked({ ...short, exclusions: [{ code: e.code, contacts: e.contacts, reason: "ok" }] });
  assert.equal(pick(tried, "rail-short")[0].excluded, undefined);
  for (const bad of [{ code: "nope" }, { contacts: [] }, { reason: "" }])
    assert.throws(() => checked({ ...ok, exclusions: [{ ...exclusions[0], ...bad }] }));
});
test("Electrical finding texts are translated", () => {
  for (const [code, , , bad] of ruleCases) {
    if (["author-warning", "part-note"].includes(code)) continue;
    for (const { message } of pick(bad, code)) {
      const body = message.slice(message.indexOf(" · ") + 3);
      const known = Object.keys(messages).some((k) => k === message || k === body || (k.includes("{0}") && message.startsWith(k.split("{0}")[0]) && message.endsWith(k.split("{0}")[1])));
      assert.ok(known, message);
    }
  }
});

import { compare, marks, physicalView } from "./src/compare.ts";
import { assembly } from "./src/assembly.ts";
const fixture = (name) => checked(JSON.parse(readFileSync("fixtures/" + name + ".json")));
// Gives every part and wire another ID without touching anything else.
function renamed(d) {
  const key = (k) => k.replace(/^[^:]+/, (id) => "n-" + id);
  return checked({
    ...structuredClone(d), steps: [], requiredNets: undefined,
    devices: d.devices.map((x) => ({ ...x, id: "n-" + x.id, ...(x.mount && { mount: "n-" + x.mount }), ...(x.carrier && { carrier: "n-" + x.carrier }) })),
    wires: d.wires.map((w) => ({ ...w, id: "n-" + w.id, from: key(w.from), to: key(w.to) })),
  });
}
const kindsOf = (c) => c.changes.map((x) => [x.kind, x.change, x.before, x.after]);
test("Comparison ignores names, bends and canvas position", () => {
  for (const name of ["gravity-cable", "screw-terminal-flow", "photo-reconstruction"]) {
    const a = { ...fixture(name), steps: [] };
    const b = renamed(a);
    assert.deepEqual(compare(a, b).changes, [], name);
    assert.equal(compare(a, b).renamed.length, a.devices.length + a.wires.length);
    for (const w of b.wires) { w.via = [[1, 2]]; w.evidence = "observed"; w.color = "#123456"; }
    for (const x of b.devices) if (!x.mount && !b.devices.some((y) => y.mount === x.id)) x.x += 300;
    assert.deepEqual(compare(a, b).changes, [], name);
    assert.ok(compare(a, b, { layout: true }).changes.every((c) => c.change === "moved"));
  }
  assert.ok(compare(fixture("screw-terminal-flow"), { ...fixture("screw-terminal-flow"), devices: fixture("screw-terminal-flow").devices.map((x) => ({ ...x, x: x.x + 5 })) }, { layout: true }).changes.length);
});
test("Comparison names each physical change once", () => {
  const a = gravity(), b = gravity();
  b.wires[0].to = "rx:test";
  assert.deepEqual(kindsOf(compare(a, b)), [["wire", "rewired", a.wires[0].id, b.wires[0].id]]);
  const plug = gravity();
  const i = plug.devices.findIndex((x) => x.id === "cable");
  plug.devices[i] = unplug(plug.devices[i]);
  assert.deepEqual(kindsOf(compare(a, plug)), [["device", "remounted", "cable", "cable"]]);
  const less = gravity();
  const [gone] = less.wires.splice(1, 1);
  assert.deepEqual(kindsOf(compare(a, less)), [["wire", "removed", gone.id, undefined]]);
  assert.deepEqual(kindsOf(compare(less, a)), [["wire", "added", undefined, gone.id]]);
  // The same ID on an unrelated wire is another wire.
  const other = rig({ esp: "esp", iso: "dfr0845" }, [["esp:J3.8", "iso:T"]]);
  const reuse = rig({ esp: "esp", iso: "dfr0845" }, [["esp:J1.1", "iso:-"]]);
  assert.deepEqual(compare(other, reuse).changes.map((c) => c.change), ["removed", "added"]);
  const R1 = (ohms) => rig({ esp: "esp", R: { type: "resistor", ohms } }, [["R:1", "esp:J3.8"]]);
  const [c] = compare(R1(1000), R1(10000)).changes;
  assert.deepEqual([c.change, c.from, c.to], ["settings", "ohms 1000", "ohms 10000"]);
  // A different type under the same ID is another part.
  assert.deepEqual(compare(rig({ a: "dc5" }, []), rig({ a: "dc12" }, [])).changes.map((c) => c.change), ["removed", "added"]);
  // Meter leads only touch.
  const guide = fixture("peaktech-gpio5");
  assert.ok(physicalView(guide, guide.steps[0]).view.wires.every((w) => !/^DMM:|^meter:/.test(w.from)));
});
// Replays every step and checks the rules the guide promises.
function replay(state, target) {
  const guide = checked(assembly(state, target));
  const last = forStep(guide, guide.steps.at(-1));
  const ends = compare(physicalView(target).view, physicalView({ ...last, steps: [] }).view).changes
    // Old parts wait beside the bench and USB stays off.
    .filter((c) => !(c.kind === "device" && c.change === "added" && !target.devices.some((x) => x.id === c.after)))
    .filter((c) => !(c.change === "settings" && c.from.startsWith("usbPower")));
  assert.deepEqual(ends, []);
  const outside = new Set(guide.devices.filter((x) => ["usb", "dc5", "dc12", "dc595", "solar"].includes(x.type)).map((x) => x.id));
  const fed = (d) => d.wires.filter((w) => [w.from, w.to].some((k) => outside.has(k.split(":")[0])));
  let before, seenFeed = false;
  for (const s of guide.steps) {
    assert.equal(s.power, "off");
    for (const f of ["title", "instruction", "expected", "stop"]) assert.ok(s[f].en && s[f].ru, f);
    const view = forStep(guide, s);
    view.wires = view.wires.filter((w) => w.kind === "circuit" || s.leads.includes(w.id));
    assert.ok(view.devices.every((x) => x.type !== "usb" || x.usbPower === "off"));
    if (before) {
      const was = new Set(before.wires.map((w) => w.id));
      const fresh = view.wires.filter((w) => !was.has(w.id));
      if (fresh.length && seenFeed) assert.equal(fresh.length, fresh.filter((w) => fed(view).includes(w)).length, "A supply was connected before other wires");
      if (fed(view).some((w) => fresh.includes(w))) seenFeed = true;
    }
    before = view;
  }
  return guide;
}
test("Assembly steps end at the proposal with supplies last and power off", () => {
  const target = gravity();
  const blank = { ...emptyState() };
  const from = replay(blank, target);
  assert.match(from.warnings.at(-1).en, /unknown/);
  const titles = from.steps.map((s) => s.title.en);
  assert.equal(titles[0], "Power off and unplug all supplies");
  assert.ok(titles.indexOf("Add parts") < titles.indexOf("Connect grounds") && titles.indexOf("Connect grounds") < titles.indexOf("Connect signals") && titles.indexOf("Connect signals") < titles.indexOf("Connect supply rails"));
  assert.equal(titles.at(-1), "Compare the bench with the diagram");
  assert.throws(() => assembly(target, target), { status: 422 });
  assert.throws(() => assembly(renamed(target), target), { status: 422 });
  // An unchanged adapter still comes off first and goes on last.
  const flow = { ...fixture("screw-terminal-flow"), requiredNets: undefined };
  const part = { ...structuredClone(flow), wires: flow.wires.filter((w) => w.id !== "busA") };
  const guide = replay(part, flow);
  const has = (s) => forStep(guide, s).wires.some((w) => w.id === "mate");
  assert.ok(!has(guide.steps[0]) && has(guide.steps.at(-1)));
  // A faulty proposal is announced before anything else.
  const bad = structuredClone(flow);
  bad.wires.find((w) => w.id === "yellow").from = "soil:B";
  bad.wires.find((w) => w.id === "blue").from = "soil:A";
  assert.match(replay(part, bad).steps[0].title.en, /fix the proposal/);
});
test("Assembly replays random changes between benches", () => {
  let seed = 11;
  const rnd = (n) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
  let checks = 0;
  for (const name of ["gravity-cable", "screw-terminal-flow", "photo-reconstruction"])
    for (let n = 0; n < 40; n++) {
      const full = { ...fixture(name), steps: [], requiredNets: undefined };
      const cut = () => {
        const d = structuredClone(full);
        for (let i = rnd(3); i > 0; i--) d.wires.splice(rnd(d.wires.length), 1);
        if (!rnd(2)) {
          const x = d.devices[rnd(d.devices.length)];
          if (!isBoard(x.type) && !d.devices.some((y) => y.mount === x.id || y.carrier === x.id)) {
            d.devices = d.devices.filter((y) => y !== x);
            d.wires = d.wires.filter((w) => ![w.from, w.to].some((k) => k.startsWith(x.id + ":")));
          }
        }
        for (const x of d.devices) if (x.type === "post" && x.mount && !rnd(3)) { x.x += 160; }
        if (!rnd(3)) for (const x of d.devices) { x.x += 500; x.y -= 70; }
        return checked(d);
      };
      let [a, b] = [cut(), cut()];
      if (!rnd(2)) a = renamed(a);
      if (!compare(a, b).changes.length) continue;
      const kept = JSON.stringify([a, b]);
      replay(a, b);
      assert.equal(JSON.stringify([a, b]), kept, "Inputs stay untouched");
      checks++;
    }
  assert.ok(checks > 60, String(checks));
});

test("Comparison marks every change on the new drawing", () => {
  const a = gravity(), b = gravity();
  b.wires[0].to = "rx:test";
  b.wires.splice(3, 1);
  for (const x of b.devices) { x.x += 700; x.y += 40; }
  const at = b.devices.findIndex((x) => x.id === "cable");
  b.devices[at] = unplug(b.devices[at]);
  const result = compare(a, b), list = marks(a, b, result);
  assert.deepEqual(list.map((m) => m.id), result.changes.map((c) => c.id));
  assert.ok(list.every((m) => m.device || m.wire || m.ghost || m.route));
  const gone = list.find((m) => m.shape === "removed");
  const now = coords(b.devices);
  assert.deepEqual([gone.route[0], gone.route.at(-1)], [now.get(a.wires[3].from), now.get(a.wires[3].to)]);
  // The former seat of the plug follows the module to its new canvas position.
  const ghost = list.find((m) => m.ghost).ghost, old = a.devices.find((x) => x.id === "cable");
  assert.deepEqual([ghost.x, ghost.y], [old.x + 700, old.y + 40]);
});

import { schematic, header } from "./src/schematic.ts";
import { asDrawn } from "./src/electrical.ts";
import { empty } from "./src/model.ts";
const sheetOf = (d) => schematic(d, d.wires);
const groupsOf = (entries) => {
  const groups = new Map();
  for (const [k, n] of entries) groups.set(n, [...(groups.get(n) || []), k]);
  return [...groups.values()].map((l) => l.sort().join()).sort();
};
// Horizontal and vertical pieces of every line.
const pieces = (sheet) => [...sheet.nets.values()].flatMap((n) => n.paths.map((p) => {
  const [, x, y, dir, to] = p.match(/^M([\d.]+) ([\d.]+)([HV])([\d.]+)$/).map((v, i) => (i === 3 ? v : Number(v)));
  return dir === "H" ? { n: n.id, t: y, b: y, l: Math.min(x, to), r: Math.max(x, to) } : { n: n.id, l: x, r: x, t: Math.min(y, to), b: Math.max(y, to) };
}));
test("Schematic nets equal the nets of the drawing", () => {
  for (const name of ["gravity-cable", "photo-reconstruction", "gpio5-boot-check"]) {
    const d = { ...fixture(name), steps: [] };
    d.wires = d.wires.filter((w) => !handheldLead(d, w));
    const sheet = sheetOf(d), { net } = analyze(asDrawn(d));
    const keys = sheet.parts.filter((p) => !["scope", "probe", "meter"].includes(p.type)).flatMap((p) => p.rows.flatMap((r) => r.pins.map((k) => [k, r.net])));
    assert.ok(keys.length > 5, name);
    assert.deepEqual(groupsOf(keys), groupsOf(keys.map(([k]) => [k, net(k)])), name);
  }
});
const handheldLead = (d, w) => d.devices.some((x) => x.type === "meter" && [w.from, w.to].some((k) => k.startsWith(x.id + ":")));
test("Schematic leaves out carriers, names nets once and draws no false joint", () => {
  for (const name of ["gravity-cable", "photo-reconstruction", "gpio5-boot-check", "screw-terminal-flow", "peaktech-gpio5"]) {
    const d = { ...fixture(name), steps: [] };
    const sheet = sheetOf(d);
    const kept = d.devices.filter((x) => !isBoard(x.type) && !["post", "loose", "gravityCable", "terminalBlock"].includes(x.type));
    assert.deepEqual(sheet.parts.map((p) => p.id), kept.map((x) => x.id));
    // Equal flags mean one net and every joined row is reachable.
    const flags = new Map();
    for (const p of sheet.parts) for (const r of p.rows) if (r.kind === "flag") {
      assert.equal(flags.get(r.flag) ?? r.net, r.net, r.flag);
      flags.set(r.flag, r.net);
    }
    for (const n of sheet.nets.values()) {
      const rows = sheet.parts.flatMap((p) => p.rows.filter((r) => r.net === n.id));
      if (rows.length > 1) assert.ok(rows.every((r) => r.kind === rows[0].kind), name + " " + n.name);
      if (rows[0]?.kind === "routed") assert.equal(n.paths.length, rows.length + 1);
    }
    // Lines of different nets cross at most. They never share a stretch.
    const list = pieces(sheet);
    for (const [i, a] of list.entries()) for (const b of list.slice(i + 1))
      if (a.n !== b.n && (a.t === a.b) === (b.t === b.b))
        assert.ok(a.r < b.l || b.r < a.l || a.b < b.t || b.b < a.t, name + " lines overlap");
    // No symbol covers another one or a line.
    for (const [i, p] of sheet.parts.entries()) {
      for (const q of sheet.parts.slice(i + 1)) assert.ok(p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y, p.id + " " + q.id);
      for (const s of list) assert.ok(s.r <= p.x || s.l >= p.x + p.w || s.b <= p.y || s.t >= p.y + p.h, name + " line through " + p.id);
      assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= sheet.w && p.y + p.h <= sheet.h && p.rows.every((r) => r.y > p.y + header && r.y < p.y + p.h));
    }
  }
});
test("Schematic ignores canvas positions and shows what was verified", () => {
  const a = gravity(), b = gravity();
  for (const x of b.devices) if (!x.mount) { const dx = x.type === "bb830" ? 320 : -480; x.x += dx; for (const y of b.devices) if (y.mount === x.id) y.x += dx; }
  for (const w of b.wires) w.via = [[5, 5]];
  assert.deepEqual(sheetOf(b), sheetOf(a));
  const rewired = gravity();
  rewired.wires[0].to = "rx:test";
  assert.notDeepEqual(sheetOf(rewired), sheetOf(a));
  const link = (evidence) => [...sheetOf(rig({ esp: "esp", iso: "dfr0845" }, [["esp:J3.13", "iso:T", { evidence }]])).nets.values()].find((n) => n.pins.includes("iso:T")).proven;
  assert.equal(link("verified"), true);
  for (const weak of [undefined, "observed", "inferred", "unverified"]) assert.equal(link(weak), false);
  // A seat nobody tested keeps the whole net unproven.
  const seated = gravity();
  for (const w of seated.wires) w.evidence = "verified";
  assert.ok([...sheetOf(seated).nets.values()].filter((n) => n.wires.length).every((n) => !n.proven));
});
test("Schematic separates grounds, open ends and meter taps", () => {
  const sheet = sheetOf(rig({ esp: "esp", iso: "dfr0845", soil: "sen0601", m: "meter" }, [...uart, ...sensor, ["m:COM", "iso:GND", { kind: "lead" }]]));
  const row = (id, pin) => sheet.parts.find((p) => p.id === id).rows.find((r) => r.pins.includes(id + ":" + pin));
  assert.deepEqual([row("esp", "J1.1").flag, row("iso", "-").flag, row("soil", "GND").flag], ["GND", "GND", "ISO GND"]);
  assert.deepEqual([row("iso", "12V").flag, row("soil", "VCC").flag], ["ISO 12 V", "ISO 12 V"]);
  assert.deepEqual([row("m", "COM").kind, row("m", "COM").flag], ["tap", "ISO GND"]);
  assert.equal(row("iso", "A").kind, "routed");
  assert.ok(sheet.parts.find((p) => p.id === "esp").unused > 10);
  const photo = { ...fixture("photo-reconstruction"), steps: [] };
  assert.ok(sheetOf(photo).parts.some((p) => p.rows.some((r) => r.kind === "open" || r.flag)));
  assert.deepEqual(sheetOf(empty({ en: "x" })).parts, []);
});

import { rated, splices } from "./src/catalog.ts";
test("Connector facts all name a source and match the mating data", () => {
  let count = 0;
  for (const [type, m] of Object.entries(catalog)) {
    for (const { name, pins, ...facts } of m.ports || []) {
      assert.ok(name && pins.every((id) => m.pins.some((p) => p.id === id)), type);
      for (const [key, fact] of Object.entries(facts)) {
        assert.deepEqual(Object.keys(fact).sort(), ["source", "value"], type + " " + key);
        assert.match(fact.source, /^https:\/\//, type + " " + key);
        assert.ok([fact.value].flat().every((v) => (typeof v === "number" ? v > 0 : v)), type + " " + key);
        count++;
      }
    }
    // Barrel plugs and jacks mate by the same kind and gender they document.
    for (const p of m.pins.filter((p) => p.connector)) {
      const port = m.ports?.find((port) => port.pins.includes(p.id));
      assert.deepEqual([port?.kind.value, port?.gender.value], [p.connector.kind, p.connector.gender], type);
    }
  }
  assert.ok(count > 30);
  const [socket, plug] = ["dfr0845", "gravityCable"].map((t) => catalog[t].ports[0]);
  assert.deepEqual([socket.kind.value, socket.contacts.value], [plug.kind.value, plug.contacts.value]);
  assert.deepEqual(equipmentCatalog.leverSplice.ports, catalog.leverSplice.ports);
  // Undocumented values stay absent instead of guessed.
  assert.equal(catalog.hookLead.ports[0].maxVolts, undefined);
  assert.equal(catalog.dcJackScrew.ports[0].maxAmps, undefined);
  assert.equal(plug.maxAmps, undefined);
});
test("Headers, splices and test leads join exactly their own contacts", () => {
  const d = rig({ a: "pinHeader", b: { type: "pinHeader", x: 400 }, s: "leverSplice", t: { type: "leverSplice", x: 900 }, h: "hookLead", g: "cableGland" }, [["s:1", "a:1b"]]);
  const { net } = analyze(d);
  assert.equal(net("a:1a"), net("s:3"));
  assert.equal(new Set(["a:1a", "a:2a", "a:3a", "a:4a", "b:1a", "t:1", "h:hook"].map(net)).size, 7);
  assert.equal(net("h:banana"), net("h:hook"));
  assert.equal(net("t:1"), net("t:3"));
  assert.deepEqual(catalog.cableGland.pins, []);
  assert.throws(() => checked({ ...d, wires: [{ id: "x", kind: "circuit", from: "g:1", to: "s:1", color: "#ffffff" }] }));
  // Two strips on one board keep their own holes and leave the next rows free.
  const board = { id: "bb", type: "bb830", x: 0, y: 0 };
  const seat = (id, hole) => {
    const part = { id, type: "pinHeader", x: 0, y: 0, mount: "bb" };
    const [u, v] = coords([board]).get("bb:" + hole), [a, b] = coords([part]).get(id + ":1a");
    return { ...part, x: u - a, y: v - b };
  };
  const on = { ...emptyState(), kind: "walkthrough", devices: [board, seat("p", "a10"), seat("q", "a20")], wires: [] };
  const { mounts } = analyze(checked(on));
  assert.deepEqual(["p:1a", "p:4a", "q:1a"].map((k) => mounts.get(k)), ["bb:a10", "bb:a13", "bb:a20"]);
  assert.equal(covered(board, catalog.bb830.pins.find((p) => p.id === "b10"), [on.devices[1]]), false);
  assert.ok(splices.every((t) => catalog[t]));
});
const guard = (type, up, low, rating, extra = {}) =>
  rig({ d: "dc12", w: "dfr0457", ...soil, x: { type, ...(rating && { rating }) }, ...extra }, [[up, "x:K"], [low, "x:A"]]);
test("Protection parts report reversed polarity and never assume a rating", () => {
  const codes = (d) => found(d).map((f) => f.code).filter((c) => /protection|rating-/.test(c));
  const full = { volts: 40, amps: 1 };
  for (const type of ["diode", "tvs"]) {
    assert.deepEqual(codes(guard(type, "d:+", "d:-", full)), [], type);
    assert.deepEqual(codes(guard(type, "d:-", "d:+", full)), ["protection-reversed"], type);
    // Also across a switched output whose voltage nobody stored.
    assert.deepEqual(codes(guard(type, "w:VOUT", "w:GND", full)), []);
    assert.deepEqual(codes(guard(type, "w:GND", "w:VOUT", full)), ["protection-reversed"]);
    const [f] = pick(guard(type, "d:+", "d:-"), "rating-unknown");
    assert.deepEqual([f.severity, f.certainty], ["unknown", "unknown"]);
  }
  // Series diode against reverse polarity.
  assert.deepEqual(codes(guard("diode", "soil:VCC", "d:+", full)), []);
  assert.deepEqual(codes(guard("diode", "d:+", "soil:VCC", full)), ["protection-reversed"]);
  assert.deepEqual(codes(guard("tvs", "d:-", "d:+", { volts: 13, bidirectional: true })), []);
  assert.deepEqual(codes(guard("tvs", "d:+", "d:-", { volts: 5 })), ["rating-exceeded"]);
  assert.deepEqual(codes(guard("diode", "d:+", "d:-", { volts: 40 })), ["rating-unknown"]);
  assert.deepEqual(codes(rig({ x: "diode", y: "fuse" }, [])), []);
  const fused = (rating) => rig({ d: "dc12", ...soil, x: { type: "fuse", ...(rating && { rating }) } }, [["d:+", "x:1"], ["x:2", "soil:VCC"]], { requiredNets: [["d:+", "soil:VCC"]] });
  assert.deepEqual(codes(fused({ volts: 250, amps: 1 })), []);
  assert.deepEqual(codes(fused()), ["rating-unknown"]);
  assert.deepEqual(codes(fused({ volts: 5, amps: 1 })), ["rating-exceeded"]);
  assert.deepEqual(pick(fused({ volts: 250, amps: 1 }), "supply-unknown"), []);
  assert.ok(sheetOf(fused()).parts.find((p) => p.id === "x").rows.length === 2, "The sheet shows the fuse in the line");
  const ok = guard("tvs", "d:+", "d:-", { volts: 13, bidirectional: true });
  assert.deepEqual(checked(JSON.parse(JSON.stringify(ok))), ok);
  for (const [type, rating] of [["diode", { volts: 0 }], ["diode", { bidirectional: true }], ["tvs", { watts: 600 }], ["fuse", { amps: "1" }]])
    assert.throws(() => checked(guard(type, "d:+", "d:-", rating)), type);
  assert.throws(() => checked(rig({ r: { type: "resistor", rating: { volts: 5 } } }, [])));
  assert.deepEqual(rated, ["diode", "tvs", "fuse", "ldo33", "smdFuse", "smdDiode", "smdTvs", "bladeFuseHolder", "miniFuse3A"]);
  // A changed rating is another bench, an absent one keeps old records valid.
  assert.notEqual(wiringKey(fused({ amps: 1 })), wiringKey(fused({ amps: 2 })));
  assert.deepEqual(compare(fused({ amps: 1 }), fused({ amps: 2 })).changes.map((c) => c.change), ["settings"]);
});

import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { mkdirSync, copyFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
// A real server with empty folders on a free port. It never sees the bench files.
async function isolated(t) {
  const dir = mkdtempSync(join(tmpdir(), "bw-agent-"));
  mkdirSync(join(dir, "diagrams"));
  copyFileSync("package.json", join(dir, "package.json"));
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  probe.close();
  await once(probe, "close");
  const docs = (name) => fileURLToPath(new URL("../../docs/" + name, import.meta.url));
  const server = spawn(process.execPath, ["--no-warnings", fileURLToPath(new URL("server.mjs", import.meta.url))], {
    cwd: dir,
    env: { ...process.env, PORT: String(port), BIND: "", PREVIEW_DIR: join(dir, "previews"), MEASUREMENTS_DIR: join(dir, "measurements"), GUIDE_PATH: docs("JSON_AUTHORING_GUIDE.md"), AGENT_GUIDE_PATH: docs("AGENT_GUIDE.md") },
    stdio: ["ignore", "ignore", "pipe"],
  });
  let log = "";
  server.stderr.on("data", (b) => (log += b));
  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) {
      server.kill();
      await once(server, "exit");
    }
    rmSync(dir, { recursive: true, force: true });
  });
  const url = "http://localhost:" + port;
  for (let i = 0; ; i++) {
    try {
      await fetch(url + "/api/info");
      break;
    } catch (e) {
      if (i > 200 || server.exitCode !== null) throw Error("Server did not start. " + log, { cause: e });
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  const call = async (path, method = "GET", data, headers = {}) => {
    const r = await fetch(url + path, { method, headers: { "Content-Type": "application/json", ...headers }, body: data === undefined ? undefined : JSON.stringify(data) });
    const text = await r.text();
    return { status: r.status, etag: r.headers.get("etag"), body: /json/.test(r.headers.get("content-type") || "") && text ? JSON.parse(text) : text };
  };
  return { dir, url, call, server, log: () => log, state: join(dir, "diagrams", "current-bench-state.json") };
}
const agentGuide = readFileSync(new URL("../../docs/AGENT_GUIDE.md", import.meta.url), "utf8");
const [agentExample, ...moreExamples] = [...agentGuide.matchAll(/^```js\n([\s\S]*?)\n```$/gm)].map((m) => m[1]);
async function runExample(url, env = {}) {
  const run = spawn(process.execPath, ["--input-type=module", "-"], { env: { ...process.env, BENCH_URL: url, READING: "", ...env }, stdio: ["pipe", "pipe", "pipe"] });
  let out = "", err = "";
  run.stdout.on("data", (b) => (out += b));
  run.stderr.on("data", (b) => (err += b));
  run.stdin.end(agentExample);
  const [code] = await once(run, "close");
  return { code, err, report: code === 0 && JSON.parse(out) };
}
test("Server names a broken file in its log once and stops cleanly", { skip: process.platform === "win32" }, async (t) => {
  const { dir, call, server, log } = await isolated(t);
  writeFileSync(join(dir, "diagrams", "broken.json"), "{oops");
  for (let i = 0; i < 2; i++) {
    const { status, body } = await call("/api/files/broken");
    assert.equal(status, 500);
    assert.equal(body.error.message, "Cannot access diagram");
  }
  assert.equal((await call("/api/files/missing")).status, 404);
  server.kill("SIGTERM");
  // `close` comes after the last log output.
  assert.deepEqual(await once(server, "close"), [0, null]);
  assert.equal(log().split("GET /api/files/broken").length, 2, log());
  assert.match(log(), /SyntaxError/);
  assert.doesNotMatch(log(), /missing/);
});
test("Component routes are read-only, local and strict about parameters", async (t) => {
  const { url, call, dir } = await isolated(t);
  const list = await call("/api/catalog/components");
  assert.equal(list.status, 200);
  assert.ok(list.body.components[0].url.startsWith(url));
  const info = (await call("/api/info")).body;
  assert.equal(info.componentsUrl, url + "/api/catalog/components");
  for (const { type } of list.body.components) {
    const { status, body } = await call(new URL(info.componentUrlTemplate.replace("{type}", type)).pathname);
    assert.deepEqual([status, body.type], [200, type]);
  }
  assert.ok((await call("/api/catalog/response-schema")).body.definitions.component);
  const missing = await call("/api/catalog/components/nothing");
  assert.equal(missing.status, 404);
  assert.match(missing.body.error.message, /\/api\/catalog\/components/);
  for (const type of ["__proto__", "constructor", "..%2f..%2fpackage"]) assert.equal((await call("/api/catalog/components/" + type)).status, 404, type);
  for (const q of ["?kategory=sensor", "?lang=xx", "/sht45?pins=some", "/sht45?q=x"]) assert.equal((await call("/api/catalog/components" + q)).status, 422, q);
  for (const path of ["", "/sht45"]) for (const method of ["POST", "PUT", "PATCH", "DELETE"]) assert.equal((await call("/api/catalog/components" + path, method, {})).status, 405, method + path);
  // Drawings come from the build.
  const picture = (type, headers) => fetch(url + "/api/catalog/components/" + type, { headers });
  assert.equal(info.pictureUrlTemplate.replace("{type}", "sht45"), (await call("/api/catalog/components/sht45")).body.pictureUrl);
  assert.equal((await picture("sht45/picture")).status, 503);
  mkdirSync(join(dir, "dist", "pictures"), { recursive: true });
  writeFileSync(join(dir, "dist", "pictures", "sht45.svg"), "<svg/>");
  const drawn = await picture("sht45/picture");
  assert.deepEqual([drawn.status, drawn.headers.get("content-type"), await drawn.text()], [200, "image/svg+xml", "<svg/>"]);
  assert.equal((await picture("sht45/picture", { "If-None-Match": drawn.headers.get("etag") })).status, 304);
  assert.equal((await picture("sht45/picture", { "If-None-Match": '"old"' })).status, 200);
  for (const type of ["nothing", "__proto__", "..%2f..%2fpackage"]) assert.equal((await picture(type + "/picture")).status, 404, type);
  assert.equal((await picture("sht45/picture?size=2")).status, 422);
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) assert.equal((await call("/api/catalog/components/sht45/picture", method, {})).status, 405, method);
  // Diagrams that use the part. A broken file must not hide the hardware.
  writeFileSync(join(dir, "diagrams", "oops.json"), "{");
  writeFileSync(join(dir, "diagrams", "mine.json"), JSON.stringify({ version: 1, title: "Mine", verification: "-", power: "off", warnings: [], devices: [{ id: "s", type: "sht45", x: 0, y: 0 }], wires: [], steps: [] }));
  const { wiring } = (await call("/api/catalog/components/sht45")).body;
  assert.deepEqual(wiring.savedDiagrams, [{ slug: "mine", title: "Mine", apiUrl: url + "/api/files/mine" }]);
  assert.equal((await call(new URL(wiring.savedDiagrams[0].apiUrl).pathname)).body.diagram.title, "Mine");
  assert.ok((await call("/api/catalog/components/sen0601")).body.wiring.guideExamples.length);
  // The older answer keeps its shape.
  assert.deepEqual(Object.keys((await call("/api/catalog")).body), ["devices", "equipment", "endpoint", "connectors", "placeholder"]);
});
const hasTools = ["bash", "curl", "jq"].every((name) => spawnSync(name, ["--version"]).status === 0);
test("Agent guide commands run as printed", { skip: !hasTools && "needs bash, curl and jq" }, async (t) => {
  const { url } = await isolated(t);
  const commands = [...agentGuide.matchAll(/^```sh\n([\s\S]*?)\n```$/gm)].map((m) => m[1]);
  assert.ok(commands.length);
  for (const text of commands) {
    const run = spawn("bash", ["-euo", "pipefail", "-c", text.replaceAll("http://127.0.0.1:8765", url)], { stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    run.stdout.on("data", (b) => (out += b));
    run.stderr.on("data", (b) => (err += b));
    const [code] = await once(run, "close");
    assert.equal(code, 0, text + err);
    assert.ok(out.trim(), text);
  }
});
test("Runtime packages are exactly what the server imports", () => {
  const seen = new Set(), packages = new Set();
  function walk(file) {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, name] of readFileSync(file, "utf8").matchAll(/^(?:(?:import|export|\})[^"\n]* from|import) "([^"]+)";?$/gm))
      if (name.startsWith(".")) walk(join(file, "..", name));
      else if (!name.startsWith("node:")) packages.add(name);
  }
  walk("server.mjs");
  assert.ok(seen.size > 10);
  assert.deepEqual([...packages].sort(), Object.keys(JSON.parse(readFileSync("package.json")).dependencies).sort());
});
test("Imports find the right module on file systems that ignore case", () => {
  // On Windows "./Schematic" would open schematic.ts instead of Schematic.tsx.
  const stem = (name) => name.replace(/\.tsx?$/, "").toLowerCase();
  const folders = ["", ...readdirSync("src", { recursive: true, withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(e.parentPath, e.name).slice(4))];
  const list = (dir) => readdirSync(join("src", dir)).filter((name) => /\.tsx?$/.test(name));
  const doubles = (dir) => list(dir).map(stem).filter((name, i, all) => all.indexOf(name) !== i);
  assert.deepEqual(doubles("").sort(), ["measurements", "schematic"]);
  for (const dir of folders)
    for (const file of list(dir))
      for (const [, path] of readFileSync(join("src", dir, file), "utf8").matchAll(/ from "(\.[^"]+)"/g)) {
        const target = join("src", dir, path), from = join(target, "..").slice(4), name = basename(target);
        if (doubles(from).includes(stem(name))) assert.match(name, /\.tsx?$/, file + " needs the extension of " + path);
        if (/\.tsx?$/.test(name)) assert.ok(list(from).includes(name), file + " imports a missing " + path);
      }
});
test("Agent guide example runs with the API alone and leaves the bench state", async (t) => {
  assert.equal(moreExamples.length, 0);
  const { url, call, state, dir } = await isolated(t);
  const { body: info } = await call("/api/info");
  assert.equal((await call(new URL(info.agentGuideUrl).pathname)).body, agentGuide);
  assert.deepEqual(info.agentWorkflow.map((s) => s.step), ["inspect", "propose", "check", "guide", "measure", "progress", "report"]);
  for (const { requests } of info.agentWorkflow)
    for (const [method, path] of requests.map((r) => r.split(" "))) assert.ok(info.endpoints[path]?.includes(method), method + " " + path);
  for (const rule of info.agentLimits) assert.ok(agentGuide.includes(rule.slice(0, -1)), rule);
  assert.equal(agentGuide.match(/^- Never /gm).length, info.agentLimits.length);

  // Without a record the wiring is unknown.
  const first = await runExample(url);
  assert.equal(first.code, 0, first.err);
  assert.equal(first.report.benchRecorded, false);
  assert.deepEqual(first.report.measured, []);
  assert.ok(!existsSync(state));

  const bench = { ...gravity(), kind: "current-state" };
  assert.equal((await call("/api/state/current", "PUT", bench, { "If-Match": '"new"' })).status, 200);
  const bytes = readFileSync(state, "utf8");
  // A made-up value, sent as if a person had read it, on this test server only.
  const reading = { quantity: "resistance", state: "overload", from: "rs485:A", to: "rs485:GND", power: "off", recordedBy: "Test" };
  const { code, err, report } = await runExample(url, { READING: JSON.stringify(reading) });
  assert.equal(code, 0, err);
  assert.equal(report.benchRecorded, true);
  assert.equal(report.changes.length, 6);
  assert.ok(report.changes.includes("added device rs485") && report.changes.includes("added wire sensor-1 rs485:12V → soil:VCC"));
  assert.ok(report.questions.some((q) => /120 Ω/.test(q)) && report.untestedLinks > 4);
  assert.equal(report.steps[0], "Power off and unplug all supplies");
  const records = (await call("/api/measurements")).body;
  assert.deepEqual(records.map((r) => [r.id, r.recordedBy]), [[report.measured[0], "Test"]]);
  for (const link of [report.preview, report.guide]) {
    const { status, body } = await call(new URL(link).pathname.replace("/preview/", "/api/diagrams/"));
    assert.equal(status, 200);
    assert.equal(body.kind, "temporary");
  }
  assert.equal(readFileSync(state, "utf8"), bytes);
  assert.deepEqual(readdirSync(join(dir, "diagrams")), ["current-bench-state.json"]);
});
test("Agent proposal links the preview, changes and findings in one response", async (t) => {
  const { url, call, dir } = await isolated(t);
  const saved = () => readdirSync(join(dir, "previews")).length;
  const bench = { ...gravity(), kind: "current-state" };
  const { etag } = await call("/api/state/current", "PUT", bench, { "If-Match": '"new"' });
  const target = gravity();
  [target.wires[0].to, target.wires[1].to] = [target.wires[1].to, target.wires[0].to];
  const { status, body, etag: own } = await call("/api/proposals", "POST", { diagram: target, assembly: true });
  assert.equal(status, 201);
  assert.equal(own, '"' + body.preview.revision + '"');
  assert.deepEqual(body.against, { kind: "current-state", revision: etag.replaceAll('"', ""), recorded: true });
  // The same answers as the separate routes.
  const alone = (await call("/api/diagnostics/compare", "POST", { diagram: target })).body;
  assert.deepEqual(body.changes, alone.changes);
  assert.deepEqual(body.electrical, (await call("/api/diagnostics/electrical", "POST", target)).body);
  assert.deepEqual(body.layout, (await call("/api/diagnostics/layout", "POST", target)).body);

  // A plan for a soldered board starts from the recorded bench and stores nothing.
  const plan = await call("/api/solder-plan", "POST", { board: { type: "perfboard", outline: [100, 60] } });
  assert.equal(plan.status, 200);
  assert.deepEqual(plan.body.diagram.devices[0].outline, [100, 60]);
  assert.equal(plan.body.diagram.wires.length, 0);
  const work = await call("/api/diagnostics/solder", "POST", { diagram: plan.body.diagram, against: true });
  assert.equal(work.body.comparison.against.kind, "current-state");
  assert.equal(work.body.openNets, 4);
  assert.deepEqual(Object.keys(work.body.checklist), ["en", "ru", "de", "es"]);
  assert.equal((await call("/api/diagnostics/solder", "POST", { diagram: plan.body.diagram })).body.comparison, null);
  // Joints, sides and kinds survive a save on the server.
  const soldered = fixture("soldered-gravity");
  assert.equal((await call("/api/files/soldered", "PUT", soldered, { Origin: url, "If-Match": '"new"' })).status, 200);
  const file = (await call("/api/files/soldered")).body;
  const stored = file.diagram ?? file;
  assert.deepEqual([stored.devices, stored.wires], [soldered.devices, soldered.wires]);
  assert.equal((await call("/api/solder-plan", "POST", { board: { type: "bb830" } })).status, 422);
  assert.equal((await call("/api/solder-plan", "POST", {})).status, 422);
  assert.equal((await call("/api/solder-plan")).status, 405);
  assert.equal((await call("/api/assembly", "POST", { diagram: plan.body.diagram })).status, 422);
  // A module on its own board against the recorded development board.
  const board = fixture("production-esp32c3-mini");
  const made = await call("/api/diagnostics/production", "POST", { diagram: board });
  assert.equal(made.status, 200);
  assert.equal(made.body.against.kind, "current-state");
  assert.equal(made.body.modules[0].needs.find((n) => n.id === "delay").status, "value");
  assert.deepEqual(made.body.comparison.moves.map((m) => m.state), ["moved", "moved"]);
  const given = await call("/api/diagnostics/production", "POST", { diagram: board, against: board });
  assert.equal(given.body.against.kind, "supplied");
  assert.ok(given.body.comparison.moves.every((m) => m.state === "same"));
  assert.equal((await call("/api/diagnostics/production", "POST", { diagram: board, other: 1 })).status, 422);
  assert.equal((await call("/api/diagnostics/production")).status, 405);
  assert.equal((await call("/api/assembly", "POST", { diagram: board })).status, 422);
  // Nothing was stored and the recorded bench is untouched.
  assert.equal((await call("/api/state/current")).etag, etag);
  const codes = body.electrical.steps[0].findings.filter((f) => f.severity === "error").map((f) => f.code);
  assert.ok(codes.includes("required-net-swapped"));
  assert.deepEqual([body.summary.changes, body.summary.errors], [body.changes.length, codes.length]);
  const guide = (await call(new URL(body.assembly.apiUrl).pathname)).body;
  assert.equal(guide.steps[0].title.en, "Stop: fix the proposal first");
  assert.equal(saved(), 2);

  // Nothing differs and nothing was asked for.
  const same = await call("/api/proposals", "POST", { diagram: gravity(), assembly: true });
  assert.deepEqual([same.status, same.body.changes, same.body.assembly], [201, [], null]);
  assert.equal((await call("/api/proposals", "POST", { diagram: target })).body.assembly, null);
  const before = saved();
  const guided = fixture("gpio5-boot-check");
  const one = await call("/api/proposals", "POST", { diagram: guided, step: 2 });
  assert.deepEqual([one.status, one.body.electrical.steps.length, one.body.leadsCompared], [201, guided.steps.length, true]);
  for (const bad of [{ diagram: target, step: 1 }, { diagram: { ...target, wires: 1 } }, { diagram: target, assembly: "yes" }, { diagram: target, promote: true }, target, []])
    assert.equal((await call("/api/proposals", "POST", bad)).status, 422);
  assert.equal((await call("/api/proposals")).status, 405);
  assert.equal(saved(), before + 1, "A refused proposal leaves nothing behind");
});
test("Agent routes cannot replace the bench state without its precondition", async (t) => {
  const { url, call, state, dir } = await isolated(t);
  const bench = { ...gravity(), kind: "current-state" };
  const { etag } = await call("/api/state/current", "PUT", bench, { "If-Match": '"new"' });
  const bytes = readFileSync(state, "utf8");
  const other = { ...bench, devices: bench.devices.map((x) => ({ ...x, x: x.x + 5 })) };
  const slug = "current-bench-state";
  const wrap = { diagram: other };
  const { body: info } = await call("/api/info");
  for (const [route, methods] of Object.entries(info.endpoints))
    for (const method of ["POST", "PUT", "PATCH", "DELETE"])
      for (const data of [other, wrap])
        for (const extra of [{}, { Origin: url }, { "If-Match": '"new"' }, { Origin: url, "If-Match": '"new"' }, { Origin: url, "If-Match": '"' + "0".repeat(64) + '"' }]) {
          const path = route.replace("{slug}", slug).replace("{id}", slug).replace("{name}", "x.png");
          const { status } = await call(path, method, method === "DELETE" ? undefined : data, extra);
          assert.ok(methods.includes(method) || status >= 400, method + " " + path + " " + status);
          if (path === "/api/state/current") assert.ok([405, 412, 422, 428].includes(status), method + " " + status);
        }
  // The right ETag does not help on the editor's file route.
  assert.equal((await call("/api/files/" + slug, "PUT", other, { Origin: url, "If-Match": etag })).status, 405);
  assert.equal((await call("/api/state/current", "PUT", other)).status, 428);
  assert.equal(readFileSync(state, "utf8"), bytes);
  assert.deepEqual(readdirSync(join(dir, "diagrams")), [slug + ".json"]);
  for (const { id } of (await call("/api/diagrams")).body) assert.equal((await call("/api/diagrams/" + id)).body.kind, "temporary");
  assert.equal((await call("/api/state/current", "PUT", other, { "If-Match": etag })).status, 200);
});

import { actionDone, actionStep, applyProgress, guideHints, guideWires, mark, markAction, markedBy, probes, progress, sameButMarks, spotlight, unmark } from "./src/guide.ts";
import { plugEnds, visible } from "./src/model.ts";
const manual = JSON.parse(readFileSync(new URL("./fixtures/guide-actions.json", import.meta.url)));
test("Guide reveals new circuit wires at their first named action", () => {
  const wires = ["old", "A", "B", "other", "probe"].map((id) => ({ id, kind: id === "probe" ? "lead" : "circuit" }));
  const steps = [{ layout: { removed: ["A", "B", "other"] } }, {
    actions: [[], ["A"], ["B"], ["A", "B", "old", "probe"]].map((targets) => ({ targets })),
  }];
  const base = { devices: [], wires, steps };
  const show = (n) => guideWires(base, 1, n, wires).map((w) => w.id);
  assert.deepEqual(show(2), ["old", "A", "B", "other", "probe"]);
  assert.deepEqual(show(0), ["old", "other", "probe"]);
  assert.deepEqual(show(1), ["old", "A", "other", "probe"]);
  assert.deepEqual(show(3), show(2));
  assert.equal(guideWires(base, 0, 0, wires), wires);
  assert.equal(wires.length, 5);
});
const alter = (f) => { const x = structuredClone(manual); f(x); return x; };
test("A crimped cable end decides the connector, whatever the wire says", () => {
  const cable = JSON.parse(readFileSync(new URL("./fixtures/gravity-cable.json", import.meta.url)));
  const green = (to, end) => {
    const x = structuredClone(cable), w = x.wires.find((w) => w.id === "cable-green");
    Object.assign(w, { to, toConnector: end });
    if (!end) delete w.toConnector;
    return checked(x);
  };
  const gender = (x) => pick(x, "connector-gender");
  for (const end of ["socket", undefined, "pin"]) {
    assert.deepEqual(gender(green("tx:test", end)), [], "onto a male pin " + end);
    const [f] = gender(green("board:h56", end));
    assert.deepEqual([f?.severity, f?.wires], ["error", ["cable-green"]], "into a hole " + end);
    // A refused plug joins nothing.
    assert.notEqual(analyze(green("board:h56", end)).net("cable:green"), analyze(green("board:h56", end)).net("board:h56"));
  }
  // Turned around the far end is the start of the wire.
  const turned = green("board:h56");
  const w = turned.wires.find((w) => w.id === "cable-green");
  [w.from, w.to] = [w.to, w.from];
  assert.equal(plugEnds(turned.devices, w).from, "socket");
  assert.equal(gender(turned).length, 1);
  // A common wire keeps what the file says, and silence stays silence.
  assert.deepEqual(plugEnds(d.devices, { from: "board:a1", to: "board:a2", kind: "circuit" }), { from: undefined, to: undefined });
});
test("Actions without an instrument describe work by hand and their own result", () => {
  assert.deepEqual(checked(structuredClone(manual)), manual);
  const bad = (f) => assert.throws(() => checked(alter((x) => f(x.steps[1].actions, x))), { status: 422 });
  bad((a) => delete a[0].control);
  bad((a) => delete a[0].device);
  bad((a) => (a[2].targets = ["nothing"]));
  bad((a) => (a[2].targets = ["tx:nothing"]));
  bad((a) => (a[2].leads = ["cable-green"]));
  bad((a) => (a[2].leads = ["nothing"]));
  bad((a) => (a[2].wire = "com-gnd"));
  bad((a) => (a[2].value = "dc"));
  // A mark is true or false, on a step or on one action.
  assert.deepEqual(checked(alter((x) => (x.steps[1].actions[2].completed = true))).steps[1].actions[2].completed, true);
  bad((a) => (a[2].completed = "true"));
  bad((a) => (a[2].preview.fromAction = 1));
  bad((a) => (a[2].preview = { kind: "meter", dial: "dc", value: 1, unit: "V" }));
  // A wire that a step removes is no target there.
  bad((a, x) => { x.steps[1].layout = { removed: ["cable-green"] }; a[2].targets = ["cable-green"]; });
  const s = manual.steps[1];
  assert.equal(actionStep(s, 0).leads, s.leads);
  const view = actionStep(s, 3);
  assert.equal(actionStep(s, 3), view);
  assert.deepEqual([view.leads, view.expected, view.stop, view.power, view.mode], [["com-gnd", "red-tx"], s.actions[3].expected, s.actions[3].stop, "off", "continuity"]);
  // The red lead visits two points, one per action, so nothing is shorted.
  assert.deepEqual([2, 3].map((n) => probes(manual, actionStep(s, n)).map((p) => p.side + " " + p.key)),
    [["black gnd:test", "red v33:test"], ["black gnd:test", "red tx:test"]]);
  for (const n of [2, 3]) assert.deepEqual(analyze(manual, actionStep(s, n)).findings.filter((f) => f.severity === "error"), []);
  assert.deepEqual(visible(manual, view).filter((w) => w.kind === "lead").map((w) => w.id), ["com-gnd", "red-tx"]);
  assert.deepEqual([0, 1, 2].map((n) => activeOutput(s, n)?.state), [undefined, undefined, "noTone"]);
  // A check sees the leads of every action and says which one.
  const hot = alter((x) => { x.wires.push({ id: "bad", kind: "lead", from: "DMM:VΩ", to: "board:a1", color: "#ffffff" }); x.steps[1].power = "on"; x.steps[1].actions[2].leads = ["com-gnd", "red-3v3"]; });
  assert.ok(reviewElectrical(hot).steps[1].findings.some((f) => f.code === "meter-powered"));
});
test("A step mark covers its actions and the last action marks the step", () => {
  const s = manual.steps[1];
  const x = mark(s, true);
  assert.deepEqual(x, { ...s, completed: true, actions: s.actions.map((a) => ({ ...a, completed: true })) });
  assert.deepEqual(mark(x, false), s);
  const last = s.actions.length - 1;
  // One action, then the last one, which closes the step.
  const one = markAction(s, 0, true);
  assert.deepEqual([one.completed, one.actions.map((a) => !!a.completed)], [undefined, s.actions.map((_, i) => i === 0)]);
  assert.deepEqual(progress(one), { done: 1, total: s.actions.length });
  assert.deepEqual(markAction(one, last, true), x);
  // Opening one action opens the step and keeps the other marks, also of an older file.
  const open = markAction({ ...s, completed: true }, 1, false);
  assert.deepEqual([open.completed, open.actions.map((a) => !!a.completed)], [undefined, s.actions.map((_, i) => i !== 1)]);
  assert.deepEqual([actionDone({ ...s, completed: true }, 2), actionDone(s, 2)], [true, false]);
  // The last open action closes the step too.
  assert.deepEqual(markAction(open, 1, true), x);
  assert.deepEqual(unmark(open), s);
  assert.throws(() => markAction(s, s.actions.length, true));
  // A request counts from 1 and changes nothing but the marks.
  const d = applyProgress(manual, { step: 2, action: 1, completed: true });
  assert.ok(sameButMarks(d, manual));
  assert.deepEqual(d.steps[1], one);
  assert.equal(applyProgress(manual, { step: 2, completed: true }).steps[1].completed, true);
  for (const p of [{ step: 0, completed: true }, { step: 2, action: 99, completed: true }, { step: 1, completed: "yes" }, { step: 1, completed: true, evidence: "verified" }, null])
    assert.throws(() => applyProgress(manual, p), { status: 422 }, JSON.stringify(p));
  assert.ok(!sameButMarks(manual, alter((x) => (x.title = "other"))));
  // A mark is neither evidence nor part of the bench state.
  const marked = alter((d) => (d.steps[1] = x));
  assert.deepEqual(snapshot(marked, undefined, false, "/x"), snapshot(manual, undefined, false, "/x"));
  assert.deepEqual(analyze(marked, marked.steps[1]).findings, analyze(manual, manual.steps[1]).findings);
});
test("completableBy decides who may mark, the person may always take a mark away", () => {
  const n = manual.steps[1].actions.length;
  const by = (f) => alter((x) => f(x.steps[1]));
  const refused = (d, p, who) => assert.throws(() => applyProgress(d, p, who), { status: 403 }, JSON.stringify(p) + who);
  // Without the field both may, as before.
  for (const who of ["person", "agent"]) assert.equal(applyProgress(manual, { step: 2, completed: true }, who).steps[1].completed, true);
  // Only the person: the agent may mark no action and not the step, nor take a mark away.
  const person = by((s) => (s.completableBy = "person"));
  refused(person, { step: 2, completed: true }, "agent");
  refused(person, { step: 2, action: 1, completed: true }, "agent");
  refused(applyProgress(person, { step: 2, completed: true }, "person"), { step: 2, action: 1, completed: false }, "agent");
  // An action anyone may mark closes its step as the last one, whoever marks it.
  const open = by((s) => { s.completableBy = "person"; s.actions[n - 1].completableBy = "any"; });
  let d = open;
  for (let i = 1; i < n; i++) d = applyProgress(d, { step: 2, action: i, completed: true }, "person");
  d = applyProgress(d, { step: 2, action: n, completed: true }, "agent");
  assert.equal(d.steps[1].completed, true);
  // An action of the agent: the person cannot mark it, nor the whole step while it is open.
  const reading = by((s) => { s.completableBy = "person"; s.actions[n - 1].completableBy = "agent"; });
  refused(reading, { step: 2, action: n, completed: true }, "person");
  refused(reading, { step: 2, completed: true }, "person");
  d = applyProgress(reading, { step: 2, action: n, completed: true }, "agent");
  d = applyProgress(d, { step: 2, action: 1, completed: true }, "person");
  // The person may always take a mark away, also of the agent and of the whole step.
  const agent = alter((x) => { x.steps[1].completableBy = "agent"; x.steps[1] = mark(x.steps[1], true); });
  refused(by((s) => (s.completableBy = "agent")), { step: 2, action: 1, completed: true }, "person");
  assert.equal(applyProgress(agent, { step: 2, action: 1, completed: false }, "person").steps[1].completed, undefined);
  assert.deepEqual(applyProgress(agent, { step: 2, completed: false }, "person").steps[1], unmark(agent.steps[1]));
  assert.equal(markedBy(reading.steps[1], 0), "person");
  assert.equal(markedBy(reading.steps[1], n - 1), "agent");
  assert.throws(() => checked(by((s) => (s.completableBy = "robot"))), { status: 422 });
  assert.throws(() => checked(by((s) => (s.actions[0].completableBy = "nobody"))), { status: 422 });
});
test("The highlight names what an action uses and never guesses", () => {
  const at = (s, n) => spotlight(manual, manual.steps[s], n);
  assert.deepEqual([...at(0, 0).devices].sort(), ["cable", "iso"]);
  const jumper = at(0, 1);
  assert.deepEqual([[...jumper.devices], [...jumper.pins]], [["tx"], ["tx:leg"]]);
  const green = at(0, 2);
  assert.deepEqual([[...green.wires], [...green.devices].sort()], [["cable-green"], ["cable", "tx"]]);
  const pair = at(1, 2);
  assert.deepEqual([...pair.wires], ["com-gnd", "red-3v3"]);
  assert.deepEqual(pair.probes.map((p) => [p.key, p.side, p.jack]), [["gnd:test", "black", "COM"], ["v33:test", "red", "VΩ"]]);
  assert.deepEqual([...at(1, 0).devices], ["DMM"]);
  // A lead that belongs to the whole step stays visible and steps back.
  const kept = alter((x) => { x.steps[1].leads = ["com-gnd"]; });
  assert.deepEqual([...spotlight(kept, kept.steps[1], 2).wires], ["red-3v3"]);
  assert.equal(at(2, 0), undefined);
  // An older guide names only the instrument. Its leads show the contacts.
  const older = alter((x) => { x.steps[1].leads = ["com-gnd", "red-3v3"]; x.steps[1].actions.splice(2); });
  assert.deepEqual(spotlight(older, older.steps[1], 0).probes.map((p) => p.key), ["gnd:test", "v33:test"]);
  // A hole is meant, not the whole board.
  const hole = spotlight(manual, { ...manual.steps[0], actions: [{ instruction: "x", targets: ["board:j56"] }] }, 0);
  assert.deepEqual([[...hole.devices], [...hole.pins]], [[], ["board:j56"]]);
  assert.deepEqual(guideHints(manual), []);
  const vague = alter((x) => { x.steps[1].actions.splice(2); x.steps[1].leads = ["com-gnd", "red-3v3"]; });
  assert.deepEqual(guideHints(vague).map((h) => [h.step, h.action]), [[2, undefined]]);
  const many = alter((x) => x.steps[1].actions[2].leads.push("red-tx"));
  assert.deepEqual(guideHints(many).map((h) => [h.step, h.action]), [[2, 3]]);
});
import { instruments, statistics, toCsv } from "./instruments.mjs";
// Frames and readings as the Rhizo Edge bench-dmm decoder sends them.
const dmm = (over = {}) => ({
  frame: "A5 A5 01 F0 6D 08 00 01 04 00",
  reading: {
    function: "dc_voltage", display: "1.523", value: 1.523, base_value: 1.523, overload: false,
    unit: "V", base_unit: "V", derived_range: "6.000 V",
    flags: { auto: true, hold: false, rel: false, min: false, max: false, low_battery: false, usb: true },
    ...over,
  },
});
const overload = () => dmm({ function: "resistance", display: "OL", value: null, base_value: null, overload: true, unit: "MΩ", base_unit: "Ω", derived_range: null });
test("P 4390 live reading turns stale and never shows an old value as current", () => {
  let clock = Date.UTC(2026, 11, 25);
  const lab = instruments(() => clock);
  assert.equal(lab.current().state, "unknown");
  lab.ingest(dmm());
  assert.equal(lab.current().state, "live");
  assert.equal(lab.current().reading.value, 1.523);
  assert.equal(lab.current().usable, true);
  assert.equal(lab.current().unpoweredOnly, false);
  clock += 3500;
  const old = lab.current();
  assert.equal(old.state, "stale");
  assert.equal(old.reading, null);
  assert.equal(old.lastReading.value, 1.523);
  assert.equal(old.usable, false);
  lab.ingest({ status: "disconnected", reason: "serial read failed" });
  assert.equal(lab.current().state, "disconnected");
  // An invalid frame keeps the last valid time.
  lab.ingest({ frame: "A5 A5 01 F0 6D 08 00 01 04 00", reading: null, error: "unknown segment pattern" });
  assert.equal(lab.current().state, "stale");
  lab.ingest(dmm({ flags: { ...dmm().reading.flags, hold: true } }));
  assert.deepEqual([lab.current().usable, lab.current().qualifiers], [false, ["HOLD"]]);
});
test("P 4390 readings are checked before they are kept", () => {
  const lab = instruments();
  for (const bad of [
    { frame: "A5 A5 01" },
    { ...dmm(), frame: "5A A5 01 F0 6D 08 00 01 04 00" },
    dmm({ function: "smell" }),
    dmm({ value: null }),
    { ...overload(), reading: { ...overload().reading, value: 0 } },
    dmm({ flags: { auto: true } }),
    { frame: dmm().frame, reading: null },
    { status: "maybe" },
  ])
    assert.throws(() => lab.ingest(bad), { status: 422 }, JSON.stringify(bad));
});
test("P 4390 series: statistics, gaps, CSV and a measurement record", (t) => {
  // Before the store's clock, so measuredAt is not in its future.
  let clock = Date.UTC(2026, 4, 31);
  const lab = instruments(() => (clock += 500));
  const { store, load } = bench(t);
  const source = { kind: "diagram", id: "guide", revision: load().revision };
  const s = lab.start({ label: "battery", source, step: 3, from: "board:j30", to: "board:j21", power: "on", criterion: "1.2 V to 1.6 V" });
  assert.throws(() => lab.start({}), { status: 409 });
  for (const v of [1.52, 1.53, 1.51]) lab.ingest(dmm({ value: v, base_value: v, display: String(v) }));
  assert.throws(() => lab.asMeasurement(s.id), { status: 409 });
  const done = lab.stop(s.id);
  assert.deepEqual([done.stats.min, done.stats.max, done.stats.valid, done.stats.evidenceOk], [1.51, 1.53, 3, true]);
  assert.ok(Math.abs(done.stats.avg - 1.52) < 1e-9);
  const csv = toCsv(lab.entries(s.id)).trim().split("\n");
  assert.equal(csv.length, 4);
  assert.match(csv[1], /^2026-05-31T00:00:\d\d\.\d{3}Z,A5 A5 01 F0 6D 08 00 01 04 00,true,,dc_voltage,1\.52,1\.52,V/);
  const saved = store.create(lab.asMeasurement(s.id), load);
  assert.deepEqual([saved.origin, saved.quantity, saved.unit, saved.from, saved.power, saved.verdict], ["instrument", "voltage", "V", "board:j30", "on", undefined]);
  assert.equal(saved.series.frames.length, 3);
  // OL is a state, HOLD and a lost connection leave no value.
  const ol = lab.start({ label: "open", source, step: 3, from: "board:j30", to: "board:j21", probed: "unpowered" });
  lab.ingest(overload());
  lab.ingest(overload());
  lab.stop(ol.id);
  const open = store.create(lab.asMeasurement(ol.id), load);
  assert.deepEqual([open.quantity, open.state, open.value], ["resistance", "overload", undefined]);
  const held = lab.start({ label: "held", source, step: 3, from: "board:j30", to: "board:j21", probed: "unpowered" });
  lab.ingest(dmm());
  lab.ingest({ status: "disconnected", reason: "unplugged" });
  lab.ingest(dmm({ flags: { ...dmm().reading.flags, hold: true } }));
  lab.stop(held.id);
  const record = lab.asMeasurement(held.id);
  assert.equal(record.value, undefined);
  assert.equal(record.series.status, "interrupted");
  assert.deepEqual(record.series.stats.problems, ["HOLD shown", "readings were interrupted", "series interrupted: The meter connection was lost during the series"]);
  assert.match(store.create(record, load).note, /Not usable as evidence/);
  // Points are never guessed: without them a series has no value either.
  const bare = lab.start({ label: "bare", source });
  lab.ingest(dmm());
  lab.stop(bare.id);
  assert.equal(lab.asMeasurement(bare.id).quantity, undefined);
  assert.deepEqual(statistics([]).problems, ["no valid reading"]);
  // Resistance, continuity or diode only on contacts confirmed voltage-free,
  // whatever the bench power: a board may stay on USB elsewhere (B2, B3c).
  lab.ingest(overload());
  assert.equal(lab.current().unpoweredOnly, true);
  for (const probed of [undefined, "unknown", "powered"])
    assert.throws(() => lab.start({ label: "live-ohms", power: "off", probed }), { status: 422 });
  const iso = lab.start({ label: "dry-contact", power: "on", probed: "unpowered" });
  lab.ingest(overload());
  lab.stop(iso.id);
  assert.equal(lab.get(iso.id).probed, "unpowered");
  assert.throws(() => lab.start({ label: "x", probed: "maybe" }), { status: 422 });
});
test("P 4390 resistance without confirmed voltage-free contacts is not evidence", () => {
  const lab = instruments();
  lab.ingest(dmm());
  const s = lab.start({ label: "volts-then-ohms", power: "on" });
  lab.ingest(overload());
  lab.stop(s.id);
  const st = lab.get(s.id).stats;
  assert.equal(st.evidenceOk, false);
  assert.ok(st.problems.includes("resistance-type function without confirmed voltage-free contacts"));
});

test("P 4390 statistics never mix functions and never count OL as a number", () => {
  const lab = instruments();
  const s = lab.start({ label: "mixed", probed: "unpowered" });
  lab.ingest(dmm({ value: 2, base_value: 2, display: "2.000" }));
  lab.ingest(dmm({ function: "ac_voltage", value: 9, base_value: 9, display: "9.000" }));
  lab.stop(s.id);
  const mixed = lab.get(s.id).stats;
  assert.deepEqual([mixed.min, mixed.max, mixed.avg, mixed.function, mixed.evidenceOk], [null, null, null, null, false]);
  assert.ok(mixed.problems.includes("2 functions or units in the series"));
  const o = lab.start({ label: "ol-and-number", probed: "unpowered" });
  lab.ingest(overload());
  lab.ingest(dmm({ function: "resistance", unit: "Ω", base_unit: "Ω", value: 12, base_value: 12, display: "12.0" }));
  lab.stop(o.id);
  const st = lab.get(o.id).stats;
  assert.deepEqual([st.min, st.max, st.avg, st.overload, st.numeric], [12, 12, 12, 1, 1], "OL is counted, never as 0");
  assert.equal(statistics([{ at: "x", frame: dmm().frame, reading: overload().reading }]).min, null);
});
test("P 4390 series survive a restart, end with a status and are saved once", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "bw-series-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  let clock = Date.UTC(2026, 4, 31);
  const tick = () => (clock += 500);
  const lab = instruments(tick, dir);
  const done = lab.start({ label: "done" });
  lab.ingest(dmm());
  lab.stop(done.id);
  const open = lab.start({ label: "open" });
  lab.ingest(dmm());
  // Bench Wiring restarts while "open" records.
  const again = instruments(tick, dir);
  assert.deepEqual(again.list().map((x) => [x.label, x.status]).sort(), [["done", "complete"], ["open", "interrupted"]]);
  assert.equal(again.get(open.id).end, "Bench Wiring stopped while recording");
  assert.equal(again.entries(open.id).length, 1, "frames recorded before the restart are kept");
  const { store, load } = bench(t);
  const source = { kind: "diagram", id: "guide", revision: load().revision };
  const s = again.start({ label: "saved", source, step: 3, from: "board:j30", to: "board:j21" });
  again.ingest(dmm());
  again.stop(s.id);
  const first = store.create(again.asMeasurement(s.id), load);
  again.saved(s.id, first.id);
  assert.throws(() => again.asMeasurement(s.id), { status: 409 });
  const other = again.start({ label: "second", source, step: 3, from: "board:j30", to: "board:j21" });
  again.ingest(dmm({ value: 1.6, base_value: 1.6, display: "1.600" }));
  again.stop(other.id);
  const second = store.create(again.asMeasurement(other.id), load);
  assert.notEqual(first.id, second.id);
  assert.deepEqual([store.get(first.id).value, store.get(second.id).value], [1.523, 1.6], "a new record leaves the earlier one as it was");
  assert.equal(first.verdict, undefined, "saving is never a pass");
  assert.equal(instruments(tick, dir).get(s.id).savedAs, first.id);
});

test("P 4390 bridge heartbeat shows whether the bridge runs", () => {
  let clock = Date.UTC(2026, 11, 25);
  const lab = instruments(() => clock);
  assert.equal(lab.current().bridge.running, false);
  lab.ingest({ ...dmm(), bridge: { pid: 42, version: "0.1.0" } });
  assert.deepEqual([lab.current().bridge.running, lab.current().bridge.pid, lab.current().state], [true, 42, "live"]);
  clock += 11000;
  assert.deepEqual([lab.current().bridge.running, lab.current().state, lab.current().reason], [false, "disconnected", "bench-dmm bridge is not running"]);
  assert.equal(lab.current().reading, null);
  assert.throws(() => lab.ingest({ ...dmm(), bridge: { pid: "x" } }), { status: 422 });
});
test("Progress route marks one action or step of a preview or file and nothing else", async (t) => {
  const { call, dir, url } = await isolated(t);
  const made = await call("/api/diagrams", "POST", manual);
  assert.equal(made.status, 201);
  const route = "/api/diagrams/" + made.body.id + "/progress";
  const n = manual.steps[1].actions.length;
  const before = (await call("/api/diagrams/" + made.body.id)).body;
  const one = await call(route, "POST", { step: 2, action: 1, completed: true });
  assert.equal(one.status, 200);
  assert.equal(one.etag, '"' + one.body.revision + '"');
  assert.deepEqual([one.body.steps[1].done, one.body.steps[1].total, one.body.steps[1].completed], [1, n, false]);
  assert.ok(sameButMarks(one.body.diagram, before));
  // No If-Match needed. The last action closes the step.
  const last = await call(route, "POST", { step: 2, action: n, completed: true });
  assert.deepEqual([last.body.steps[1].completed, last.body.steps[1].actions.every((a) => a.completed)], [true, true]);
  assert.equal((await call("/api/diagrams/" + made.body.id)).body.steps[1].completed, true);
  // A stale If-Match, a bad index or another field changes nothing.
  for (const [p, h, status] of [[{ step: 1, completed: true }, { "If-Match": one.etag }, 412], [{ step: 9, completed: true }, {}, 422], [{ step: 1, completed: true, title: "x" }, {}, 422]])
    assert.equal((await call(route, "POST", p, h)).status, status);
  assert.equal((await call(route, "GET")).status, 405);
  assert.equal((await call("/api/diagrams/" + "0".repeat(32) + "/progress", "POST", { step: 1, completed: true })).status, 404);
  // A permanent file keeps its other bytes and gets a new date.
  writeFileSync(join(dir, "diagrams", "walk.json"), JSON.stringify({ ...manual, kind: "walkthrough" }, null, 2) + "\n");
  const file = await call("/api/files/walk/progress", "POST", { step: 1, completed: true });
  assert.equal(file.status, 200);
  const stored = JSON.parse(readFileSync(join(dir, "diagrams", "walk.json"), "utf8"));
  assert.equal(stored.steps[0].completed, true);
  assert.ok(sameButMarks(stored, { ...manual, kind: "walkthrough" }));
  assert.equal((await call("/api/files")).body.find((f) => f.slug === "walk").revision, file.body.revision);
  assert.equal((await call("/api/files/current-bench-state/progress", "POST", { step: 1, completed: true })).status, 422);
  assert.equal((await call("/api/files/missing/progress", "POST", { step: 1, completed: true })).status, 404);
  // The editor counts as the person, every other client as an agent.
  writeFileSync(join(dir, "diagrams", "own.json"), JSON.stringify({ ...manual, kind: "walkthrough", steps: manual.steps.map((x, i) => (i === 0 ? { ...x, completableBy: "person" } : i === 1 ? { ...x, completableBy: "agent" } : x)) }));
  const agent = await call("/api/files/own/progress", "POST", { step: 1, completed: true });
  assert.equal(agent.status, 403);
  assert.match(agent.body.error.message, /Only the person/);
  const editor = { Origin: url, "Sec-Fetch-Site": "same-origin" };
  assert.equal((await call("/api/files/own/progress", "POST", { step: 1, completed: true }, editor)).status, 200);
  assert.equal((await call("/api/files/own/progress", "POST", { step: 2, completed: true }, editor)).status, 403);
  const agentMark = await call("/api/files/own/progress", "POST", { step: 2, completed: true });
  assert.equal(agentMark.status, 200);
  assert.deepEqual(agentMark.body.steps.slice(0, 2).map((x) => [x.completableBy, x.completed]), [["person", true], ["agent", true]]);
});
test("A series keeps its revision, so a mark meanwhile does not block the record", (t) => {
  let clock = Date.UTC(2026, 4, 31);
  const lab = instruments(() => (clock += 500));
  const { store, load, input, edit } = bench(t);
  const source = { kind: "diagram", id: "guide", revision: load().revision };
  const text = load().text;
  store.remember(source, load);
  const s = lab.start({ label: "battery", source, step: 3, from: "board:j30", to: "board:j21", power: "on" });
  for (const v of [1.52, 1.53]) lab.ingest(dmm({ value: v, base_value: v, display: String(v) }));
  lab.stop(s.id);
  // A person marks steps while the series runs.
  edit((d) => { d.steps[2] = mark(d.steps[2], true); d.updatedAt = "2026-06-01T00:00:00.000Z"; });
  assert.notEqual(load().revision, source.revision);
  const saved = store.create(lab.asMeasurement(s.id), load);
  // The record names the revision it was taken on, and that text is kept unchanged.
  assert.equal(saved.source.revision, source.revision);
  assert.deepEqual(store.diagram(saved.id), JSON.parse(text));
  // A manual record on the same old revision works the same way.
  assert.equal(store.create(input({ source }), load).source.revision, source.revision);
  // A change beyond the marks still refuses it.
  edit((d) => (d.steps[2].stop = { en: "Other", ru: "Другое" }));
  assert.throws(() => store.create(input({ source }), load), { status: 412 });
  // Without a kept copy, an old revision is refused even if only marks differ.
  assert.throws(() => store.create(input({ source: { ...source, revision: "f".repeat(64) } }), load), { status: 412 });
  // A series cannot start on a revision that is already gone.
  assert.throws(() => store.remember({ ...source, revision: "f".repeat(64) }, load), { status: 412 });
  store.remember({ kind: "diagram", id: "guide" }, load);
});
test("Over HTTP a mark during a P 4390 series leaves the series savable", async (t) => {
  const { call, dir, url } = await isolated(t);
  const guide = { ...meterGuide(), kind: "walkthrough" };
  writeFileSync(join(dir, "diagrams", "guide.json"), JSON.stringify(guide, null, 2) + "\n");
  const { revision } = (await call("/api/files/guide")).body;
  const source = { kind: "diagram", id: "guide", revision };
  assert.equal((await call("/api/instruments/p4390/series", "POST", { label: "x", source: { ...source, revision: "0".repeat(64) } })).status, 412);
  const s = await call("/api/instruments/p4390/series", "POST", { label: "battery", source, step: 3, from: "board:j30", to: "board:j21", power: "on" });
  assert.equal(s.status, 201, JSON.stringify(s.body));
  for (const v of [1.52, 1.53]) assert.equal((await call("/api/instruments/p4390/readings", "POST", dmm({ value: v, base_value: v, display: String(v) }))).status, 200);
  assert.equal((await call("/api/files/guide/progress", "POST", { step: 1, completed: true })).status, 200);
  assert.notEqual((await call("/api/files/guide")).body.revision, revision);
  assert.equal((await call("/api/instruments/p4390/series/" + s.body.id + "/stop", "POST", {})).status, 200);
  const saved = await call("/api/instruments/p4390/series/" + s.body.id + "/measurement", "POST", {});
  assert.equal(saved.status, 201, JSON.stringify(saved.body));
  assert.equal(saved.body.source.revision, revision);
  assert.deepEqual((await call("/api/measurements/" + saved.body.id + "/diagram")).body.steps[0].completed, guide.steps[0].completed);
  // Started without the editor: an agent. Every page sees it and what became of it.
  assert.equal(saved.body.series.by, "agent");
  const latest = (await call("/api/instruments/p4390/current")).body.latest;
  assert.deepEqual([latest.id, latest.by, latest.step, latest.frames, latest.savedAs], [s.body.id, "agent", 3, 2, saved.body.id]);
  const editor = { Origin: url, "Sec-Fetch-Site": "same-origin" };
  const fresh = (await call("/api/files/guide")).body.revision;
  const mine = await call("/api/instruments/p4390/series", "POST", { label: "mine", source: { ...source, revision: fresh } }, editor);
  assert.equal(mine.body.by, "person");
  assert.deepEqual((await call("/api/instruments/p4390/current")).body.latest.by, "person");
});
test("An agent waits for the next mark of the person and knows who set it", async (t) => {
  const { call, dir, url } = await isolated(t);
  const editor = { Origin: url, "Sec-Fetch-Site": "same-origin" };
  writeFileSync(join(dir, "diagrams", "walk.json"), JSON.stringify({ ...manual, kind: "walkthrough" }, null, 2) + "\n");
  const start = (await call("/api/files/walk")).body.revision;
  const wait = (since, more = "") => call("/api/files/walk/progress/wait?since=" + since + more);
  // Nothing happens: 204 with the current revision.
  const idle = await wait(start, "&timeout=1");
  assert.deepEqual([idle.status, idle.etag], [204, '"' + start + '"']);
  // The person marks while the agent waits.
  const pending = wait(start, "&timeout=20");
  await new Promise((r) => setTimeout(r, 200));
  const marked = await call("/api/files/walk/progress", "POST", { step: 2, action: 1, completed: true }, editor);
  const woke = await pending;
  assert.equal(woke.status, 200);
  assert.deepEqual(
    [woke.body.revision, woke.body.since, woke.body.marksOnly, woke.body.step, woke.body.action, woke.body.completed, woke.body.by],
    [marked.body.revision, start, true, 2, 1, true, "person"],
  );
  assert.ok(Date.parse(woke.body.at) > 0);
  // An agent's own mark and an unmark, both in the list, the latest on top.
  await call("/api/files/walk/progress", "POST", { step: 2, action: 1, completed: false });
  const both = await wait(start);
  assert.deepEqual(both.body.marks.map((m) => [m.by, m.completed]), [["person", true], ["agent", false]]);
  assert.deepEqual([both.body.by, both.body.completed, both.body.marksOnly], ["agent", false, true]);
  // A change on disk wakes a waiting agent too, and is not only marks.
  const now = both.body.revision;
  const edited = wait(now, "&timeout=20");
  await new Promise((r) => setTimeout(r, 200));
  writeFileSync(join(dir, "diagrams", "walk.json"), JSON.stringify({ ...manual, kind: "walkthrough", title: { en: "Other", ru: "Другое" } }, null, 2) + "\n");
  const other = await edited;
  assert.deepEqual([other.status, other.body.marksOnly, other.body.step, other.body.marks], [200, false, null, []]);
  // Previews too, and strict parameters.
  const made = await call("/api/diagrams", "POST", manual);
  const later = call("/api/diagrams/" + made.body.id + "/progress/wait?since=" + made.body.revision);
  await new Promise((r) => setTimeout(r, 200));
  await call("/api/diagrams/" + made.body.id + "/progress", "POST", { step: 1, completed: true });
  assert.deepEqual([(await later).body.step, (await later).body.by], [1, "agent"]);
  assert.equal((await call("/api/files/walk/progress/wait")).status, 422);
  assert.equal((await call("/api/files/walk/progress/wait?since=x&step=1")).status, 422);
  assert.equal((await call("/api/files/walk/progress/wait?since=x", "POST", {})).status, 405);
  assert.equal((await call("/api/files/missing/progress/wait?since=x")).status, 404);
  assert.equal((await call("/api/files/current-bench-state/progress/wait?since=x")).status, 422);
});
test("A meter in series in one rail is no short, and unverified leads still sit in their sockets", () => {
  const meter = { m: { type: "meter", mode: "current" }, d: "dc5", ...esp };
  // 5 V reaches the board only through the meter: the same voltage on both sides.
  const series = rig(meter, [["d:+", "m:mA"], ["m:COM", "esp:J1.13"], ["d:-", "esp:J1.15"]]);
  assert.deepEqual(pick(series, "meter-short"), []);
  assert.deepEqual(pick(series, "meter-sockets"), []);
  // Across 5 V and its return it still is one.
  assert.equal(pick(rig(meter, [["d:+", "m:mA"], ["m:COM", "d:-"]]), "meter-short").length, 1);
  // Leads of unknown evidence conduct nothing, but their plugs are in the sockets.
  const unverified = rig(meter, [["d:+", "m:mA", { evidence: "unverified" }], ["m:COM", "esp:J1.13", { evidence: "unverified" }]]);
  assert.deepEqual(pick(unverified, "meter-sockets"), []);
  assert.deepEqual(pick(unverified, "meter-short"), []);
  // A lead in VΩ during a current measurement is still wrong, whatever its evidence.
  const wrong = rig(meter, [["d:+", "m:mA"], ["m:COM", "esp:J1.13"], ["m:VΩ", "esp:J1.1", { evidence: "unverified" }]]);
  assert.equal(pick(wrong, "meter-sockets").length, 1);
});
