import { definePart, pin } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "terminal350",
  choices: [{ key: "sku", label: "Model", values: ["DG381 3,5-2", "5442248"], optional: true, inLabel: true }],
  mpn: ["DG381 3,5-2", "5442248"],
  url: "https://www.phoenixcontact.com/en-us/products/printed-circuit-board-terminal-bc-350x9-2-gn-5442248",
  artwork: { source: "[DG381](https://www.reichelt.de/de/de/shop/produkt/leiterplattenklemme_2_polig_rm_3_5_mm-276226)", detail: "Shared two-pole layout. Ratings depend on the part." },
  name: "2-way terminal 3.50 mm",
  note: "Check pitch, current and wire size of your part. Thick pins may need a wider hole.",
  box: [44, 52],
  // P1 and P2 are soldered to the board, 1 and 2 take the wires.
  pins: [
    pin("P1", 11, 18, "Solder pin", "P1", { group: "way1", contact: "lead" }),
    pin("P2", 33.047, 18, "Solder pin", "P2", { group: "way2", contact: "lead" }),
    pin("1", 11, 44, "Wire side", "1", { group: "way1", contact: "screw" }),
    pin("2", 33.047, 44, "Wire side", "2", { group: "way2", contact: "screw" }),
  ],
  size: { mm: [7, 8], source: "estimated", ref: "Typical 3.50 mm screw terminal, not a selected part" },
  about: {
    manufacturer: "Generic",
    model: "2-way screw terminal, 3.50 mm, DG381 or Phoenix Contact 5442248",
    category: "cable",
    level: "functional",
    supply: "Passive, rating of the actual part",
    limitations: "The pitch does not fit a 2.54 mm board. Choose a 5.08 mm terminal or solder wires to it.",
  },
  caption: "Wires to a soldered board",
  prefix: "J",
  overview,
  splice: true,
  mount: { pins: (p) => p.id.startsWith("P"), choose: true, solderOnly: true },
  texts: {
    "2-way terminal 3.50 mm": ["Клемма на 2 провода, 3,50 мм", "2-polige Klemme 3,50 mm", "Borne de 2 vías, 3,50 mm"],
  },
});
