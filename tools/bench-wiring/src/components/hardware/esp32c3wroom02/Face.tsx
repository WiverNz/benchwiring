import part from "./part.ts";
import { equipmentFace } from "../shared/drawing";
import { Antenna, Body, Clearance, Pad, Print } from "../shared/pcbDrawing";
import { mm } from "../shared/pcb.ts";

const { area, clearance } = part.antenna!;
const fields = [-1.1, 0, 1.1];
export default equipmentFace(({ pins, pin, placed }) => (
  <>
    {placed && <Clearance area={area} clearance={clearance} />}
    <rect x={mm(0.5)} width={mm(18)} height={mm(20)} rx="3" fill="#1b2a24" stroke="#7f9a8c" />
    <path d={`M${mm(0.5)} ${mm(6)}H${mm(18.5)}`} stroke="#7f9a8c" strokeDasharray="5 4" />
    <Antenna area={[mm(1.2), mm(0.4), mm(14.8), mm(5.6)]} feed="right" />
    {/* True size of the shield is 15.7 × 12.37 mm. */}
    <Body at={[mm(2.4), mm(7.4), mm(14.2), mm(11.4)]} fill="#c9ced2" r={4}>
      <path d={`M${mm(3.2)} ${mm(18)}a4 4 0 1 0 .1 0`} fill="#59636b" />
      <Print x={mm(9.5)} y={mm(9)} size={17} fill="#2a3238">ESP32-C3-WROOM-02</Print>
      <Print x={mm(9.5)} y={mm(17.6)} size={13} fill="#2a3238">N4</Print>
    </Body>
    {pins.slice(0, 18).map((p) => <Pad key={p.id} p={p} w={1.5} h={0.9} />)}
    <g opacity=".75">
      {fields.flatMap((x) => fields.map((y) => (
        <Pad key={x + "," + y} p={{ ...pin("19"), x: pin("19").x + mm(x), y: pin("19").y + mm(y) }} w={0.7} h={0.7} />
      )))}
    </g>
  </>
));
