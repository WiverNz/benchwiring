import { randomUUID } from "node:crypto";
import { appendFileSync, readdirSync } from "node:fs";
import { atomic, fail, folder, read } from "./previews.mjs";

// Lab instruments behind one small interface. A live instrument is fed by a
// local reader (the Rhizo Edge `bench-dmm bridge` for the PeakTech P 4390);
// an import instrument brings saved evidence (DHO814 capture folders via
// POST /api/measurements). Bench Wiring never opens a port, never switches an
// instrument and never judges a reading: a series becomes a measurement only
// when a person saves it with the contacts they confirmed.
export const registry = {
  p4390: {
    id: "p4390",
    model: "PeakTech P 4390",
    kind: "multimeter",
    transport: "live",
    feed: "Rhizo Edge: python scripts/bench-dmm.py start (bench-dmm bridge, one process)",
    functions: ["dc_voltage", "ac_voltage", "dc_current", "ac_current", "resistance", "continuity", "diode", "capacitance", "frequency", "duty_cycle", "temperature_c", "temperature_f"],
    limits: [
      "Resistance, continuity and diode only on contacts confirmed to carry no voltage.",
      "About two readings a second: not for pulses or boot transients. Use the oscilloscope.",
    ],
  },
  dho814: {
    id: "dho814",
    model: "RIGOL DHO814",
    kind: "oscilloscope",
    transport: "import",
    feed: "Rhizo Edge: scripts/dho814.sh capture (configures the scope, only on the person's command), then import-capture.mjs or the capture picker",
    // Read-only snapshot in Rhizo Edge, not fed into Bench Wiring.
    readOnly: "scripts/dho814.sh measure --json: identity, settings and :MEASure:ITEM? values, queries only",
  },
};
// The meter sends about two frames a second.
export const staleAfter = 3000;
// The bridge posts at least every 2 s, frames or a status: silence means it is not running.
export const bridgeGoneAfter = 10000;
const historyLimit = 1200;
const seriesLimit = 7200;
const functions = new Set(registry.p4390.functions);
// Functions that drive a test current: only on contacts that carry no voltage.
// `power` is the bench (a step may keep a board on USB); `probed` is what the
// person confirmed at the probed contacts. These functions need
// probed "unpowered", whatever the bench power is.
export const unpowered = new Set(["resistance", "continuity", "diode", "capacitance"]);
const flagNames = ["auto", "hold", "rel", "min", "max", "low_battery", "usb"];
const frameText = /^A5 A5( [0-9A-F]{2}){8}$/;
// Units that a measurement record knows, per function.
const quantityOf = {
  dc_voltage: "voltage", ac_voltage: "voltage", diode: "voltage",
  dc_current: "current", ac_current: "current",
  resistance: "resistance", continuity: "resistance",
  frequency: "frequency",
};

function checkReading(r) {
  const ok =
    r && typeof r === "object" &&
    (r.derived_range === null || (typeof r.derived_range === "string" && r.derived_range.length <= 16)) &&
    functions.has(r.function) &&
    typeof r.display === "string" && r.display.length <= 12 &&
    typeof r.unit === "string" && r.unit.length <= 4 &&
    typeof r.base_unit === "string" && r.base_unit.length <= 3 &&
    typeof r.overload === "boolean" &&
    (r.overload ? r.value === null && r.base_value === null : Number.isFinite(r.value) && Number.isFinite(r.base_value)) &&
    r.flags && flagNames.every((k) => typeof r.flags[k] === "boolean");
  if (!ok) fail(422, "Malformed reading");
  const { function: fn, display, value, base_value, overload, unit, base_unit, derived_range, flags } = r;
  return { function: fn, display, value, base_value, overload, unit, base_unit, derived_range, flags: Object.fromEntries(flagNames.map((k) => [k, flags[k]])) };
}
// What keeps a reading from being evidence. Empty means usable.
export function qualifiers(r) {
  if (!r) return [];
  const f = r.flags;
  return [[f.hold, "HOLD"], [f.rel, "REL"], [f.min, "MIN"], [f.max, "MAX"], [f.low_battery, "low battery"]].filter(([on]) => on).map(([, s]) => s);
}
export function statistics(entries) {
  const ok = entries.filter((e) => e.reading).map((e) => e.reading);
  const kinds = [...new Set(ok.map((r) => r.function + "|" + r.base_unit))];
  const one = kinds.length === 1;
  const nums = ok.filter((r) => !r.overload).map((r) => r.base_value);
  const q = [...new Set(ok.flatMap(qualifiers))];
  const problems = q.map((s) => s + " shown");
  if (!ok.length) problems.push("no valid reading");
  if (kinds.length > 1) problems.push(kinds.length + " functions or units in the series");
  const invalid = entries.length - ok.length;
  if (invalid) problems.push(invalid + " invalid frames");
  if (entries.some((e) => e.gap)) problems.push("readings were interrupted");
  if (ok.some((r) => r.flags.auto) && ok.some((r) => !r.flags.auto)) problems.push("range mode changed");
  return {
    frames: entries.length,
    valid: ok.length,
    invalid,
    overload: ok.filter((r) => r.overload).length,
    numeric: nums.length,
    function: one ? ok[0].function : null,
    baseUnit: one ? ok[0].base_unit : null,
    min: one && nums.length ? Math.min(...nums) : null,
    max: one && nums.length ? Math.max(...nums) : null,
    avg: one && nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null,
    first: entries[0]?.at ?? null,
    last: entries.at(-1)?.at ?? null,
    qualifiers: q,
    // A consistent, unqualified series. Never a pass by itself.
    evidenceOk: problems.length === 0,
    problems,
  };
}
const csvCell = (v) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
};
export function toCsv(entries) {
  const head = ["at_utc", "frame_hex", "valid", "error", "function", "display", "value", "unit", "base_value", "base_unit", "overload", "derived_range", ...flagNames.filter((k) => k !== "usb")];
  const rows = entries.map((e) => {
    const r = e.reading;
    return [e.at, e.frame, !!r, e.error, r?.function, r?.display, r?.value, r?.unit, r?.base_value, r?.base_unit, r?.overload, r?.derived_range, ...flagNames.filter((k) => k !== "usb").map((k) => r?.flags[k])];
  });
  return [head, ...rows].map((row) => row.map(csvCell).join(",")).join("\n") + "\n";
}

