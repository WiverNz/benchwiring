import part from "./part.ts";
import { equipmentFace } from "../shared/drawing";
import { LoadCellFace } from "../shared/loadCellFace";

// Four M4 holes after the Adafruit diagram: pairs 10 mm apart, 44 mm between
// the inner ones. The gauge area is illustrative.
export default equipmentFace((e) => (
  <LoadCellFace part={part} e={e} holes={[5.5, 15.5, 59.5, 69.5].map((at) => ({ at, r: 2 }))} gauge={[25, 50]} label="5 kg" />
));
