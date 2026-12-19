import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "The cable supplied with the DFR0845. It leads the four contacts of the Gravity socket to single jumper ends.",
    "Кабель из комплекта DFR0845. Он выводит четыре контакта разъёма Gravity на отдельные концы перемычек.",
    "Das dem DFR0845 beiliegende Kabel. Es führt die vier Kontakte der Gravity-Buchse auf einzelne Steckbrückenenden.",
    "El cable incluido con el DFR0845. Lleva los cuatro contactos del conector Gravity a extremos de puente individuales.",
  ],
  works: [
    "The white keyed plug fits the module one way round. Each of the four wires ends in a female socket for a header pin or a jumper wire.",
    "Белый штекер с ключом вставляется в модуль только одной стороной. Каждый из четырёх проводов заканчивается гнездом для штыря или перемычки.",
    "Der weiße kodierte Stecker passt nur in einer Richtung in das Modul. Jede der vier Adern endet in einer Buchse für einen Stift oder eine Steckbrücke.",
    "El conector blanco con guía entra en el módulo en un solo sentido. Cada uno de los cuatro hilos acaba en un conector hembra para un pin o un puente.",
  ],
  uses: [
    "Connecting the DFR0845 to a controller or a breadboard without soldering.",
    "Подключение DFR0845 к контроллеру или макетной плате без пайки.",
    "Das DFR0845 ohne Löten mit einem Controller oder Steckbrett verbinden.",
    "Conectar el DFR0845 a un controlador o a una placa de pruebas sin soldar.",
  ],
  care: [
    "The position in the plug sets the function, not the wire color. Read the labels on the module and connect with the power off.",
    "Назначение определяет место в штекере, а не цвет провода. Читайте подписи на модуле и подключайте без питания.",
    "Die Position im Stecker bestimmt die Funktion, nicht die Aderfarbe. Die Beschriftung des Moduls lesen und ohne Spannung anschließen.",
    "La posición en el conector define la función, no el color del hilo. Lee las marcas del módulo y conéctalo sin alimentación.",
  ],
};
