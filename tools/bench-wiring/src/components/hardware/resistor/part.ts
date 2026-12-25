import { definePart, pin } from "../shared/contract.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";
import { tolerances } from "../shared/colorCode.ts";

export default definePart({
  type: "resistor",
  mpn: ["COM-10969"],
  name: "Resistor",
  box: [42, 120],
  pins: [pin("1", 21, 4, "Terminal 1"), pin("2", 21, 116, "Terminal 2")],
  size: { mm: [2.4, 6.3], source: "estimated", ref: "Typical 1/4 W axial body", at: [13, 40, 16, 40] },
  about: {
    manufacturer: "SparkFun",
    model: "COM-10969 assortment",
    category: "prototyping",
    level: "functional",
    supply: "Passive, ¼ W",
    limitations: "Check resistance. Independent axial leads. Reach warning is illustrative.",
  },
  caption: "Resistor",
  overview,
  through: [["1", "2"]],
  texts: {
    "Resistor": ["Резистор", "Widerstand", "Resistencia"],
    "COM-10969 assortment": ["Набор COM-10969", "Sortiment COM-10969", "Surtido COM-10969"],
    "Unknown, drawn as ±5 %": ["Неизвестно, рисуется как ±5 %", "Unbekannt, gezeichnet als ±5 %", "Desconocida, se dibuja como ±5 %"],
  },
  section: "resistor",
  mount: { pins: () => true, upright: true },
  smallPins: true,
  resistive: true,
  // The value stays in `ohms`; Chooser.tsx picks it from a standard series.
  choices: [
    { key: "tolerance", label: "Tolerance", values: [5, ...tolerances.filter((t) => t !== 5)], labels: [5, ...tolerances.filter((t) => t !== 5)].map((t) => "±" + t + " %"), absent: "Unknown, drawn as ±5 %", inLabel: true },
    { key: "bands", label: "Bands", values: [4, 5], absent: "Auto" },
  ],
  ruled: true,
  descriptor: { fields: { leadHoles: true, floatingLeads: true, leadVia: true } },
  help: {
    topic: () => "resistor",
    source: "https://learn.sparkfun.com/tutorials/resistors/all",
    texts: {
      resistor: entry(
        0,
        "A resistor has two interchangeable leads. When used as a pull-down it biases an undriven input toward ground.",
        "Выводы резистора равнозначны. При подтяжке к земле резистор удерживает вход вблизи нуля, когда его не задаёт другой источник.",
        "Die Anschlüsse sind austauschbar. Als Pulldown zieht der Widerstand einen ungetriebenen Eingang gegen Masse.",
        "Los terminales son intercambiables. Como resistencia a masa mantiene cerca de cero una entrada sin señal activa.",
      ),
    },
  },
});
