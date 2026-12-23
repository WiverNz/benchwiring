import { Board, Chip, gold, Mark, Parts, type FaceProps } from "../shared/drawing";

export default function Face({ model: { w, h, pins } }: FaceProps) {
  return (
    <Board w={w} h={h} fill="#14181c" r={12} holes={[[16, 16], [128, 16]]}>
      <rect x="36" y="22" width="72" height="72" rx="5" fill="#1b2026" stroke="#6f7b86" strokeWidth="1.5" />
      <circle cx="72" cy="58" r="33" fill="#2a323a" stroke="#8d979f" strokeWidth="2" />
      <circle cx="72" cy="58" r="24" fill="#11161b" stroke="#55606a" />
      <circle cx="72" cy="58" r="13" fill="#0a0e13" />
      <circle cx="66" cy="51" r="5" fill="#6f8fb5" />
      <Mark x={72} y={110} size={9}>OV5640</Mark>
      <Chip x={14} y={104} w={16} h={14} />
      <Chip x={114} y={104} w={16} h={14} />
      <Parts at={[[36, 122], [54, 122], [78, 122], [96, 122]]} />
      <rect x="4" y="192" width="136" height="32" fill="none" stroke="#ffffff70" />
      {pins.map((p) => (
        <g key={p.id}>
          <circle cx={p.x} cy={p.y} r="5" fill={p.form === "header" ? "#aeb4b8" : "#141b22"} stroke={gold} strokeWidth="2.6" />
          {p.form === "header" && <rect x={p.x - 2} y={p.y - 2} width="4" height="4" fill="#4d5459" />}
          {p.y !== 200 && <Mark x={p.x + 3} y={p.y - (p.y > 200 ? 24 : 9)} size={7.5} turn={-90} anchor="start">{p.label}</Mark>}
        </g>
      ))}
      {/* First contact, 3V */}
      <rect x="128.5" y="208.5" width="14.5" height="14.5" fill="none" stroke="#fff" strokeWidth="1.2" />
    </Board>
  );
}
