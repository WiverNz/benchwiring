import part from "./part.ts";
import { equipmentFace } from "../shared/drawing";
import { Body, Pad } from "../shared/pcbDrawing";

const at = part.model.size!.at;
export default equipmentFace(({ pins }) => (
  <>
    {pins.map((p) => <Pad key={p.id} p={p} w={1} h={2.6} />)}
    <Body at={at} fill="#15181b"><rect x={at[0] + 8} y={at[1]} width="8" height={at[3]} fill="#e8edf1" /></Body>
  </>
));
