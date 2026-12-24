import { barrel, definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const farnell = "https://uk.farnell.com/cliff-electronic-components/fc681493/socket-panel-dc-power-2-5mm/dp/2285055";
const tme = "https://www.tme.eu/html/EN/connector-dc-supply-socket-manufacturer-cliff/ramka_8469_EN_pelny.html";

export default definePart({
  type: "dcPanelJack25",
  mpn: ["FC681493"],
  open: [
    "Farnell gives the 2.5 mm pin. The 5.5 mm outer size is the usual one for it and matches the order text. Check with a plug.",
    "Which solder lug is the center, the sleeve and the switch is not documented. Find it with a meter and a plug inserted.",
    "Farnell lists a panel socket with solder lugs, another distributor a socket for a board.",
  ],
  name: "Cliff FC681493 · DC panel socket 5.5 × 2.5 mm",
  url: farnell,
  note: "Takes 5.5 × 2.5 mm plugs only, not the 5.5 × 2.1 mm plugs of the lamps. Find center, sleeve and switch lugs with a meter before soldering.",
  grid: [176, 76],
  terminals: [
    ["jack", 12, 38, "port", "5.5 × 2.5 mm barrel jack", barrel("5.5x2.5", "jack", "center", "sleeve")],
    ["center", 162, 14, "lead", "Solder lug · socket center"],
    ["sleeve", 162, 38, "lead", "Solder lug · sleeve"],
    ["switch", 162, 62, "lead", "Solder lug · switch contact"],
  ],
  size: { mm: [28, 12], source: "estimated", ref: "Typical panel socket. No drawing of FC681493 was found" },
  ports: [{ name: "Barrel jack", pins: ["jack"], kind: from(farnell)("5.5x2.5"), gender: from(farnell)("jack"), maxAmps: from(farnell)(5), maxVolts: from(tme)(12) }],
  about: {
    manufacturer: "Cliff Electronic Components",
    model: "FC681493",
    category: "cable",
    level: "functional",
    supply: "Passive, 5 A and 12 V DC by the distributors",
    limitations: "Panel socket for a 2.5 mm center pin with a switch contact, DC-13B series. Center and sleeve are separate conductors, the switch lug is drawn apart because its connection is not documented. A 5.5 × 2.1 mm plug does not fit reliably.",
  },
  caption: "DC panel socket 2.5 mm pin",
  overview,
  plumbing: true,
  artwork: {
    source: `[Farnell listing](${farnell}), [TME listing](${tme})`,
    detail: "Round panel socket with nut and three solder lugs. Typical outline, not a drawing of this part",
  },
  texts: {
    "Cliff FC681493 · DC panel socket 5.5 × 2.5 mm": ["Cliff FC681493 · панельное гнездо DC 5,5 × 2,5 мм", "Cliff FC681493 · DC-Einbaubuchse 5,5 × 2,5 mm", "Cliff FC681493 · toma DC de panel 5,5 × 2,5 mm"],
    "Takes 5.5 × 2.5 mm plugs only, not the 5.5 × 2.1 mm plugs of the lamps. Find center, sleeve and switch lugs with a meter before soldering.": ["Подходит только для штекеров 5,5 × 2,5 мм, не для штекеров 5,5 × 2,1 мм ламп. Перед пайкой найдите мультиметром выводы центра, гильзы и переключателя.", "Nimmt nur 5,5 × 2,5-mm-Stecker, nicht die 5,5 × 2,1-mm-Stecker der Lampen. Vor dem Löten Mitte, Hülse und Schaltkontakt mit dem Messgerät finden.", "Solo admite conectores de 5,5 × 2,5 mm, no los de 5,5 × 2,1 mm de las lámparas. Antes de soldar localiza con el multímetro centro, manguito e interruptor."],
    "5.5 × 2.5 mm barrel jack": ["Гнездо 5,5 × 2,5 мм", "Hohlbuchse 5,5 × 2,5 mm", "Toma cilíndrica 5,5 × 2,5 mm"],
    "Solder lug · switch contact": ["Вывод под пайку · контакт переключателя", "Lötfahne · Schaltkontakt", "Terminal de soldar · contacto del interruptor"],
    "Typical panel socket. No drawing of FC681493 was found": ["Типовое панельное гнездо. Чертёж FC681493 не найден", "Typische Einbaubuchse. Keine Zeichnung von FC681493 gefunden", "Toma de panel típica. No se encontró un plano de FC681493"],
    "Passive, 5 A and 12 V DC by the distributors": ["Пассивный, 5 А и 12 В DC по данным дистрибьюторов", "Passiv, 5 A und 12 V DC laut Händlern", "Pasivo, 5 A y 12 V DC según los distribuidores"],
    "DC panel socket 2.5 mm pin": ["Панельное гнездо DC, штырь 2,5 мм", "DC-Einbaubuchse, 2,5-mm-Stift", "Toma DC de panel, pin de 2,5 mm"],
  },
});
