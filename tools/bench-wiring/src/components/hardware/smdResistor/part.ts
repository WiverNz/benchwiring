import { definePcbPart, twoPads } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "smdResistor",
  name: "SMD resistor",
  ...twoPads([1.6, 0.8], 1.6, ["1", "2"], ["Terminal 1", "Terminal 2"]),
  ref: "Typical package, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "Chip resistor, 0603 size",
    category: "production",
    level: "functional",
    supply: "Passive",
    limitations: "Enter the resistance. Power and tolerance are not checked.",
  },
  caption: "Chip resistor",
  overview,
  prefix: "R",
  resistive: true,
  ruled: true,
  through: [["1", "2"]],
  texts: {
    "SMD resistor": ["SMD-резистор", "SMD-Widerstand", "Resistencia SMD"],
    "Chip resistor": ["Чип-резистор", "Chipwiderstand", "Resistencia chip"],
  },
});
