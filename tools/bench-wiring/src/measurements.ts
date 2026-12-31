import { cutName } from "./copper.ts";
import { isPlug } from "./layout.ts";
import { checkCapture, type Capture } from "./capture.ts";
import { isText, type LocalText } from "./language.ts";
import { endpoint, model, visible, type Diagram, type Step } from "./model.ts";
import { forStep } from "./stepLayout.ts";
import { samples } from "./outputs.ts";

// Actual results. They are kept beside diagrams, never inside them, and are
// never derived from an expected value, a check mark or wire evidence.
export const quantities = {
  voltage: ["V", "mV"],
  resistance: ["Ω", "kΩ", "MΩ"],
  current: ["A", "mA", "µA"],
  frequency: ["Hz", "kHz", "MHz"],
  continuity: [],
} as const;
export type Quantity = keyof typeof quantities;
// What a display shows instead of a number.
export const outcomes: Record<Quantity, readonly string[]> = {
  voltage: ["overload"],
  resistance: ["overload"],
  current: ["overload"],
  frequency: [],
  continuity: ["closed", "open"],
};
export const verdicts = ["pass", "fail", "inconclusive"] as const;
type EvidenceSource = { revision: string; run?: string; step?: string; action?: string };
export type Source = EvidenceSource & { id: string };
export type MeasurementInput = {
  source: EvidenceSource;
  // One-based, like fromAction. Omit for the shared wiring.
  step?: number;
  quantity?: Quantity;
  value?: number;
  unit?: string;
  state?: string;
  from?: string;
  to?: string;
  instrument?: string;
  power?: "on" | "off" | "unknown";
  measuredAt?: string;
  verdict?: (typeof verdicts)[number];
  recordedBy?: string;
  note?: LocalText;
  capture?: Capture;
  series?: Series;
};
// A recorded run of live meter readings (instruments.mjs). Raw frames are kept
// so a later decoder can re-read them.
export type Series = {
  id: string;
  // complete: stopped by the person; interrupted: connection or server lost;
  // truncated: frame limit. Only complete can carry a value.
  status?: "complete" | "interrupted" | "truncated";
  end?: string | null;
  label: string | null;
  startedAt: string;
  stoppedAt: string;
  criterion: string | null;
  // Voltage at the probed contacts as the person confirmed it.
  probed?: "unpowered" | "powered" | "unknown";
  stats: {
    frames: number; valid: number; invalid: number; overload: number; numeric: number;
    function: string | null; baseUnit: string | null;
    min: number | null; max: number | null; avg: number | null;
    first: string | null; last: string | null;
    qualifiers: string[]; evidenceOk: boolean; problems: string[];
  };
  frames: [string, string][];
};
export type Attachment = { name: string; type: string; size: number; sha256: string };
export type Measurement = Omit<MeasurementInput, "step" | "power"> & {
  id: string;
  origin: "manual" | "capture" | "instrument";
  attachments?: Attachment[];
  createdAt: string;
  power: "on" | "off" | "unknown";
  diagramTitle: LocalText;
  step?: { index: number; title: LocalText };
  wiring: string;
};

// Identity of the wiring a reading belongs to. Positions, bends, text, check
// marks and evidence may change without making a reading belong elsewhere.
export function wiringKey(d: Diagram, step?: Step) {
  const view = forStep(d, step);
  const text = JSON.stringify([
    view.devices
      .map((x) => [
        x.id, x.type, x.mount, x.ohms, x.ratio, x.splitRails,
        x.leadHoles?.map((h) => (typeof h === "string" ? h : null)),
        // A mounted part that moves takes other holes.
        x.mount && !isPlug(x) && !x.leadHoles ? [x.x, x.y, x.rotation || 0, boardAt(view, x.mount)] : null,
        // Added later. Parts without it keep the key of older records.
        ...(x.farads !== undefined ? [x.farads] : []),
        ...(x.holes ? [x.holes] : []),
        ...(x.joints?.length ? [x.joints.map((j) => j.hole).sort()] : []),
        ...(x.cuts?.length ? [["cuts", ...x.cuts.map(cutName).sort()]] : []),
        ...(x.drills?.length ? [["drills", ...x.drills]] : []),
        ...(x.ways ? [["ways", x.ways]] : []),
        ...(x.polarity ? [["polarity", x.polarity]] : []),
        ...(x.rating ? [x.rating.volts ?? null, x.rating.amps ?? null, !!x.rating.bidirectional] : []),
      ])
      .sort(),
    visible(view, step)
      .map((w) => [...[[w.from, w.fromConnector], [w.to, w.toConnector]].map((v) => JSON.stringify(v)).sort(), ...(w.link === "bridge" ? [w.link] : [])])
      .sort(),
  ]);
  // 53-bit content hash. It detects change and has no security role.
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16).padStart(14, "0");
}
function boardAt(d: Diagram, id: string) {
  const b = d.devices.find((x) => x.id === id)!;
  return [b.x, b.y, b.rotation || 0, !!b.reversedMarkings];
}

