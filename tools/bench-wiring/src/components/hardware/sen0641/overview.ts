import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A weatherproof sensor for the light that plants can use. It counts light particles per area and second and reports over a long cable.",
    "Защищённый датчик света, который могут использовать растения. Считает частицы света на площадь в секунду и передаёт данные по длинному кабелю.",
    "Ein wetterfester Sensor für das Licht, das Pflanzen nutzen können. Er zählt Lichtteilchen pro Fläche und Sekunde und meldet sie über ein langes Kabel.",
    "Un sensor resistente a la intemperie para la luz que aprovechan las plantas. Cuenta partículas de luz por superficie y segundo y las comunica por un cable largo.",
  ],
  works: [
    "The sensor measures between 400 and 700 nm and gives PPFD from 0 to 2500. A controller asks for it over RS485 with Modbus RTU, through a transceiver such as the DFR0845.",
    "Датчик измеряет от 400 до 700 нм и выдаёт PPFD от 0 до 2500. Контроллер запрашивает значение по RS485 через Modbus RTU, с преобразователем вроде DFR0845.",
    "Der Sensor misst zwischen 400 und 700 nm und liefert PPFD von 0 bis 2500. Ein Controller fragt ihn über RS485 mit Modbus RTU ab, über einen Transceiver wie den DFR0845.",
    "El sensor mide entre 400 y 700 nm y da un PPFD de 0 a 2500. Un controlador lo consulta por RS485 con Modbus RTU, a través de un transceptor como el DFR0845.",
  ],
  uses: [
    "Setting lamp height and brightness over plants, measuring daily light, comparing daylight and lamps.",
    "Настройка высоты и яркости лампы над растениями, учёт света за день, сравнение дневного света и ламп.",
    "Lampenhöhe und Helligkeit über Pflanzen einstellen, Tageslichtmenge messen, Tageslicht und Lampen vergleichen.",
    "Ajustar altura y brillo de una lámpara sobre plantas, medir la luz diaria, comparar luz natural y lámparas.",
  ],
  care: [
    "Supply 5 to 30 V. The factory speed is 4800 baud, other sensors on the bus may use 9600, so set one speed and a separate address for each. Remove the white cap and keep the dome level and clean.",
    "Питание от 5 до 30 В. Заводская скорость 4800 бод, у других датчиков на шине может быть 9600. Задайте всем одну скорость и разные адреса. Снимите белый колпачок, держите датчик ровно и чистым.",
    "Versorgung 5 bis 30 V. Ab Werk 4800 Baud, andere Sensoren am Bus haben eventuell 9600. Eine gemeinsame Rate und eigene Adressen einstellen. Weiße Kappe abnehmen, Sensor waagerecht und sauber halten.",
    "Alimentación de 5 a 30 V. De fábrica usa 4800 baudios, otros sensores del bus pueden usar 9600. Pon una velocidad común y direcciones distintas. Quita la tapa blanca y mantenlo nivelado y limpio.",
  ],
};
