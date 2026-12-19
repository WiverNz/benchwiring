import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A charger for one lithium cell, fed by USB, an adapter or a solar panel. It can run a device and charge its battery at the same time.",
    "Зарядное устройство для одного литиевого элемента с питанием от USB, адаптера или солнечной панели. Может одновременно питать устройство и заряжать аккумулятор.",
    "Ein Ladegerät für eine Lithiumzelle, gespeist aus USB, Netzteil oder Solarmodul. Es kann ein Gerät betreiben und gleichzeitig den Akku laden.",
    "Un cargador para una celda de litio, alimentado por USB, un adaptador o un panel solar. Puede hacer funcionar un equipo y cargar la batería a la vez.",
  ],
  works: [
    "The chip charges the cell at BATT with limited current and voltage. LOAD is fed from the input first and from the cell when the input is missing.",
    "Микросхема заряжает элемент на BATT, ограничивая ток и напряжение. LOAD питается сначала от входа, а без него - от аккумулятора.",
    "Der Chip lädt die Zelle an BATT mit begrenztem Strom und begrenzter Spannung. LOAD wird zuerst aus dem Eingang und ohne ihn aus der Zelle versorgt.",
    "El chip carga la celda en BATT con corriente y tensión limitadas. LOAD se alimenta primero de la entrada y, si falta, de la celda.",
  ],
  uses: [
    "Portable and solar-powered sensors, devices that must keep running when the mains fails.",
    "Переносные датчики и датчики на солнечной энергии, устройства, которые должны работать и без сети.",
    "Tragbare und solarbetriebene Sensoren, Geräte, die bei Netzausfall weiterlaufen sollen.",
    "Sensores portátiles y solares, o equipos que deben seguir funcionando si falla la red.",
  ],
  care: [
    "LOAD is not a regulated 3.3 V output. It is at most 4.5 V and falls to about 3.0 V with a nearly empty cell. A wrong cell type or swapped battery polarity is a fire risk, so measure first.",
    "LOAD - не стабилизированный выход 3,3 В. Там не более 4,5 В, а при почти разряженном элементе около 3,0 В. Неподходящий элемент или перепутанная полярность грозят пожаром, поэтому сначала измерьте.",
    "LOAD ist kein geregelter 3,3-V-Ausgang. Er liegt bei höchstens 4,5 V und fällt bei fast leerer Zelle auf etwa 3,0 V. Falscher Zelltyp oder vertauschte Polung bedeuten Brandgefahr, deshalb zuerst messen.",
    "LOAD no es una salida regulada de 3,3 V. Da como máximo 4,5 V y baja a unos 3,0 V con la celda casi vacía. Un tipo de celda incorrecto o la polaridad invertida pueden causar un incendio, mide antes.",
  ],
};
