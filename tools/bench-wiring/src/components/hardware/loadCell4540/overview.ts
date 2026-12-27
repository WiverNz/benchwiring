import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A light aluminium bar that senses weight up to 1 kg, for small scales. A converter board such as a NAU7802 reads its tiny signal.",
    "Лёгкая алюминиевая балка, которая чувствует вес до 1 кг, для небольших весов. Её крошечный сигнал читает плата-преобразователь, например NAU7802.",
    "Ein leichter Aluminiumbalken, der Gewicht bis 1 kg erfasst, für kleine Waagen. Eine Wandlerplatine wie der NAU7802 liest sein winziges Signal.",
    "Una barra ligera de aluminio que mide peso hasta 1 kg, para básculas pequeñas. Una placa convertidora como el NAU7802 lee su señal diminuta.",
  ],
  works: [
    "Strain gauges on the bar change their resistance when it bends. Four of them form a bridge with two wires for the feed and two for the signal, which the converter compares.",
    "Тензорезисторы на балке меняют сопротивление при её изгибе. Четыре из них образуют мост: два провода для питания и два для сигнала, который сравнивает преобразователь.",
    "Dehnmessstreifen auf dem Balken ändern ihren Widerstand, wenn er sich biegt. Vier davon bilden eine Brücke mit zwei Adern für die Speisung und zwei für das Signal, das der Wandler vergleicht.",
    "Las galgas de la barra cambian su resistencia cuando se dobla. Cuatro forman un puente con dos cables de alimentación y dos de señal, que compara el convertidor.",
  ],
  uses: [
    "Weighing seedlings in small pots, letters, spices or the water left in a small reservoir.",
    "Взвешивание рассады в маленьких горшках, писем, специй или остатка воды в небольшом резервуаре.",
    "Setzlinge in kleinen Töpfen, Briefe, Gewürze oder das Restwasser in einem kleinen Behälter wiegen.",
    "Pesar plántulas en macetas pequeñas, cartas, especias o el agua que queda en un depósito pequeño.",
  ],
  care: [
    "Fix one end through its holes and load the other in the direction of the arrow. Use it for loads up to about half of 1 kg. Its electrical data and wire colors are not published, check them first.",
    "Закрепите один конец через отверстия, а другой нагружайте по стрелке. Используйте для нагрузок примерно до половины от 1 кг. Электрические данные и цвета проводов не опубликованы, проверьте их сначала.",
    "Ein Ende durch seine Löcher befestigen und das andere in Pfeilrichtung belasten. Für Lasten bis etwa zur Hälfte von 1 kg nutzen. Elektrische Daten und Aderfarben sind nicht veröffentlicht, zuerst prüfen.",
    "Fija un extremo por sus agujeros y carga el otro en la dirección de la flecha. Úsala para cargas de hasta la mitad de 1 kg. Sus datos eléctricos y colores no están publicados: compruébalos antes.",
  ],
};
