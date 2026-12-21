import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "float",
  mpn: ["LS03-1A66-PA-500W"],
  interfaces: [
    { name: "Switch contact", pins: ["1", "2"], note: "Passive reed contact. It needs a pull-up or pull-down." },
  ],
  examples: [
    {
      title: { en: "Float switch with a pull-up", ru: "Поплавковый выключатель с подтяжкой" },
      parts: { mcu: { type: "esp" }, level: { type: "float" }, R1: { type: "resistor", ohms: 10000 } },
      links: [
        ["mcu:J1.2", "R1:1"], ["R1:2", "mcu:J3.11"], ["mcu:J3.11", "level:1"], ["level:2", "mcu:J3.12"],
      ],
      notes: [
        { en: "The contact closes to ground. Check its state at both float positions.", ru: "Контакт замыкает на землю. Проверьте его в обоих положениях поплавка." },
      ],
    },
  ],
  name: "LS03-1A66-PA-500W",
  url: "https://www.digikey.com/en/products/detail/standex-meder-electronics/LS03-1A66-PA-500W/385416",
  note: "Verify contact state and orientation.",
  grid: [664, 160],
  terminals: [
    ["1", 12, 50, "lead", "Contact"],
    ["2", 12, 110, "lead", "Contact"],
  ],
  size: { mm: [83, 24], source: "verified", ref: "Standex LS03 series datasheet, distributor copy", at: [130, 4, 523, 152] },
  about: {
    manufacturer: "Standex-Meder",
    model: "LS03-1A66-PA-500W",
    category: "sensor",
    level: "functional",
    supply: "Passive reed contact",
    limitations: "1/2 denote the two leads. Check float orientation and contact state. No motor current.",
  },
  caption: "Float switch",
  overview,
  through: [["1", "2"]],
  artwork: {
    source: "[Standex LS03 series datasheet, distributor copy](https://www.triopak.fi/files/product/Meder/MLS31A-PP.pdf)",
    detail: "M16 stem, nut, hinged float and two stripped leads",
  },
  texts: {
    "Verify contact state and orientation.": ["Проверьте состояние и ориентацию контактов.", "Kontaktzustand und Ausrichtung prüfen.", "Verifica el estado y la orientación de los contactos."],
    "Float switch": ["Поплавковый выключатель", "Schwimmerschalter", "Interruptor de flotador"],
    "Contact": ["Контакт", "Kontakt", "Contacto"],
  },
});
