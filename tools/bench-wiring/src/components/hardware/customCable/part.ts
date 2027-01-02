import { definePart, type Part } from "../shared/contract.ts";
import { defaultHarness, ends, harnessModel, harnessPins, socketOf } from "../shared/harness.ts";
import { overview } from "./overview.ts";

// One type for every cable that a person describes by its two ends and its
// conductors. Fixed cables of the catalog stay their own types.
const part: Part = definePart({
  type: "customCable",
  name: "Custom cable",
  note: "Built from its ends and colors. Functions follow the position, not the color. Check the real cable.",
  box: [72, 64],
  pins: harnessPins(defaultHarness),
  size: { mm: [11, 10], source: "compact", ref: "Drawn from its ends, conductors shortened" },
  about: {
    manufacturer: "Generic",
    model: "Cable from two ends and its conductors",
    category: "cable",
    level: "functional",
    supply: "Passive",
    limitations: "Choose end A, end B and the color of each conductor. A keyed plug at end A goes into a module socket of its kind. Dupont ends go on header pins, one housing holds them side by side. Conductor i joins A.i to B.i and nothing else. No current rating is assumed.",
  },
  caption: "Cable from two ends",
  overview,
  splice: true,
  prefix: "cable",
  // A keyed plug at end A seats in a module socket. Other ends take wires.
  mount: { pins: (p) => p.id.startsWith("A.") && p.contact === "port" && !p.wireEnd },
  variant: (d) => harnessModel(part.model, d.harness ?? defaultHarness),
  cableFor: (d) => {
    const h = d.harness ?? defaultHarness;
    return {
      conductors: Object.fromEntries(h.colors.map((c, i) => ["B." + (i + 1), c])),
      kind: socketOf(h),
      action: "Plug in a custom cable",
      free: !ends[h.a].keyed,
      far: h.b === "bare" ? "bare" : ends[h.b].wireEnd,
      ...(h.housing ? { housing: { at: [150, 8], step: [0, 16] } } : { fan: { at: [150, 8], step: [0, 28] } }),
    };
  },
  texts: {
    "Custom cable": ["Кабель-конструктор", "Kabel nach Wahl", "Cable a medida"],
    "Built from its ends and colors. Functions follow the position, not the color. Check the real cable.": ["Собран из концов и цветов. Назначение задаёт позиция, а не цвет. Сверьте с реальным кабелем.", "Aus Enden und Farben zusammengesetzt. Die Position bestimmt die Funktion, nicht die Farbe. Am echten Kabel prüfen.", "Formado por sus extremos y colores. La posición define la función, no el color. Comprueba el cable real."],
    "Drawn from its ends, conductors shortened": ["Нарисован по концам, провода укорочены", "Aus den Enden gezeichnet, Adern gekürzt", "Dibujado por sus extremos, hilos acortados"],
    "Cable from two ends and its conductors": ["Кабель из двух концов и жил", "Kabel aus zwei Enden und Adern", "Cable de dos extremos y sus hilos"],
    "Choose end A, end B and the color of each conductor. A keyed plug at end A goes into a module socket of its kind. Dupont ends go on header pins, one housing holds them side by side. Conductor i joins A.i to B.i and nothing else. No current rating is assumed.": ["Выберите конец A, конец B и цвет каждой жилы. Штекер с ключом на конце A вставляется в разъём модуля своего вида. Концы Dupont надеваются на штыри, одна колодка держит их рядом. Жила i соединяет A.i с B.i и ничего больше. Допустимый ток не предполагается.", "Ende A, Ende B und die Farbe jeder Ader wählen. Ein kodierter Stecker an Ende A passt in eine Modulbuchse seiner Art. Dupont-Enden kommen auf Stifte, ein Gehäuse hält sie nebeneinander. Ader i verbindet A.i mit B.i und sonst nichts. Kein Nennstrom wird angenommen.", "Elige el extremo A, el extremo B y el color de cada hilo. Un conector con guía en A entra en un conector de módulo de su tipo. Los extremos Dupont van en pines, una carcasa los mantiene juntos. El hilo i une A.i con B.i y nada más. No se supone ninguna corriente nominal."],
    "Cable from two ends": ["Кабель из двух концов", "Kabel aus zwei Enden", "Cable de dos extremos"],
  },
});
export default part;
