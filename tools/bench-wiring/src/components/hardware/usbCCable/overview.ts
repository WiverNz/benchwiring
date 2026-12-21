import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A USB cable from a computer or charger with a USB-A socket to a board with a USB-C port. It brings 5 V and, as a data cable, the program.",
    "USB-кабель от компьютера или зарядки с гнездом USB-A к плате с портом USB-C. Он подаёт 5 В, а кабель с линиями данных передаёт и программу.",
    "Ein USB-Kabel vom Computer oder Ladegerät mit USB-A-Buchse zu einer Platine mit USB-C-Anschluss. Es liefert 5 V und als Datenkabel auch das Programm.",
    "Un cable USB desde un ordenador o cargador con toma USB-A hasta una placa con puerto USB-C. Lleva 5 V y, si es de datos, también el programa.",
  ],
  works: [
    "The small oval plug fits either way up. A resistor of 56 kΩ inside it tells the board that a USB host is connected.",
    "Маленький овальный штекер вставляется любой стороной. Резистор 56 kΩ внутри него сообщает плате, что подключён USB-хост.",
    "Der kleine ovale Stecker passt in beiden Lagen. Ein Widerstand mit 56 kΩ darin zeigt der Platine, dass ein USB-Host angeschlossen ist.",
    "El pequeño conector ovalado entra en ambas posiciones. Una resistencia de 56 kΩ en su interior indica a la placa que hay un host USB conectado.",
  ],
  uses: [
    "Powering and programming newer controller boards that have a USB-C port.",
    "Питание и программирование новых плат контроллеров с портом USB-C.",
    "Neuere Controller-Platinen mit USB-C-Anschluss versorgen und programmieren.",
    "Alimentar y programar placas de controlador más nuevas con puerto USB-C.",
  ],
  care: [
    "A charging cable without data wires cannot load a program. Do not add a second supply while it is plugged in, and unplug it before you change wires.",
    "Зарядным кабелем без линий данных программу не загрузить. Пока он подключён, не добавляйте второе питание, а перед изменением проводки отсоедините его.",
    "Ein Ladekabel ohne Datenadern kann kein Programm übertragen. Keine zweite Versorgung anschließen, solange es steckt, und vor dem Umverdrahten abziehen.",
    "Un cable de carga sin hilos de datos no puede cargar un programa. No añadas otra alimentación mientras esté conectado y retíralo antes de cambiar el cableado.",
  ],
};
