import { barrel, definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// The size this part has to match, read for the plug of the Cosmorrow supply.
const target = from("https://www.secretjardin.com/technical-data/");

export default definePart({
  type: "dcPlugScrew",
  open: [
    "No product is selected. Size and ratings depend on the part you buy.",
  ],
  name: "DC male to screw terminal",
  note: "Generic part. The print + and - on a real adapter assumes a polarity. Measure which screw goes to the center.",
  grid: [284, 88],
  terminals: [
    ["plug", 270, 44, "port", "5.5 × 2.1 mm barrel plug", barrel("5.5x2.1", "plug", "center", "sleeve")],
    ["center", 14, 28, "screw", "Screw terminal · plug center"],
    ["sleeve", 14, 60, "screw", "Screw terminal · plug sleeve"],
  ],
  size: { mm: [45, 14], source: "estimated", ref: "Typical part, the purchased model is not selected yet. The Cosmorrow plug is 5.5 × 2.1 mm and 10 mm long" },
  ports: [{ name: "Barrel plug", pins: ["plug"], kind: target("5.5x2.1"), gender: target("plug") }],
  about: {
    manufacturer: "Generic",
    model: "5.5 × 2.1 mm DC plug to screw terminal, not selected",
    category: "cable",
    level: "physical",
    supply: "Passive, rating of the actual part",
    limitations: "Two separate conductors, center and sleeve. No current rating is assumed. Buy it for a 2.1 mm center pin and a 10 mm long plug. Purchased model still open.",
  },
  caption: "DC plug to two screws",
  overview,
  plumbing: true,
  texts: {
    "DC male to screw terminal": ["Штекер DC с винтовыми клеммами", "DC-Stecker auf Schraubklemme", "Conector DC a bornes de tornillo"],
    "DC plug to two screws": ["Штекер DC на два винта", "DC-Stecker auf zwei Schrauben", "Conector DC a dos tornillos"],
    "Generic part. The print + and - on a real adapter assumes a polarity. Measure which screw goes to the center.": ["Обобщённая деталь. Знаки + и - на реальном переходнике предполагают полярность. Прозвоните, какой винт идёт к центру.", "Allgemeines Teil. Der Aufdruck + und - am echten Adapter setzt eine Polarität voraus. Messen, welche Schraube zum Innenkontakt führt.", "Pieza genérica. Las marcas + y - del adaptador real suponen una polaridad. Mide qué tornillo va al centro."],
    "Screw terminal · plug center": ["Винтовая клемма · центр штекера", "Schraubklemme · Innenkontakt", "Borne · centro del conector"],
    "Screw terminal · plug sleeve": ["Винтовая клемма · внешний контакт штекера", "Schraubklemme · Außenkontakt", "Borne · contacto exterior del conector"],
  },
});
