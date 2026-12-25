import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A single AA or AAA cell, the common pen-sized battery. On the bench it is a safe known voltage for checking a meter.",
    "Одиночный элемент AA или AAA, распространённая пальчиковая батарейка. На столе это безопасное известное напряжение для проверки мультиметра.",
    "Eine einzelne AA- oder AAA-Zelle, die verbreitete Rundzelle. Am Arbeitsplatz ist sie eine sichere bekannte Spannung zum Prüfen eines Messgeräts.",
    "Una pila AA o AAA suelta, la pila común tamaño lápiz. En el banco es una tensión conocida y segura para comprobar un multímetro.",
  ],
  works: [
    "A chemical reaction pushes current from the + button through the circuit back to the flat - end. Alkaline cells give about 1.5 V, NiMH cells about 1.2 V.",
    "Химическая реакция гонит ток от плюсового выступа через цепь к плоскому минусовому торцу. Щелочные элементы дают около 1,5 В, NiMH около 1,2 В.",
    "Eine chemische Reaktion treibt Strom vom Pluspol durch den Kreis zurück zum flachen Minuspol. Alkaline-Zellen liefern etwa 1,5 V, NiMH etwa 1,2 V.",
    "Una reacción química impulsa la corriente del botón + por el circuito hasta el extremo plano -. Las alcalinas dan unos 1,5 V y las NiMH unos 1,2 V.",
  ],
  uses: [
    "Checking the DC voltage range and lead polarity of a multimeter, remotes, clocks and small toys.",
    "Проверка диапазона постоянного напряжения и полярности щупов мультиметра, пульты, часы и небольшие игрушки.",
    "Prüfen des Gleichspannungsbereichs und der Messleitungspolarität eines Multimeters, Fernbedienungen, Uhren und kleines Spielzeug.",
    "Comprobar el rango de tensión continua y la polaridad de las puntas de un multímetro, mandos, relojes y juguetes pequeños.",
  ],
  care: [
    "Never join the two ends with a wire: the cell heats up and can leak. AAA holds less energy than AA at the same voltage.",
    "Никогда не соединяйте торцы проводом: элемент нагревается и может потечь. AAA запасает меньше энергии, чем AA, при том же напряжении.",
    "Nie beide Pole mit einem Draht verbinden: Die Zelle wird heiß und kann auslaufen. AAA speichert bei gleicher Spannung weniger Energie als AA.",
    "No unas nunca los dos polos con un cable: la pila se calienta y puede sulfatarse. La AAA guarda menos energía que la AA con la misma tensión.",
  ],
};
