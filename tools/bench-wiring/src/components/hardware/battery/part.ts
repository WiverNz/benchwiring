import { definePart, ret, type Model, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// One cylindrical 1.5 V cell lying down, + on the right. One library entry;
// the size is a variant. Outlines are the IEC 60086 maximum: LR6 (AA)
// 50.5 × 14.5 mm, LR03 (AAA) 44.5 × 10.5 mm. The contacts are the flat -
// end and the + button.
export const sizes = { AA: [50.5, 14.5], AAA: [44.5, 10.5] } as const;
const margin = 10;
function outline(size: keyof typeof sizes) {
  const [length, diameter] = sizes[size];
  const w = Math.round(length * 6.3), h = Math.round(diameter * 6.3);
  const y = margin / 2 + h / 2;
  const terminals: Terminal[] = [
    ["+", w + margin - 4, y, "pad", "Positive button", { volts: 1.5, domain: "battery", source: true }],
    ["-", margin + 4, y, "pad", "Negative end", ret("battery")],
  ];
  return {
    grid: [w + 2 * margin, h + margin] as [number, number],
    terminals,
    size: { mm: [length, diameter] as [number, number], source: "estimated" as const, ref: "IEC 60086 maximum outline, no specific brand", at: [margin, margin / 2, w, h] as [number, number, number, number] },
  };
}
const common = {
  name: "Battery cell",
  note: "Measure the cell before use. Alkaline reads about 1.5 V when new, NiMH about 1.2 V.",
  about: {
    manufacturer: "Generic",
    model: "AA or AAA cell",
    category: "power",
    level: "partial" as const,
    supply: "1.5 V nominal alkaline, 1.2 V NiMH",
    limitations: "One cell, no holder. Voltage falls with use and load; a used alkaline cell can read 1.2 V or less. Never short the ends.",
  },
  caption: "Battery cell",
  overview,
};
// The AAA model, same contacts.
const aaa: Model = definePart({ type: "battery", ...common, ...outline("AAA") }).model;
export default definePart({
  type: "battery",
  ...common,
  ...outline("AA"),
  feed: true,
  // Reference designator of a battery.
  prefix: "BT",
  // Absent size draws AA.
  choices: [{ key: "size", label: "Size", values: ["AA", "AAA"], absent: "AA" }],
  variant: (d) => (d.variant?.size === "AAA" ? aaa : undefined),
  texts: {
    "Battery cell": ["Батарейка", "Batteriezelle", "Pila"],
    "AA or AAA cell": ["Элемент AA или AAA", "AA- oder AAA-Zelle", "Pila AA o AAA"],
    "Size": ["Типоразмер", "Größe", "Tamaño"],
    "Measure the cell before use. Alkaline reads about 1.5 V when new, NiMH about 1.2 V.": [
      "Измерьте элемент перед использованием. Новый щелочной показывает около 1,5 В, NiMH около 1,2 В.",
      "Zelle vor Gebrauch messen. Neue Alkaline zeigt etwa 1,5 V, NiMH etwa 1,2 V.",
      "Mide la pila antes de usarla. Una alcalina nueva marca unos 1,5 V, una NiMH unos 1,2 V.",
    ],
    "Positive button": ["Плюсовой выступ", "Pluspol (Knopf)", "Polo positivo (botón)"],
    "Negative end": ["Минусовой торец", "Minuspol (flache Seite)", "Polo negativo (extremo plano)"],
    "1.5 V nominal alkaline, 1.2 V NiMH": ["1,5 В номинал щелочной, 1,2 В NiMH", "1,5 V nominal Alkaline, 1,2 V NiMH", "1,5 V nominal alcalina, 1,2 V NiMH"],
    "One cell, no holder. Voltage falls with use and load; a used alkaline cell can read 1.2 V or less. Never short the ends.": [
      "Один элемент без держателя. Напряжение падает с расходом и под нагрузкой; использованный щелочной элемент может показывать 1,2 В и меньше. Не замыкайте торцы.",
      "Eine Zelle ohne Halter. Die Spannung sinkt mit Gebrauch und Last; eine gebrauchte Alkaline kann 1,2 V oder weniger zeigen. Pole nie kurzschließen.",
      "Una pila sin portapilas. La tensión baja con el uso y la carga; una alcalina usada puede marcar 1,2 V o menos. No cortocircuites los polos.",
    ],
    "IEC 60086 maximum outline, no specific brand": ["Максимальные размеры по IEC 60086, без конкретной марки", "Maximalmaße nach IEC 60086, keine bestimmte Marke", "Medidas máximas según IEC 60086, sin marca concreta"],
  },
});
