import { equipmentFace } from "../shared/drawing";
import { Body, Pad, Print } from "../shared/pcbDrawing";
import { mm } from "../shared/pcb.ts";

export default equipmentFace(({ pins }) => (
  <>
    {pins.map((p) => <Pad key={p.id} p={p} w={1.1} h={0.6} />)}
    <Body at={[mm(1.2), mm(0.65), mm(1.6), mm(2.9)]}>
      <circle cx={mm(1.5)} cy={mm(0.95)} r="2.5" fill="#8b959e" />
      <Print x={mm(2.15)} y={mm(2.1)} size={11} turn={-90}>ESD</Print>
    </Body>
  </>
));
