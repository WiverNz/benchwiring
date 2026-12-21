import { defineBoard } from "../shared/board.ts";
import type { Model } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const part = defineBoard({
  type: "bb830",
  mpn: ["BB830"],
  name: "BusBoard BB830",
  url: "https://www.busboard.com/documents/datasheets/BPS-DAT-%28BB830%29-Datasheet.pdf",
  box: [1056, 332],
  pose: { reversedMarkings: true, rotation: 180 },
  variant: (d) => (d.reversedMarkings ? reversedBoard : undefined),
  descriptor: {
    placement: {
      reversedMarkings:
        "Optional. Reverse local row letters and rail signs without reversing column numbers.",
    },
  },
  board: {
    dimensionsMm: [165.1, 54.6, 8.5], splitRails: false, columnStep: 16,
    print: "1 and multiples of 5 to 60, A-J on right, 63 at left in factory view",
    photo: "https://www.busboard.com/images/products/BPS-BB830_Top.jpg",
  },
  size: { mm: [165.1, 54.6], source: "verified", ref: "BusBoard BB830 datasheet", at: [8, -6, 1040, 344] },
  about: {
    manufacturer: "BusBoard Prototype Systems",
    model: "BB830",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Check rail splits. No pump current.",
  },
  caption: "Solderless board",
  overview,
  texts: {
    "Solderless board": ["Беспаечная макетная плата", "Lötfreies Steckbrett", "Placa sin soldadura"],
  },
});
export default part;

// Same column and physical socket, opposite BB830 printing convention.
export function oppositeMarking(id: string) {
  if (/^[TB]/.test(id))
    return id[0] + (id[1] === "+" ? "-" : "+") + id.slice(2);
  return "jihgfedcba"["abcdefghij".indexOf(id[0])] + id.slice(1);
}
const byHole = new Map(part.model.pins.map((p) => [p.id, p]));
export const reversedBoard: Model = {
  ...part.model,
  pins: part.model.pins.map((p) => ({ ...p, y: byHole.get(oppositeMarking(p.id))!.y })),
};
