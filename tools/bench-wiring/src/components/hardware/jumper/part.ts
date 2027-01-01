import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "jumper",
  mpn: ["PRT-12794", "PRT-12795", "PRT-12796"],
  name: "Jumper cable",
  note: "Verify continuity. Signal only.",
  grid: [304, 44],
  terminals: [
    ["1", 8, 18, "port", "End A", { group: "link" }],
    ["2", 294, 18, "port", "End B", { group: "link" }],
  ],
  size: { mm: [14, 2.54], source: "estimated", ref: "Typical Dupont housing. Cable shortened", at: [44, 10, 88, 16] },
  about: {
    manufacturer: "SparkFun / generic",
    model: "12794 / 12795 / 12796 / Dupont",
    category: "cable",
    level: "functional",
    supply: "Passive",
    limitations: "Signal only. Drawn as male to female. Check gender and continuity.",
  },
  caption: "Jumper cable",
  overview,
  splice: true,
  cord: {
    conductors: [{ id: "link", name: "Conductor", color: "#8b5cf6", a: "1", b: "2" }],
    a: { box: [0, 0, 136, 44], exit: [132, 18], dir: [1, 0] },
    b: { box: [204, 0, 100, 44], exit: [208, 18], dir: [-1, 0] },
  },
  interchangeable: true,
  signalOnly: true,
  texts: {
    "Jumper cable": ["Перемычка", "Steckbrücke", "Cable puente"],
    "Verify continuity. Signal only.": ["Проверьте целостность цепи. Только для сигналов.", "Durchgang prüfen. Nur für Signale.", "Comprueba la continuidad. Solo para señales."],
    "End A": ["Конец A", "Ende A", "Extremo A"],
    "End B": ["Конец B", "Ende B", "Extremo B"],
  },
});
