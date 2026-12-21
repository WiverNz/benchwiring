import { definePart, pin, type Part } from "../shared/contract.ts";
import { strip } from "../shared/strip.ts";
import { overview } from "./overview.ts";

const part: Part = definePart({
  type: "socketStrip",
  mpn: ["5583"],
  name: "4-pin female header",
  box: [64, 40],
  // `a` is soldered to the board, `b` takes a male pin.
  pins: [1, 2, 3, 4].flatMap((n) => [
    pin(n + "a", 8 + (n - 1) * 16, 32, "Solder pin", n + "a", { group: "way" + n, contact: "lead" }),
    pin(n + "b", 8 + (n - 1) * 16, 10, "Socket contact", n + "b", { group: "way" + n, contact: "port" }),
  ]),
  size: { mm: [10.16, 6], source: "estimated", ref: "Four positions at 2.54 mm, seen at an angle" },
  about: {
    manufacturer: "Generic",
    model: "2.54 mm female header, 4 contacts",
    category: "cable",
    level: "physical",
    supply: "Passive",
    limitations: "Set 20 ways for one strip of Adafruit 5583, two of them carry a Pico. Takes male pins and Dupont plugs. Not for pump current.",
  },
  caption: "Socket on a soldered board",
  prefix: "J",
  overview,
  splice: true,
  ways: { initial: 4, max: 40 },
  variant: (d) => strip(part, d.ways, "Female header, 2.54 mm"),
  mount: { pins: (p) => p.id.endsWith("a"), choose: true, upright: true, solderOnly: true },
  texts: {
    "4-pin female header": ["Гнездо на 4 контакта", "4-polige Buchsenleiste", "Conector hembra de 4 pines"],
    "Socket on a soldered board": ["Гнездо на паяной плате", "Buchse auf gelöteter Platine", "Conector en placa soldada"],
    "Socket contact": ["Контакт гнезда", "Buchsenkontakt", "Contacto hembra"],
  },
});
export default part;
