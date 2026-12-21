import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "lampClip",
  open: [
    "No product is selected. Size and ratings depend on the part you buy.",
  ],
  name: "Lamp clip for a pole",
  note: "Mechanical part without contacts.",
  grid: [202, 303],
  terminals: [],
  size: { mm: [32, 48], source: "estimated", ref: "Shape after the picture in the Cosmorrow COM20 datasheet, size estimated" },
  about: {
    manufacturer: "Generic",
    model: "Lamp clip for a pole, not selected",
    category: "lighting",
    level: "mechanical",
    supply: "None",
    limitations: "The clips supplied with the COM20 fit poles of 16-25 mm. Only that range is documented.",
  },
  caption: "Hangs a lamp from a pole",
  overview,
  texts: {
    "Lamp clip for a pole": ["Клипса лампы для стойки", "Lampenclip für ein Rohr", "Clip de lámpara para tubo"],
    "Hangs a lamp from a pole": ["Подвешивает лампу на стойку", "Hängt eine Lampe an ein Rohr", "Cuelga una lámpara de un tubo"],
  },
});
