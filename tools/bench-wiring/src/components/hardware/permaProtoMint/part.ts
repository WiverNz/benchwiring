import { definePermaProto, sidePads } from "../shared/solderBoard.ts";
import { overview } from "./overview.ts";
export default definePermaProto({
  type: "permaProtoMint",
  mpn: ["723"],
  name: "Adafruit Perma-Proto for a mint tin",
  url: "https://www.adafruit.com/product/723",
  columns: 30,
  widthMm: 91.44,
  heightMm: 56.896,
  drills: [[-38.1, 20.828, 3], [38.1, 20.828, 3], [-38.1, -20.828, 3], [38.1, -20.828, 3]],
  rails: [{ id: "T-", y: -136 }, { id: "T+", y: -120 }, { id: "B-", y: 120 }, { id: "B+", y: 136 }].map((r) => ({ ...r, from: 3, to: 28 })),
  // The mounting holes take the place of the pads nearest to the field.
  extra: sidePads(30, 14, (row, n) => n === 1 && (row === 0 || row === 13)),
  print: { numbers: true },
  about: {
    manufacturer: "Adafruit",
    model: "723",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Strips and rails are joined as on a breadboard. Rails start at column 3. Row letters and the names of the single holes are not printed. No pump current.",
  },
  caption: "Solder version of a breadboard",
  prefix: "PB",
  overview,
  texts: {
    "Adafruit Perma-Proto for a mint tin": ["Adafruit Perma-Proto для жестяной коробки", "Adafruit Perma-Proto für eine Pfefferminzdose", "Adafruit Perma-Proto para lata de caramelos"],
  },
});
