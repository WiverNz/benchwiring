import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "It turns a higher supply voltage into steady 3.3 V for the radio module and the other chips on the board.",
    "Он превращает более высокое напряжение в стабильные 3,3 В для радиомодуля и остальных микросхем платы.",
    "Er macht aus einer höheren Spannung stabile 3,3 V für das Funkmodul und die anderen Chips der Platine.",
    "Convierte una tensión mayor en 3,3 V estables para el módulo de radio y los demás chips de la placa.",
  ],
  works: [
    "The regulator compares its output with an internal reference and corrects it all the time. Capacitors at input and output keep it stable.",
    "Стабилизатор постоянно сравнивает выход с внутренним эталоном и поправляет его. Конденсаторы на входе и выходе не дают ему сорваться в колебания.",
    "Der Regler vergleicht seinen Ausgang ständig mit einer internen Referenz und korrigiert ihn. Kondensatoren an Ein- und Ausgang halten ihn stabil.",
    "El regulador compara continuamente su salida con una referencia interna y la corrige. Los condensadores de entrada y salida lo mantienen estable.",
  ],
  uses: [
    "On a board supplied by USB, a battery or an adapter. The development board already has such a regulator.",
    "На плате с питанием от USB, батареи или адаптера. На отладочной плате такой стабилизатор уже есть.",
    "Auf einer Platine mit USB, Akku oder Netzteil. Die Entwicklerplatine enthält bereits einen solchen Regler.",
    "En una placa alimentada por USB, batería o adaptador. La placa de desarrollo ya lleva un regulador así.",
  ],
  care: [
    "An ESP32-C3 module needs at least 500 mA. A linear regulator turns the voltage difference into heat, so from 12 V a switching converter is often the better choice.",
    "Модулю ESP32-C3 нужно не менее 500 мА. Линейный стабилизатор превращает разницу напряжений в тепло, поэтому при 12 В часто лучше импульсный преобразователь.",
    "Ein ESP32-C3-Modul braucht mindestens 500 mA. Ein Linearregler wandelt die Spannungsdifferenz in Wärme, ab 12 V ist oft ein Schaltwandler besser.",
    "Un módulo ESP32-C3 necesita al menos 500 mA. Un regulador lineal convierte la diferencia en calor, así que desde 12 V suele convenir un convertidor conmutado.",
  ],
};
