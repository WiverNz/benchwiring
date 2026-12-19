import part from "./part.ts";
import { equipmentFace } from "../shared/drawing";
import { Antenna, Body, Clearance, Pad, Print } from "../shared/pcbDrawing";
import { mm } from "../shared/pcb.ts";

const { area, clearance } = part.antenna!;
// The nine fields of the center pad.
const fields = [-1.975, 0, 1.975];
export default equipmentFace(({ pins, pin, placed }) => (
  <>
    {placed && <Clearance area={area} clearance={clearance} />}
    <rect width={mm(13.2)} height={mm(16.6)} rx="3" fill="#1b2a24" stroke="#7f9a8c" />
    <path d={`M0 ${mm(5.4)}H${mm(13.2)}`} stroke="#7f9a8c" strokeDasharray="5 4" />
    <Antenna area={[mm(0.3), mm(0.3), mm(12.6), mm(4.9)]} feed="left" />
    {/* True size of the shield is 11.95 × 9.95 mm and covers the pads. */}
    <Body at={[mm(1.75), mm(6.75), mm(9.7), mm(8.5)]} fill="#c9ced2" r={4}>
      <path d={`M${mm(2.3)} ${mm(14.6)}a4 4 0 1 0 .1 0`} fill="#59636b" />
      <Print x={mm(6.6)} y={mm(8.1)} size={15} fill="#2a3238">ESP32-C3-MINI-1</Print>
      <Print x={mm(6.6)} y={mm(14.7)} size={12} fill="#2a3238">N4X</Print>
    </Body>
    {pins.map((p) => {
      const n = Number(p.id);
      if (n === 49) return null;
      const side = n <= 11 || (n >= 25 && n <= 35);
      return <Pad key={p.id} p={p} w={n > 49 ? 0.7 : side ? 0.8 : 0.4} h={n > 49 ? 0.7 : side ? 0.4 : 0.8} />;
    })}
    <g opacity=".75">
      {fields.flatMap((x) => fields.map((y) => (
        <Pad key={x + "," + y} p={{ ...pin("49"), x: pin("49").x + mm(x), y: pin("49").y + mm(y) }} w={1.45} h={1.45} cut={x < 0 && y < 0} />
      )))}
    </g>
  </>
));
