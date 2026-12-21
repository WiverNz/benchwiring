import { definePermaProto } from "../shared/solderBoard.ts";
import { overview } from "./overview.ts";
export default definePermaProto({
  type: "permaProtoQuarter",
  mpn: ["1608"],
  name: "Adafruit Perma-Proto quarter-size",
  url: "https://www.adafruit.com/product/1608",
  columns: 15,
  widthMm: 43.18,
  drills: [-17.78, 17.78],
  about: {
    manufacturer: "Adafruit",
    model: "1608",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Strips and rails are joined as on a breadboard. No pump current.",
  },
  caption: "Solder version of a breadboard",
  prefix: "PB",
  overview,
  texts: {
    "Adafruit Perma-Proto quarter-size": ["Adafruit Perma-Proto, четвертная", "Adafruit Perma-Proto, Viertelgröße", "Adafruit Perma-Proto, cuarto de tamaño"],
  },
});
