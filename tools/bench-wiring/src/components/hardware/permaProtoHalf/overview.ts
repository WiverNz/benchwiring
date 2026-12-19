import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A circuit board with the hole pattern of a half-size breadboard. A circuit from the breadboard can be soldered to it almost unchanged.",
    "Печатная плата с расположением отверстий как у половинной макетной платы. Схему с макетной платы можно почти без изменений перепаять на неё.",
    "Eine Platine mit dem Lochbild eines halben Steckbretts. Eine Schaltung vom Steckbrett lässt sich fast unverändert auflöten.",
    "Una placa con la disposición de orificios de media placa de pruebas. Un circuito probado se puede soldar casi sin cambios.",
  ],
  works: [
    "A lead goes through a hole and is soldered to the pad. Copper joins the five holes of each half column. Four rails run along the whole board.",
    "Вывод проходит через отверстие и припаивается к площадке. Медь соединяет пять отверстий каждой половины колонки. Четыре шины идут по всей длине платы.",
    "Ein Draht geht durch das Loch und wird am Pad verlötet. Kupfer verbindet die fünf Löcher jeder Spaltenhälfte. Vier Schienen laufen über die ganze Platine.",
    "El terminal pasa por el orificio y se suelda al pad. El cobre une los cinco orificios de cada media columna. Cuatro carriles recorren toda la placa.",
  ],
  uses: [
    "A permanent version of a tested breadboard circuit with up to 30 columns.",
    "Постоянный вариант проверенной схемы, которой хватает 30 колонок.",
    "Die dauerhafte Fassung einer getesteten Schaltung mit bis zu 30 Spalten.",
    "La versión permanente de un circuito probado con hasta 30 columnas.",
  ],
  care: [
    "The rails run through without a gap. Look at the print for plus and minus. From the solder side left and right are swapped. Not for pump current.",
    "Шины идут без разрыва. Плюс и минус смотрите по надписи. Со стороны пайки левая и правая стороны меняются местами. Не для тока насоса.",
    "Die Schienen laufen ohne Lücke durch. Plus und Minus am Aufdruck ablesen. Von der Lötseite sind links und rechts vertauscht. Nicht für Pumpenstrom.",
    "Los carriles no tienen corte. Mira la impresión para el positivo y el negativo. Desde el lado de soldadura izquierda y derecha se invierten. No sirve para la corriente de una bomba.",
  ],
  source: "https://github.com/adafruit/Adafruit-Perma-Proto-PCB",
};
