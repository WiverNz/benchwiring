import { localPoint } from "../../../layout.ts";
import type { FaceProps } from "../shared/drawing";

// Four-band code with gold 5% tolerance, only for values it can represent.
const bandColors = [
  "#14151b", "#74311a", "#d13438", "#fd8428", "#f4d03f",
  "#2f9e44", "#2463c9", "#8445b8", "#8a8f96", "#f5f5f2",
];
function bands(ohms?: number) {
  if (!ohms) return [];
  const power = Math.floor(Math.log10(ohms) + 1e-9) - 1;
  const digits = Math.round(ohms / 10 ** power);
  if (power < -2 || power > 9 || digits > 99 || Math.abs(digits * 10 ** power - ohms) > ohms * 1e-9)
    return [];
  const multiplier = power < 0 ? ["#c99e39", "#b8bec4"][-power - 1] : bandColors[power];
  return [bandColors[Math.floor(digits / 10)], bandColors[digits % 10], multiplier, "#c99e39"];
}

export default function Face({ d, model: { pins }, contacts }: FaceProps) {
  return (
    <>
      {(contacts || pins).map((p, i) => {
        const route = (d.leadVia?.[i] || []).map((pt) => localPoint(d, pt));
        const path = `M21 ${i ? 79 : 41} V${i ? 86 : 34} L${[...route, [p.x, p.y]].join(" L")}`;
        return (
          <g
            key={p.id}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={path} stroke="#526372" strokeWidth="4" />
            <path d={path} stroke="#c3cdd5" strokeWidth="2" />
          </g>
        );
      })}
      <rect
        x="13"
        y="40"
        width="16"
        height="40"
        rx="6"
        fill="#ebcf9f"
        stroke="#986c42"
      />
      {bands(d.ohms).map((c, i) => (
        <rect key={i} y={45 + i * 8} x="13" width="16" height="4" fill={c} />
      ))}
    </>
  );
}
