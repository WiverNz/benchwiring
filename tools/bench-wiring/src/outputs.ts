import { type LocalText, isText, resolveText } from "./language.ts";
import type { Diagram, Step } from "./model.ts";
import { modeForDial, meterRanges, meterFunctions, annunciators, diodeTest, functionUnits } from "./controls.ts";
export { meterFunctions, annunciators };

export const waves = [
  "low",
  "high",
  "square",
  "rising",
  "falling",
  "pulse",
  "train",
  "ramp",
  "reset",
  "uart",
  "custom",
] as const;
export const states = [
  "OL",
  "overload",
  "blank",
  "continuity",
  "noTone",
] as const;
export const units = {
  dc: ["V", "mV"],
  ac: ["V", "mV"],
  ohms: ["Ω", "kΩ", "MΩ"],
  continuity: ["Ω"],
  hz: ["Hz", "kHz", "MHz"],
  uA: ["µA"],
  mA: ["mA"],
  "10A": ["A"],
};
type Pair = [number, number];
type Common = { note?: LocalText; fromAction?: number };
export type Reading = Common & {
  kind: "meter";
  dial: keyof typeof units;
  value?: number;
  unit?: string;
  precision?: number;
  range?: Pair;
  state?: (typeof states)[number];
  function?: (typeof meterFunctions)[number];
  annunciators?: (typeof annunciators)[number][];
};
// Units a reading may use; a function such as the diode test has its own.
export const readingUnits = (p: Pick<Reading, "dial" | "function">) =>
  (p.function && functionUnits[p.function]) || units[p.dial] || [];
export type Trace = {
  channel: number;
  wave: (typeof waves)[number];
  vDiv: number;
  zeroDiv?: number;
  low?: number;
  high?: number;
  range?: Pair;
  frequency?: number;
  period?: number;
  duty?: number;
  duration?: number;
  start?: number;
  points?: Pair[];
  color?: string;
  label?: LocalText;
};
export type Scope = Common & {
  kind: "scope";
  device: string;
  timeDiv: number;
  trigger?: {
    source: number;
    level: number;
    edge: "rising" | "falling";
    position: number;
  };
  channels: Trace[];
};
export type Output = Reading | Scope;

export function activeOutput(s: Step | undefined, n: number) {
  // A result of the action itself is shown with it.
  const own = s?.actions?.[n]?.preview;
  if (own) return own;
  const p = s?.preview;
  return p && n + 1 >= (p.fromAction ?? s?.actions?.length ?? 1)
    ? p
    : undefined;
}
export function outputDevice(s: Step) {
  return s.preview?.kind === "scope" ? s.preview.device : s.meter;
}
export function readingText(p: Reading) {
  if (p.state)
    return {
      OL: "OL",
      overload: "OVERLOAD",
      blank: "-",
      continuity: "• )))",
      noTone: "NO TONE",
    }[p.state];
  return p.value!.toFixed(p.precision ?? 2) + " " + p.unit;
}
export const periodOf = (c: Trace) => c.period ?? 1 / c.frequency!;
const finite = Number.isFinite;
const pair = (v: Pair) => Array.isArray(v) && v.length === 2 && v.every(finite);
const positive = (v?: number) => finite(v) && v! > 0;
const range = (v?: Pair) => v === undefined || (pair(v) && v[0] <= v[1]);
const integer = (n: number, min: number, max: number) =>
  Number.isInteger(n) && n >= min && n <= max;
