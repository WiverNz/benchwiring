import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A short cable from the Raspberry Pi Debug Probe kit. It leads the 3-pin debug socket of a Pico to three single jumper ends.",
    "Короткий кабель из набора Raspberry Pi Debug Probe. Он выводит 3-контактный разъём отладки Pico на три отдельных конца перемычек.",
    "Ein kurzes Kabel aus dem Set des Raspberry Pi Debug Probe. Es führt die 3-polige Debugbuchse eines Pico auf drei einzelne Steckbrückenenden.",
    "Un cable corto del kit Raspberry Pi Debug Probe. Lleva el conector de depuración de 3 pines de un Pico a tres extremos de puente sueltos.",
  ],
  works: [
    "The small keyed plug fits the socket one way round. Its three wires carry the debug clock, ground and debug data, each to a female socket for a header pin.",
    "Маленький штекер с ключом входит в разъём только одной стороной. Три провода несут такт отладки, землю и данные отладки, каждый к гнезду для штыря.",
    "Der kleine kodierte Stecker passt nur in einer Richtung. Seine drei Adern führen Debugtakt, Masse und Debugdaten, jede zu einer Buchse für einen Stift.",
    "El pequeño conector con guía entra en un solo sentido. Sus tres hilos llevan el reloj de depuración, la masa y los datos, cada uno a una hembra para un pin.",
  ],
  uses: [
    "Flashing and debugging a Pico from a second board or a debug probe with header pins.",
    "Прошивка и отладка Pico со второй платы или отладчика со штырями.",
    "Einen Pico von einer zweiten Platine oder einer Debug Probe mit Stiften flashen und debuggen.",
    "Programar y depurar un Pico desde otra placa o una sonda de depuración con pines.",
  ],
  care: [
    "The position in the plug sets the function: 1 is the clock, 2 is ground, 3 is data. The connector does not power the board. Plug it in with the power off.",
    "Назначение определяет место в штекере: 1 - такт, 2 - земля, 3 - данные. Разъём не питает плату. Подключайте без питания.",
    "Die Position im Stecker bestimmt die Funktion: 1 Takt, 2 Masse, 3 Daten. Der Anschluss versorgt die Platine nicht. Ohne Spannung einstecken.",
    "La posición en el conector define la función: 1 reloj, 2 masa, 3 datos. El conector no alimenta la placa. Conéctalo sin alimentación.",
  ],
};
