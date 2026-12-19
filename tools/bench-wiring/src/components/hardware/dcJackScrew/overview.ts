import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "An adapter from a round power plug to two screw terminals. It lets you use a wall adapter with bare wires.",
    "Переходник с круглого штекера питания на две винтовые клеммы. С ним к сетевому адаптеру можно подключить обычные провода.",
    "Ein Adapter vom runden Netzteilstecker auf zwei Schraubklemmen. So lässt sich ein Steckernetzteil mit blanken Drähten nutzen.",
    "Un adaptador de clavija redonda a dos bornes de tornillo. Permite usar un adaptador de red con cables pelados.",
  ],
  works: [
    "The center of the jack leads to the + screw and the outer sleeve to the - screw. Nothing is converted, the voltage stays the same.",
    "Центр гнезда соединён с винтом +, внешняя часть - с винтом -. Ничего не преобразуется, напряжение остаётся прежним.",
    "Die Mitte der Buchse führt zur Schraube +, die äußere Hülse zur Schraube -. Es wird nichts gewandelt, die Spannung bleibt gleich.",
    "El centro del conector va al tornillo + y la parte exterior al tornillo -. No convierte nada, la tensión es la misma.",
  ],
  uses: [
    "Connecting a 12 V adapter to a sensor, a terminal block or a module.",
    "Подключение адаптера 12 В к датчику, клеммной колодке или модулю.",
    "Ein 12-V-Netzteil mit Sensor, Klemmenblock oder Modul verbinden.",
    "Conectar un adaptador de 12 V a un sensor, una regleta o un módulo.",
  ],
  care: [
    "The signs are right only for adapters with plus in the center. Measure at the screws first. Plugs with a 2.5 mm center pin opening do not fit properly.",
    "Знаки верны только для адаптеров с плюсом в центре. Сначала измерьте напряжение на винтах. Штекеры с отверстием 2,5 мм не подходят.",
    "Die Zeichen stimmen nur bei Netzteilen mit Plus in der Mitte. Zuerst an den Schrauben messen. Stecker mit 2,5 mm Innenmaß passen nicht richtig.",
    "Los signos solo valen para adaptadores con el positivo en el centro. Mide primero en los tornillos. Las clavijas con hueco de 2,5 mm no encajan bien.",
  ],
};
