import part from "./part.ts";
import { equipmentFace } from "../shared/drawing";
import { LoadCellFace } from "../shared/loadCellFace";

// Two M5 holes 40 mm apart after the datasheet drawing. The gauge area is
// illustrative.
export default equipmentFace((e) => (
  <LoadCellFace part={part} e={e} holes={[{ at: 7.5, r: 2.5 }, { at: 47.5, r: 2.5 }]} gauge={[19, 36]} label="TAL220B 5 kg" />
));
