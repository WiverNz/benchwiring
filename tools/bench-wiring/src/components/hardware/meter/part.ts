import { definePart, pin } from "../shared/contract.ts";
import { help } from "./help.ts";
import { panel } from "./panel.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "meter",
  mpn: ["P 4390"],
  name: "PeakTech P4390",
  url: "https://media.pt-cdn.de/production/public/media/2d/35/cc/1631104109/PeakTech_4390_09-2021_DE-EN.pdf",
  box: [216, 344],
  // Positions come from the front panel.
  pins: [
    pin("10A", 0, 0, "10 A input"),
    pin("mA", 0, 0, "µA / mA input"),
    pin("COM", 0, 0, "Black lead"),
    pin("VΩ", 0, 0, "Red · voltage / Ω / continuity"),
  ],
  panel,
  help,
  instrument: true,
  size: { mm: [90, 187], source: "compact", ref: "Reduced by design" },
  about: {
    manufacturer: "PeakTech",
    model: "P 4390",
    category: "measurement",
    level: "physical",
    supply: "Battery",
    limitations: "Use COM and the mode-specific socket. No powered resistance tests.",
  },
  caption: "Digital multimeter",
  overview,
  texts: {
    "Digital multimeter": ["Цифровой мультиметр", "Digitalmultimeter", "Multímetro digital"],
    "10 A input": ["Вход 10 A", "10 A Eingang", "Entrada de 10 A"],
    "µA / mA input": ["Вход µA / mA", "µA / mA Eingang", "Entrada µA / mA"],
    "Black lead": ["Чёрный провод", "Schwarze Messleitung", "Cable negro"],
    "Red · voltage / Ω / continuity": ["Красный · напряжение / Ω / прозвонка", "Rot · Spannung / Ω / Durchgang", "Rojo · tensión / Ω / continuidad"],
    "LCD · expected reading": ["Дисплей · ожидаемое показание", "LCD · erwarteter Wert", "LCD · lectura esperada"],
    "Hold / Light": ["Hold / Light · удержание / подсветка", "Hold / Light · halten / Licht", "Hold / Light · retención / luz"],
    "Hz / Duty": ["Hz / Duty · частота / заполнение", "Hz / Duty · Frequenz / Tastgrad", "Hz / Duty · frecuencia / ciclo útil"],
    "Rel / USB": ["Rel / USB · относительное измерение", "Rel / USB · Relativmessung", "Rel / USB · medida relativa"],
    "Max / Min": ["Max / Min · экстремумы", "Max / Min · Extremwerte", "Max / Min · extremos"],
    "Function selector": ["Переключатель режимов", "Funktionsschalter", "Selector de funciones"],
    "10A current input": ["Токовый вход 10A", "Stromeingang 10A", "Entrada de corriente 10A"],
    "µA / mA current input": ["Токовый вход µA / mA", "Stromeingang µA / mA", "Entrada de corriente µA / mA"],
    "COM · black lead": ["COM · чёрный провод", "COM · schwarze Messleitung", "COM · cable negro"],
    "VΩHz · red lead": ["VΩHz · красный провод", "VΩHz · rote Messleitung", "VΩHz · cable rojo"],
  },
});
