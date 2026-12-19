import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A one-way valve for current. It protects a circuit from swapped polarity or from the voltage kick of a motor or relay.",
    "Обратный клапан для тока. Он защищает схему от перепутанной полярности и от броска напряжения мотора или реле.",
    "Ein Ventil für den Strom. Es schützt eine Schaltung vor vertauschter Polung oder vor der Spannungsspitze eines Motors oder Relais.",
    "Una válvula de un solo sentido para la corriente. Protege un circuito de la polaridad invertida o del pico de tensión de un motor o relé.",
  ],
  works: [
    "Current flows from the anode A to the cathode K and is blocked the other way. The printed band marks the cathode.",
    "Ток идёт от анода A к катоду K, а в обратную сторону не проходит. Полоса на корпусе отмечает катод.",
    "Strom fließt von der Anode A zur Kathode K und wird umgekehrt gesperrt. Der aufgedruckte Ring markiert die Kathode.",
    "La corriente pasa del ánodo A al cátodo K y se bloquea al revés. La banda impresa marca el cátodo.",
  ],
  uses: [
    "Across a motor or relay coil with the band to plus, or in series with a supply against swapped polarity.",
    "Параллельно мотору или катушке реле полосой к плюсу или последовательно с питанием для защиты от переполюсовки.",
    "Parallel zu Motor oder Relaisspule mit dem Ring an Plus oder in Reihe zur Versorgung als Verpolschutz.",
    "En paralelo con un motor o bobina de relé con la banda al positivo, o en serie con la alimentación contra la polaridad invertida.",
  ],
  care: [
    "Built in backwards across a supply it causes a short circuit. In series it loses some voltage and gets warm. Check the printed type for voltage and current.",
    "Включённый наоборот параллельно питанию, он устроит короткое замыкание. При последовательном включении теряется часть напряжения и диод греется. По маркировке проверьте напряжение и ток.",
    "Verkehrt herum parallel zur Versorgung verursacht sie einen Kurzschluss. In Reihe geht etwas Spannung verloren und sie wird warm. Spannung und Strom am aufgedruckten Typ prüfen.",
    "Al revés y en paralelo con una fuente causa un cortocircuito. En serie pierde algo de tensión y se calienta. Comprueba la tensión y la corriente por el tipo impreso.",
  ],
};