const fields = [
  "source", "step", "quantity", "value", "unit", "state", "from", "to",
  "instrument", "power", "measuredAt", "verdict", "recordedBy", "note", "capture", "series",
];
function checkSeries(s: Series) {
  const ok =
    s && typeof s === "object" &&
    typeof s.id === "string" && /^[a-f0-9]{32}$/.test(s.id) &&
    Array.isArray(s.frames) && s.frames.length <= 7200 &&
    s.frames.every((f) => Array.isArray(f) && f.length === 2 && typeof f[0] === "string" && /^A5 A5( [0-9A-F]{2}){8}$/.test(f[1])) &&
    s.stats && typeof s.stats === "object" && typeof s.stats.evidenceOk === "boolean" &&
    Number.isFinite(Date.parse(s.startedAt)) && Number.isFinite(Date.parse(s.stoppedAt));
  if (!ok) throw Error("Invalid instrument series");
}
// Throws a readable message. The server turns it into a 422.
export function checkMeasurement(m: MeasurementInput, d: Diagram, now = Date.now()): Step | undefined {
  const must = (ok: unknown, message: string) => {
    if (!ok) throw Error(message);
  };
  must(m && typeof m === "object" && !Array.isArray(m), "A measurement must be an object");
  const extra = Object.keys(m).find((k) => !fields.includes(k));
  must(!extra, "Unknown measurement field " + extra);
  must(
    m.step === undefined || (Number.isInteger(m.step) && m.step >= 1 && m.step <= d.steps.length),
    "Unknown guide step",
  );
  const step = m.step === undefined ? undefined : d.steps[m.step - 1];
  const result = m.value !== undefined || m.state !== undefined;
  must(m.quantity !== undefined || (!result && m.unit === undefined), "Name the measured quantity");
  must(m.quantity !== undefined || m.note !== undefined || m.capture || m.series, "Enter a reading or a note");
  must(!(m.capture && m.series), "A record holds a capture or a series, not both");
  if (m.series !== undefined) checkSeries(m.series);
  if (m.quantity !== undefined) {
    must(Object.hasOwn(quantities, m.quantity), "Unknown quantity " + m.quantity);
    must((m.value === undefined) !== (m.state === undefined), "Enter the value you read or the state on the display");
    if (m.value !== undefined) {
      must(typeof m.value === "number" && Number.isFinite(m.value), "The value must be a number");
      must((quantities[m.quantity] as readonly string[]).includes(m.unit!), "Choose a unit for " + m.quantity);
    } else {
      must(outcomes[m.quantity].includes(m.state!), "Unknown display state " + m.state);
      must(m.unit === undefined, "A display state has no unit");
    }
    must(m.from && m.to && m.from !== m.to, "Name both measured contacts");
  }
  const view = forStep(d, step);
  const contacts = new Set(view.devices.flatMap((x) => model(x).pins.map((p) => endpoint(x, p))));
  for (const k of [m.from, m.to]) must(k === undefined || contacts.has(k), "Unknown contact " + k);
  if (m.capture !== undefined) checkCapture(m.capture, contacts);
  for (const k of ["instrument", "recordedBy"] as const)
    must(m[k] === undefined || (typeof m[k] === "string" && m[k]!.trim() && m[k]!.length <= 120), "Invalid " + k);
  must(m.power === undefined || ["on", "off", "unknown"].includes(m.power), "Invalid power state");
  must(m.verdict === undefined || verdicts.includes(m.verdict), "Invalid verdict");
  must(m.note === undefined || (isText(m.note) && JSON.stringify(m.note).length <= 8000), "Invalid note");
  const at = m.measuredAt === undefined ? undefined : Date.parse(m.measuredAt);
  must(
    at === undefined || (typeof m.measuredAt === "string" && Number.isFinite(at) && at <= now + 300000),
    "The measurement time is invalid or in the future",
  );
  return step;
}
const factor: Record<string, number> = { m: 1e-3, "µ": 1e-6, k: 1e3, M: 1e6 };
const toBase = (v: number, unit: string) => v * (unit.length > 1 ? (factor[unit[0]] ?? 1) : 1);
const quantityOf = (unit: string) =>
  (Object.keys(quantities) as Quantity[]).find((q) => (quantities[q] as readonly string[]).includes(unit));
