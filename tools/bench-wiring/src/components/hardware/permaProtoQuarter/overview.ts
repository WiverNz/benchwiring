import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "The smallest board of this family with the hole pattern of a breadboard. It has 15 columns and four rails.",
    "Самая маленькая плата этой серии с расположением отверстий как у макетной. На ней 15 колонок и четыре шины.",
    "Die kleinste Platine dieser Reihe mit dem Lochbild eines Steckbretts. Sie hat 15 Spalten und vier Schienen.",
    "La placa más pequeña de esta serie con la disposición de una placa de pruebas. Tiene 15 columnas y cuatro carriles.",
  ],
  works: [
    "A lead goes through a hole and is soldered to the pad. Copper joins the five holes of each half column and every hole of a rail.",
    "Вывод проходит через отверстие и припаивается к площадке. Медь соединяет пять отверстий каждой половины колонки и все отверстия шины.",
    "Ein Draht geht durch das Loch und wird am Pad verlötet. Kupfer verbindet die fünf Löcher jeder Spaltenhälfte und alle Löcher einer Schiene.",
    "El terminal pasa por el orificio y se suelda al pad. El cobre une los cinco orificios de cada media columna y todos los de un carril.",
  ],
  uses: [
    "A regulator, a sensor or a small module with a few parts around it.",
    "Стабилизатор, датчик или небольшой модуль с несколькими деталями.",
    "Ein Regler, ein Sensor oder ein kleines Modul mit wenigen Teilen.",
    "Un regulador, un sensor o un módulo pequeño con pocas piezas.",
  ],
  care: [
    "Look at the print for plus and minus. From the solder side left and right are swapped. Not for pump current.",
    "Плюс и минус смотрите по надписи. Со стороны пайки левая и правая стороны меняются местами. Не для тока насоса.",
    "Plus und Minus am Aufdruck ablesen. Von der Lötseite sind links und rechts vertauscht. Nicht für Pumpenstrom.",
    "Mira la impresión para el positivo y el negativo. Desde el lado de soldadura izquierda y derecha se invierten. No sirve para la corriente de una bomba.",
  ],
  source: "https://github.com/adafruit/Adafruit-Perma-Proto-PCB",
};
