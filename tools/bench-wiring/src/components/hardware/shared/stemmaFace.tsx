import type { ReactNode } from "react";
import { cream, gold, Mark, Pad } from "./drawing";
import type { Pin } from "./contract.ts";

// Bare board with mounting holes, both STEMMA QT connectors and header holes.
export function StemmaBoard({ pins, children }: { pins: Pin[]; children: ReactNode }) {
  return (
    <>
      <rect x=".5" y=".5" width="159" height="111" rx="14" fill="#15191d" stroke="#ffffff45" />
      {[[16, 16], [144, 16], [16, 96], [144, 96]].map(([x, y]) => (
        <circle key={x + "," + y} cx={x} cy={y} r="9.5" fill="#22303c" stroke={gold} strokeWidth="3.5" />
      ))}
      {children}
      {[1, 141].map((x) => (
        <g key={x}>
          <rect x={x} y="25" width="18" height="62" rx="2" fill={cream} stroke="#8d8468" />
          <path d={`M${x === 1 ? 20 : 140} 32V80`} stroke="#cbd5df" strokeWidth="5" strokeDasharray="5 11" />
        </g>
      ))}
      {pins.filter((p) => p.form !== "JST-SH").map((p, i) => (
        <g key={p.id}>
          <Pad x={p.x} y={p.y} />
          <Mark x={p.x} y={i % 2 ? 84 : 111} size={6.5}>{p.label}</Mark>
        </g>
      ))}
    </>
  );
}
