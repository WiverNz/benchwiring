import { barrel, definePart, from, ret, type Part } from "../shared/contract.ts";
import { poled } from "../shared/barrel.ts";
import { overview } from "./overview.ts";

const data = "https://www.secretjardin.com/technical-data/";
const sheet = from(data);

const part: Part = definePart({
  type: "cop20fs",
  name: "Secret Jardin Cosmorrow COP20FS",
  url: "https://www.secretjardin.com/bulbs-power-supplies/",
  note: "The maker states no plug polarity. Measure it on the original supply before you connect anything else.",
  grid: [2962, 202],
  terminals: [
    ["jack", 14, 101, "port", "DC socket for a 5.5 × 2.1 mm plug", barrel("5.5x2.1", "jack", "center", "sleeve")],
    ["center", 62, 52, "port", "Center contact"],
    ["sleeve", 104, 52, "port", "Sleeve contact"],
  ],
  size: { mm: [470, 32], source: "verified", ref: "Secret Jardin datasheet COP of 2024-01-08: 47 × 3.2 × 1.6 cm, sold as 50 cm" },
  ports: [{ name: "Power socket", pins: ["jack"], kind: sheet("5.5x2.1"), gender: sheet("jack"), maxVolts: sheet(24) }],
  about: {
    manufacturer: "Secret Jardin",
    model: "COP20FS",
    category: "lighting",
    level: "partial",
    supply: "24 V DC, 20 W, 0.78 A",
    limitations: "EAN 5425030267455. Full spectrum, 2.85 µmol/J, 53 µmol/s, IP65, 0-40 °C. Dimming by switching the 24 V supply at 100 Hz to 3 kHz, never by more voltage or a constant-current driver. The socket size follows from the plug of the maker's supply. Neither the diagram nor a check shows brightness.",
  },
  caption: "24 V plant lamp, 20 W",
  prefix: "lamp",
  overview,
  polar: true,
  variant: (d) => poled(part, d.polarity, { signal: "24 V lamp input", range: [24, 24] }, { signal: "Return", ...ret("load") }),
  roles: { center: "Lamp center", sleeve: "Lamp sleeve" },
  artwork: {
    source: `[Technical data](${data}), datasheet COP of 2024-01-08, [product page](https://www.secretjardin.com/bulbs-power-supplies/)`,
    detail: "Amber end caps with one mounting hole each, power socket at one end, rows of white LEDs with single red ones. The number of LEDs is illustrative",
  },
  texts: {
    "The maker states no plug polarity. Measure it on the original supply before you connect anything else.": ["Производитель не указывает полярность штекера. Измерьте её на родном блоке питания, прежде чем подключать что-либо другое.", "Der Hersteller nennt keine Polarität. Erst am Originalnetzteil messen, dann etwas anderes anschließen.", "El fabricante no indica la polaridad. Mídela en la fuente original antes de conectar otra cosa."],
    "24 V plant lamp, 20 W": ["Лампа для растений 24 В, 20 Вт", "24-V-Pflanzenlampe, 20 W", "Lámpara para plantas de 24 V, 20 W"],
    "DC socket for a 5.5 × 2.1 mm plug": ["Гнездо для штекера 5,5 × 2,1 мм", "DC-Buchse für einen 5,5 × 2,1-mm-Stecker", "Toma para un conector de 5,5 × 2,1 mm"],
    "Power socket": ["Гнездо питания лампы", "Versorgungsbuchse", "Toma de alimentación"],
  },
});
export default part;
