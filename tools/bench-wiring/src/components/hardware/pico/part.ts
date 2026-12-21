import { definePart, ret } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "pico",
  mpn: ["PP907"],
  open: [
    "PP907 is the kit with probes. Without probes it is the PicoScope 2205A-D2, PP966. Check which one you have.",
  ],
  name: "PicoScope 2205A",
  url: "https://www.picotech.com/oscilloscope/2000/picoscope-2205a",
  note: "Verify common PC ground. Logical ports only.",
  grid: [330, 226],
  k: 2.71,
  terminals: [
    ["A", 76, 196, "port", "Analog input"],
    ["B", 165, 196, "port", "Analog input"],
    ["AWG", 254, 196, "port", "Generator"],
    ["USB", 165, 12, "port", "Host"],
    ["GND", 104, 208, "port", "BNC shells", ret("pc")],
  ],
  size: { mm: [142, 92], source: "verified", ref: "PicoScope 2200A guide, including connectors" },
  about: {
    manufacturer: "Pico Technology",
    model: "PicoScope 2205A",
    category: "measurement",
    level: "physical",
    supply: "USB host",
    limitations: "Backup. Two inputs and AWG. Treat shells as common PC ground. No MSO, instrument controls or live capture.",
  },
  caption: "USB oscilloscope",
  overview,
  instrument: true,
  artwork: {
    source: "[PicoScope 2200A guide, page 11](https://res.cloudinary.com/iwh/image/upload/q_auto,g_center/assets/1/26/PicoScope_2200A_Series_Oscilloscope_Users_Guide.pdf)",
    detail: "Front A, B and AWG BNCs, LED and rear USB",
  },
  texts: {
    "Verify common PC ground. Logical ports only.": ["Проверьте общую землю с ПК. Показаны только логические порты.", "Gemeinsame PC-Masse prüfen. Nur logische Anschlüsse.", "Verifica la masa común con el PC. Solo puertos lógicos."],
    "USB oscilloscope": ["USB-осциллограф", "USB-Oszilloskop", "Osciloscopio USB"],
    "Analog input": ["Аналоговый вход", "Analogeingang", "Entrada analógica"],
    "Generator": ["Генератор", "Generator", "Generador"],
    "BNC shells": ["Корпуса BNC", "BNC-Schirme", "Blindajes BNC"],
  },
});
