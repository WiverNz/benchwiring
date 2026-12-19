import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small capacitor for a circuit board. It stores a little charge right beside a chip and keeps its supply steady.",
    "Небольшой конденсатор для печатной платы. Он хранит немного заряда рядом с микросхемой и держит её питание ровным.",
    "Ein kleiner Kondensator für eine Platine. Er speichert etwas Ladung direkt neben einem Chip und hält dessen Versorgung ruhig.",
    "Un condensador pequeño para una placa. Guarda algo de carga junto a un chip y mantiene estable su alimentación.",
  ],
  works: [
    "It charges while the supply is calm and gives the charge back during short current peaks. Small values react fast, large ones last longer.",
    "Он заряжается, пока нагрузка мала, и отдаёт заряд при коротких скачках тока. Малые ёмкости реагируют быстро, большие хватает на дольше.",
    "Er lädt sich in ruhigen Phasen und gibt die Ladung bei kurzen Stromspitzen ab. Kleine Werte reagieren schnell, große halten länger.",
    "Se carga en los momentos tranquilos y devuelve la carga en picos cortos. Los valores pequeños reaccionan rápido y los grandes duran más.",
  ],
  uses: [
    "Between supply and ground of a module, at its enable pad, at regulator input and output.",
    "Между питанием и землёй модуля, у вывода включения, на входе и выходе стабилизатора.",
    "Zwischen Versorgung und Masse eines Moduls, am Enable-Pad, an Ein- und Ausgang eines Reglers.",
    "Entre la alimentación y la masa de un módulo, en su pad de habilitación y en la entrada y salida del regulador.",
  ],
  care: [
    "Enter the value of the part you choose. Place it close to the pad it serves. Ceramic capacitors lose part of their capacitance under voltage, so check the datasheet.",
    "Укажите ёмкость выбранной детали. Ставьте вплотную к площадке, которую он обслуживает. Под напряжением керамика теряет часть ёмкости, смотрите даташит.",
    "Den Wert des gewählten Teils eintragen. Nahe an das zugehörige Pad setzen. Keramik verliert unter Spannung einen Teil der Kapazität, deshalb das Datenblatt prüfen.",
    "Introduce el valor de la pieza elegida. Colócala junto al pad al que sirve. La cerámica pierde capacidad con la tensión, así que consulta la hoja de datos.",
  ],
};
