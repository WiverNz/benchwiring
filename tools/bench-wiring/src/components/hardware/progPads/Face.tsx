import { equipmentFace } from "../shared/drawing";
import { Pad, Print } from "../shared/pcbDrawing";
import { mm } from "../shared/pcb.ts";

export default equipmentFace(({ pins }) => (
  <>
    <rect x={mm(0.3)} y={mm(0.3)} width={mm(15.1)} height={mm(2.8)} rx="6" fill="#123d2b" stroke="#dfeee6" strokeDasharray="6 4" />
    {pins.map((p) => (
      <g key={p.id}>
        <Pad p={p} w={1.6} h={1.6} />
        <Print x={p.x} y={mm(2.95)} size={8}>{p.id}</Print>
      </g>
    ))}
  </>
));
