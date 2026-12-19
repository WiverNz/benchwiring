import { equipmentFace } from "../shared/drawing";
import { Body, Pad, Print } from "../shared/pcbDrawing";
import { mm } from "../shared/pcb.ts";

export default equipmentFace(({ pins }) => (
  <>
    {pins.map((p) => <Pad key={p.id} p={p} w={0.6} h={1.1} />)}
    <rect x={mm(2.75)} y={mm(2.75)} width={mm(0.6)} height={mm(1.1)} fill="#8c7a52" />
    <Body at={[mm(0.65), mm(1.2), mm(2.9), mm(1.6)]}>
      <Print x={mm(2.1)} y={mm(2.2)} size={14}>3.3 V</Print>
    </Body>
  </>
));
