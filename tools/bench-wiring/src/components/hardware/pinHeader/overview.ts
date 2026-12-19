import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A strip of four metal pins. It turns breadboard holes or solder pads into contacts for jumper wires with female ends.",
    "Планка с четырьмя металлическими штырями. Она превращает отверстия макетной платы или площадки в контакты для перемычек с гнёздами.",
    "Eine Leiste mit vier Metallstiften. Sie macht aus Steckbrettlöchern oder Lötpunkten Kontakte für Steckbrücken mit Buchsen.",
    "Una tira de cuatro pines metálicos. Convierte orificios de la placa o puntos de soldadura en contactos para puentes con extremo hembra.",
  ],
  works: [
    "Each pin passes straight through the plastic. The lower end goes into the board, the upper end takes a female socket.",
    "Каждый штырь проходит сквозь пластик насквозь. Нижний конец вставляют в плату, на верхний надевают гнездо.",
    "Jeder Stift geht gerade durch den Kunststoff. Das untere Ende steckt in der Platine, auf das obere kommt eine Buchse.",
    "Cada pin atraviesa el plástico. El extremo inferior entra en la placa y el superior recibe un conector hembra.",
  ],
  uses: [
    "Connecting female jumper wires to a breadboard, fitting a module with plug-in contacts.",
    "Подключение перемычек с гнёздами к макетной плате, установка разъёма на модуль.",
    "Steckbrücken mit Buchsen an ein Steckbrett anschließen, ein Modul steckbar machen.",
    "Conectar puentes hembra a una placa de pruebas o dotar a un módulo de contactos enchufables.",
  ],
  care: [
    "The four pins are separate. Bare pins can touch each other or a tool, so fit and remove wires with the power off. Not for pump current.",
    "Четыре штыря не соединены между собой. Голые штыри может замкнуть инструмент или другой провод, поэтому работайте без питания. Не для тока насоса.",
    "Die vier Stifte sind getrennt. Blanke Stifte können sich oder ein Werkzeug berühren, deshalb nur ohne Spannung stecken. Nicht für Pumpenstrom.",
    "Los cuatro pines están separados. Los pines desnudos pueden tocarse entre sí o con una herramienta, trabaja sin alimentación. No sirve para la corriente de una bomba.",
  ],
};