// The meter range in force for a step: its last RANGE action, else a step
// override, else the device baseline. Absent means AUTO, as at power-up.
export function meterRange(d: Diagram, s: Step) {
  const action = [...(s.actions || [])]
    .reverse()
    .find((a) => a.device === s.meter && a.control === "range" && a.value);
  return (
    action?.value ??
    s.layout?.devices?.find((x) => x.id === s.meter)?.settings?.range ??
    d.devices.find((x) => x.id === s.meter)?.settings?.range
  );
}
const prefix: Record<string, number> = { n: 1e-9, "µ": 1e-6, m: 1e-3, k: 1e3, M: 1e6 };
function base(unit: string) {
  return unit.length > 1 && prefix[unit[0]] ? prefix[unit[0]] : 1;
}
// Full scale is the nominal range: 5999 counts show OL at 6000. The 10 A
// range is specified up to 10 A.
export function overRange(value: number, unit: string, range: string) {
  const [n, u] = range.split(" ");
  const limit = Number(n) * base(u),
    v = Math.abs(value) * base(unit);
  return range === "10 A" ? v > limit : v >= limit;
}
export function checkOutput(d: Diagram, s: Step) {
  const p = s.preview;
  if (p === undefined) return;
  function ensure(ok: unknown, reason: string) {
    if (!ok)
      throw Error(resolveText(s.title) + " · invalid preview: " + reason);
  }
  ensure(
    p &&
      (p.kind === "meter" || p.kind === "scope") &&
      (p.note === undefined || isText(p.note)),
    "kind or note",
  );
  ensure(
    p.fromAction === undefined ||
      integer(p.fromAction, 1, s.actions?.length ?? 0),
    "action number",
  );
  if (p.kind === "meter") {
    ensure(
      s.meter && Object.hasOwn(units, p.dial) && modeForDial(p.dial) === s.mode,
      "meter mode and dial",
    );
    ensure(
      (p.precision === undefined || integer(p.precision, 0, 6)) &&
        range(p.range),
      "precision or range",
    );
    ensure(
      p.function === undefined ||
        (meterFunctions.includes(p.function) && p.dial === "continuity"),
      "function needs the continuity selector",
    );
    if (p.state !== undefined) {
      ensure(
        states.includes(p.state) &&
          p.value === undefined &&
          !p.unit &&
          !p.range &&
          p.precision === undefined,
        "state replaces numeric fields",
      );
      ensure(
        !["continuity", "noTone"].includes(p.state) ||
          (p.dial === "continuity" && p.function !== diodeTest),
        "continuity selector",
      );
    } else {
      ensure(
        finite(p.value) &&
          readingUnits(p).includes(p.unit!) &&
          (!p.range || (p.value! >= p.range[0] && p.value! <= p.range[1])),
        "reading, unit or range",
      );
    }
    const lit = p.annunciators;
    ensure(
      lit === undefined ||
        (Array.isArray(lit) &&
          lit.every((x) => annunciators.includes(x)) &&
          new Set(lit).size === lit.length &&
          !(lit.includes("MAX") && lit.includes("MIN"))),
      "annunciators",
    );
    for (const a of s.actions || [])
      if (
        a.control &&
        a.device === s.meter &&
        (a.control.startsWith("dial.") || (a.control === "dial" && a.value))
      )
        ensure(
          (a.control === "dial" ? a.value : a.control.slice(5)) === p.dial,
          "selector action",
        );
    const jacks = d.wires
      .filter((w) => w.kind === "circuit" || s.leads.includes(w.id))
      .flatMap((w) => [w.from, w.to])
      .filter((k) => k.startsWith(s.meter + ":"))
      .map((k) => k.split(":")[1]);
    const red = p.dial === "10A" ? "10A" : s.mode === "current" ? "mA" : "VΩ";
    ensure(
      jacks.every((k) => k === "COM" || k === red) &&
        (!jacks.length || (jacks.includes("COM") && jacks.includes(red))),
      "active meter sockets",
    );
    const chosen = meterRange(d, s);
    if (chosen && chosen !== "auto") {
      ensure(
        (meterRanges[p.dial] || []).includes(chosen),
        "manual range " + chosen + " does not exist at this selector position",
      );
      ensure(
        p.value === undefined || !overRange(p.value, p.unit!, chosen),
        "reading exceeds the manual range " + chosen + " (the meter shows OL)",
      );
    }
    return;
  }
  ensure(
    d.devices.some((x) => x.type === "scope" && x.id === p.device) &&
      positive(p.timeDiv) &&
      finite(p.timeDiv * 10),
    "scope or time/div",
  );
  ensure(
    Array.isArray(p.channels) &&
      integer(p.channels.length, 1, 4) &&
      new Set(p.channels.map((c) => c.channel)).size === p.channels.length,
    "unique channels",
  );
  const t = p.trigger;
  ensure(
    t === undefined ||
      (t &&
        p.channels.some((c) => c.channel === t.source) &&
        finite(t.level) &&
        ["rising", "falling"].includes(t.edge) &&
        finite(t.position) &&
        t.position >= 0 &&
        t.position <= 1),
    "trigger",
  );
  for (const c of p.channels) {
    ensure(
      waves.includes(c.wave) &&
        integer(c.channel, 1, 4) &&
        positive(c.vDiv) &&
        range(c.range) &&
        (c.color === undefined || /^#[a-f0-9]{6}$/i.test(c.color)) &&
        (c.label === undefined || isText(c.label)),
      "channel",
    );
    ensure(
      [c.zeroDiv, c.low, c.high, c.start].every(
        (v) => v === undefined || finite(v),
      ) &&
        [c.period, c.frequency, c.duration].every(
          (v) => v === undefined || positive(v),
        ) &&
        (c.duty === undefined || (positive(c.duty) && c.duty < 1)),
      "trace scales",
    );
    if (c.channel === t?.source) {
      ensure(
        t.level / c.vDiv + (c.zeroDiv ?? 2) >= 0 &&
          t.level / c.vDiv + (c.zeroDiv ?? 2) <= 8,
        "visible trigger level",
      );
      if (c.wave !== "custom") {
        ensure(
          c.low !== undefined &&
            c.high !== undefined &&
            c.low < t.level &&
            t.level < c.high,
          "trigger must cross the levels",
        );
        ensure(
          !(
            ((c.wave === "ramp" || c.wave === "rising") &&
              t.edge === "falling") ||
            (c.wave === "falling" && t.edge === "rising")
          ),
          "trigger direction",
        );
      }
    }
    if (c.wave === "custom") {
      ensure(
        Array.isArray(c.points) &&
          c.points.length >= 2 &&
          c.points.every(
            (v, i) => pair(v) && (!i || v[0] >= c.points![i - 1][0]),
          ),
        "ordered time/voltage points",
      );
      continue;
    }
    if (c.wave !== "high") ensure(finite(c.low), "low voltage");
    if (c.wave !== "low") ensure(finite(c.high), "high voltage");
    if (c.wave !== "low" && c.wave !== "high")
      ensure(c.high! > c.low!, "ordered levels");
    if (["pulse", "reset", "ramp"].includes(c.wave))
      ensure(positive(c.duration), "duration");
    if (["square", "train", "uart"].includes(c.wave)) {
      ensure(
        !!c.frequency !== !!c.period &&
          positive(periodOf(c)) &&
          (10 * p.timeDiv) / periodOf(c) <= 500,
        "one period or frequency, up to 500 periods per view",
      );
      ensure(
        !c.duration || (!c.duty && c.duration < periodOf(c)),
        "choose duty or pulse width shorter than period",
      );
    }
  }
}

// Times are seconds relative to the trigger. Volts are already probe-corrected.
export function samples(c: Trace, p: Scope): Pair[] {
  const span = 10 * p.timeDiv,
    a = -span * (p.trigger?.position ?? 0),
    b = a + span;
  const lo = c.low!,
    hi = c.high!,
    fall = p.trigger?.source === c.channel && p.trigger.edge === "falling";
  const at = c.start ?? 0,
    d = c.duration!;
  if (c.wave === "custom") return c.points!;
  if (c.wave === "low" || c.wave === "high") {
    const v = c.wave === "low" ? lo : hi;
    return [
      [a, v],
      [b, v],
    ];
  }
  if (c.wave === "ramp") {
    const t = p.trigger;
    const x =
      c.start ??
      (t?.source === c.channel ? (-d * (t.level - lo)) / (hi - lo) : 0);
    return [
      [Math.min(a, x), lo],
      [x, lo],
      [x + d, hi],
      [Math.max(b, x + d), hi],
    ];
  }
  if (c.wave === "rising" || c.wave === "falling") {
    const [v, w] = c.wave === "rising" ? [lo, hi] : [hi, lo];
    return [
      [Math.min(a, at), v],
      [at, v],
      [at, w],
      [Math.max(at, b), w],
    ];
  }
  if (c.wave === "pulse" || c.wave === "reset") {
    const reset = c.wave === "reset",
      [v, w] = reset ? [hi, lo] : [lo, hi];
    const x = c.start ?? (reset !== fall ? -d : 0);
    return [
      [Math.min(x, a), v],
      [x, v],
      [x, w],
      [x + d, w],
      [x + d, v],
      [Math.max(b, x + d), v],
    ];
  }
  const period = periodOf(c);
  if (c.wave === "uart") {
    const bits = [0, 1, 0, 0, 1, 1, 0, 1, 0, 1];
    const x = c.start ?? (fall ? 0 : -period);
    return [
      [Math.min(a, x), hi],
      ...bits.flatMap((bit, i): Pair[] => [
        [x + i * period, bit ? hi : lo],
        [x + (i + 1) * period, bit ? hi : lo],
      ]),
      [Math.max(b, x + 10 * period), hi],
    ];
  }
  const width = c.duration ?? period * (c.duty ?? 0.5);
  const x = c.start ?? (fall ? -width : 0);
  const first = x + Math.floor((a - x) / period) * period;
  const pts: Pair[] = [];
  for (let i = 0; i < Math.ceil(span / period) + 2; i++) {
    const start = first + i * period;
    pts.push(
      [start, lo],
      [start, hi],
      [start + width, hi],
      [start + width, lo],
      [start + period, lo],
    );
  }
  return pts;
}
