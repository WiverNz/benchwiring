import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "The cable supplied with the DFR0457. It leads the three contacts of its Gravity socket to one female housing for a header.",
    "Кабель из комплекта DFR0457. Он выводит три контакта разъёма Gravity на одну колодку с гнёздами для гребёнки.",
    "Das dem DFR0457 beiliegende Kabel. Es führt die drei Kontakte der Gravity-Buchse auf ein Buchsengehäuse für eine Stiftleiste.",
    "El cable incluido con el DFR0457. Lleva los tres contactos del conector Gravity a una carcasa hembra para un cabezal.",
  ],
  works: [
    "The white keyed plug fits the module one way round. The three wires end side by side in one black housing that slides onto three header pins.",
    "Белый штекер с ключом вставляется в модуль только одной стороной. Три провода заканчиваются рядом в одной чёрной колодке, которая надевается на три штыря.",
    "Der weiße kodierte Stecker passt nur in einer Richtung in das Modul. Die drei Adern enden nebeneinander in einem schwarzen Gehäuse, das auf drei Stifte geschoben wird.",
    "El conector blanco con guía entra en el módulo en un solo sentido. Los tres hilos acaban juntos en una carcasa negra que se inserta en tres pines.",
  ],
  uses: [
    "Connecting the switch input of a DFR0457 to a controller through a header on a breadboard.",
    "Подключение входа управления DFR0457 к контроллеру через гребёнку на макетной плате.",
    "Den Steuereingang eines DFR0457 über eine Stiftleiste auf dem Steckbrett mit einem Controller verbinden.",
    "Conectar la entrada de control de un DFR0457 a un controlador mediante un cabezal en una placa de pruebas.",
  ],
  care: [
    "The housing has no key and fits either way round, so check which wire lands on which pin. The position in the plug sets the function, not the color.",
    "У колодки нет ключа, она надевается любой стороной, поэтому проверьте, какой провод попал на какой штырь. Назначение задаёт место в штекере, а не цвет.",
    "Das Gehäuse hat keine Kodierung und passt in beiden Richtungen. Prüfen, welche Ader auf welchem Stift sitzt. Die Position im Stecker bestimmt die Funktion, nicht die Farbe.",
    "La carcasa no tiene guía y entra en ambos sentidos, así que comprueba qué hilo cae en cada pin. La posición en el conector define la función, no el color.",
  ],
};
