import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small supply board that sits on the end of a breadboard and feeds its power rails from a plug-in adapter or USB.",
    "Небольшая плата питания, которая ставится на край макетной платы и питает её шины от адаптера или USB.",
    "Eine kleine Versorgungsplatine, die am Ende eines Steckbretts sitzt und seine Schienen aus einem Steckernetzteil oder USB speist.",
    "Una pequeña placa de alimentación que va en el extremo de una protoboard y alimenta sus raíles desde un adaptador o USB.",
  ],
  works: [
    "The board turns the input into 3.3 V and 5 V. A selector for each side of the breadboard chooses which of them reaches that pair of rails, or none.",
    "Плата делает из входа 3,3 В и 5 В. Для каждой стороны макетки отдельный выбор решает, какое из них попадёт на эту пару шин, или никакое.",
    "Die Platine macht aus dem Eingang 3,3 V und 5 V. Ein Wahlschalter je Seite des Steckbretts bestimmt, welche davon an dieses Schienenpaar geht, oder keine.",
    "La placa convierte la entrada en 3,3 V y 5 V. Un selector por cada lado de la protoboard elige cuál llega a ese par de raíles, o ninguna.",
  ],
  uses: [
    "Powering sensors and small circuits on a breadboard without a controller board as the supply.",
    "Питание датчиков и небольших схем на макетке без использования платы контроллера как источника.",
    "Sensoren und kleine Schaltungen auf dem Steckbrett versorgen, ohne die Controllerplatine als Quelle.",
    "Alimentar sensores y circuitos pequeños en una protoboard sin usar la placa del controlador como fuente.",
  ],
  care: [
    "Check both selectors and measure the rails before placing parts, since 5 V on a 3.3 V sensor can damage it. Use one input at a time and keep the board dry.",
    "Проверьте оба переключателя и измерьте шины, прежде чем ставить детали: 5 В на датчике для 3,3 В может его повредить. Используйте один вход за раз и держите плату сухой.",
    "Beide Wahlschalter prüfen und die Schienen messen, bevor Bauteile gesteckt werden, denn 5 V können einen 3,3-V-Sensor beschädigen. Nur einen Eingang nutzen und die Platine trocken halten.",
    "Revisa ambos selectores y mide los raíles antes de colocar piezas, porque 5 V pueden dañar un sensor de 3,3 V. Usa una sola entrada y mantén la placa seca.",
  ],
};
