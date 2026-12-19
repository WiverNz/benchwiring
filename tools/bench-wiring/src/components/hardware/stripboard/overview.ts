import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A board with straight copper strips on the back. Every hole of a row is joined until somebody cuts the strip.",
    "Плата с прямыми медными полосками снизу. Все отверстия ряда соединены, пока полоску не разрежут.",
    "Eine Platine mit geraden Kupferstreifen auf der Rückseite. Alle Löcher einer Reihe sind verbunden, bis jemand den Streifen trennt.",
    "Una placa con pistas rectas de cobre por detrás. Todos los orificios de una fila están unidos hasta que alguien corta la pista.",
  ],
  works: [
    "Parts go in from the plain side and are soldered below. Strips carry the nets in one direction, wires join them across. A knife or a drill bit parts a strip.",
    "Детали вставляют со стороны без меди и припаивают снизу. Полоски ведут цепи в одну сторону, а поперёк их соединяют проводами. Полоску разрезают ножом или сверлом.",
    "Teile kommen von der kupferfreien Seite und werden unten verlötet. Streifen führen die Netze in einer Richtung, Drähte verbinden sie quer. Ein Messer oder ein Bohrer trennt einen Streifen.",
    "Las piezas entran por el lado sin cobre y se sueldan por debajo. Las pistas llevan las redes en un sentido y los cables las unen en el otro. Un cúter o una broca corta la pista.",
  ],
  uses: [
    "Small permanent circuits with many contacts on the same nets.",
    "Небольшие постоянные схемы, где много контактов на одних цепях.",
    "Kleine dauerhafte Schaltungen mit vielen Anschlüssen an denselben Netzen.",
    "Circuitos permanentes pequeños con muchos contactos en las mismas redes.",
  ],
  care: [
    "A part along one strip is shorted until the strip is cut between its leads. Measure every cut with the power off, thin burrs of copper still conduct. Not for pump current.",
    "Деталь вдоль полоски замкнута, пока полоску между её выводами не разрежут. Проверьте каждый разрез без питания: тонкая стружка меди всё ещё проводит. Не для тока насоса.",
    "Ein Teil längs eines Streifens ist kurzgeschlossen, bis der Streifen zwischen seinen Anschlüssen getrennt ist. Jeden Schnitt ohne Spannung messen, feine Kupfergrate leiten noch. Nicht für Pumpenstrom.",
    "Una pieza a lo largo de una pista queda en corto hasta cortar la pista entre sus terminales. Mide cada corte sin alimentación, las rebabas finas aún conducen. No sirve para la corriente de una bomba.",
  ],
};
