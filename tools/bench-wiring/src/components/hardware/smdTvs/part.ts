import { definePcbPart, twoPads } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "smdTvs",
  name: "SMD TVS diode",
  note: "Placeholder for a chosen TVS. Check whether the type is bidirectional.",
  ...twoPads([4.3, 2.6], 4, ["K", "A"], ["Cathode · band", "Anode"]),
  ref: "Typical package, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "TVS diode, SMA size",
    category: "production",
    level: "functional",
    supply: "Passive",
    limitations: "Enter the stand-off voltage of the chosen part. Clamping and pulse power are not checked.",
  },
  caption: "Surge protection for a PCB",
  overview,
  prefix: "D",
  ruled: true,
  // Chosen by its stand-off voltage, so no current is asked for.
  protection: { ends: ["K", "A"], band: true, bidirectional: true },
  texts: {
    "SMD TVS diode": ["SMD-супрессор TVS", "SMD-TVS-Diode", "Diodo TVS SMD"],
    "Surge protection for a PCB": ["Защита платы от выбросов", "Überspannungsschutz für eine Platine", "Protección contra picos para una placa"],
  },
});
