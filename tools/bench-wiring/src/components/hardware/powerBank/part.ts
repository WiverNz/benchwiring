import { definePart, type Terminal } from "../shared/contract.ts";
import { overview } from "./overview.ts";

// Any USB power bank, seen from above, ports on the right edge. One library
// entry for all models: the common layout of two USB-C ports and one USB-A
// port. A bank with fewer ports simply leaves one empty. Each port is drawn as
// a 5 V source with its return, like a USB host cable. The cable to the load
// is a wire from the port to the USB port of the load. No higher USB Power
// Delivery voltage, capacity or auto-off is modeled.
const outlet = { volts: 5, source: true } as const;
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
    limitations: "Any model, drawn with two USB-C ports and one USB-A port. Each port is a 5 V source; draw the cable as a wire from the port to the USB port of the load. Capacity, current limits, USB Power Delivery voltages, auto-off at low load and charging while in use are not modeled. Never feed a port from another supply.",
  },
  caption: "USB power bank",
  overview,
  prefix: "bank",
  roles: { C1: "USB-C 1", C2: "USB-C 2", A: "USB-A" },
  feed: true,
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
    "Any model, drawn with two USB-C ports and one USB-A port. Each port is a 5 V source; draw the cable as a wire from the port to the USB port of the load. Capacity, current limits, USB Power Delivery voltages, auto-off at low load and charging while in use are not modeled. Never feed a port from another supply.": [
      "Любая модель, нарисована с двумя портами USB-C и одним USB-A. Каждый порт - источник 5 В; кабель рисуйте проводом от порта к USB-порту нагрузки. Ёмкость, пределы тока, напряжения USB Power Delivery, автоотключение при малой нагрузке и зарядка во время работы не моделируются. Не подавайте на порт питание от другого источника.",
      "Jedes Modell, gezeichnet mit zwei USB-C-Buchsen und einer USB-A-Buchse. Jede Buchse ist eine 5-V-Quelle; das Kabel als Draht von der Buchse zur USB-Buchse der Last zeichnen. Kapazität, Stromgrenzen, USB-Power-Delivery-Spannungen, Abschaltung bei kleiner Last und Laden während des Betriebs sind nicht modelliert. Eine Buchse nie aus einer anderen Quelle speisen.",
      "Cualquier modelo, dibujado con dos puertos USB-C y uno USB-A. Cada puerto es una fuente de 5 V; dibuja el cable como un hilo del puerto al puerto USB de la carga. No se modelan la capacidad, los límites de corriente, las tensiones USB Power Delivery, el apagado con poca carga ni la carga durante el uso. No alimentes nunca un puerto desde otra fuente.",
    ],
  },
});
