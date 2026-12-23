import { Board, Chip, gold, Mark, Parts, type FaceProps } from "../shared/drawing";

export default function Face({ model: { w, h, pins } }: FaceProps) {
  return (
    <Board w={w} h={h} fill="#7d1f24" r={6}>
      <rect x="50" y="18" width="70" height="70" rx="5" fill="#1b2026" stroke="#6f7b86" strokeWidth="1.5" />
      <circle cx="85" cy="53" r="31" fill="#2a323a" stroke="#8d979f" strokeWidth="2" />
      <circle cx="85" cy="53" r="21" fill="#11161b" stroke="#55606a" />
      <circle cx="85" cy="53" r="10" fill="#0a0e13" />
      <circle cx="80" cy="47" r="4" fill="#6f8fb5" />
      <Chip x={14} y={56} w={16} h={18} />
      <Chip x={140} y={56} w={16} h={18} />
      <Parts at={[[12, 30], [12, 42], [142, 30], [142, 42]]} />
      <Mark x={85} y={12} size={8}>CAMERA-OV2640</Mark>
      <rect x="11" y="133" width="150" height="34" fill="#15191d" stroke="#ffffff70" />
      {pins.map((p, i) => (
        <g key={p.id}>
          <rect x={p.x - 4} y={p.y - 4} width="8" height="8" fill={gold} />
          <Mark x={p.x + (i % 2 ? 6 : -1)} y={129} size={6.4} turn={-90} anchor="start">{p.label}</Mark>
        </g>
      ))}
      <path d="M4 142l6 -4v8Z" fill="#fff" />
    </Board>
  );
}
