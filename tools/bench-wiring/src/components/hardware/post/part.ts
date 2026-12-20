import { definePart, pin } from "../shared/contract.ts";
import { entry } from "../shared/help.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "post",
  name: "Jumper test point",
  box: [16, 32],
  pins: [
    pin("leg", 8, 28, "Inserted male end", "leg", { group: "link" }),
    pin("test", 8, 4, "Exposed jumper end", "test", { group: "link" }),
  ],
  size: { mm: [2.54, 14], source: "compact", ref: "Dupont housing shortened to keep nearby holes visible" },
  about: {
    manufacturer: "Generic",
    model: "Jumper test point",
    category: "prototyping",
    level: "functional",
    supply: "Passive",
    limitations: "One inserted leg. Exposed end is on the same conductor.",
  },
  caption: "Jumper test point",
  overview,
  texts: {
    "Jumper test point": ["Контрольная точка", "Messpunkt", "Punto de prueba"],
    "Inserted male end": ["Вставленный штырь", "Eingesteckter Stift", "Extremo macho insertado"],
    "Exposed jumper end": ["Открытый конец перемычки", "Freies Brückenende", "Extremo expuesto del puente"],
  },
  section: "cable",
  mount: { pins: (p) => p.id === "leg", choose: true },
  splice: true,
  interchangeable: true,
  signalOnly: true,
  bareEnd: 14,
  help: {
    topic: () => "post",
    texts: {
      post: entry(
        0,
        "The inserted leg and the exposed test end are the same conductor. The exposed end is the probe contact.",
        "Вставленная ножка и открытый конец перемычки соединены. Открытый конец служит точкой касания щупа.",
        "Steckkontakt und freies Ende sind leitend verbunden. Das freie Ende ist der Messpunkt.",
        "La pata insertada y el extremo libre son el mismo conductor. El extremo libre es el punto de prueba.",
      ),
    },
  },
});
