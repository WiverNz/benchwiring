import { definePart, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "terminalBlock",
  name: "4-way screw terminal block",
  note: "Generic splice. Check wire size, current rating and continuity.",
  grid: [208, 108],
  terminals: [1, 2, 3, 4].flatMap((n) =>
    (["a", "b"] as const).map(
      (side): Terminal => [
        n + side,
        29 + (n - 1) * 50,
        side === "a" ? 14 : 94,
        "screw",
        "Screw terminal",
        { group: "way" + n },
      ],
    ),
  ),
  size: { mm: [33, 17], source: "estimated", ref: "Typical 8 mm pitch strip" },
  about: {
    manufacturer: "Generic",
    model: "4-way pass-through screw terminal block",
    category: "cable",
    level: "physical",
    supply: "Passive, rating of the actual part",
    limitations: "Each way joins its a and b sides only. Adjacent ways stay separate.",
  },
  caption: "Wire splice",
  overview,
  splice: true,
  texts: {
    "4-way screw terminal block": ["Винтовая колодка на 4 линии", "4-polige Schraubklemme", "Regleta de 4 vías"],
    "Generic splice. Check wire size, current rating and continuity.": ["Универсальная клеммная колодка. Проверьте сечение, допустимый ток и целостность цепи.", "Universelle Klemme. Querschnitt, Strombelastbarkeit und Durchgang prüfen.", "Empalme genérico. Comprueba sección, corriente admisible y continuidad."],
    "Wire splice": ["Соединение проводов", "Leiterverbinder", "Empalme de cables"],
    "Screw terminal": ["Винтовая клемма", "Schraubklemme", "Borne de tornillo"],
  },
});
