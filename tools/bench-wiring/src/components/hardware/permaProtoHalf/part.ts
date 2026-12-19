import { definePermaProto } from "../shared/solderBoard.ts";
import { overview } from "./overview.ts";

export default definePermaProto({
  type: "permaProtoHalf",
  name: "Adafruit Perma-Proto half-size",
  url: "https://www.adafruit.com/product/1609",
  columns: 30,
  widthMm: 81.28,
  // Distance of the mounting holes from the middle in mm.
  drills: [-36.83, 36.83],
  about: {
    manufacturer: "Adafruit",
    model: "1609",
    category: "prototyping",
    level: "physical",
    supply: "Passive",
    limitations: "Strips and rails are joined as on a breadboard. Cut copper is not modeled. No pump current.",
  },
  caption: "Solder version of a breadboard",
  prefix: "PB",
  overview,
  texts: {
    "Adafruit Perma-Proto half-size": ["Adafruit Perma-Proto, половинная", "Adafruit Perma-Proto, halbe Größe", "Adafruit Perma-Proto, tamaño medio"],
    "Solder version of a breadboard": ["Макетная плата под пайку", "Steckbrett zum Löten", "Placa de pruebas para soldar"],
  },
});
