import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A probe that brings a signal from the circuit to an oscilloscope input without loading the circuit much.",
    "Щуп, который передаёт сигнал из схемы на вход осциллографа и при этом мало на неё влияет.",
    "Ein Tastkopf, der ein Signal aus der Schaltung zum Oszilloskop führt und die Schaltung dabei wenig belastet.",
    "Una sonda que lleva una señal del circuito a la entrada del osciloscopio sin cargar mucho el circuito.",
  ],
  works: [
    "The tip touches the signal and the short clip goes to ground. In the 10X position the probe divides the voltage by ten and the scope multiplies it back.",
    "Наконечник касается сигнала, а короткий зажим крепят к земле. В положении 10X щуп делит напряжение на десять, а осциллограф умножает его обратно.",
    "Die Spitze berührt das Signal, die kurze Klemme kommt an Masse. In Stellung 10X teilt der Tastkopf die Spannung durch zehn und das Oszilloskop rechnet sie zurück.",
    "La punta toca la señal y la pinza corta va a masa. En la posición 10X la sonda divide la tensión entre diez y el osciloscopio la vuelve a multiplicar.",
  ],
  uses: [
    "Looking at logic levels, clocks and supply rails. 10X suits most measurements.",
    "Просмотр логических уровней, тактовых сигналов и линий питания. Для большинства измерений подходит 10X.",
    "Logikpegel, Takte und Versorgungen ansehen. 10X passt für die meisten Messungen.",
    "Observar niveles lógicos, relojes y líneas de alimentación. 10X sirve para la mayoría de las medidas.",
  ],
  care: [
    "Set the same ratio on the probe and the scope. The clip leads to protective earth, so a clip on a wrong point can short a supply.",
    "Выставьте одинаковый делитель на щупе и в осциллографе. Зажим соединён с защитным заземлением, поэтому не в той точке он может замкнуть питание.",
    "Am Tastkopf und am Oszilloskop das gleiche Teilerverhältnis einstellen. Die Klemme liegt an Schutzerde und kann an der falschen Stelle eine Versorgung kurzschließen.",
    "Ajusta la misma relación en la sonda y en el osciloscopio. La pinza va a tierra de protección y en un punto equivocado puede cortocircuitar una fuente.",
  ],
};
