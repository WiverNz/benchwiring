import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "The free metal end of a plugged-in jumper. It gives a test lead a point to touch without moving the circuit.",
    "Свободный металлический конец вставленной перемычки. К нему удобно прикоснуться щупом, не трогая саму схему.",
    "Das freie Metallende einer eingesteckten Steckbrücke. Es bietet einer Messspitze einen Punkt, ohne die Schaltung zu bewegen.",
    "El extremo metálico libre de un puente insertado. Da a la punta de medida un punto de contacto sin mover el circuito.",
  ],
  works: [
    "One leg sits in the breadboard. The exposed end belongs to the same wire and so has the same voltage.",
    "Одна ножка сидит в макетной плате. Открытый конец - тот же проводник, поэтому напряжение на нём такое же.",
    "Ein Bein steckt im Steckbrett. Das freie Ende gehört zum selben Draht und hat dieselbe Spannung.",
    "Una pata está en la placa de pruebas. El extremo libre es del mismo hilo y tiene la misma tensión.",
  ],
  uses: [
    "Repeated measurements at the same spot, a ground point for a probe clip.",
    "Повторные измерения в одной точке, точка земли для зажима щупа.",
    "Wiederholte Messungen an derselben Stelle, ein Massepunkt für die Klemme eines Tastkopfs.",
    "Medidas repetidas en el mismo punto o un punto de masa para la pinza de una sonda.",
  ],
  care: [
    "A bare end can cause a short circuit. Keep test points apart from each other and cover or remove them when you are done. Only for small currents.",
    "Голый конец может устроить короткое замыкание. Держите контрольные точки на расстоянии, а после работы закройте или уберите. Только для малых токов.",
    "Ein blankes Ende kann einen Kurzschluss verursachen. Messpunkte voneinander entfernt halten und nach der Arbeit abdecken oder entfernen. Nur für kleine Ströme.",
    "Un extremo desnudo puede causar un cortocircuito. Separa los puntos de prueba y cúbrelos o retíralos al terminar. Solo para corrientes pequeñas.",
  ],
};
