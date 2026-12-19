import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A board full of holes, each with its own copper ring. Parts are soldered in and joined by wires of your choice.",
    "Плата со множеством отверстий, у каждого своё медное кольцо. Детали припаивают, а соединяют их проводами так, как нужно.",
    "Eine Platine voller Löcher, jedes mit eigenem Kupferring. Teile werden eingelötet und mit eigenen Drähten verbunden.",
    "Una placa llena de orificios, cada uno con su anillo de cobre. Los componentes se sueldan y se unen con cables a tu elección.",
  ],
  works: [
    "No hole is connected to another. Every connection is made by hand with wire or solder, mostly on the back.",
    "Отверстия не соединены между собой. Каждое соединение делают вручную проводом или припоем, обычно с обратной стороны.",
    "Kein Loch ist mit einem anderen verbunden. Jede Verbindung entsteht von Hand mit Draht oder Lot, meist auf der Rückseite.",
    "Ningún orificio está unido a otro. Cada conexión se hace a mano con cable o estaño, casi siempre por detrás.",
  ],
  uses: [
    "Permanent single devices with free placement. The board can be cut to size.",
    "Постоянные единичные устройства со свободным расположением деталей. Плату можно отрезать по размеру.",
    "Dauerhafte Einzelgeräte mit freier Anordnung. Die Platine lässt sich zuschneiden.",
    "Equipos únicos permanentes con distribución libre. La placa se puede cortar a medida.",
  ],
  care: [
    "Everything is mirrored on the back. Measure each connection and the gap to its neighbours with the power off. Boards with copper on one side lose pads easily.",
    "С обратной стороны всё зеркально. Без питания проверьте каждое соединение и отсутствие замыкания с соседями. У односторонних плат площадки легко отслаиваются.",
    "Auf der Rückseite ist alles gespiegelt. Jede Verbindung und den Abstand zu den Nachbarn ohne Spannung messen. Bei einseitigen Platinen lösen sich Pads leicht.",
    "Por detrás todo está en espejo. Mide sin alimentación cada conexión y su separación de los vecinos. En placas de una cara los pads se despegan con facilidad.",
  ],
};
