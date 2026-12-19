import { equipmentFace } from "../shared/drawing";
import { Body, Pad, Print } from "../shared/pcbDrawing";
import { mm } from "../shared/pcb.ts";

export default equipmentFace(({ pins }) => (
  <>
    {pins.map((p) => <Pad key={p.id} p={p} w={0.8} h={1.2} />)}
    <Body at={[mm(0.73), mm(1.5), mm(8.94), mm(7.3)]} fill="#aeb6bd" r={10}>
      <rect x={mm(1.4)} y={mm(7.2)} width={mm(7.6)} height={mm(1.6)} rx="8" fill="#20252b" />
      <Print x={mm(5.2)} y={mm(4.8)} size={20} fill="#2a3238">USB-C</Print>
    </Body>
  </>
));
