import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A short flexible wire with plug-in ends. It connects pins and breadboard holes without soldering.",
    "Короткий гибкий провод со штекерами на концах. Он соединяет выводы и отверстия макетной платы без пайки.",
    "Ein kurzer flexibler Draht mit steckbaren Enden. Er verbindet Stifte und Steckbrettlöcher ohne Löten.",
    "Un cable corto y flexible con extremos enchufables. Conecta pines y orificios de la placa de pruebas sin soldar.",
  ],
  works: [
    "A male end goes into a breadboard hole, a female end onto a header pin. Both ends are the same conductor.",
    "Конец со штырём вставляют в отверстие макетной платы, конец с гнездом надевают на штырь. Оба конца - один проводник.",
    "Das Stiftende gehört in ein Steckbrettloch, das Buchsenende auf einen Stift. Beide Enden sind derselbe Leiter.",
    "El extremo macho entra en un orificio de la placa de pruebas y el hembra en un pin. Ambos extremos son el mismo conductor.",
  ],
  uses: [
    "Connecting a module to a controller, trying out and changing a circuit quickly.",
    "Подключение модуля к контроллеру, быстрая сборка и изменение схемы.",
    "Ein Modul mit einem Controller verbinden, eine Schaltung schnell ausprobieren und ändern.",
    "Conectar un módulo a un controlador o probar y cambiar un circuito rápidamente.",
  ],
  care: [
    "Only for signals and small currents, not for pumps or motors. The color says nothing about the function. Loose contacts are common, so check continuity.",
    "Только для сигналов и малых токов, не для насосов и моторов. Цвет ничего не говорит о назначении. Плохой контакт встречается часто, поэтому прозванивайте.",
    "Nur für Signale und kleine Ströme, nicht für Pumpen oder Motoren. Die Farbe sagt nichts über die Funktion. Wackelkontakte sind häufig, deshalb den Durchgang prüfen.",
    "Solo para señales y corrientes pequeñas, no para bombas ni motores. El color no indica la función. Los malos contactos son frecuentes, comprueba la continuidad.",
  ],
  source: "https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard/all",
};
