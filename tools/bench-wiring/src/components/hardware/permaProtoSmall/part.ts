import { definePermaProto, sidePads } from "../shared/solderBoard.ts";
import { overview } from "./overview.ts";
export default definePermaProto({
  type: "permaProtoSmall",
  mpn: ["1214"],
  name: "Adafruit Perma-Proto for a small tin",
  url: "https://www.adafruit.com/product/1214",
  columns: 15,
  widthMm: 53.34,
  heightMm: 33.02,
  drills: [[-22.86, 12.7, 3.2], [22.86, 12.7, 3.2], [-22.86, -12.7, 3.2], [22.86, -12.7, 3.2]],
  // Both rails lie in the gap between the strips.
  rails: [{ id: "T-", y: -8 }, { id: "T+", y: 8 }],
  extra: sidePads(15, 8),
  print: { numbers: true },
  about: {
    manufacturer: "Adafruit",
    model: "1214",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Strips are joined as on a breadboard, both rails run through the middle. Row letters and the names of the single holes are not printed. No pump current.",
  },
  caption: "Solder version of a breadboard",
  prefix: "PB",
  overview,
  texts: {
    "Adafruit Perma-Proto for a small tin": ["Adafruit Perma-Proto для маленькой коробки", "Adafruit Perma-Proto für eine kleine Dose", "Adafruit Perma-Proto para lata pequeña"],
  },
});
