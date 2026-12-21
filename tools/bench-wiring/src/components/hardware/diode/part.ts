import { definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const vishay = from("https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf");

export default definePart({
  type: "diode",
  similar: [{ manufacturer: "Vishay", mpn: "1N5817", source: "https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf" }],
  name: "Axial diode",
  url: "https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf",
  note: "Read the printed type. The band marks the cathode.",
  grid: [128, 32],
  terminals: [
    ["K", 8, 16, "lead", "Cathode · band"],
    ["A", 120, 16, "lead", "Anode"],
  ],
  size: { mm: [4.65, 2.35], source: "verified", ref: "Middle of the DO-41 limits in the Vishay 1N5817 to 1N5819 data sheet", at: [49.4, 8.6, 29.3, 14.8] },
  ports: [{ name: "Leads", pins: ["K", "A"], polarity: vishay("band-cathode") }],
  about: {
    manufacturer: "Generic",
    model: "Axial diode, DO-41",
    category: "passive",
    level: "functional",
    supply: "Passive",
    limitations: "Enter voltage and current from the printed type. Forward drop and heat are not checked.",
  },
  caption: "Flyback or reverse protection",
  overview,
  through: [["A", "K"]],
  ruled: true,
  mount: { pins: () => true, choose: true },
  protection: { ends: ["K", "A"], band: true, blocks: true, current: true },
  artwork: {
    source: "[Vishay 1N5817 to 1N5819](https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf)",
    detail: "DO-41 body with cathode band",
  },
  texts: {
    "Axial diode": ["Аксиальный диод", "Axiale Diode", "Diodo axial"],
    "Read the printed type. The band marks the cathode.": ["Прочитайте маркировку. Полоса обозначает катод.", "Aufgedruckten Typ lesen. Der Ring markiert die Kathode.", "Lee el tipo impreso. La banda marca el cátodo."],
    "Flyback or reverse protection": ["Защита от выбросов или переполюсовки", "Freilauf- oder Verpolschutz", "Protección contra retorno o inversión"],
  },
});
