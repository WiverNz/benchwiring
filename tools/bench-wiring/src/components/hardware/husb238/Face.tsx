import { Board, Chip, equipmentFace, Mark, Pad, ScrewBlock } from "../shared/drawing";

// Adafruit 5807 seen from above. Pad and jumper positions are illustrative.
export default equipmentFace(({ pin, some }) => (
  <>
    <Board w={154} h={127} fill="#15191d" r={10}>
      {some("V+", "GND", "SDA", "SCL", "D+", "D-").map((p) => (
        <g key={p.id}>
          <Pad x={p.x} y={p.y} />
          <Mark x={p.x} y={p.y + (p.y > 60 ? -11 : 19)} size={7}>{p.label}</Mark>
        </g>
      ))}
      <Chip x={40} y={50} w={24} h={24} />
      {["5V", "9V", "12V", "15V", "18V", "1A", "2A"].map((t, i) => (
        <g key={t}>
          <rect x={100} y={30 + i * 10} width="8" height="6" fill="#d9a441" />
          <Mark x={98} y={36 + i * 10} size={6} anchor="end">{t}</Mark>
        </g>
      ))}
      <Mark x={52} y={90} size={8}>HUSB238</Mark>
    </Board>
    <rect x={pin("USB").x - 6} y={pin("USB").y - 22} width="30" height="44" rx="6" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
    <rect x={pin("USB").x - 4} y={pin("USB").y - 14} width="10" height="28" rx="4" fill="#0b0f13" />
    <ScrewBlock pins={some("+", "-")} dir="left" fill="#2f9a5a" pitch={32} depth={36} />
    <Mark x={pin("+").x - 30} y={pin("+").y + 4} size={12}>+</Mark>
    <Mark x={pin("-").x - 30} y={pin("-").y + 4} size={12}>−</Mark>
  </>
));
