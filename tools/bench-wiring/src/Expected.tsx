import { local, ui, technical, num } from "./i18n.ts";
import { useId, useState } from "react";
import { colors, meterRanges, diodeTest, type Settings } from "./controls.ts";
import {
  samples,
  periodOf,
  readingText,
  type Reading,
  type Scope,
  type Output,
  type Trace,
} from "./outputs.ts";
import type { Step } from "./model.ts";

const fmt = (n: number) => num(Number(n.toPrecision(4)));
const time = (s: number) =>
  Math.abs(s) < 0.001 - 1e-12
    ? fmt(s * 1e6) + " µs"
    : Math.abs(s) >= 1
      ? fmt(s) + " s"
      : fmt(s * 1000) + " ms";
const voltage = (v: number) => fmt(v) + " V";
const color = (c: Trace) => c.color || colors[c.channel - 1];
const y = (c: Trace, v: number) => 304 - 30 * ((c.zeroDiv ?? 2) + v / c.vDiv);

export function ScopeScreen({ p, s }: { p: Scope; s: Settings }) {
  const clip = useId(),
    t = p.trigger,
    position = t?.position ?? 0;
  const x = (sec: number) => 50 + 500 * position + (50 * sec) / p.timeDiv;
  const source = p.channels.find((c) => c.channel === t?.source);
  return (
    <g
      fontFamily="Arial,sans-serif"
      fontSize="18"
      fontWeight="600"
      fill="#dbeaf8"
      data-output="scope"
    >
      <rect width="664" height="369" fill="#0b131e" />
      <rect width="664" height="41" fill="#223446" />
      <text x="12" y="27" fill="#90f3d9">
        {ui("EXPECTED · NOT LIVE")}
      </text>
      <text x="253" y="27">
        {time(p.timeDiv)}/div
      </text>
      {t && (
        <text x="649" textAnchor="end" y="27" fill="#ffb951">
          T · CH{t.source} {t.edge === "rising" ? "↗" : "↘"} {voltage(t.level)}
        </text>
      )}
      <defs>
        <clipPath id={clip}>
          <rect x="50" y="64" width="500" height="240" />
        </clipPath>
      </defs>
      <rect
        x="50"
        y="64"
        width="500"
        height="240"
        fill="#080e17"
        stroke="#607283"
      />
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          d={`M${50 + i * 50} 64v240${i <= 8 ? " M50 " + (64 + i * 30) + "h500" : ""}`}
          fill="none"
          stroke="#405161"
          strokeDasharray="3 4"
        />
      ))}
      <g clipPath={`url(#${clip})`}>
        {p.channels.map((c) => (
          <g key={c.channel}>
            {c.range && (
              <rect
                x="50"
                width="500"
                y={y(c, c.range[1])}
                height={y(c, c.range[0]) - y(c, c.range[1])}
                fill={color(c)}
                opacity=".18"
              />
            )}
            <path
              d={`M50 ${y(c, 0)}h500`}
              stroke={color(c)}
              opacity=".38"
              strokeDasharray="6 4"
            />
            <polyline
              data-channel={c.channel}
              points={samples(c, p)
                .map(([a, b]) => x(a) + "," + y(c, b))
                .join(" ")}
              stroke={color(c)}
              fill="none"
              strokeWidth="3.6"
              strokeLinejoin="round"
            />
          </g>
        ))}
        {t && source && (
          <path
            d={`M${x(0)} 64v240 M50 ${y(source, t.level)}h500`}
            stroke="#ffae49"
            strokeDasharray="7 6"
            strokeWidth="1.6"
          />
        )}
      </g>
      {t && source && (
        <g fill="#ffae49" data-trigger={t.source}>
          <path d={`M${x(0)} 65l-8 -15h16Z`} />
          <circle cx={x(0)} cy={y(source, t.level)} r="5" stroke="#241c13" />
          <text x={x(0)} y="322" textAnchor="middle" fontSize="16">
            0 s
          </text>
        </g>
      )}
      {p.channels.map((c, i) => (
        <g key={c.channel} fill={color(c)}>
          {!p.channels
            .slice(0, i)
            .some((o) => (o.zeroDiv ?? 2) === (c.zeroDiv ?? 2)) && (
            <text x="42" y={y(c, 0) + 5} textAnchor="end" fontSize="15">
              0 V
            </text>
          )}
          <text x="561" y={86 + i * 59}>
            CH{c.channel}
          </text>
          <text x="561" y={108 + i * 59} fontSize="16">
            {local(c.label).slice(0, 10) || s["ratio" + c.channel] || ""}
          </text>
          <text x={12 + i * 162} y="354">
            {c.channel} · {voltage(c.vDiv)}/div
          </text>
        </g>
      ))}
      {source && (
        <text
          x="42"
          textAnchor="end"
          fontSize="15"
          y={y(source, source.high ?? t!.level) + 5}
          fill={color(source)}
        >
          {fmt(source.high ?? t!.level)}
        </text>
      )}
      {p.channels.length < 4 && (
        <text x="650" y="354" textAnchor="end" fill="#a0b7cd" fontSize="15">
          {s.runStop ? ui(s.runStop).toUpperCase() : ui("REFERENCE")}
        </text>
      )}
    </g>
  );
}
const modes: Record<string, string> = {
  [diodeTest]: "Diode",
  dc: "V DC",
  ac: "V AC",
  ohms: "Ω",
  continuity: "Continuity",
  hz: "Hz",
  mA: "mA",
  uA: "µA",
  "10A": "10A",
};
// Continuity and diode marks as printed on the PeakTech 4390 dial and LCD
// (manual 09/2021, LCD symbols 5 and 6): a dot with three sound arcs, and a
// filled diode triangle with a bar. Origin is the dot; about 16 units wide,
// 39 with the diode.
export function SoundMark({
  x,
  y,
  s = 1,
  color,
  diode = false,
}: {
  x: number;
  y: number;
  s?: number;
  color: string;
  diode?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={color}
      stroke={color}
      data-mark={diode ? "continuity-diode" : "continuity"}
    >
      <circle r="2.6" stroke="none" />
      {[6, 11, 16].map((r) => (
        <path
          key={r}
          d={`M${r * 0.71} ${-r * 0.71}A${r} ${r} 0 0 1 ${r * 0.71} ${r * 0.71}`}
          fill="none"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ))}
      {diode && (
        <g transform="translate(24 0)" stroke="none">
          <path d="M0 -7L12 0L0 7Z" />
          <rect x="12" y="-7" width="2.6" height="14" />
        </g>
      )}
    </g>
  );
}
// The diode mark alone, as LCD symbol 6: a filled triangle with a bar.
// Origin is the triangle's left edge; about 15 units wide.
export function DiodeMark({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} data-mark={diodeTest}>
      <path d="M0 -7L12 0L0 7Z" />
      <rect x="12" y="-7" width="2.6" height="14" />
      <path d="M-5 0H0M14.6 0H20" stroke={color} strokeWidth="2" />
    </g>
  );
}
// Mode indicator only. It does not imply a measured tone or a closed circuit.
export function ContinuityIndicator({ diode = false }: { diode?: boolean }) {
  const label = ui(diode ? "Diode symbol at the top of the display" : "Continuity symbol at the top of the display");
  return (
    <span title={label}>
      <svg className="continuityIndicator" role="img" aria-label={label} viewBox="0 0 42 32">
        <rect width="42" height="32" rx="4" fill="#c2c6bb" />
        {diode ? <DiodeMark x={14} y={16} color="#1f251f" /> : <SoundMark x={14} y={16} color="#1f251f" />}
      </svg>
    </span>
  );
}
// What the PeakTech 4390 LCD lights besides the digits for a reading
// (manual 09/2021, p. 61). Unknown cases stay unlit: OL in V or Ω ranges
// shows no unit, and current ranges show no AC or DC.
export function lcdUnit(p: Reading) {
  if (p.dial === "continuity") return p.function === diodeTest ? "V" : "Ω";
  return p.state ? "" : p.unit || "";
}
export function lcdFlags(p: Pick<Reading, "dial" | "annunciators">, range: string) {
  const lit = p.annunciators || [];
  return [
    range,
    p.dial === "dc" ? "DC" : p.dial === "ac" ? "AC" : "",
    lit.includes("USB") ? "USB" : "",
    lit.includes("HOLD") ? "H" : "",
    lit.includes("REL") ? "Δ" : "",
    lit.includes("MAX") ? "MAX" : lit.includes("MIN") ? "MIN" : "",
  ].filter(Boolean);
}
// Symbol above the digits at the shared •))) ▷│ position.
export function ModeMark({ p, x, y, s = 1, color }: { p: Pick<Reading, "dial" | "function">; x: number; y: number; s?: number; color: string }) {
  if (p.dial !== "continuity") return null;
  return p.function === diodeTest ? <DiodeMark x={x} y={y} s={s} color={color} /> : <SoundMark x={x} y={y} s={s} color={color} />;
}

