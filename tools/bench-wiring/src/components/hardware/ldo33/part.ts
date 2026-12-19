import { definePcbPart } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "ldo33",
  name: "3.3 V regulator",
  note: "Placeholder. Choose a real regulator, check its pinout and enter its limits.",
  area: [4.2, 4],
  body: [0.65, 1.2, 2.9, 1.6],
  // Places of a common SOT-23-5 package. The real pinout depends on the part.
  pads: [
    ["VIN", 1.15, 0.7, "Regulator input"],
    ["GND", 2.1, 0.7, "Return", undefined, { volts: 0, domain: "logic" }],
    ["EN", 3.05, 0.7, "Regulator enable", undefined, { dir: "in" }],
    ["VOUT", 1.15, 3.3, "3.3 V output", undefined, { volts: 3.3, domain: "logic", source: true }],
  ],
  ref: "Typical SOT-23-5 package, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "Fixed 3.3 V regulator, not selected",
    category: "production",
    level: "partial",
    supply: "Depends on the chosen part",
    limitations: "Placeholder without a real pinout. Enter the maximum input voltage and the output current. Dropout, heat, stability and input range are not checked.",
  },
  caption: "Supply for a 3.3 V module",
  overview,
  prefix: "U",
  ruled: true,
  ratings: true,
  through: [["VIN", "VOUT"]],
  roles: { VIN: "Regulator input", VOUT: "3.3 V", EN: "Regulator enable" },
  review({ device, key, volts, report }) {
    const limit = device.rating?.volts;
    const over = limit === undefined ? [] : volts("VIN").filter((v) => v > limit);
    if (over.length)
      report("rating-exceeded", `${key("VIN")} (${limit} V) ← ${over.join(" / ")} V · Voltage is above the entered rating.`, ["VIN"]);
  },
  texts: {
    "3.3 V regulator": ["Стабилизатор 3,3 В", "3,3-V-Regler", "Regulador de 3,3 V"],
    "Placeholder. Choose a real regulator, check its pinout and enter its limits.": ["Условная деталь. Выберите настоящий стабилизатор, сверьте распиновку и укажите его пределы.", "Platzhalter. Echten Regler wählen, Anschlussbelegung prüfen und Grenzwerte eintragen.", "Marcador. Elige un regulador real, comprueba su patillaje e introduce sus límites."],
    "Supply for a 3.3 V module": ["Питание модуля 3,3 В", "Versorgung für ein 3,3-V-Modul", "Alimentación de un módulo de 3,3 V"],
    "Regulator input": ["Вход стабилизатора", "Reglereingang", "Entrada del regulador"],
    "Regulator enable": ["Включение стабилизатора", "Regler-Freigabe", "Habilitación del regulador"],
    "3.3 V output": ["Выход 3,3 В", "3,3-V-Ausgang", "Salida de 3,3 V"],
  },
});
