import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A black strip with four sockets. It is soldered to the board, and pins or jumper wires are plugged in.",
    "Чёрная планка с четырьмя гнёздами. Её припаивают к плате, а штыри или перемычки в неё вставляют.",
    "Eine schwarze Leiste mit vier Buchsen. Sie wird eingelötet, Stifte oder Steckbrücken werden gesteckt.",
    "Una tira negra con cuatro contactos hembra. Se suelda a la placa y en ella se enchufan pines o puentes.",
  ],
  works: [
    "A spring inside each socket grips the pin. Each socket is joined to its own solder pin and to nothing else.",
    "Пружина в каждом гнезде зажимает штырь. Каждое гнездо соединено только со своим выводом.",
    "In jeder Buchse hält eine Feder den Stift. Jede Buchse ist nur mit ihrem eigenen Lötstift verbunden.",
    "Un muelle dentro de cada contacto sujeta el pin. Cada uno está unido solo a su propio terminal.",
  ],
  uses: [
    "Modules and cables that should stay replaceable on a permanent board.",
    "Модули и кабели, которые на постоянной плате должны оставаться съёмными.",
    "Module und Kabel, die auf einer festen Platine austauschbar bleiben sollen.",
    "Módulos y cables que deben seguir siendo reemplazables en una placa permanente.",
  ],
  care: [
    "Solder it with the power off and without the module in it. Mark contact 1, so nothing is plugged in the wrong way round.",
    "Паяйте без питания и без модуля в гнезде. Пометьте контакт 1, чтобы не вставить разъём наоборот.",
    "Ohne Spannung und ohne eingestecktes Modul löten. Kontakt 1 markieren, damit nichts verkehrt herum steckt.",
    "Suéldalo sin alimentación y sin el módulo puesto. Marca el contacto 1 para no enchufar nada al revés.",
  ],
};
