import type { ReactNode } from "react";
import type { Pin } from "./contract.ts";
import { mm } from "./pcb.ts";

const copper = "#d8b36a";
// Solder pad around a contact. Width and height in mm.
export function Pad({ p, w, h, cut }: { p: Pin; w: number; h: number; cut?: boolean }) {
  const [a, b] = [mm(w), mm(h)];
  return cut ? (
    <path d={`M${p.x - a / 2 + a * 0.4} ${p.y - b / 2}H${p.x + a / 2}V${p.y + b / 2}H${p.x - a / 2}V${p.y - b / 2 + b * 0.4}Z`} fill={copper} />
  ) : (
    <rect x={p.x - a / 2} y={p.y - b / 2} width={a} height={b} rx="1.5" fill={copper} />
  );
}
export function Body({ at: [x, y, w, h], fill = "#20252b", r = 2, children }: {
  at: [number, number, number, number]; fill?: string; r?: number; children?: ReactNode;
}) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke="#7c8891" strokeWidth="1" />
      {children}
    </>
  );
}
export function Print({ x, y, size = 10, children, fill = "#e8edf1", turn = 0 }: {
  x: number; y: number; size?: number; children: ReactNode; fill?: string; turn?: number;
}) {
  return (
    <text transform={`translate(${x} ${y}) rotate(${turn})`} textAnchor="middle" fontSize={size} fontWeight="bold" fill={fill}>
      {children}
    </text>
  );
}
// Free space around a module antenna. Only shown on a board outline, where it
// decides about the place.
export function Clearance({ area: [x, y, w, h], clearance: c }: { area: [number, number, number, number]; clearance: number }) {
  return (
    <path
      data-clearance
      pointerEvents="none"
      d={`M${x} ${y + h}H${x - c}V${y - c}H${x + w + c}V${y + h}H${x + w}`}
      fill="#ff6b5a14"
      stroke="#ff6b5a"
      strokeWidth="2"
      strokeDasharray="10 7"
    />
  );
}
// Meander of the printed antenna inside a rectangle.
export function Antenna({ area: [x, y, w, h], feed }: { area: [number, number, number, number]; feed: "left" | "right" }) {
  const at = (u: number, v: number) => `${feed === "left" ? x + u * w : x + w - u * w} ${y + v * h}`;
  return (
    <path
      d={`M${at(0.05, 0.98)}L${at(0.05, 0.12)}L${at(0.32, 0.12)}L${at(0.32, 0.62)}L${at(0.48, 0.62)}L${at(0.48, 0.12)}L${at(0.64, 0.12)}L${at(0.64, 0.62)}L${at(0.8, 0.62)}L${at(0.8, 0.12)}L${at(0.95, 0.12)}L${at(0.95, 0.8)}M${at(0.17, 0.98)}L${at(0.17, 0.12)}`}
      fill="none"
      stroke="#c9a25a"
      strokeWidth="8"
    />
  );
}
