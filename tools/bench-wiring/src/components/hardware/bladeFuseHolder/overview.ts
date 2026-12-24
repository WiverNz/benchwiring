import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A cable holder for a small flat car-type fuse. It cuts the supply line when too much current flows, before wires get hot.",
    "Проводной держатель маленького плоского автомобильного предохранителя. Он разрывает линию питания при слишком большом токе, пока провода не нагрелись.",
    "Ein Kabelhalter für eine kleine flache Kfz-Sicherung. Er trennt die Versorgung bei zu hohem Strom, bevor die Leitungen heiß werden.",
    "Un portafusibles de cable para un fusible plano pequeño de tipo coche. Corta la alimentación si pasa demasiada corriente, antes de que los cables se calienten.",
  ],
  works: [
    "The fuse plugs into a socket inside the holder between its two leads. All current passes a thin metal strip in the fuse, which melts above its rating. The rating is printed on top of the fuse.",
    "Предохранитель вставляется в гнездо внутри держателя между двумя выводами. Весь ток идёт через тонкую металлическую полоску, которая плавится выше номинала. Номинал напечатан сверху на предохранителе.",
    "Die Sicherung steckt im Halter zwischen den beiden Adern. Der ganze Strom fließt durch einen dünnen Metallstreifen, der über dem Nennwert schmilzt. Der Nennwert steht oben auf der Sicherung.",
    "El fusible se enchufa dentro del portafusibles entre sus dos cables. Toda la corriente pasa por una tira metálica fina que se funde por encima de su valor. El valor está impreso arriba.",
  ],
  uses: [
    "Protecting the wiring of a pump or a lamp right after its power supply.",
    "Защита проводки насоса или лампы сразу после источника питания.",
    "Die Leitungen einer Pumpe oder Lampe direkt hinter dem Netzteil schützen.",
    "Proteger el cableado de una bomba o una lámpara justo después de su fuente.",
  ],
  care: [
    "Put it in the plus line close to the supply and choose a fuse below the rating of the thinnest wire. Mini and standard blade fuses differ in size, so only the mini size fits.",
    "Ставьте его в плюсовую линию рядом с источником и выбирайте предохранитель ниже допустимого тока самого тонкого провода. Мини и стандартные предохранители разного размера, подходит только мини.",
    "In die Plusleitung nahe der Quelle setzen und eine Sicherung unter der Belastbarkeit der dünnsten Ader wählen. Mini- und Standardsicherungen sind verschieden groß, nur Mini passt.",
    "Colócalo en la línea positiva cerca de la fuente y elige un fusible por debajo de lo que admite el cable más fino. Mini y estándar tienen tamaños distintos, solo entra el mini.",
  ],
};
