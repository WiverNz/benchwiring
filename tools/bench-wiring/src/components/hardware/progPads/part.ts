import { definePcbPart } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "progPads",
  name: "Programming pads",
  area: [15.7, 3.4],
  body: [0.3, 0.3, 15.1, 2.8],
  // Names from the view of the module, so TX goes to the TXD pad.
  pads: [
    ["3V3", 1.5, 1.7, "Test pad · 3.3 V"],
    ["GND", 4.04, 1.7, "Test pad · ground"],
    ["TX", 6.58, 1.7, "Test pad · module TXD"],
    ["RX", 9.12, 1.7, "Test pad · module RXD"],
    ["EN", 11.66, 1.7, "Test pad · EN"],
    ["BOOT", 14.2, 1.7, "Test pad · IO9"],
  ],
  ref: "Six pads at 2.54 mm, own proposal without a standard",
  about: {
    manufacturer: "Custom",
    model: "Six test pads for programming",
    category: "production",
    level: "functional",
    supply: "From the programming adapter or the board",
    limitations: "Copper areas without a part. Order and spacing must match your adapter or test fixture. Use one supply at a time.",
  },
  caption: "UART and boot access for a fixture",
  overview,
  prefix: "TP",
  idle: true,
  ruled: true,
  texts: {
    "Programming pads": ["Площадки для прошивки", "Programmierpads", "Pads de programación"],
    "UART and boot access for a fixture": ["UART и загрузка для стенда", "UART und Boot für einen Prüfadapter", "UART y arranque para un útil"],
    "Test pad · 3.3 V": ["Контактная площадка · 3,3 В", "Testpad · 3,3 V", "Pad de prueba · 3,3 V"],
    "Test pad · ground": ["Контактная площадка · земля", "Testpad · Masse", "Pad de prueba · masa"],
    "Test pad · module TXD": ["Контактная площадка · TXD модуля", "Testpad · TXD des Moduls", "Pad de prueba · TXD del módulo"],
    "Test pad · module RXD": ["Контактная площадка · RXD модуля", "Testpad · RXD des Moduls", "Pad de prueba · RXD del módulo"],
    "Test pad · EN": ["Контактная площадка · EN", "Testpad · EN", "Pad de prueba · EN"],
    "Test pad · IO9": ["Контактная площадка · IO9", "Testpad · IO9", "Pad de prueba · IO9"],
  },
});
