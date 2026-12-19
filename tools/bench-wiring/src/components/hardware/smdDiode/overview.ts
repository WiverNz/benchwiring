import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A flat diode for a circuit board. In the supply line it stops current when plus and minus are swapped by mistake.",
    "Плоский диод для печатной платы. В линии питания он не пропускает ток, если плюс и минус перепутали.",
    "Eine flache Diode für eine Platine. In der Versorgungsleitung sperrt sie, wenn Plus und Minus vertauscht wurden.",
    "Un diodo plano para una placa. En la línea de alimentación detiene la corriente si se invierten el positivo y el negativo.",
  ],
  works: [
    "Current passes only from the anode A to the cathode K. A Schottky type loses less voltage than an ordinary diode.",
    "Ток идёт только от анода A к катоду K. Диод Шоттки теряет меньше напряжения, чем обычный.",
    "Strom fließt nur von der Anode A zur Kathode K. Ein Schottky-Typ verliert weniger Spannung als eine normale Diode.",
    "La corriente pasa solo del ánodo A al cátodo K. Un tipo Schottky pierde menos tensión que un diodo común.",
  ],
  uses: [
    "In series behind the supply connector, or across a relay or motor with the band to plus.",
    "Последовательно сразу за разъёмом питания или параллельно реле и мотору полосой к плюсу.",
    "In Reihe hinter dem Versorgungsstecker oder parallel zu Relais und Motor mit dem Ring an Plus.",
    "En serie tras el conector de alimentación, o en paralelo con un relé o motor con la banda al positivo.",
  ],
  care: [
    "Choose a part for your voltage and current and enter both. The lost voltage turns into heat and is missing behind the diode.",
    "Подберите диод под своё напряжение и ток и укажите оба значения. Потерянное напряжение превращается в тепло, и за диодом его уже не будет.",
    "Ein Teil für die eigene Spannung und den Strom wählen und beides eintragen. Die verlorene Spannung wird zu Wärme und fehlt hinter der Diode.",
    "Elige una pieza para tu tensión y corriente e introduce ambas. La tensión perdida se convierte en calor y falta después del diodo.",
  ],
};
