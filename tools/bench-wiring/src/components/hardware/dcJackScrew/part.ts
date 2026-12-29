import { barrel, definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const ada368 = from("https://www.adafruit.com/product/368");
const jackSize = from("https://thepihut.com/collections/adafruit-breakout-boards/products/female-dc-power-adapter-2-1mm-jack-to-screw-terminal-block");

export default definePart({
  type: "dcJackScrew",
  mpn: ["65421"],
  similar: [{ manufacturer: "Adafruit", mpn: "368", source: "https://www.adafruit.com/product/368" }],
  open: [
    "The printed + and - are right only for a center-positive supply.",
  ],
  name: "Delock 65421 DC female to screw terminal",
  url: "https://cdn-reichelt.de/documents/datenblatt/C160/DS_DELOCK65421.pdf",
  note: "Markings assume a center-positive plug. Measure polarity at the screws before connecting a load.",
  grid: [240, 88],
  terminals: [
    ["jack", 10, 44, "port", "5.5 × 2.1 mm barrel jack", barrel("5.5x2.1", "jack")],
    ["+", 228, 28, "screw", "Screw terminal + · jack center"],
    ["-", 228, 60, "screw", "Screw terminal − · jack sleeve"],
  ],
  size: { mm: [38, 14], source: "estimated", ref: "Measured from the Adafruit 368 photo with a US quarter" },
  ports: [{ name: "Barrel jack", pins: ["jack"], kind: jackSize("5.5x2.1"), gender: ada368("jack"), polarity: ada368("center-positive") }],
  about: {
    manufacturer: "Delock",
    model: "65421",
    category: "cable",
    level: "physical",
    supply: "Passive, rating of the actual part",
    limitations: "Two conductors, 5 mm terminal pitch. Verify fit and current rating before use. Verify polarity at the screws. Not for 2.5 mm center pins.",
  },
  caption: "DC barrel jack adapter",
  overview,
  plumbing: true,
  artwork: {
    source: "[Adafruit 368](https://www.adafruit.com/product/368)",
    detail: "Female jack, ribbed body, two green screw terminals",
  },
  texts: {
    "Delock 65421 DC female to screw terminal": ["Delock 65421 Гнездо DC с винтовыми клеммами", "Delock 65421 DC-Buchse auf Schraubklemme", "Delock 65421 Toma DC a bornes de tornillo"],
    "Markings assume a center-positive plug. Measure polarity at the screws before connecting a load.": ["Маркировка рассчитана на плюс в центре штекера. Измерьте полярность на винтах до подключения нагрузки.", "Die Beschriftung setzt Plus am Innenkontakt voraus. Polarität an den Schrauben messen, bevor eine Last angeschlossen wird.", "Las marcas suponen positivo en el centro. Mide la polaridad en los tornillos antes de conectar una carga."],
    "DC barrel jack adapter": ["Переходник с гнезда DC", "DC-Buchsenadapter", "Adaptador de toma DC"],
    "5.5 × 2.1 mm barrel jack": ["Гнездо 5,5 × 2,1 мм", "Hohlbuchse 5,5 × 2,1 mm", "Toma cilíndrica 5,5 × 2,1 mm"],
    "Screw terminal + · jack center": ["Винтовая клемма + · центр гнезда", "Schraubklemme + · Innenkontakt", "Borne + · centro de la toma"],
    "Screw terminal − · jack sleeve": ["Винтовая клемма − · внешний контакт гнезда", "Schraubklemme − · Außenkontakt", "Borne − · contacto exterior"],
    "Barrel jack": ["Гнездо питания", "Hohlbuchse", "Conector hembra cilíndrico"],
  },
});
