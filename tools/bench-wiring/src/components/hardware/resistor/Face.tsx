import { localPoint } from "../../../layout.ts";
import type { FaceProps } from "../shared/drawing";
import { bandCount, colorBands, colorHex } from "../shared/colorCode.ts";

// Bands after IEC 60062, see code.ts. The tolerance band stands apart.
// Five-band metal film bodies are usually blue, four-band carbon film beige.
const tops = { 4: [44, 51, 58], 5: [43, 49, 55, 61] };
export default function Face({ d, model: { pins }, contacts }: FaceProps) {
  const bands = d.variant?.bands as number | undefined, tolerance = d.variant?.tolerance as number | undefined;
  const count = bandCount(d.ohms, bands), five = count === 5;
  const colors = colorBands(d.ohms, bands, tolerance);
  // Figures and multiplier; the tolerance band, if any, comes last.
  const digits = count - 1;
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
        fill={five ? "#9cc3df" : "#ebcf9f"}
        stroke={five ? "#4f7896" : "#986c42"}
      />
      {colors.map((c, i) => (
        <rect key={i} data-band={c} pointerEvents="none" y={i < digits ? tops[count][i] : 71} x="13" width="16" height={five ? 3.5 : 4} fill={colorHex[c]} />
      ))}
    </>
  );
}
