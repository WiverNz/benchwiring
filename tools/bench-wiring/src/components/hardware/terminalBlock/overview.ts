import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A strip of screw terminals that joins wires in pairs. It makes a firm connection that can be opened again.",
    "Колодка с винтовыми клеммами, которая попарно соединяет провода. Соединение прочное, и его можно снова разобрать.",
    "Eine Leiste mit Schraubklemmen, die Drähte paarweise verbindet. Die Verbindung hält fest und lässt sich wieder lösen.",
    "Una regleta de bornes que une cables por parejas. La unión es firme y se puede volver a abrir.",
  ],
  works: [
    "Each of the four ways joins only its own two sides. Push in a stripped wire and tighten the screw.",
    "Каждая из четырёх линий соединяет только свои две стороны. Вставьте зачищенный провод и затяните винт.",
    "Jeder der vier Wege verbindet nur seine beiden Seiten. Abisolierten Draht einschieben und Schraube anziehen.",
    "Cada una de las cuatro vías une solo sus dos lados. Introduce un cable pelado y aprieta el tornillo.",
  ],
  uses: [
    "Extending a sensor cable, connecting a supply to several devices in an orderly way.",
    "Удлинение кабеля датчика, аккуратное подключение питания к нескольким устройствам.",
    "Ein Sensorkabel verlängern, eine Versorgung geordnet auf mehrere Geräte führen.",
    "Alargar el cable de un sensor o repartir una alimentación de forma ordenada.",
  ],
  care: [
    "Neighboring ways are not connected. Check the wire size and current rating of your block, pull each wire gently, and wire it with the power off.",
    "Соседние линии между собой не соединены. Проверьте сечение и допустимый ток своей колодки, слегка потяните каждый провод и работайте без питания.",
    "Benachbarte Wege sind nicht verbunden. Querschnitt und Strombelastbarkeit des eigenen Blocks prüfen, an jedem Draht leicht ziehen und nur ohne Spannung verdrahten.",
    "Las vías vecinas no están unidas. Revisa la sección y la corriente de tu regleta, tira suavemente de cada cable y trabaja sin alimentación.",
  ],
};
