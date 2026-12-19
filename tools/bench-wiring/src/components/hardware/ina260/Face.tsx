import { Board, Chip, edge, equipmentFace, gold, Mark, Pad, Parts, ScrewBlock } from "../shared/drawing";

export default equipmentFace(({ pins, some }) => (
  <Board w={236} h={244} fill="#1767ae" r={12} holes={[[26, 28], [210, 28]]}>
    <rect x="62" y="1" width="112" height="72" fill="#23282d" stroke={edge} />
    <ScrewBlock pins={some("VIN+", "VIN-")} dir="up" fill="#23282d" depth={64} pitch={52} />
    <Mark x={46} y={64} size={12}>Vin+</Mark>
    <Mark x={192} y={64} size={12}>Vin-</Mark>
    <Chip x={94} y={104} w={48} h={44} />
    <Mark x={118} y={131} size={10} fill="#aeb7bf">INA260</Mark>
    <Mark x={42} y={98} size={10}>I²C Addr</Mark>
    <path d="M24 106H58V122H24ZM24 130H58V146H24Z" fill={gold} stroke="#fff" />
    <path d="M39 106L43 114L39 122M39 130L43 138L39 146" stroke="#1767ae" strokeWidth="3" fill="none" />
    <Parts at={[[158, 112], [158, 130], [70, 160]]} />
    <Mark x={216} y={132} turn={-90} size={13}>Power Sensor</Mark>
    {pins.filter((p) => p.y > 200).map(({ id, x }) => (
      <g key={id}>
        <Pad x={x} y={226} />
        <Mark x={x + 4} y={211} turn={-60} size={11} anchor="start">{{ VCC: "Vcc", "VIN+2": "Vin+", "VIN-2": "Vin-" }[id] ?? id}</Mark>
      </g>
    ))}
  </Board>
));
