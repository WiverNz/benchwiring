import { Board, Chip, cream, equipmentFace, Mark, Pad, ScrewBlock } from "../shared/drawing";

// Adafruit 5991 seen from above. Positions are illustrative.
export default equipmentFace(({ pin, some }) => (
  <>
    <Board w={184} h={128} fill="#15191d" r={10}>
      {some("D+", "D-", "OFF1", "OFF2").map((p) => (
        <g key={p.id}>
          <Pad x={p.x} y={p.y} />
          <Mark x={p.x} y={p.y + 20} size={8}>{p.label}</Mark>
        </g>
      ))}
      <Chip x={70} y={50} w={24} h={24} />
      <rect x="142" y="34" width="30" height="76" rx="3" fill="#2a5fb0" stroke="#173a6e" />
      {["5V", "9V", "12V", "15V", "18V", "20V"].map((t, i) => (
        <g key={t}>
          <rect x="150" y={40 + i * 12} width="14" height="7" fill="#f1f3f5" />
          <Mark x={140} y={47 + i * 12} size={7} anchor="end">{t}</Mark>
        </g>
      ))}
      <circle cx="44" cy="112" r="4" fill="#3ccf6e" />
      <Mark x={62} y={92} size={7}>ISet</Mark>
      <Mark x={44} y={100} size={7}>LED</Mark>
    </Board>
    <rect x={pin("USB").x - 22} y={pin("USB").y - 6} width="44" height="28" rx="6" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
    <rect x={pin("USB").x - 14} y={pin("USB").y - 4} width="28" height="10" rx="4" fill="#0b0f13" />
    <path d={`M2 ${pin("QT.GND").y - 12}H22V${pin("QT.SCL").y + 12}H2Z`} fill={cream} stroke="#8d8468" strokeWidth="1.5" />
    {some("QT.GND", "QT.V", "QT.SDA", "QT.SCL").map((p) => <circle key={p.id} cx={p.x} cy={p.y} r="3" fill="#a5afb8" />)}
    <ScrewBlock pins={some("+", "-")} dir="up" fill="#2f9a5a" pitch={32} depth={30} />
    <Mark x={pin("+").x} y={pin("+").y - 20} size={12}>+</Mark>
    <Mark x={pin("-").x} y={pin("-").y - 20} size={12}>−</Mark>
  </>
));
