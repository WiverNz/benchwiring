import { definePart, from, pin, type Part } from "../shared/contract.ts";
import { strip } from "../shared/strip.ts";
import { overview } from "./overview.ts";

const series = "https://www.we-online.com/en/components/products/TBL_2_54_2109_HORIZONTAL_ENTRY_69121091000X";
const sheet = from("https://www.we-online.com/components/products/datasheet/691210910002.pdf");

// 691210910002, 003 and 004 are the same part with 2, 3 or 4 ways.
const part: Part = definePart({
  type: "terminal254",
  mpn: ["691210910002", "691210910003", "691210910004"],
  open: [
    "The maker asks for 1.3 mm holes, Perma-Proto boards have 1.2 mm.",
    "Values come from distributor excerpts of the data sheet.",
  ],
  name: "Würth 2109 terminal, 2-way",
  url: series,
  note: "The maker asks for 1.3 mm holes. Test the fit in a 1.2 mm Perma-Proto hole first.",
  box: [32, 42],
  // `a` is soldered to the board, `b` takes the wire from the front.
  pins: [1, 2].flatMap((n) => [
    pin(n + "a", 8 + (n - 1) * 16, 11, "Solder pin", n + "a", { group: "way" + n, contact: "lead" }),
    pin(n + "b", 8 + (n - 1) * 16, 34, "Wire side", n + "b", { group: "way" + n, contact: "screw" }),
  ]),
  size: { mm: [5.48, 6.5], source: "verified", ref: "Würth datasheet as quoted by distributors. The 4-way length of 10.56 mm is computed from the pitch", at: [-1.26, 0, 34.52, 41] },
  ports: [{ name: "Screw terminal", pins: ["1b", "2b"], pitchMm: sheet(2.54), maxVolts: sheet(150), maxAmps: sheet(6), holeMm: sheet(1.3) }],
  about: {
    manufacturer: "Würth Elektronik",
    model: "WR-TBL 2109, 691210910002 / 003 / 004",
    category: "cable",
    level: "physical",
    supply: "Passive, 6 A and 150 V per contact by the maker",
    limitations: "2, 3 or 4 ways at 2.54 mm. 30-18 AWG, M1.6 screw, 0.15 Nm. Each way joins its solder pin and its wire, neighbours stay separate. Pins are 3.5 mm long. The board and its strips limit the current further.",
  },
  caption: "Small screw terminal for a soldered board",
  prefix: "J",
  overview,
  splice: true,
  ways: { initial: 2, min: 2, max: 4 },
  variant: (d) => strip(part, d.ways, `Würth 2109 terminal, ${d.ways}-way`),
  mount: { pins: (p) => p.id.endsWith("a"), choose: true, solderOnly: true },
  artwork: {
    source: `[Würth WR-TBL 2109](${series})`,
    detail: "Seen from above: screws, wire openings at the front, solder pins below. The distance of the pins from the front is illustrative",
  },
  texts: {
    "Würth 2109 terminal, 2-way": ["Клемма Würth 2109 на 2 провода", "Würth-2109-Klemme, 2-polig", "Borne Würth 2109 de 2 vías"],
    "The maker asks for 1.3 mm holes. Test the fit in a 1.2 mm Perma-Proto hole first.": ["Производитель указывает отверстия 1,3 мм. Сначала проверьте посадку в отверстии Perma-Proto 1,2 мм.", "Der Hersteller verlangt 1,3-mm-Löcher. Zuerst den Sitz im 1,2-mm-Loch einer Perma-Proto prüfen.", "El fabricante pide orificios de 1,3 mm. Prueba antes el ajuste en un orificio de 1,2 mm de Perma-Proto."],
    "Small screw terminal for a soldered board": ["Маленькая винтовая клемма для паяной платы", "Kleine Schraubklemme für gelötete Platinen", "Borne pequeño para placa soldada"],
  },
});
export default part;
