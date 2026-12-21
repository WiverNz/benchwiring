import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "lampPole",
  open: [
    "No product is selected. Size and ratings depend on the part you buy.",
  ],
  name: "Support pole, 25 mm",
  note: "Mechanical part without contacts.",
  grid: [1890, 158],
  terminals: [],
  size: { mm: [300, 25], source: "estimated", ref: "25 mm diameter, drawn as a 300 mm section. The real length is open" },
  about: {
    manufacturer: "Generic",
    model: "Support pole, 25 mm, not selected",
    category: "lighting",
    level: "mechanical",
    supply: "None",
    limitations: "Rotate it for a vertical pole. The drawing shows a section, not the real length.",
  },
  caption: "Vertical or horizontal pole",
  overview,
  texts: {
    "Support pole, 25 mm": ["Стойка 25 мм", "Tragrohr, 25 mm", "Tubo de soporte, 25 mm"],
    "Vertical or horizontal pole": ["Вертикальная или горизонтальная стойка", "Senkrechtes oder waagerechtes Rohr", "Tubo vertical u horizontal"],
  },
});
