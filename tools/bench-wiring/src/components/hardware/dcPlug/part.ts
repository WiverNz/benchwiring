import { barrel, definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// The size this part has to match, read for the plug of the Cosmorrow supply.
const target = from("https://www.secretjardin.com/technical-data/");

export default definePart({
  type: "dcPlug",
  open: [
    "No product is selected. Size and ratings depend on the part you buy.",
  ],
  name: "DC male plug 5.5 × 2.1 mm",
  note: "Generic part. The polarity depends on the supply. Center and sleeve are only names of the contacts.",
  grid: [176, 64],
  terminals: [
    ["plug", 162, 32, "port", "5.5 × 2.1 mm barrel plug", barrel("5.5x2.1", "plug", "center", "sleeve")],
    ["center", 14, 18, "lead", "Solder lug · plug center"],
    ["sleeve", 14, 46, "lead", "Solder lug · sleeve"],
  ],
  size: { mm: [28, 10], source: "estimated", ref: "Typical part, the purchased model is not selected yet. The Cosmorrow plug is 5.5 × 2.1 mm and 10 mm long" },
  ports: [{ name: "Barrel plug", pins: ["plug"], kind: target("5.5x2.1"), gender: target("plug") }],
  about: {
    manufacturer: "Generic",
    model: "5.5 × 2.1 mm DC plug, not selected",
    category: "cable",
    level: "functional",
    supply: "Passive, rating of the actual part",
    limitations: "Two separate conductors, center and sleeve. No current rating is assumed. Buy it for a 2.1 mm center pin and a 10 mm long plug. Purchased model still open.",
  },
  caption: "DC plug for your own cable",
  overview,
  plumbing: true,
  texts: {
    "DC male plug 5.5 × 2.1 mm": ["Штекер DC 5,5 × 2,1 мм", "DC-Stecker 5,5 × 2,1 mm", "Conector DC macho 5,5 × 2,1 mm"],
    "DC plug for your own cable": ["Штекер DC для своего кабеля", "DC-Stecker für ein eigenes Kabel", "Conector DC para tu propio cable"],
    "Solder lug · plug center": ["Вывод под пайку · центр штекера", "Lötfahne · Innenkontakt des Steckers", "Terminal de soldar · centro del conector"],
  },
});
