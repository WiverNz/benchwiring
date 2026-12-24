import { Board, equipmentFace, Mark, Pad, Parts } from "../shared/drawing";

// Adafruit 4090 rev B from above, 6.3 units per mm, the receptacle at the top.
export default equipmentFace(({ pin, pins }) => (
  <Board w={128} h={88} fill="#15191d" r={16} holes={[[16, 16], [112, 16]]}>
    <rect x="36" y="-4" width="56" height="44" rx="5" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
    <rect x="44" y={pin("USB").y - 4} width="40" height="12" rx="6" fill="#0b0f13" />
    <Parts at={[[6, 46], [6, 56]]} />
    {pins.filter((p) => p.id !== "USB").map((p, i) => (
      <g key={p.id}>
        <Pad x={p.x} y={p.y} />
        <Mark x={p.x} y={i % 2 ? 58 : 86} size={5.5}>{p.id}</Mark>
      </g>
    ))}
    <Mark x={110} y={48} size={6}>USB C</Mark>
  </Board>
));
