import { equipmentFace } from "../shared/drawing";
import { Body, Pad, Print } from "../shared/pcbDrawing";
import { mm } from "../shared/pcb.ts";

export default equipmentFace(({ pins }) => (
  <>
    {pins.map((p) => <Pad key={p.id} p={p} w={1} h={1.2} />)}
    <Body at={[mm(1.1), mm(0.4), mm(4.2), mm(3.2)]} fill="#c3cad0">
      <circle cx={mm(3.2)} cy={mm(2)} r={mm(0.95)} fill="#23282d" stroke="#7c8891" />
      <Print x={mm(3.2)} y={mm(2.2)} size={10}>SW</Print>
    </Body>
  </>
));
