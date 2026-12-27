import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "An aluminium bar with four holes that senses weight up to 5 kg. Its signal is tiny, so a converter board such as a NAU7802 reads it.",
    "Алюминиевая балка с четырьмя отверстиями, которая чувствует вес до 5 кг. Её сигнал крошечный, поэтому его читает плата-преобразователь, например NAU7802.",
    "Ein Aluminiumbalken mit vier Löchern, der Gewicht bis 5 kg erfasst. Sein Signal ist winzig, daher liest es eine Wandlerplatine wie der NAU7802.",
    "Una barra de aluminio con cuatro agujeros que mide peso hasta 5 kg. Su señal es diminuta, así que la lee una placa convertidora como el NAU7802.",
  ],
  works: [
    "Strain gauges are glued to the thin middle of the bar and form a bridge. Weight bends the bar a little, and the bridge output changes by about 1 mV for each volt of excitation at full load.",
    "На тонкую середину балки наклеены тензорезисторы, они образуют мост. Вес слегка изгибает балку, и выход моста при полной нагрузке меняется примерно на 1 мВ на каждый вольт питания.",
    "Auf die dünne Mitte des Balkens sind Dehnmessstreifen geklebt, die eine Brücke bilden. Gewicht biegt den Balken, und der Ausgang ändert sich bei voller Last um etwa 1 mV pro Volt Speisung.",
    "En el centro delgado de la barra hay galgas pegadas que forman un puente. El peso dobla un poco la barra y la salida cambia cerca de 1 mV por cada voltio de excitación a plena carga.",
  ],
  uses: [
    "Weighing a large plant pot, a bag of soil or a water container up to a few kilograms.",
    "Взвешивание большого цветочного горшка, мешка с землёй или ёмкости с водой до нескольких килограммов.",
    "Einen großen Blumentopf, einen Sack Erde oder einen Wasserbehälter bis zu einigen Kilogramm wiegen.",
    "Pesar una maceta grande, un saco de tierra o un recipiente de agua de hasta unos kilos.",
  ],
  care: [
    "Bolt one end with two M4 screws, load the other end in the direction of the arrow. Choose a cell for at least twice your largest load. The maker gives no wire colors, so check them first.",
    "Закрепите один конец двумя винтами M4, а другой нагружайте по стрелке. Выбирайте датчик хотя бы на двойную наибольшую нагрузку. Производитель не указывает цвета проводов, проверьте их сначала.",
    "Ein Ende mit zwei M4-Schrauben befestigen, das andere in Pfeilrichtung belasten. Eine Zelle für mindestens das Doppelte der größten Last wählen. Der Hersteller nennt keine Aderfarben, zuerst prüfen.",
    "Fija un extremo con dos tornillos M4 y carga el otro en la dirección de la flecha. Elige una célula para al menos el doble de tu mayor carga. El fabricante no da colores: compruébalos antes.",
  ],
};
