import { barrel, definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// The size this part has to match, read for the plug of the Cosmorrow supply.
const target = from("https://www.secretjardin.com/technical-data/");

export default definePart({
  type: "dcJack",
  open: [
    "No product is selected. Size and ratings depend on the part you buy.",
  ],
  name: "DC female socket 5.5 × 2.1 mm",
  note: "Generic part. The polarity depends on the supply. Center and sleeve are only names of the contacts.",
  grid: [176, 64],
  terminals: [
    ["jack", 12, 32, "port", "5.5 × 2.1 mm barrel jack", barrel("5.5x2.1", "jack", "center", "sleeve")],
    ["center", 162, 18, "lead", "Solder lug · socket center"],
    ["sleeve", 162, 46, "lead", "Solder lug · sleeve"],
  ],
  size: { mm: [28, 10], source: "estimated", ref: "Typical part, the purchased model is not selected yet. The Cosmorrow plug is 5.5 × 2.1 mm and 10 mm long" },
  ports: [{ name: "Barrel jack", pins: ["jack"], kind: target("5.5x2.1"), gender: target("jack") }],
  about: {
    manufacturer: "Generic",
    model: "5.5 × 2.1 mm DC jack, not selected",
    category: "cable",
    level: "functional",
    supply: "Passive, rating of the actual part",
    limitations: "Two separate conductors, center and sleeve. No current rating is assumed. Buy it for a 2.1 mm center pin and check that it takes a 10 mm long plug. Purchased model still open.",
  },
  caption: "DC socket for your own cable",
  overview,
  plumbing: true,
  texts: {
    "DC female socket 5.5 × 2.1 mm": ["Гнездо DC 5,5 × 2,1 мм", "DC-Buchse 5,5 × 2,1 mm", "Toma DC hembra 5,5 × 2,1 mm"],
    "DC socket for your own cable": ["Гнездо DC для своего кабеля", "DC-Buchse für ein eigenes Kabel", "Toma DC para tu propio cable"],
    "Solder lug · socket center": ["Вывод под пайку · центральный штырь", "Lötfahne · Mittelstift", "Terminal de soldar · pin central"],
  },
});
