import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "The Penglin strip breaks into shorter rows of independent pins for a breadboard.",
    "Планку Penglin можно разделить на короткие ряды независимых штырей для макетной платы.",
    "Die Penglin-Leiste lässt sich in kurze Reihen getrennter Stifte für das Steckbrett teilen.",
    "La tira Penglin se divide en filas cortas de pines independientes para la placa de pruebas.",
  ],
  works: [
    "Set the number of pins. Each lower end a connects only to its own upper end b.",
    "Задайте число штырей. Нижний конец a соединён только со своим верхним концом b.",
    "Die Stiftzahl einstellen. Ende a ist nur mit dem Ende b desselben Stifts verbunden.",
    "Elige la cantidad de pines. Cada extremo a solo conecta con el extremo b del mismo pin.",
  ],
  uses: [
    "Fit a row of jumper sockets to a breadboard.",
    "Подключите ряд гнёзд перемычек к макетной плате.",
    "Eine Reihe von Buchsen mit dem Steckbrett verbinden.",
    "Conecta una fila de hembras a la placa de pruebas.",
  ],
  care: [
    "Check the depth before pushing long pins into a socket. Avoid shorts between exposed ends.",
    "Проверьте глубину перед установкой длинных штырей. Не замыкайте открытые концы.",
    "Vor dem Einsetzen die Tiefe prüfen und Kurzschlüsse zwischen freien Enden vermeiden.",
    "Revisa la profundidad antes de insertar los pines largos y evita cortocircuitos.",
  ],
};