export type Comparison = {
  result: "inside" | "outside" | "none";
  reason?: string;
  limits?: [number | undefined, number | undefined, string];
};
// Places a reading against the limits written in the step. It is recomputed for
// display, never stored and never called a pass.
export function compareReading(m: Measurement, step: Step | undefined, wiring: string): Comparison | undefined {
  if (!step || !m.quantity || m.capture) return;
  const p = step.preview?.kind === "meter" ? step.preview : undefined;
  const own = step.min !== undefined || step.max !== undefined;
  const unit = own ? step.unit : p?.range && p.unit;
  if (!unit) return;
  const limits: Comparison["limits"] = own ? [step.min, step.max, unit] : [p!.range![0], p!.range![1], unit];
  const none = (reason: string): Comparison => ({ result: "none", reason, limits });
  if (quantityOf(unit) !== m.quantity) return none("The step expects another quantity.");
  if (m.wiring !== wiring) return none("The wiring has changed since this measurement.");
  if (m.power === "unknown") return none("The power state of this measurement is unknown.");
  if (m.power !== step.power) return none("The step requires another power state.");
  if (m.value === undefined) return none("The display showed no number.");
  const v = toBase(m.value, m.unit!),
    [lo, hi] = limits.slice(0, 2).map((n) => (n === undefined ? undefined : toBase(n as number, unit)));
  const slack = 1e-9 * Math.max(1, Math.abs(v));
  const inside = (lo === undefined || v >= lo - slack) && (hi === undefined || v <= hi + slack);
  return { result: inside ? "inside" : "outside", limits };
}
// The illustrated scope trace of a step, on the time axis of a capture whose
// zero is the trigger. Without a common trigger only the voltage range fits.
export function expectedTrace(step: Step | undefined, capture: Capture) {
  const p = step?.preview;
  if (p?.kind !== "scope") return [];
  const aligned = !!p.trigger && !!capture.trigger && !capture.trigger.forced && capture.trigger.source === "CH" + p.trigger.source;
  return p.channels.map((c) => ({
    name: "CH" + c.channel,
    range: c.range,
    points: aligned ? (samples(c, p) as [number, number][]) : [],
  }));
}
// Where the drawing puts the probe tip of a scope channel. A suggestion only.
export function channelContact(d: Diagram, step: Step | undefined, name: string) {
  const wires = visible(d, step);
  const other = (key: string) =>
    wires.flatMap((w) => (w.from === key ? [w.to] : w.to === key ? [w.from] : []));
  for (const x of d.devices.filter((x) => x.type === "scope" || x.type === "pico"))
    for (const end of other(x.id + ":" + name)) {
      const [id, pin] = end.split(":");
      if (pin === "BNC") return other(id + ":tip")[0];
    }
}
// One thread per contact and quantity, newest first. Steps may have been
// renamed or removed since, so they do not decide where a record appears.
export function threads(list: Measurement[]) {
  const groups = new Map<string, { quantity: Quantity | "waveform" | "note"; at?: string; records: Measurement[] }>();
  const add = (quantity: Quantity | "waveform" | "note", at: string | undefined, m: Measurement) => {
    const key = quantity + "|" + (at || "");
    if (!groups.has(key)) groups.set(key, { quantity, at, records: [] });
    groups.get(key)!.records.push(m);
  };
  for (const m of list) {
    if (m.capture) {
      const named = m.capture.channels.filter((c) => c.at);
      if (named.length) for (const c of named) add("waveform", c.at, m);
      else add("waveform", undefined, m);
    } else add(m.quantity || "note", m.from, m);
  }
  return [...groups.values()].sort(
    (a, b) =>
      Number(!a.at) - Number(!b.at) ||
      (a.at || "").localeCompare(b.at || "") ||
      a.quantity.localeCompare(b.quantity),
  );
}
// The contacts a step asks for: red lead first, then the reference.
export function meterContacts(d: Diagram, step?: Step) {
  if (!step?.meter) return {};
  const at = (test: (pin: string) => boolean) => {
    for (const w of visible(d, step))
      for (const [a, b] of [[w.from, w.to], [w.to, w.from]]) {
        const [id, pin] = a.split(":");
        if (id === step.meter && test(pin)) return b;
      }
  };
  return { from: at((p) => p !== "COM"), to: at((p) => p === "COM") };
}
