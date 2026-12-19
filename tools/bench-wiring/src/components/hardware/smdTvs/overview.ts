import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A protection diode where cables enter the board. It cuts off short voltage spikes before they reach the electronics.",
    "Защитный диод в месте, где кабели входят на плату. Он срезает короткие скачки напряжения, прежде чем они дойдут до электроники.",
    "Eine Schutzdiode dort, wo Kabel auf die Platine treffen. Sie kappt kurze Spannungsspitzen, bevor sie die Elektronik erreichen.",
    "Un diodo de protección donde los cables entran en la placa. Recorta picos cortos de tensión antes de que lleguen a la electrónica.",
  ],
  works: [
    "Below its stand-off voltage it stays passive. A spike above it makes the diode conduct briefly and leads the energy to ground.",
    "Ниже рабочего напряжения он бездействует. Скачок выше этого значения ненадолго открывает диод, и энергия уходит в землю.",
    "Unterhalb der Sperrspannung bleibt sie untätig. Eine Spitze darüber lässt sie kurz leiten und führt die Energie nach Masse.",
    "Por debajo de su tensión de reposo no actúa. Un pico superior la hace conducir un instante y lleva la energía a masa.",
  ],
  uses: [
    "At the power connector and at lines that leave the housing.",
    "У разъёма питания и на линиях, которые выходят из корпуса.",
    "Am Versorgungsstecker und an Leitungen, die das Gehäuse verlassen.",
    "En el conector de alimentación y en las líneas que salen de la caja.",
  ],
  care: [
    "Choose the stand-off voltage above your normal supply and enter it. It does not replace a fuse and does not help against a permanently wrong voltage.",
    "Выберите рабочее напряжение выше обычного питания и укажите его. Он не заменяет предохранитель и не спасает от постоянно неверного напряжения.",
    "Die Sperrspannung über der normalen Versorgung wählen und eintragen. Sie ersetzt keine Sicherung und hilft nicht gegen dauerhaft falsche Spannung.",
    "Elige una tensión de reposo superior a la alimentación normal e introdúcela. No sustituye a un fusible ni protege de una tensión siempre incorrecta.",
  ],
};