// Compact reading and pass criterion shown on the meter, so a wrong reading
// stands out. Illustrative only; nothing compares real measurements.
export function expectedText(p: Reading) {
  if (p.state === "continuity") return ui("TONE");
  return p.state
    ? ui(readingText(p))
    : num(p.value!, p.precision ?? 2) + " " + p.unit;
}
export function criterion(p: Reading) {
  if (p.range)
    return ui(
      "OK {0} · else STOP",
      p.range.map((v) => num(v, p.precision ?? 2)).join(" - ") + " " + p.unit,
    );
  return p.state === "continuity"
    ? ui("OK: tone · silence = STOP")
    : p.state === "noTone"
      ? ui("OK: no tone · steady tone = STOP")
      : "";
}
// LCD range annunciator: AUTO as at power-up, or the manual range in force.
export function rangeLabel(dial: string, value?: string) {
  if (!meterRanges[dial]) return "";
  return !value || value === "auto" ? "AUTO" : ui("MANUAL {0}", value);
}
export function MeterScreen({ p, range }: { p: Reading; range?: string }) {
  const unit = lcdUnit(p),
    // The unit stands apart, right of the digits.
    text = p.state || !unit ? expectedText(p) : num(p.value!, p.precision ?? 2),
    rule = criterion(p),
    flags = lcdFlags(p, range || "");
  // Digits sit left of the unit, as on the LCD.
  const cx = unit ? 120 : 135;
  return (
    <g
      data-output="meter"
      textAnchor="middle"
      fontFamily="Arial,sans-serif"
      fill="#1f251f"
    >
      <rect width="270" height="169" rx="6" fill="#c2c6bb" />
      {flags.length > 0 && (
        <text x="9" y="20" fontWeight="bold" fontSize={Math.min(13, 430 / flags.join("  ").length)} textAnchor="start" data-lcd="flags">
          {flags.join("  ")}
        </text>
      )}
      {/* Below the symbol row, so every lit symbol keeps the top line. */}
      <text x="262" y="40" fontSize="10" textAnchor="end">
        {ui("EXPECTED · NOT LIVE")}
      </text>
      <ModeMark p={p} x={p.function === diodeTest ? cx - 7 : cx - 8} y={40} s={1.1} color="#1f251f" />
      {p.state === "continuity" ? (
        <SoundMark x={cx - 24} y={88} s={2.6} color="#1f251f" />
      ) : (
        <text
          x={cx}
          y="104"
          fontSize={Math.min(52, 330 / text.length)}
          fontWeight="bold"
        >
          {text}
        </text>
      )}
      {unit && (
        <text x="262" y="104" fontSize="24" fontWeight="bold" textAnchor="end" data-lcd="unit">
          {unit}
        </text>
      )}
      <text x="135" y="131" fontSize="15">
        {ui(modes[p.function === diodeTest ? diodeTest : p.dial])}
      </text>
      {rule ? (
        <text
          x="135"
          y="158"
          fontSize={Math.min(20, 470 / rule.length)}
          fontWeight="bold"
        >
          {rule}
        </text>
      ) : (
        <path
          d="M13 147h244"
          stroke="#1f251f"
          strokeWidth="7"
          strokeDasharray="1 4"
        />
      )}
    </g>
  );
}
function summary(c: Trace) {
  const parts = [
    "CH" + c.channel,
    local(c.label),
    c.low !== undefined && c.high !== undefined
      ? fmt(c.low) + " → " + voltage(c.high)
      : c.low !== undefined || c.high !== undefined
        ? voltage(c.low ?? c.high!)
        : ui("Custom"),
  ];
  if (c.range) parts.push(c.range.map(fmt).join(" - ") + " V · " + ui("band"));
  if (["square", "train"].includes(c.wave)) {
    const period = periodOf(c),
      width = c.duration ?? period * (c.duty ?? 0.5);
    parts.push(
      period <= 0.001 ? fmt(0.001 / period) + " kHz" : fmt(1 / period) + " Hz",
      fmt((width / period) * 100) + "%",
      time(width) + " " + ui("high"),
      time(period - width) + " " + ui("low"),
    );
  }
  return parts.filter(Boolean).join(" · ");
}
export function ExpectedResult({
  p,
  step,
  s,
  inLens,
}: {
  p: Output;
  // The text of the result stands in the current action.
  step: Step;
  s: Settings;
  inLens: boolean;
}) {
  const [large, expand] = useState(false);
  const scope = p.kind === "scope";
  const screen = (
    <svg
      role="img"
      aria-label={ui("Expected instrument display")}
      viewBox={scope ? "0 0 664 369" : "0 0 270 169"}
    >
      {scope ? (
        <ScopeScreen p={p} s={s} />
      ) : (
        <MeterScreen p={p} range={rangeLabel(p.dial, s.range)} />
      )}
    </svg>
  );
  return (
    <div className="result">
      <div className="line">
        <strong>{ui("Expected instrument display")}</strong>
        <button onClick={() => expand(!large)} aria-expanded={large}>
          {large ? ui("Collapse") : ui("Enlarge")}
        </button>
      </div>
      {!inLens && <div className={"readout " + p.kind}>{screen}</div>}
      {large && (
        <div className={"bigOutput " + p.kind}>
          <div className="line">
            <strong>{scope ? "RIGOL DHO814" : "PeakTech P4390"}</strong>
            <button onClick={() => expand(false)}>{ui("Close preview")}</button>
          </div>
          {screen}
        </div>
      )}
      {scope
        ? p.channels.map((c) => (
            <div key={c.channel} className="traceKey">
              <i style={{ background: color(c) }} />
              {summary(c)}
            </div>
          ))
        : p.range && (
            <b>
              {p.range.map((v) => num(v, p.precision ?? 2)).join(" - ")} {p.unit}
            </b>
          )}
      {p.note && local(p.note) !== local(step.expected) && (
        <p>{local(p.note)}</p>
      )}
    </div>
  );
}
