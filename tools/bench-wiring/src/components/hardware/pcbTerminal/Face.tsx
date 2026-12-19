import { equipmentFace } from "../shared/drawing";
import { Body, Print } from "../shared/pcbDrawing";
import { mm } from "../shared/pcb.ts";

export default equipmentFace(({ pins }) => (
  <Body at={[mm(0.5), mm(0.7), mm(20.3), mm(10)]} fill="#2f7d46" r={4}>
    {pins.filter((p) => p.id.startsWith("P")).map((p) => (
      <g key={p.id}>
        <circle cx={p.x} cy={mm(5.8)} r={mm(1.7)} fill="#c9d0d6" stroke="#4b555e" />
        <path d={`M${p.x - mm(1.2)} ${mm(5.8)}h${mm(2.4)}`} stroke="#4b555e" strokeWidth="5" />
        <rect x={p.x - mm(1.5)} y={mm(8.4)} width={mm(3)} height={mm(2.1)} fill="#10161d" />
        <Print x={p.x} y={mm(3.7)} size={16}>{p.id.slice(1)}</Print>
      </g>
    ))}
  </Body>
));
