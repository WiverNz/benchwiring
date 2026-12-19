import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A tiny resistor for a circuit board. On a production board it mostly holds a signal at a fixed level or protects a line.",
    "Крошечный резистор для печатной платы. На готовой плате он чаще всего удерживает сигнал на нужном уровне или защищает линию.",
    "Ein winziger Widerstand für eine Platine. Dort hält er meist ein Signal auf festem Pegel oder schützt eine Leitung.",
    "Una resistencia diminuta para una placa. En producción suele mantener una señal en un nivel fijo o proteger una línea.",
  ],
  works: [
    "It works like a resistor with wire leads, only smaller. The pads at both ends are soldered to the board and can be swapped.",
    "Работает так же, как резистор с проволочными выводами, только меньше. Площадки на концах припаивают к плате, их можно поменять местами.",
    "Er arbeitet wie ein bedrahteter Widerstand, nur kleiner. Die Enden werden auf die Platine gelötet und sind vertauschbar.",
    "Funciona como una resistencia con patas, solo que más pequeña. Sus extremos se sueldan a la placa y son intercambiables.",
  ],
  uses: [
    "Pull-ups at EN, IO2 and IO8 of an ESP32-C3 module, series resistors in USB lines.",
    "Подтяжка EN, IO2 и IO8 модуля ESP32-C3, последовательные резисторы в линиях USB.",
    "Pull-ups an EN, IO2 und IO8 eines ESP32-C3-Moduls, Serienwiderstände in USB-Leitungen.",
    "Pull-ups en EN, IO2 e IO8 de un módulo ESP32-C3 y resistencias en serie en las líneas USB.",
  ],
  care: [
    "Enter the value you really plan. Without it the check cannot judge the circuit. Small packages carry only little power.",
    "Укажите номинал, который действительно планируете. Без него проверка не сможет оценить схему. Малые корпуса выдерживают лишь небольшую мощность.",
    "Den wirklich geplanten Wert eintragen. Ohne ihn kann die Prüfung die Schaltung nicht beurteilen. Kleine Bauformen vertragen nur wenig Leistung.",
    "Introduce el valor que realmente planeas. Sin él la comprobación no puede juzgar el circuito. Los encapsulados pequeños soportan poca potencia.",
  ],
};
