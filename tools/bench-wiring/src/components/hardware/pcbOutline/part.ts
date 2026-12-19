import { definePart, type Model } from "../shared/contract.ts";
import { mm } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

const initial: [number, number] = [60, 40];
const part = definePart({
  type: "pcbOutline",
  name: "Custom PCB outline",
  note: "Outline for planning. Connections on it are not routed traces.",
  box: [mm(initial[0]), mm(initial[1])],
  pins: [],
  size: { mm: initial, source: "pcb", ref: "Entered outline" },
  about: {
    manufacturer: "Custom",
    model: "PCB outline",
    category: "production",
    level: "mechanical",
    supply: "None",
    limitations: "Rectangle for arranging production parts. No layers, traces, holes or design rules. Make the real board in PCB software.",
  },
  caption: "Board outline for production parts",
  overview,
  prefix: "PCB",
  outline: { initial, min: 10, max: 300 },
  variant: (d) => (d.outline ? sized(d.outline) : undefined),
  artwork: { source: "Rectangle from the entered size", detail: "Outline and a 5 mm grid. Nothing else is claimed" },
  texts: {
    "Custom PCB outline": ["Контур своей платы", "Umriss der eigenen Platine", "Contorno de placa propia"],
    "Outline for planning. Connections on it are not routed traces.": ["Контур для планирования. Соединения на нём - не разведённые дорожки.", "Umriss zur Planung. Verbindungen darauf sind keine verlegten Leiterbahnen.", "Contorno para planificar. Las conexiones sobre él no son pistas trazadas."],
    "Board outline for production parts": ["Контур платы для серийных деталей", "Platinenumriss für Serienteile", "Contorno para componentes de producción"],
  },
});
export default part;

// One model per size, because layout and drawing ask for it very often.
const sizes = new Map<string, Model>();
function sized([w, h]: [number, number]): Model {
  const key = w + "x" + h;
  if (!sizes.has(key)) {
    if (sizes.size > 200) sizes.clear();
    sizes.set(key, {
      ...part.model,
      w: mm(w),
      h: mm(h),
      size: { ...part.model.size!, mm: [w, h], at: [0, 0, mm(w), mm(h)] },
    });
  }
  return sizes.get(key)!;
}
