import part from "./part.ts";
import { equipmentFace } from "../shared/drawing";
import { LoadCellFace } from "../shared/loadCellFace";

// Adafruit publishes no hole positions for this cell, so none are drawn. The
// gauge area is illustrative.
export default equipmentFace((e) => (
  <LoadCellFace part={part} e={e} holes={[]} gauge={[27, 53]} label="1 kg" />
));
