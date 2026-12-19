import { definePcbPart, twoPads } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "smdDiode",
  name: "SMD diode",
  note: "Placeholder for a chosen diode. The band marks the cathode.",
  ...twoPads([4.3, 2.6], 4, ["K", "A"], ["Cathode · band", "Anode"]),
  ref: "Typical package, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "Schottky diode, SMA size",
    category: "production",
    level: "functional",
    supply: "Passive",
    limitations: "Enter voltage and current of the chosen part. Forward drop and heat are not checked.",
  },
  caption: "Reverse polarity protection",
  overview,
  prefix: "D",
  through: [["A", "K"]],
  ruled: true,
  protection: { ends: ["K", "A"], band: true, blocks: true, current: true },
  texts: {
    "SMD diode": ["SMD-диод", "SMD-Diode", "Diodo SMD"],
    "Reverse polarity protection": ["Защита от переполюсовки", "Verpolschutz", "Protección contra polaridad invertida"],
  },
});
