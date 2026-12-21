import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "poleElbow",
  open: [
    "No product is selected. Size and ratings depend on the part you buy.",
  ],
  name: "Pole connector, 90 degrees",
  note: "Mechanical part without contacts.",
  grid: [346, 346],
  terminals: [],
  size: { mm: [55, 55], source: "estimated", ref: "Typical elbow for 25 mm poles, not a selected part" },
  about: {
    manufacturer: "Generic",
    model: "Pole connector, 90 degrees, not selected",
    category: "lighting",
    level: "mechanical",
    supply: "None",
    limitations: "Placeholder for layout. Fit and load depend on the part you buy.",
  },
  caption: "Joins two poles at a right angle",
  overview,
  texts: {
    "Pole connector, 90 degrees": ["Соединитель стоек, 90 градусов", "Rohrverbinder, 90 Grad", "Conector de tubos, 90 grados"],
    "Joins two poles at a right angle": ["Соединяет две стойки под прямым углом", "Verbindet zwei Rohre im rechten Winkel", "Une dos tubos en ángulo recto"],
  },
});
