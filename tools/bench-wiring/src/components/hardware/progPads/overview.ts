import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "Bare copper spots on the board for a programming adapter. They replace the USB socket and buttons of a development board.",
    "Открытые медные площадки для программатора. Они заменяют разъём USB и кнопки отладочной платы.",
    "Blanke Kupferflächen für einen Programmieradapter. Sie ersetzen USB-Buchse und Taster einer Entwicklerplatine.",
    "Zonas de cobre desnudo para un adaptador de programación. Sustituyen al USB y a los botones de una placa de desarrollo.",
  ],
  works: [
    "Spring contacts of a fixture press onto the pads. The adapter pulls EN and BOOT low in the right order and loads the program through TX and RX.",
    "Пружинные контакты стенда прижимаются к площадкам. Программатор в нужном порядке опускает EN и BOOT и загружает программу через TX и RX.",
    "Federkontakte einer Vorrichtung drücken auf die Pads. Der Adapter zieht EN und BOOT passend auf Low und lädt das Programm über TX und RX.",
    "Los contactos de muelle de un útil presionan los pads. El adaptador baja EN y BOOT en el orden correcto y carga el programa por TX y RX.",
  ],
  uses: [
    "First programming in production, repair and reading log messages.",
    "Первая прошивка на производстве, ремонт и чтение журнала.",
    "Erstes Programmieren in der Fertigung, Reparatur und Lesen von Meldungen.",
    "Primera programación en fábrica, reparación y lectura de mensajes.",
  ],
  care: [
    "TX and RX cross over at the adapter. Use 3.3 V signals only. Do not let adapter and board supply the same line at once.",
    "На программаторе TX и RX перекрещиваются. Используйте только сигналы 3,3 В. Программатор и плата не должны одновременно питать одну линию.",
    "TX und RX werden am Adapter gekreuzt. Nur 3,3-V-Signale verwenden. Adapter und Platine dürfen nicht gleichzeitig dieselbe Leitung versorgen.",
    "TX y RX se cruzan en el adaptador. Usa solo señales de 3,3 V. El adaptador y la placa no deben alimentar la misma línea a la vez.",
  ],
};
