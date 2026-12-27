import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A short aluminium bar that senses weight up to 5 kg. It gives a tiny voltage and needs a converter board such as a NAU7802.",
    "Короткая алюминиевая балка, которая чувствует вес до 5 кг. Она даёт крошечное напряжение и требует платы-преобразователя, например NAU7802.",
    "Ein kurzer Aluminiumbalken, der Gewicht bis 5 kg erfasst. Er liefert eine winzige Spannung und braucht eine Wandlerplatine wie den NAU7802.",
    "Una barra corta de aluminio que mide peso hasta 5 kg. Da una tensión diminuta y necesita una placa convertidora como el NAU7802.",
  ],
  works: [
    "Four strain gauges glued to the bar form a bridge. The red and black wires feed it. Weight bends the bar, and the green and white wires show about 1 mV per volt of feed at the full 5 kg.",
    "Четыре тензорезистора, наклеенные на балку, образуют мост. Красный и чёрный провода питают его. Вес изгибает балку, и на зелёном и белом проводах при полных 5 кг появляется около 1 мВ на вольт питания.",
    "Vier auf den Balken geklebte Dehnmessstreifen bilden eine Brücke. Rot und Schwarz speisen sie. Gewicht biegt den Balken, und Grün und Weiß zeigen bei vollen 5 kg etwa 1 mV pro Volt Speisung.",
    "Cuatro galgas pegadas a la barra forman un puente. Los cables rojo y negro lo alimentan. El peso dobla la barra, y el verde y el blanco dan cerca de 1 mV por voltio de alimentación con los 5 kg completos.",
  ],
  uses: [
    "A scale under a plant pot or a water tank, a kitchen scale, counting light parts by weight.",
    "Весы под цветочным горшком или баком с водой, кухонные весы, подсчёт лёгких деталей по весу.",
    "Eine Waage unter einem Blumentopf oder Wassertank, eine Küchenwaage, leichte Teile nach Gewicht zählen.",
    "Una báscula bajo una maceta o un depósito de agua, una báscula de cocina, contar piezas ligeras por su peso.",
  ],
  care: [
    "Screw one end tight with its two M5 holes and let the other end carry the load. Stay below 120 % of the capacity. Check the wire colors on your cell before you connect it.",
    "Плотно прикрутите один конец через два отверстия M5, а на другой подавайте нагрузку. Не превышайте 120 % ёмкости. До подключения проверьте цвета проводов на своём датчике.",
    "Ein Ende mit seinen zwei M5-Löchern fest verschrauben und das andere die Last tragen lassen. Unter 120 % der Nennlast bleiben. Vor dem Anschluss die Aderfarben am eigenen Exemplar prüfen.",
    "Atornilla bien un extremo con sus dos agujeros M5 y deja que el otro lleve la carga. No pases del 120 % de la capacidad. Comprueba los colores de los cables antes de conectar.",
  ],
};
