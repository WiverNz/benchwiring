import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A USB 3.0 cable with a wide double Micro-B plug. It is made for external drives, not for small development boards.",
    "Кабель USB 3.0 с широким двойным разъёмом Micro-B. Он предназначен для внешних дисков, а не для небольших отладочных плат.",
    "Ein USB-3.0-Kabel mit breitem doppeltem Micro-B-Stecker. Es ist für externe Laufwerke gedacht, nicht für kleine Entwicklerplatinen.",
    "Un cable USB 3.0 con un conector Micro-B doble y ancho. Es para discos externos, no para placas de desarrollo pequeñas.",
  ],
  works: [
    "The second half of the plug carries extra wires for faster data. The cable only passes supply and data through.",
    "Вторая половина разъёма несёт дополнительные провода для быстрой передачи данных. Кабель просто передаёт питание и данные.",
    "Die zweite Steckerhälfte führt zusätzliche Adern für schnellere Daten. Das Kabel leitet Versorgung und Daten nur durch.",
    "La segunda mitad del conector lleva hilos adicionales para datos más rápidos. El cable solo deja pasar alimentación y datos.",
  ],
  uses: [
    "Connecting a hard drive or another device with a wide USB 3.0 Micro-B socket.",
    "Подключение жёсткого диска или другого устройства с широким гнездом USB 3.0 Micro-B.",
    "Eine Festplatte oder ein anderes Gerät mit breiter Micro-B-Buchse für USB 3.0 anschließen.",
    "Conectar un disco duro u otro equipo con toma ancha USB 3.0 Micro-B.",
  ],
  care: [
    "It does not fit the narrow Micro-USB socket of the ESP32 board. Do not force it, the socket can break off.",
    "Он не подходит к узкому гнезду Micro-USB платы ESP32. Не вставляйте силой, гнездо может оторваться.",
    "Es passt nicht in die schmale Micro-USB-Buchse der ESP32-Platine. Nicht mit Kraft einstecken, die Buchse kann abbrechen.",
    "No entra en la toma Micro-USB estrecha de la placa ESP32. No lo fuerces, la toma puede arrancarse.",
  ],
};