// Series are kept in `dir` (one JSON file each) so a restart loses none. A
// series that was still recording when the server stopped comes back as
// "interrupted" and keeps its frames. Without `dir` they live in memory only.
export function instruments(now = Date.now, dir) {
  const meter = { status: "unknown", reason: null, port: null, statusAt: null, lastValid: null, last: null, history: [], bridge: null, bridgeSeen: null };
  const series = new Map();
  const recording = () => [...series.values()].filter((s) => !s.stoppedAt);
  // Metadata is rewritten on each change of state; frames are appended one
  // line each, so a crash loses at most the frame being written.
  const file = (id) => dir + "/" + id + ".json";
  const frames = (id) => dir + "/" + id + ".frames.jsonl";
  const persist = (s) => {
    if (!dir) return;
    const { entries, gap, ...meta } = s;
    folder(dir);
    atomic(file(s.id), JSON.stringify(meta) + "\n");
  };
  const append = (s, entry) => dir && appendFileSync(frames(s.id), JSON.stringify(entry) + "\n");
  if (dir) {
    let names = [];
    try {
      names = readdirSync(dir);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    for (const name of names.filter((n) => /^[a-f0-9]{32}\.json$/.test(n))) {
      try {
        const s = JSON.parse(read(dir + "/" + name));
        let lines = [];
        try {
          lines = read(frames(s.id)).split("\n").filter(Boolean);
        } catch (e) {
          if (e.code !== "ENOENT") throw e;
        }
        // A torn last line from a crash is dropped, the rest is kept.
        s.entries = lines.flatMap((l) => {
          try {
            return [JSON.parse(l)];
          } catch {
            return [];
          }
        });
        s.gap = false;
        if (!s.stoppedAt) {
          s.stoppedAt = s.entries.at(-1)?.at ?? s.startedAt;
          s.status = "interrupted";
          s.end = "Bench Wiring stopped while recording";
          persist(s);
        }
        series.set(s.id, s);
      } catch (e) {
        console.error("Could not read series", name, e.code ?? e.message);
      }
    }
  }
  function ingest(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) fail(422, "Send a reading or a status");
    const time = now();
    const b = body.bridge;
    if (b !== undefined) {
      if (!b || !Number.isInteger(b.pid) || typeof b.version !== "string" || b.version.length > 40) fail(422, "Invalid bridge");
      meter.bridge = { pid: b.pid, version: b.version };
      meter.bridgeSeen = time;
    }
    if (body.status !== undefined) {
      if (!["connected", "disconnected"].includes(body.status)) fail(422, "Unknown status");
      if (body.reason !== undefined && (typeof body.reason !== "string" || body.reason.length > 400)) fail(422, "Invalid reason");
      meter.status = body.status;
      meter.reason = body.reason ?? null;
      meter.statusAt = new Date(time).toISOString();
      if (typeof body.port === "string" && body.port.length <= 40) meter.port = body.port;
      // A gap splits a series: a lost connection is never bridged silently.
      if (body.status === "disconnected")
        for (const s of recording()) {
          s.gap = true;
          s.interrupted = true;
          persist(s);
        }
      return { accepted: "status" };
    }
    if (typeof body.frame !== "string" || !frameText.test(body.frame)) fail(422, "frame must be ten hex bytes starting A5 A5");
    const reading = body.reading === null || body.reading === undefined ? null : checkReading(body.reading);
    if (!reading && (typeof body.error !== "string" || !body.error || body.error.length > 200)) fail(422, "An invalid frame needs its error");
    // The server clock decides freshness; the reader's time is kept as sent.
    const entry = { at: new Date(time).toISOString(), frame: body.frame, reading, error: reading ? null : body.error };
    meter.status = "connected";
    if (typeof body.port === "string" && body.port.length <= 40) meter.port = body.port;
    meter.last = entry;
    if (reading) meter.lastValid = time;
    meter.history.push(entry);
    if (meter.history.length > historyLimit) meter.history.splice(0, meter.history.length - historyLimit);
    for (const s of recording()) {
      const kept = s.gap ? { ...entry, gap: true } : entry;
      s.entries.push(kept);
      append(s, kept);
      s.gap = false;
      if (s.entries.length >= seriesLimit) {
        s.stoppedAt = entry.at;
        s.status = "truncated";
        s.end = "Frame limit reached";
      }
      if (s.stoppedAt) persist(s);
    }
    return { accepted: reading ? "reading" : "invalid" };
  }
  function current() {
    const time = now();
    const age = meter.lastValid === null ? null : time - meter.lastValid;
    const gone = meter.bridgeSeen !== null && time - meter.bridgeSeen > bridgeGoneAfter;
    const state =
      meter.status === "disconnected" || gone ? "disconnected" : age === null ? meter.status : age > staleAfter ? "stale" : "live";
    const reading = meter.last?.reading ?? null;
    const q = qualifiers(reading);
    return {
      instrument: registry.p4390,
      state,
      reason: gone ? "bench-dmm bridge is not running" : state === "stale" ? "No valid reading for " + Math.round(age / 1000) + " s" : meter.reason,
      port: meter.port,
      ageMs: age,
      at: meter.last?.at ?? null,
      frame: meter.last?.frame ?? null,
      reading: state === "live" ? reading : null,
      // The last reading stays visible, marked as old, never as current.
      lastReading: state === "live" ? null : reading,
      error: meter.last?.error ?? null,
      qualifiers: q,
      usable: state === "live" && !!reading && q.length === 0,
      // The shown function drives a test current: never on a powered circuit.
      unpoweredOnly: unpowered.has((reading ?? meter.last?.reading)?.function),
      recording: recording().map((s) => s.id),
      // The newest series, so every open page sees who records and what became of it.
      latest: latest(time),
      bridge: bridgeState(time),
    };
  }
  function latest(time) {
    const s = [...series.values()].sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
    if (!s) return null;
    const st = statistics(s.entries);
    return {
      id: s.id, label: s.label, by: s.by ?? null, step: s.step, status: s.status, startedAt: s.startedAt, stoppedAt: s.stoppedAt,
      stoppedMsAgo: s.stoppedAt ? time - Date.parse(s.stoppedAt) : null, savedAs: s.savedAs, frames: st.frames, valid: st.valid,
    };
  }
  function bridgeState(time = now()) {
    const age = meter.bridgeSeen === null ? null : time - meter.bridgeSeen;
    return { running: age !== null && age <= bridgeGoneAfter, lastSeenMs: age, ...(meter.bridge ?? { pid: null, version: null }) };
  }
  function history(seconds = 60) {
    const from = now() - Math.min(Math.max(seconds, 1), 600) * 1000;
    return meter.history.filter((e) => Date.parse(e.at) >= from);
  }
  const text = (v, n) => v === undefined || (typeof v === "string" && v.trim() && v.length <= n);
  // `by`: the person in the editor or an agent, by the same Origin rule as marks.
  function start(input = {}, by = "person") {
    const { label, source, step, from, to, power = "unknown", probed = "unknown", criterion, note } = input;
    const extra = Object.keys(input).find((k) => !["label", "source", "step", "from", "to", "power", "probed", "criterion", "note"].includes(k));
    if (extra) fail(422, "Unknown series field " + extra);
    if (!text(label, 80) || !text(from, 120) || !text(to, 120) || !text(criterion, 400) || !text(note, 2000)) fail(422, "Invalid series text");
    if (!["on", "off", "unknown"].includes(power)) fail(422, "Invalid power state");
    if (!["unpowered", "powered", "unknown"].includes(probed)) fail(422, "Invalid probed state");
    if (source !== undefined && (typeof source?.id !== "string" || typeof source?.revision !== "string" || !["diagram", "preview"].includes(source.kind)))
      fail(422, "Name the diagram and its revision in source");
    if (step !== undefined && !(Number.isInteger(step) && step >= 1)) fail(422, "Unknown guide step");
    if (recording().length) fail(409, "A series is already recording");
    const fn = current().reading?.function;
    if (unpowered.has(fn) && probed !== "unpowered")
      fail(422, "Resistance, continuity, diode and capacitance only on contacts confirmed to carry no voltage");
    const id = randomUUID().replaceAll("-", "");
    const s = { id, status: "recording", end: null, savedAs: null, label: label ?? null, by: by === "agent" ? "agent" : "person", source: source ?? null, step: step ?? null, from: from ?? null, to: to ?? null, power, probed, criterion: criterion ?? null, note: note ?? null, instrument: registry.p4390.model, startedAt: new Date(now()).toISOString(), stoppedAt: null, entries: [], gap: false };
    series.set(id, s);
    persist(s);
    return view(s);
  }
  const find = (id) => series.get(id) ?? fail(404, "Unknown series");
  function stop(id) {
    const s = find(id);
    if (!s.stoppedAt) {
      s.stoppedAt = new Date(now()).toISOString();
      // Complete only if it ran without a lost connection.
      s.status = s.interrupted ? "interrupted" : "complete";
      s.end = s.interrupted ? "The meter connection was lost during the series" : "Stopped by the person";
      persist(s);
    }
    return view(s);
  }
  function view(s, entries = false) {
    const { gap, interrupted, entries: list, ...rest } = s;
    return { ...rest, stats: stats(s), ...(entries && { entries: list }) };
  }
  function stats(s) {
    const st = statistics(s.entries);
    if (s.probed !== "unpowered" && s.entries.some((e) => unpowered.has(e.reading?.function))) {
      st.problems.push("resistance-type function without confirmed voltage-free contacts");
      st.evidenceOk = false;
    }
    return st;
  }
  // A measurement record input: the contacts are the person's, the numbers
  // the meter's. A series that is not clean evidence carries no value.
  function asMeasurement(id, extra = {}) {
    const s = find(id);
    if (!s.stoppedAt) fail(409, "Stop the series first");
    if (!s.source) fail(422, "The series names no diagram");
    if (s.savedAs) fail(409, "This series is already saved as measurement " + s.savedAs);
    const st = stats(s);
    const quantity = quantityOf[st.function];
    const named = s.from && s.to;
    const result = {};
    if (s.status !== "complete") st.problems.push("series " + s.status + ": " + s.end), (st.evidenceOk = false);
    if (st.evidenceOk && quantity && named) {
      if (st.numeric === st.valid) Object.assign(result, { quantity, value: st.avg, unit: st.baseUnit });
      else if (st.overload === st.valid) Object.assign(result, { quantity, state: "overload" });
    }
    const lines = [
      `${s.instrument} series ${s.label ?? s.id}: ${st.valid} valid of ${st.frames} frames, ${st.function ?? "mixed"}`,
      st.numeric ? `min ${st.min} / avg ${st.avg} / max ${st.max} ${st.baseUnit}` : `${st.overload} OL readings`,
      s.criterion && "Criterion: " + s.criterion,
      st.problems.length && "Not usable as evidence: " + st.problems.join(", "),
      s.note,
    ].filter(Boolean);
    return {
      source: s.source,
      ...(s.step && { step: s.step }),
      ...result,
      ...(named && { from: s.from, to: s.to }),
      instrument: s.instrument,
      power: s.power,
      measuredAt: s.startedAt,
      ...(extra.verdict && { verdict: extra.verdict }),
      ...(extra.recordedBy && { recordedBy: extra.recordedBy }),
      note: lines.join("\n"),
      series: {
        id: s.id,
        by: s.by ?? null,
        status: s.status,
        end: s.end,
        label: s.label,
        startedAt: s.startedAt,
        stoppedAt: s.stoppedAt,
        criterion: s.criterion,
        probed: s.probed,
        stats: st,
        // Raw frames as received, for a later re-decode.
        frames: s.entries.map((e) => [e.at, e.frame]),
      },
    };
  }
  // Called after the record is stored: one series, one record.
  function saved(id, recordId) {
    const s = find(id);
    s.savedAs = recordId;
    persist(s);
  }
  const list = () => [...series.values()].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).map((s) => view(s));
  return { ingest, current, history, start, stop, get: (id, entries) => view(find(id), entries), entries: (id) => find(id).entries, list, asMeasurement, saved };
}
