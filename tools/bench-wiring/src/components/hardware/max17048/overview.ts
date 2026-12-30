import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "The MAX17048 estimates remaining charge in a single lithium cell over I2C.",
    "Модуль MAX17048 оценивает остаток заряда литиевой ячейки и передаёт его по I2C.",
    "Der MAX17048 meldet die geschätzte Restladung einer Lithiumzelle über I2C.",
    "El MAX17048 informa de la carga restante de una celda de litio por I2C.",
  ],
  works: [
    "Check cell polarity before using either battery socket. Neither one charges the cell.",
    "Проверьте полярность перед подключением аккумулятора. Оба разъёма без зарядки.",
    "Die Polarität der Zelle vor dem Anschluss prüfen. Keine Buchse lädt die Zelle.",
    "Comprueba la polaridad antes de conectar la celda. Ninguna toma la carga.",
  ],
  uses: [
    "Track remaining charge while powering a prototype from its cell.",
    "Следите за зарядом при питании прототипа от аккумулятора.",
    "Den Ladezustand im Batteriebetrieb des Prototyps verfolgen.",
    "Vigila la carga mientras la celda alimenta el prototipo.",
  ],
  care: [
    "With power off, match the contact labels to the part. The drawing shows functions, not a drilling template.",
    "Без питания сверьте маркировку контактов с деталью. Схема показывает функции, размеры условны.",
    "Die Anschlüsse stromlos mit dem Bauteil abgleichen. Die Zeichnung ist keine Bohrschablone.",
    "Sin alimentación, compara los contactos con la pieza. El dibujo no es una plantilla de montaje.",
  ],
};
