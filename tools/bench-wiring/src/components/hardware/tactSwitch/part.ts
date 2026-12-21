import { definePcbPart } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "tactSwitch",
  interfaces: [
    { name: "Switch contact", pins: ["1", "2"] },
  ],
  name: "Push button",
  area: [6.4, 4],
  body: [1.1, 0.4, 4.2, 3.2],
  pads: [
    ["1", 0.7, 2, "Button contact"],
    ["2", 5.7, 2, "Button contact"],
  ],
  ref: "Typical small SMD button, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "SMD push button",
    category: "production",
    level: "functional",
    supply: "Passive",
    limitations: "Open until pressed. Contact bounce is not modeled. Many real buttons have four pads in two joined pairs.",
  },
  caption: "Reset or boot button",
  overview,
  prefix: "SW",
  idle: true,
  ruled: true,
  texts: {
    "Push button": ["Кнопка", "Taster", "Pulsador"],
    "Reset or boot button": ["Кнопка сброса или загрузки", "Reset- oder Boot-Taster", "Botón de reinicio o arranque"],
    "Button contact": ["Контакт кнопки", "Tasterkontakt", "Contacto del pulsador"],
  },
});
