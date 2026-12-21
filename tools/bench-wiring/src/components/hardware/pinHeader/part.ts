import { definePart, from, type Part, type Terminal } from "../shared/contract.ts";
import { strip } from "../shared/strip.ts";
import { overview } from "./overview.ts";

const harwin = from("https://www.digikey.co.uk/en/products/detail/harwin-inc/M20-9994045/3921304");

const part: Part = definePart({
  type: "pinHeader",
  mpn: ["PRPC040SAAN-RC"],
  name: "4-pin male header",
  url: "https://www.digikey.co.uk/en/products/detail/harwin-inc/M20-9994045/3921304",
  note: "Each pin is separate. The strip breaks at any pin.",
  grid: [64, 73],
  terminals: [1, 2, 3, 4].flatMap((n): Terminal[] => [
    [n + "a", 8 + (n - 1) * 16, 65, "port", "Lower pin end", { group: "way" + n }],
    [n + "b", 8 + (n - 1) * 16, 8, "port", "Upper pin end", { group: "way" + n }],
  ]),
  ways: { initial: 4, max: 40 },
  variant: (d) => strip(part, d.ways, "Male header, 2.54 mm"),
  size: { mm: [10.16, 11.5], source: "estimated", ref: "Four positions at 2.54 mm. Pin length typical, depends on the series" },
  ports: [{ name: "Pin header", pins: ["1a", "4a"], pitchMm: harwin(2.54), maxAmps: harwin(3) }],
  about: {
    manufacturer: "Generic",
    model: "2.54 mm male header, 4 pins",
    category: "cable",
    level: "physical",
    supply: "Passive",
    limitations: "Set 40 ways for a full strip such as Sullins PRPC040SAAN-RC, less for a cut piece. Lower ends fit a breadboard, upper ends take female Dupont sockets. No pump current.",
  },
  caption: "Male header pins",
  overview,
  splice: true,
  // `a` goes into the breadboard, `b` takes a female Dupont socket.
  mount: { pins: (p) => p.id.endsWith("a"), choose: true, upright: true },
  texts: {
    "4-pin male header": ["Штыревой разъём на 4 вывода", "4-polige Stiftleiste", "Tira de 4 pines macho"],
    "Each pin is separate. The strip breaks at any pin.": ["Каждый вывод отдельный. Планку можно отломить у любого вывода.", "Jeder Stift ist getrennt. Die Leiste lässt sich an jedem Stift brechen.", "Cada pin es independiente. La tira se parte en cualquier pin."],
    "Male header pins": ["Штыревые выводы", "Stiftleiste", "Pines macho"],
    "Lower pin end": ["Нижний конец штыря", "Unteres Stiftende", "Extremo inferior del pin"],
    "Upper pin end": ["Верхний конец штыря", "Oberes Stiftende", "Extremo superior del pin"],
    "Pin header": ["Штыревой разъём", "Stiftleiste", "Tira de pines"],
  },
});
export default part;
