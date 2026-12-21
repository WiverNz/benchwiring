import { definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const st = from("https://st.com/resource/en/datasheet/p6ke18a.pdf");

export default definePart({
  type: "tvs",
  similar: [{ manufacturer: "STMicroelectronics", mpn: "P6KE18A", source: "https://st.com/resource/en/datasheet/p6ke18a.pdf" }],
  name: "Axial TVS diode",
  url: "https://st.com/resource/en/datasheet/p6ke18a.pdf",
  note: "Check whether the type is bidirectional. It limits short pulses, not a wrong supply.",
  grid: [128, 32],
  terminals: [
    ["K", 8, 16, "lead", "Cathode · band"],
    ["A", 120, 16, "lead", "Anode"],
  ],
  size: { mm: [6.4, 3.24], source: "verified", ref: "Typical DO-15 values in the ST P6KE data sheet", at: [43.85, 5.8, 40.3, 20.4] },
  ports: [{ name: "Leads", pins: ["K", "A"], polarity: st("band-cathode") }],
  about: {
    manufacturer: "Generic",
    model: "Axial TVS diode, DO-15",
    category: "passive",
    level: "functional",
    supply: "Passive",
    limitations: "Enter the stand-off voltage. Clamping and pulse power are not checked.",
  },
  caption: "Surge protection",
  overview,
  ruled: true,
  mount: { pins: () => true, choose: true },
  // Chosen by its stand-off voltage, so no current is asked for.
  protection: { ends: ["K", "A"], band: true, bidirectional: true },
  artwork: {
    source: "[ST P6KE series](https://st.com/resource/en/datasheet/p6ke18a.pdf)",
    detail: "DO-15 body with cathode band",
  },
  texts: {
    "Axial TVS diode": ["Аксиальный TVS-диод", "Axiale TVS-Diode", "Diodo TVS axial"],
    "Check whether the type is bidirectional. It limits short pulses, not a wrong supply.": ["Проверьте, двунаправленный ли он. Он ограничивает короткие импульсы, а не неверное питание.", "Prüfen, ob der Typ bidirektional ist. Er begrenzt kurze Impulse, keine falsche Versorgung.", "Comprueba si es bidireccional. Limita pulsos cortos, no una alimentación errónea."],
    "Surge protection": ["Защита от импульсов", "Überspannungsschutz", "Protección contra picos"],
  },
});
