import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A protection diode for voltage spikes. It does nothing in normal operation and cuts off short, dangerous peaks.",
    "Защитный диод от скачков напряжения. В обычном режиме он ничего не делает, а короткие опасные выбросы срезает.",
    "Eine Schutzdiode gegen Spannungsspitzen. Im Normalbetrieb tut sie nichts und kappt kurze, gefährliche Spitzen.",
    "Un diodo de protección contra picos de tensión. En uso normal no hace nada y recorta picos cortos y peligrosos.",
  ],
  works: [
    "Below its stand-off voltage it barely conducts. When a spike goes above it, the diode conducts for a moment and leads the energy away.",
    "Ниже рабочего напряжения он почти не проводит ток. Когда выброс его превышает, диод на мгновение открывается и отводит энергию.",
    "Unterhalb ihrer Sperrspannung leitet sie kaum. Übersteigt eine Spitze diesen Wert, leitet sie kurz und führt die Energie ab.",
    "Por debajo de su tensión de reposo apenas conduce. Cuando un pico la supera, conduce un instante y desvía la energía.",
  ],
  uses: [
    "At the entry of a long sensor cable or supply line, close to the part that needs protection.",
    "На вводе длинного кабеля датчика или линии питания, рядом с защищаемой деталью.",
    "Am Eingang eines langen Sensorkabels oder einer Versorgungsleitung, nahe am geschützten Teil.",
    "En la entrada de un cable de sensor largo o de una línea de alimentación, cerca de la pieza protegida.",
  ],
  care: [
    "The stand-off voltage must be above the normal supply voltage. It helps only against short pulses, not against a wrong power supply. The band goes to plus, except on bidirectional types.",
    "Рабочее напряжение должно быть выше обычного напряжения питания. Он спасает только от коротких импульсов, а не от неподходящего блока питания. Полоса - к плюсу, кроме двунаправленных типов.",
    "Die Sperrspannung muss über der normalen Versorgung liegen. Sie hilft nur gegen kurze Impulse, nicht gegen ein falsches Netzteil. Der Ring gehört an Plus, außer bei bidirektionalen Typen.",
    "La tensión de reposo debe superar la de alimentación normal. Solo ayuda contra pulsos cortos, no contra una fuente equivocada. La banda va al positivo, salvo en tipos bidireccionales.",
  ],
};
