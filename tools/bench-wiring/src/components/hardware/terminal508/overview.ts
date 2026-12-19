import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small green block with two screws. It leads two outside wires onto a soldered board and lets you take them off again.",
    "Небольшая колодка с двумя винтами. Она подводит к паяной плате два внешних провода, которые потом можно снять.",
    "Ein kleiner Block mit zwei Schrauben. Er führt zwei äußere Drähte auf eine gelötete Platine und lässt sie wieder lösen.",
    "Un bloque pequeño con dos tornillos. Lleva dos cables externos a una placa soldada y permite quitarlos después.",
  ],
  works: [
    "Two solder pins hold it on the board. Each screw clamps one wire and joins it to the pin of the same number.",
    "Два вывода удерживают клемму на плате. Каждый винт зажимает провод и соединяет его с выводом с тем же номером.",
    "Zwei Lötstifte halten sie auf der Platine. Jede Schraube klemmt einen Draht und verbindet ihn mit dem Stift gleicher Nummer.",
    "Dos pines la sujetan a la placa. Cada tornillo aprieta un cable y lo une al pin del mismo número.",
  ],
  uses: [
    "Supply input or sensor cable on a 2.54 mm board. The pins are exactly two holes apart.",
    "Вход питания или кабель датчика на плате с шагом 2,54 мм. Между выводами ровно два шага.",
    "Versorgungseingang oder Sensorkabel auf einer 2,54-mm-Platine. Die Stifte liegen genau zwei Löcher auseinander.",
    "Entrada de alimentación o cable de sensor en una placa de 2,54 mm. Los pines están exactamente a dos orificios.",
  ],
  care: [
    "Terminals with 5.00 mm or 3.50 mm look alike and do not fit. Label plus and minus, and pull on each wire after tightening.",
    "Клеммы с шагом 5,00 и 3,50 мм выглядят так же, но не подходят. Подпишите плюс и минус и потяните за каждый зажатый провод.",
    "Klemmen mit 5,00 oder 3,50 mm sehen gleich aus und passen nicht. Plus und Minus beschriften und nach dem Festziehen an jedem Draht ziehen.",
    "Los bornes de 5,00 o 3,50 mm se parecen y no encajan. Marca positivo y negativo y tira de cada cable tras apretarlo.",
  ],
};
