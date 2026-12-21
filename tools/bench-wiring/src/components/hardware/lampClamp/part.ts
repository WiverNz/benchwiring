import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "lampClamp",
  open: [
    "No product is selected. Size and ratings depend on the part you buy.",
  ],
  name: "Desk clamp for a 25 mm pole",
  note: "Mechanical part without contacts.",
  grid: [378, 504],
  terminals: [],
  size: { mm: [60, 80], source: "estimated", ref: "Typical desk clamp, not a selected part" },
  about: {
    manufacturer: "Generic",
    model: "Desk clamp for a 25 mm pole, not selected",
    category: "lighting",
    level: "mechanical",
    supply: "None",
    limitations: "Placeholder for layout. Table thickness, pole diameter and load depend on the part you buy.",
  },
  caption: "Holds a pole at the table edge",
  overview,
  texts: {
    "Desk clamp for a 25 mm pole": ["Струбцина для стойки 25 мм", "Tischklemme für 25-mm-Rohr", "Mordaza de mesa para tubo de 25 mm"],
    "Holds a pole at the table edge": ["Крепит стойку к краю стола", "Hält ein Rohr an der Tischkante", "Sujeta un tubo al borde de la mesa"],
  },
});
