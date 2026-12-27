import { definePart, type Choice, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// Any USB power bank, seen from above, ports on the right edge. One library
// entry for all models: the common layout of two USB-C ports and one USB-A
// port. A bank with fewer ports simply leaves one empty. Each port is drawn as
// a 5 V source with its return, like a USB host cable. The cable to the load
// is a wire from the port to the USB port of the load. No higher USB Power
// Delivery voltage is modeled.
//
// What a person reads on the label or in the manual of the unit they own goes
// into the device's variant. Every field starts unknown and nothing is
// assumed: a bank of 10 000 mAh at 3.7 V is 37 Wh, but only the label says
// which cell voltage the maker counted.
const outlet = { volts: 5, source: true } as const;
const watts = { min: 1, max: 240, unit: "W" };
const choices: Choice[] = [
  { key: "capacity", label: "Capacity", number: { min: 100, max: 100000, step: 1, unit: "mAh" }, absent: "Not recorded" },
  { key: "cellVolts", label: "Rated cell voltage", values: [3.6, 3.7, 3.85], labels: ["3.6 V", "3.7 V", "3.85 V"], optional: true, absent: "Not recorded" },
  { key: "energy", label: "Energy", number: { min: 0.1, max: 500, unit: "Wh" }, absent: "Not recorded" },
  { key: "portWatts", label: "Most power on one port", number: watts, absent: "Not recorded" },
  { key: "totalWatts", label: "Most power on all ports together", number: watts, absent: "Not recorded" },
  { key: "inputWatts", label: "Most charging input power", number: watts, absent: "Not recorded" },
  { key: "cutoffMilliamps", label: "Switches off below", number: { min: 0, max: 1000, unit: "mA" }, absent: "Not measured" },
  { key: "passThrough", label: "Charging while in use", values: ["documented", "unsupported"], labels: ["Documented by the maker", "Not supported by the maker"], optional: true, absent: "Not documented" },
];
const terminals: Terminal[] = [
  ["C1", 634, 150, "port", "USB-C port 1 · 5 V output, often also the charging input", { ...outlet, usb: { form: "USB-C", end: "port" } }],
  ["C2", 634, 220, "port", "USB-C port 2 · 5 V output, often also the charging input", { ...outlet, usb: { form: "USB-C", end: "port" } }],
  ["A", 634, 300, "port", "USB-A port · 5 V output", { ...outlet, usb: { form: "USB-A", end: "port" } }],
];

export default definePart({
  type: "powerBank",
  name: "USB power bank",
  note: "Generic power bank. Record the model, capacity and energy from its label. Many banks switch off at a low load, so a sleeping board may lose power.",
  grid: [648, 420],
  terminals,
  size: { mm: [100, 65], source: "estimated", ref: "Typical 10 000 mAh bank, no specific model", at: [0, 5, 630, 410] },
  about: {
    manufacturer: "Generic",
    model: "USB power bank",
    category: "power",
    level: "partial",
    supply: "USB 5 V per port",
    limitations: "Any model, drawn with two USB-C ports and one USB-A port. Each port is a 5 V source; draw the cable as a wire from the port to the USB port of the load. Capacity, energy, power limits, low-load cutoff and charging while in use are recorded per unit from its label, manual or a measurement, but no check uses them yet. USB Power Delivery voltages are not modeled. Never feed a port from another supply.",
  },
  caption: "USB power bank",
  overview,
  prefix: "bank",
  roles: { C1: "USB-C 1", C2: "USB-C 2", A: "USB-A" },
  feed: true,
  choices,
  open: [
    "Each bank has its own port layout, current limits and low-load cutoff. Check them on its label and in its manual.",
  ],
  texts: {
    "USB power bank": ["Повербанк USB", "USB-Powerbank", "Batería externa USB"],
    "Generic power bank. Record the model, capacity and energy from its label. Many banks switch off at a low load, so a sleeping board may lose power.": [
      "Обобщённый повербанк. Запишите модель, ёмкость и энергию с его этикетки. Многие повербанки отключаются при малой нагрузке, и спящая плата может остаться без питания.",
      "Allgemeine Powerbank. Modell, Kapazität und Energie vom Etikett notieren. Viele Powerbanks schalten bei kleiner Last ab, eine schlafende Platine kann dann ohne Strom bleiben.",
      "Batería externa genérica. Anota el modelo, la capacidad y la energía de su etiqueta. Muchas se apagan con poca carga, así que una placa en reposo puede quedarse sin alimentación.",
    ],
    "USB-C port 1 · 5 V output, often also the charging input": ["Порт USB-C 1 · выход 5 В, часто также вход зарядки", "USB-C-Buchse 1 · 5-V-Ausgang, oft auch Ladeeingang", "Puerto USB-C 1 · salida de 5 V, a menudo también entrada de carga"],
    "USB-C port 2 · 5 V output, often also the charging input": ["Порт USB-C 2 · выход 5 В, часто также вход зарядки", "USB-C-Buchse 2 · 5-V-Ausgang, oft auch Ladeeingang", "Puerto USB-C 2 · salida de 5 V, a menudo también entrada de carga"],
    "USB-A port · 5 V output": ["Порт USB-A · выход 5 В", "USB-A-Buchse · 5-V-Ausgang", "Puerto USB-A · salida de 5 V"],
    "Typical 10 000 mAh bank, no specific model": ["Типичный повербанк на 10 000 мА·ч, без конкретной модели", "Typische 10 000-mAh-Powerbank, kein bestimmtes Modell", "Batería típica de 10 000 mAh, sin modelo concreto"],
    "USB 5 V per port": ["USB 5 В на каждом порту", "USB 5 V je Buchse", "USB 5 V por puerto"],
    "Any model, drawn with two USB-C ports and one USB-A port. Each port is a 5 V source; draw the cable as a wire from the port to the USB port of the load. Capacity, energy, power limits, low-load cutoff and charging while in use are recorded per unit from its label, manual or a measurement, but no check uses them yet. USB Power Delivery voltages are not modeled. Never feed a port from another supply.": [
      "Любая модель, нарисована с двумя портами USB-C и одним USB-A. Каждый порт - источник 5 В; кабель рисуйте проводом от порта к USB-порту нагрузки. Ёмкость, энергия, пределы мощности, порог отключения при малой нагрузке и зарядка во время работы записываются для каждого экземпляра по этикетке, инструкции или измерению, но пока ни одна проверка их не использует. Напряжения USB Power Delivery не моделируются. Не подавайте на порт питание от другого источника.",
      "Jedes Modell, gezeichnet mit zwei USB-C-Buchsen und einer USB-A-Buchse. Jede Buchse ist eine 5-V-Quelle; das Kabel als Draht von der Buchse zur USB-Buchse der Last zeichnen. Kapazität, Energie, Leistungsgrenzen, Abschaltschwelle bei kleiner Last und Laden während des Betriebs werden je Gerät nach Etikett, Anleitung oder Messung erfasst, aber noch keine Prüfung nutzt sie. USB-Power-Delivery-Spannungen sind nicht modelliert. Eine Buchse nie aus einer anderen Quelle speisen.",
      "Cualquier modelo, dibujado con dos puertos USB-C y uno USB-A. Cada puerto es una fuente de 5 V; dibuja el cable como un hilo del puerto al puerto USB de la carga. La capacidad, la energía, los límites de potencia, el umbral de apagado con poca carga y la carga durante el uso se registran por unidad según su etiqueta, su manual o una medición, pero ninguna comprobación los usa todavía. No se modelan las tensiones USB Power Delivery. No alimentes nunca un puerto desde otra fuente.",
    ],
    "Capacity": ["Ёмкость", "Kapazität", "Capacidad"],
    "Rated cell voltage": ["Номинальное напряжение элемента", "Nennspannung der Zelle", "Tensión nominal de la celda"],
    "Energy": ["Энергия", "Energie", "Energía"],
    "Most power on one port": ["Наибольшая мощность на одном порту", "Höchste Leistung an einer Buchse", "Potencia máxima en un puerto"],
    "Most power on all ports together": ["Наибольшая мощность на всех портах вместе", "Höchste Leistung an allen Buchsen zusammen", "Potencia máxima en todos los puertos juntos"],
    "Most charging input power": ["Наибольшая мощность зарядки", "Höchste Ladeleistung", "Potencia máxima de carga"],
    "Switches off below": ["Отключается ниже", "Schaltet ab unter", "Se apaga por debajo de"],
    "Charging while in use": ["Зарядка во время работы", "Laden während des Betriebs", "Carga durante el uso"],
    "Documented by the maker": ["Указана производителем", "Vom Hersteller angegeben", "Indicada por el fabricante"],
    "Not supported by the maker": ["Не поддерживается по данным производителя", "Laut Hersteller nicht unterstützt", "No admitida según el fabricante"],
    "Not documented": ["Не указано", "Nicht angegeben", "No indicado"],
  },
});
