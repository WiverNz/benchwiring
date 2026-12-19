import part from "./part.ts";
import { equipmentFace } from "../shared/drawing";
import { Body, Pad } from "../shared/pcbDrawing";

const at = part.model.size!.at;
export default equipmentFace(({ pins }) => (
  <>
    {pins.map((p) => <Pad key={p.id} p={p} w={1} h={1.6} />)}
    <Body at={at} fill="#d8dde0"></Body>
  </>
));
