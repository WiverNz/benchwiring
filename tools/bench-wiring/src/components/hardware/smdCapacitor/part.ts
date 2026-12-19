import { definePcbPart, twoPads } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "smdCapacitor",
  name: "SMD capacitor",
  ...twoPads([1.6, 0.8], 1.6, ["1", "2"], ["Terminal 1", "Terminal 2"]),
  ref: "Typical package, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "Ceramic chip capacitor, 0603 size",
    category: "production",
    level: "functional",
    supply: "Passive",
    limitations: "Enter the capacitance. Voltage rating, dielectric and loss of capacitance under voltage are not checked.",
  },
  caption: "Ceramic capacitor",
  overview,
  prefix: "C",
  capacitive: true,
  ruled: true,
  texts: {
    "SMD capacitor": ["SMD-конденсатор", "SMD-Kondensator", "Condensador SMD"],
    "Ceramic capacitor": ["Керамический конденсатор", "Keramikkondensator", "Condensador cerámico"],
  },
});
