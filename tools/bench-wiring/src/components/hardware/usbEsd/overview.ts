import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A tiny chip that protects the two USB data lines from static discharge, for example when somebody plugs in a cable.",
    "Крошечная микросхема, которая защищает две линии данных USB от статического разряда, например при подключении кабеля.",
    "Ein winziger Chip, der die zwei USB-Datenleitungen vor elektrostatischer Entladung schützt, etwa beim Einstecken eines Kabels.",
    "Un chip diminuto que protege las dos líneas de datos USB de descargas electrostáticas, por ejemplo al enchufar un cable.",
  ],
  works: [
    "Each line has two joined pads, so the trace can run straight through. A discharge is led to ground and supply within a very short time.",
    "У каждой линии две соединённые площадки, поэтому дорожка проходит насквозь. Разряд очень быстро уходит в землю и питание.",
    "Jede Leitung hat zwei verbundene Pads, die Leiterbahn läuft also gerade hindurch. Eine Entladung wird sehr schnell nach Masse und Versorgung abgeleitet.",
    "Cada línea tiene dos pads unidos, así que la pista pasa de largo. Una descarga se desvía muy rápido a masa y alimentación.",
  ],
  uses: [
    "Between a USB connector and the USB pads of a module.",
    "Между разъёмом USB и USB-площадками модуля.",
    "Zwischen einem USB-Stecker und den USB-Pads eines Moduls.",
    "Entre un conector USB y los pads USB de un módulo.",
  ],
  care: [
    "It only works with a short path to ground right at the connector. It does not protect against a permanently wrong voltage.",
    "Она работает, только если стоит у самого разъёма и имеет короткий путь к земле. От постоянно неверного напряжения она не защищает.",
    "Er wirkt nur mit kurzem Weg zur Masse direkt am Stecker. Vor dauerhaft falscher Spannung schützt er nicht.",
    "Solo funciona con un camino corto a masa justo en el conector. No protege de una tensión permanentemente incorrecta.",
  ],
};
