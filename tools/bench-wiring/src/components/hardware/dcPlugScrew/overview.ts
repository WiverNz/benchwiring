import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "An adapter from two bare wires to a round DC plug. You tighten two screws and need no soldering.",
    "Переходник с двух голых проводов на круглый штекер питания. Достаточно затянуть два винта, паять не нужно.",
    "Ein Adapter von zwei blanken Drähten auf einen runden DC-Stecker. Zwei Schrauben genügen, Löten ist nicht nötig.",
    "Un adaptador de dos cables pelados a un conector redondo de CC. Basta con apretar dos tornillos, sin soldar.",
  ],
  works: [
    "One screw is joined to the inner contact of the plug, the other to its sleeve. The two never touch each other inside.",
    "Один винт соединён с внутренним контактом штекера, другой - с внешней гильзой. Внутри они не соприкасаются.",
    "Eine Schraube ist mit dem Innenkontakt des Steckers verbunden, die andere mit der Hülse. Innen berühren sie sich nicht.",
    "Un tornillo está unido al contacto interior del conector y el otro al casquillo. Por dentro no se tocan.",
  ],
  uses: [
    "Taking the output of a MOSFET board to a lamp with a round socket, trying out a supply on the bench.",
    "Вывод с платы MOSFET на лампу с круглым гнездом, проверка питания на столе.",
    "Den Ausgang einer MOSFET-Platine zu einer Lampe mit runder Buchse führen, eine Versorgung am Tisch testen.",
    "Llevar la salida de una placa MOSFET a una lámpara con toma redonda, probar una alimentación en la mesa.",
  ],
  care: [
    "The printed signs are only right for one polarity. Measure from each screw to the plug before use, and compare with the lamp. Keep stray strands away from the other screw.",
    "Знаки на корпусе верны только для одной полярности. До включения прозвоните каждый винт до штекера и сверьте с лампой. Следите, чтобы жилки не касались другого винта.",
    "Die aufgedruckten Zeichen gelten nur für eine Polarität. Vor Gebrauch von jeder Schraube zum Stecker messen und mit der Lampe vergleichen. Einzelne Litzen von der anderen Schraube fernhalten.",
    "Los signos impresos solo valen para una polaridad. Mide de cada tornillo al conector antes de usarlo y compáralo con la lámpara. Aleja los hilos sueltos del otro tornillo.",
  ],
};
