import { definePart, pin } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "terminal508",
  name: "2-way terminal 5.08 mm",
  note: "Check pitch, current and wire size of your part. Thick pins may need a wider hole.",
  box: [64, 52],
  // P1 and P2 are soldered to the board, 1 and 2 take the wires.
  pins: [
    pin("P1", 16, 18, "Solder pin", "P1", { group: "way1", contact: "lead" }),
    pin("P2", 48, 18, "Solder pin", "P2", { group: "way2", contact: "lead" }),
    pin("1", 16, 44, "Wire side", "1", { group: "way1", contact: "screw" }),
    pin("2", 48, 44, "Wire side", "2", { group: "way2", contact: "screw" }),
  ],
  size: { mm: [10.2, 8], source: "estimated", ref: "Typical 5.08 mm screw terminal, not a selected part" },
  about: {
    manufacturer: "Generic",
    model: "2-way screw terminal, 5.08 mm, not selected",
    category: "cable",
    level: "functional",
    supply: "Passive, rating of the actual part",
    limitations: "Pins are two holes apart on a 2.54 mm board. Each way joins its solder pin and its wire.",
  },
  caption: "Wires to a soldered board",
  prefix: "J",
  overview,
  splice: true,
  mount: { pins: (p) => p.id.startsWith("P"), choose: true, solderOnly: true },
  texts: {
    "2-way terminal 5.08 mm": ["Клемма на 2 провода, 5,08 мм", "2-polige Klemme 5,08 mm", "Borne de 2 vías, 5,08 mm"],
    "Check pitch, current and wire size of your part. Thick pins may need a wider hole.": ["Проверьте шаг, ток и сечение провода своей детали. Толстым выводам может понадобиться отверстие шире.", "Raster, Strom und Leiterquerschnitt des Teils prüfen. Dicke Stifte brauchen eventuell ein größeres Loch.", "Comprueba paso, corriente y sección de cable de tu pieza. Los pines gruesos pueden necesitar un orificio mayor."],
    "Wires to a soldered board": ["Провода к паяной плате", "Drähte an eine gelötete Platine", "Cables a una placa soldada"],
    "Solder pin": ["Вывод под пайку", "Lötstift", "Pin para soldar"],
  },
});
