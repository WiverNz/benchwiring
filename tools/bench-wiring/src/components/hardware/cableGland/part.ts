import { definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const gland = from("https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937");

export default definePart({
  type: "cableGland",
  mpn: ["CG-P-M16"],
  name: "Adam Tech CG-P-M16",
  url: "https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937",
  note: "Mechanical part without contacts.",
  grid: [195, 139],
  terminals: [],
  size: { mm: [31, 22], source: "estimated", ref: "Typical M16 polyamide gland. Only thread, hole and cable range are documented" },
  ports: [{ name: "Cable entry", pins: [], thread: gland("M16"), threadMm: gland(9), cableMm: gland([4.5, 8.5]), holeMm: gland(16.3) }],
  about: {
    manufacturer: "Adam Tech",
    model: "CG-P-M16",
    category: "cable",
    level: "mechanical",
    supply: "None",
    limitations: "Sealed entry for one cable of 4.5 to 8.5 mm. Outline is estimated.",
  },
  caption: "Cable entry · mechanical",
  overview,
  artwork: {
    source: "[DigiKey, Adam Tech CG-P-M16](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937)",
    detail: "Thread, seal, hexagon and dome nut. Typical outline",
  },
  texts: {
    "Mechanical part without contacts.": ["Механическая деталь без контактов.", "Mechanisches Teil ohne Kontakte.", "Pieza mecánica sin contactos."],
    "Cable entry · mechanical": ["Кабельный ввод · механика", "Kabeleinführung · mechanisch", "Entrada de cable · mecánica"],
    "Cable entry": ["Кабельный ввод", "Kabeleinführung", "Entrada de cable"],
  },
});
