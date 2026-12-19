import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A resistor limits current or holds a signal at a defined level. It has no polarity, so both ends are equal.",
    "Резистор ограничивает ток или удерживает сигнал на заданном уровне. Полярности нет, оба конца равнозначны.",
    "Ein Widerstand begrenzt Strom oder hält ein Signal auf einem festen Pegel. Er hat keine Polarität, beide Enden sind gleich.",
    "Una resistencia limita la corriente o mantiene una señal en un nivel definido. No tiene polaridad y sus extremos son iguales.",
  ],
  works: [
    "It resists the flow of current and turns a little energy into heat. The colored bands show its value in ohms.",
    "Он сопротивляется току и превращает немного энергии в тепло. Цветные полосы показывают сопротивление в омах.",
    "Er setzt dem Strom Widerstand entgegen und wandelt etwas Energie in Wärme um. Die Farbringe geben den Wert in Ohm an.",
    "Se opone al paso de la corriente y convierte algo de energía en calor. Las bandas de color indican su valor en ohmios.",
  ],
  uses: [
    "Pull-up and pull-down on an input, current limiting for an LED, voltage dividers.",
    "Подтяжка входа к питанию или к земле, ограничение тока светодиода, делители напряжения.",
    "Pull-up und Pull-down an einem Eingang, Strombegrenzung für eine LED, Spannungsteiler.",
    "Pull-up y pull-down en una entrada, limitación de corriente para un LED y divisores de tensión.",
  ],
  care: [
    "Check the value with a multimeter before use. These parts are made for small power, about ¼ W, and can get hot above it.",
    "Перед установкой проверьте номинал мультиметром. Эти детали рассчитаны на малую мощность, около ¼ Вт, и при большей перегреваются.",
    "Den Wert vor dem Einbau mit dem Multimeter prüfen. Diese Teile sind für kleine Leistung von etwa ¼ W gedacht und werden darüber heiß.",
    "Comprueba el valor con un multímetro antes de usarla. Estas piezas son para poca potencia, cerca de ¼ W, y por encima se calientan.",
  ],
};
