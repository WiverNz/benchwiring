import { useId } from "react";
import { colors } from "./controls.ts";
import { num, ui } from "./i18n.ts";
import type { Capture } from "./capture.ts";

export type Expected = { name: string; range?: [number, number]; points: [number, number][] };

const short = (v: number) => num(Number(v.toPrecision(3)));
export function seconds(v: number) {
  const a = Math.abs(v);
  if (a >= 1 || a === 0) return short(v) + " s";
  if (a >= 1e-3) return short(v * 1e3) + " ms";
  return a >= 1e-6 ? short(v * 1e6) + " µs" : short(v * 1e9) + " ns";
}
function ticks(from: number, to: number, count: number) {
  const raw = (to - from) / count,
    unit = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((n) => n * unit).find((n) => n >= raw)!;
  const list = [];
  for (let v = Math.ceil(from / step) * step; v <= to + step * 1e-6; v += step) list.push(Math.abs(v) < step * 1e-6 ? 0 : v);
  return list;
}
// Recorded samples as a band between the lowest and highest value per slot.
// `expected` is the illustration of the step and stays a dashed outline.
export function Trace({ capture, expected }: { capture: Capture; expected?: Expected[] }) {
  const clip = useId();
  const { channels } = capture;
  const t0 = Math.min(...channels.map((c) => c.start)),
    t1 = Math.max(...channels.map((c) => c.start + c.samples * c.interval));
  const shown = (expected || []).filter((e) => channels.some((c) => c.name === e.name));
  const levels = shown.flatMap((e) => [...(e.range || []), ...e.points.map((p) => p[1])]);
  const lo = Math.min(0, ...channels.map((c) => c.min), ...levels),
    hi = Math.max(0, ...channels.map((c) => c.max), ...levels);
  const pad = (hi - lo || 1) * 0.06;
  const x = (t: number) => 40 + (370 * (t - t0)) / (t1 - t0),
    y = (v: number) => 212 - (182 * (v - lo + pad)) / (hi - lo + 2 * pad);
  const color = (name: string, i: number) => colors[Number(name.match(/\d/)?.[0] || i + 1) - 1] || colors[0];
  return (
    <svg viewBox="0 0 420 240" className="trace" data-trace role="img" aria-label={ui("Recorded waveform")} fontFamily="Arial,sans-serif" fontSize="13" fill="#c9d8e6">
      <rect width="420" height="240" rx="6" fill="#0b131e" />
      <text x="40" y="18" fontWeight="bold" fill="#8accf5">
        {ui("MEASURED")} · {capture.instrument}
      </text>
      {ticks(lo - pad, hi + pad, 5).map((v) => (
        <g key={v}>
          <path d={`M40 ${y(v)}H410`} stroke={v ? "#26374a" : "#56708a"} />
          <text x="35" y={y(v) + 4} textAnchor="end">{short(v)}</text>
        </g>
      ))}
      {ticks(t0, t1, 4).map((t) => (
        <g key={t}>
          <path d={`M${x(t)} 30V212`} stroke="#26374a" />
          <text x={Math.min(388, Math.max(58, x(t)))} y="230" textAnchor="middle">{seconds(t)}</text>
        </g>
      ))}
      {capture.trigger && !capture.trigger.forced && t0 < 0 && (
        <path d={`M${x(0)} 30V212`} stroke="#ffae49" strokeDasharray="5 4" />
      )}
      {channels.map((c, i) => {
        const at = (k: number) => x(c.start + (k + 0.5) * c.slot);
        const top = c.high.map((v, k) => at(k).toFixed(1) + "," + y(v).toFixed(1)),
          bottom = c.low.map((v, k) => at(k).toFixed(1) + "," + y(v).toFixed(1));
        return (
          <polygon
            key={c.name}
            data-recorded={c.name}
            points={[...top, ...bottom.reverse()].join(" ")}
            fill={color(c.name, i)}
            fillOpacity=".75"
            stroke={color(c.name, i)}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        );
      })}
      {shown.length > 0 && (
        <g data-expected-layer clipPath={`url(#${clip})`} fill="none" stroke="#ffffff" strokeDasharray="5 4" strokeWidth="1.4">
          <defs>
            <clipPath id={clip}>
              <rect x="40" y="30" width="370" height="182" />
            </clipPath>
          </defs>
          {shown.map((e) => (
            <g key={e.name} data-expected={e.name}>
              {e.range?.map((v, i) => <path key={i} d={`M40 ${y(v)}H410`} />)}
              {e.points.length > 1 && <polyline points={e.points.map(([t, v]) => x(t) + "," + y(v)).join(" ")} />}
            </g>
          ))}
        </g>
      )}
      {shown.length > 0 && (
        <text x="410" y="18" textAnchor="end" fontSize="12">
          - - {ui("EXPECTED")}
        </text>
      )}
    </svg>
  );
}
