import { definePermaProto } from "../shared/solderBoard.ts";
import { overview } from "./overview.ts";

export default definePermaProto({
  type: "permaProtoFull",
  name: "Adafruit Perma-Proto full-size",
  url: "https://www.adafruit.com/product/1606",
  columns: 60,
  widthMm: 157.48,
  // Distance of the mounting holes from the middle in mm.
  drills: [-74.93, 0, 74.93],
  about: {
    manufacturer: "Adafruit",
    model: "1606",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Strips and rails are joined as on a breadboard. Cut copper is not modeled. No pump current.",
  },
  caption: "Solder version of a breadboard",
  prefix: "PB",
  overview,
  texts: {
    "Adafruit Perma-Proto full-size": ["Adafruit Perma-Proto, полная", "Adafruit Perma-Proto, volle Größe", "Adafruit Perma-Proto, tamaño completo"],
  },
});
