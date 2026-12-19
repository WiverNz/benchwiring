import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A long circuit board with the hole pattern of a full-size breadboard. It has room for a controller and several modules side by side.",
    "Длинная печатная плата с расположением отверстий как у полной макетной платы. На ней рядом помещаются контроллер и несколько модулей.",
    "Eine lange Platine mit dem Lochbild eines ganzen Steckbretts. Sie bietet Platz für Controller und mehrere Module nebeneinander.",
    "Una placa larga con la disposición de una placa de pruebas completa. Caben un controlador y varios módulos uno al lado del otro.",
  ],
  works: [
    "A lead goes through a hole and is soldered to the pad. Copper joins the five holes of each half column. Four rails run along the whole board.",
    "Вывод проходит через отверстие и припаивается к площадке. Медь соединяет пять отверстий каждой половины колонки. Четыре шины идут по всей длине платы.",
    "Ein Draht geht durch das Loch und wird am Pad verlötet. Kupfer verbindet die fünf Löcher jeder Spaltenhälfte. Vier Schienen laufen über die ganze Platine.",
    "El terminal pasa por el orificio y se suelda al pad. El cobre une los cinco orificios de cada media columna. Cuatro carriles recorren toda la placa.",
  ],
  uses: [
    "A permanent version of a larger breadboard circuit. It has 60 columns, a BB830 has 63.",
    "Постоянный вариант большой схемы. Здесь 60 колонок, а у BB830 их 63.",
    "Die dauerhafte Fassung einer größeren Schaltung. Sie hat 60 Spalten, ein BB830 hat 63.",
    "La versión permanente de un circuito mayor. Tiene 60 columnas, una BB830 tiene 63.",
  ],
  care: [
    "The rails run through without a gap. Look at the print for plus and minus. From the solder side left and right are swapped. Not for pump current.",
    "Шины идут без разрыва. Плюс и минус смотрите по надписи. Со стороны пайки левая и правая стороны меняются местами. Не для тока насоса.",
    "Die Schienen laufen ohne Lücke durch. Plus und Minus am Aufdruck ablesen. Von der Lötseite sind links und rechts vertauscht. Nicht für Pumpenstrom.",
    "Los carriles no tienen corte. Mira la impresión para el positivo y el negativo. Desde el lado de soldadura izquierda y derecha se invierten. No sirve para la corriente de una bomba.",
  ],
  source: "https://github.com/adafruit/Adafruit-Perma-Proto-PCB",
};
