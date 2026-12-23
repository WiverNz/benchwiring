import type { ReactNode } from "react";
import { Board, Chip, gold, Mark, Parts, type FaceProps } from "./drawing";

// Lens side of a camera board with buffer. Holes at 20 mm distance.
export function FifoCameraFace({ model: { w, h, pins }, fill, dashed, children }: FaceProps & { fill: string; dashed?: boolean; children?: ReactNode }) {
  return (
    <>
      <Board w={w} h={h} fill={fill} r={4} holes={[[14, 13.5], [140, 13.5]]}>
        <Chip x={18} y={132} w={34} h={26} />
        <Chip x={102} y={132} w={34} h={26} />
        <Parts at={[[66, 134], [66, 150], [12, 40], [129, 40], [12, 110], [129, 110]]} />
        <rect x="33" y="28" width="88" height="88" rx="6" fill="#1b2026" stroke="#6f7b86" strokeWidth="1.5" strokeDasharray={dashed ? "6 4" : undefined} />
        <circle cx={w / 2} cy="72" r="38" fill="#2a323a" stroke="#8d979f" strokeWidth="2" />
        <circle cx={w / 2} cy="72" r="26" fill="#11161b" stroke="#55606a" strokeWidth="1.5" />
        <circle cx={w / 2} cy="72" r="11" fill="#0a0e13" />
        <circle cx={w / 2 - 6} cy="65" r="5" fill="#6f8fb5" />
        {pins.map((p, i) => (
          <g key={p.id}>
            {i === 0 && <rect x={p.x - 8} y={p.y - 8} width="16" height="16" fill="none" stroke="#f3f6f8" strokeWidth="1.2" />}
            <circle cx={p.x} cy={p.y} r="5.5" fill="#aeb4b8" stroke={gold} strokeWidth="3" />
            <rect x={p.x - 2} y={p.y - 2} width="4" height="4" fill="#4d5459" />
            <Mark x={p.x + 3} y={p.y - 11} size={7.5} turn={-90} anchor="start">{p.label}</Mark>
          </g>
        ))}
        <Mark x={pins[0].x} y={h - 2} size={7}>1</Mark>
        {children}
      </Board>
    </>
  );
}
