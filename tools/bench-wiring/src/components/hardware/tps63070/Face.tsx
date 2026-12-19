import { Board, Chip, equipmentFace, Mark, Pad, Parts, silver } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <Board w={300} h={300} fill="#c8202f" r={3} holes={[[28, 28], [272, 28], [28, 272], [272, 272]]}>
    {["VIN", "EN", "GND", "PS", "GND", "PG", "VOUT"].map((t, i) => (
      <g key={i}>
        <Pad x={78 + i * 24} y={16} />
        <Mark x={82 + i * 24} y={32} turn={-90} size={11} anchor="end">{t}</Mark>
      </g>
    ))}
    {some("IN", "GND", "OUT", "GND2").map((p) => (
      <g key={p.id}>
        <rect x={p.x - 11} y={p.y - 11} width="22" height="22" fill={silver} stroke="#7b1019" />
        <circle cx={p.x} cy={p.y} r="7" fill="#141b22" />
        <Mark x={p.x < 150 ? 44 : 256} y={p.y + 4} size={12} anchor={p.x < 150 ? "start" : "end"}>{p.label}</Mark>
      </g>
    ))}
    <rect x="128" y="78" width="44" height="40" rx="3" fill="#7c858d" stroke="#3d464e" strokeWidth="2" />
    <Mark x={150} y={102} size={10} fill="#e9edf0">152</Mark>
    <Chip x={135} y={138} w={30} h={30} />
    <Parts at={[[94, 132], [94, 148], [94, 164], [192, 132], [192, 148], [192, 164], [112, 190], [132, 190], [152, 190], [172, 190]]} />
    <Mark x={128} y={240} turn={-90} size={10} anchor="start">CUST</Mark>
    <Mark x={152} y={240} turn={-90} size={10} anchor="start">5V0</Mark>
    <Mark x={176} y={240} turn={-90} size={10} anchor="start">3V3</Mark>
    <rect x="104" y="252" width="92" height="26" rx="2" fill="#d5dbe0" stroke="#59646d" />
    <rect x="112" y="257" width="76" height="16" fill="#23282d" />
    <rect x="142" y="262" width="16" height="36" rx="2" fill="#f3f6f8" stroke="#59646d" />
    <rect x="216" y="194" width="10" height="16" fill="#ffb3a8" />
    <Mark x={221} y={224} size={9}>PWR</Mark>
  </Board>
));
