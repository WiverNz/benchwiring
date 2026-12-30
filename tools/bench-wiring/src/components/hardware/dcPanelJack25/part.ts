import { type Part, barrel, definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const sheet = "https://www.cliffuk.co.uk/products/dcconnectors/FC681492.pdf";
const farnell = "https://uk.farnell.com/cliff-electronic-components/fc681493/socket-panel-dc-power-2-5mm/dp/2285055";
const tme = "https://www.tme.eu/html/EN/connector-dc-supply-socket-manufacturer-cliff/ramka_8469_EN_pelny.html";

const part = definePart({
  type: "dcPanelJack25",
  mpn: ["FC681493"],
  choices: [{ key: "plug", label: "Plug state", optional: true, values: ["Inserted", "Removed"], inLabel: true }],
  open: ["Match Cliff issue 4 bottom view. Set Removed only if no plug is inserted. Unknown keeps the switch isolated."],
  name: "Cliff FC681493 · DC panel socket 5.5 × 2.5 mm",
  url: sheet,
  note: "Takes 5.5 × 2.5 mm plugs only, not the 5.5 × 2.1 mm plugs of the lamps. Find center, sleeve and switch lugs with a meter before soldering.",
  grid: [176, 76],
  terminals: [
    ["jack", 12, 38, "port", "5.5 × 2.5 mm barrel jack", barrel("5.5x2.5", "jack", "center", "sleeve")],
    ["center", 162, 14, "lead", "Solder lug · socket center"],
    ["sleeve", 162, 38, "lead", "Solder lug · sleeve"],
    ["switch", 162, 62, "lead", "Solder lug · switch contact"],
  ],
  size: { mm: [28, 12], source: "estimated", ref: "Schematic panel socket. Check FC681493 lug orientation" },
  ports: [{ name: "Barrel jack", pins: ["jack"], kind: from(sheet)("5.5x2.5"), gender: from(sheet)("jack"), maxAmps: from(sheet)(5), maxVolts: from(sheet)(12) }],
  about: {
    manufacturer: "Cliff Electronic Components",
    model: "FC681493",
    category: "cable",
    level: "functional",
    supply: "Passive, 5 A and 12 V DC per Cliff",
    limitations: "Cliff DC13B issue 4, bottom view. Lug 1 center, lug 3 sleeve. Lug 2 connects to 3 with the plug removed. Set plug state explicitly. Unknown leaves lug 2 isolated. Plug 5.5 × 2.5 mm.",
  },
  caption: "DC panel socket 2.5 mm pin",
  overview,
  plumbing: true,
  artwork: {
    source: `[Farnell listing](${farnell}), [TME listing](${tme})`,
    detail: "Panel flange and three solder lugs. Functional placement, numbered per Cliff issue 4",
  },
  texts: {
    "Cliff FC681493 · DC panel socket 5.5 × 2.5 mm": ["Cliff FC681493 · панельное гнездо DC 5,5 × 2,5 мм", "Cliff FC681493 · DC-Einbaubuchse 5,5 × 2,5 mm", "Cliff FC681493 · toma DC de panel 5,5 × 2,5 mm"],
    "Takes 5.5 × 2.5 mm plugs only, not the 5.5 × 2.1 mm plugs of the lamps. Find center, sleeve and switch lugs with a meter before soldering.": ["Подходит только для штекеров 5,5 × 2,5 мм, не для штекеров 5,5 × 2,1 мм ламп. Перед пайкой найдите мультиметром выводы центра, гильзы и переключателя.", "Nimmt nur 5,5 × 2,5-mm-Stecker, nicht die 5,5 × 2,1-mm-Stecker der Lampen. Vor dem Löten Mitte, Hülse und Schaltkontakt mit dem Messgerät finden.", "Solo admite conectores de 5,5 × 2,5 mm, no los de 5,5 × 2,1 mm de las lámparas. Antes de soldar localiza con el multímetro centro, manguito e interruptor."],
    "5.5 × 2.5 mm barrel jack": ["Гнездо 5,5 × 2,5 мм", "Hohlbuchse 5,5 × 2,5 mm", "Toma cilíndrica 5,5 × 2,5 mm"],
    "Solder lug · switch contact": ["Вывод под пайку · контакт переключателя", "Lötfahne · Schaltkontakt", "Terminal de soldar · contacto del interruptor"],
    "Schematic panel socket. Check FC681493 lug orientation": ["Проверьте выводы FC681493", "Anschlüsse des FC681493 prüfen", "Comprueba los terminales del FC681493"],
    "Passive, 5 A and 12 V DC per Cliff": ["Пассивный, 5 А и 12 В DC по данным Cliff", "Passiv, 5 A und 12 V DC laut Cliff", "Pasivo, 5 A y 12 V DC según Cliff"],
    "DC panel socket 2.5 mm pin": ["Панельное гнездо DC, штырь 2,5 мм", "DC-Einbaubuchse, 2,5-mm-Stift", "Toma DC de panel, pin de 2,5 mm"],
  },
});

export default {
  ...part,
  variant: d => d.variant?.plug === "Removed" ? {
    ...part.model,
    pins: part.model.pins.map(p => p.id === "sleeve" || p.id === "switch" ? { ...p, group: "closed" } : p),
  } : undefined,
} satisfies Part;
