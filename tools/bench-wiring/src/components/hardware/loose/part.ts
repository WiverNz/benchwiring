import { definePart, pin } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "loose",
  name: "Loose end",
  box: [18, 46],
  pins: [pin("test", 9, 5, "Open contact")],
  size: { mm: [2.54, 14], source: "compact", ref: "Dupont housing shortened to keep nearby holes visible" },
  about: {
    manufacturer: "Generic",
    model: "Loose wire end",
    category: "cable",
    level: "partial",
    supply: "Open",
    limitations: "No electrical continuity. Connector illustration only.",
  },
  caption: "Loose end",
  overview,
  texts: {
    "Loose wire end": ["Свободный конец провода", "Loses Leitungsende", "Extremo libre"],
    "Open contact": ["Разомкнутый контакт", "Offener Kontakt", "Contacto abierto"],
  },
  splice: true,
  endpointOnly: true,
  interchangeable: true,
  smallPins: true,
  unnamed: true,
});
