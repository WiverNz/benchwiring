import type { Settings } from "../../../controls.ts";
import type { Output, Reading } from "../../../outputs.ts";
import type { Device } from "../../../model.ts";

// A front panel in its own coordinates. Panel drawings live in <type>/Panel.tsx.
export type PanelProps = {
  d: Device;
  s: Settings;
  // Fill of the knobs and keys.
  paint: string;
  output?: Output;
  pending?: Reading;
};
export const ink = "#162432";
export function txt(
  x: number,
  y: number,
  text: string,
  size = 12,
  fill = ink,
  weight = 600,
) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill={fill}
      fontSize={size}
      fontWeight={weight}
    >
      {text}
    </text>
  );
}
export function knob(x: number, y: number, r: number, paint: string) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 2} cx="2" cy="4" fill="#758294" opacity=".55" />
      <circle r={r} fill={paint} stroke="#b0b7bc" />
      <circle
        r={r - 3}
        stroke="#c4cbd0"
        strokeDasharray="2 4"
        strokeWidth="5"
        fill="none"
      />
      <circle r={r - 6} fill={paint} stroke="white" />
    </g>
  );
}
export const number = (n: string, size: number) =>
  n.length > size ? n.slice(0, size - 1) + "…" : n;
