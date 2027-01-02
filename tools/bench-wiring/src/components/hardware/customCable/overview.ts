import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A cable you describe yourself: what is at each end and which colors its conductors have.",
    "Кабель, который вы описываете сами: что стоит на каждом конце и каких цветов его жилы.",
    "Ein Kabel, das Sie selbst beschreiben: was an jedem Ende sitzt und welche Farben die Adern haben.",
    "Un cable que describes tú: qué hay en cada extremo y de qué colores son sus hilos.",
  ],
  works: [
    "End A can be a keyed plug for a module socket, Dupont contacts or stripped wires. Each conductor then runs to end B, where it ends in a Dupont contact, in one shared housing or stripped.",
    "Конец A может быть штекером с ключом для разъёма модуля, контактами Dupont или зачищенными проводами. Каждая жила идёт к концу B и заканчивается контактом Dupont, общей колодкой или зачищенным концом.",
    "Ende A kann ein kodierter Stecker für eine Modulbuchse, Dupont-Kontakte oder abisolierte Adern sein. Jede Ader läuft zu Ende B und endet dort in einem Dupont-Kontakt, einem gemeinsamen Gehäuse oder abisoliert.",
    "El extremo A puede ser un conector con guía para un módulo, contactos Dupont o hilos pelados. Cada hilo va al extremo B y acaba en un contacto Dupont, en una carcasa común o pelado.",
  ],
  uses: [
    "Drawing a cable that came with a module or one you made, without a new part in the catalog.",
    "Чтобы нарисовать кабель из комплекта модуля или свой собственный без новой детали в каталоге.",
    "Ein mitgeliefertes oder selbst gebautes Kabel zeichnen, ohne neues Bauteil im Katalog.",
    "Dibujar un cable incluido con un módulo o hecho por ti, sin una pieza nueva en el catálogo.",
  ],
  care: [
    "Colors only tell conductors apart. Trace which position of end A reaches which end B before power, and check current and voltage ratings yourself.",
    "Цвет только различает жилы. До подачи питания прозвоните, какая позиция конца A приходит к какому концу B, и сами проверьте допустимые ток и напряжение.",
    "Farben unterscheiden nur die Adern. Vor dem Einschalten prüfen, welche Position von Ende A zu welchem Ende B führt, und Strom und Spannung selbst prüfen.",
    "Los colores solo distinguen los hilos. Antes de alimentar comprueba qué posición de A llega a cada extremo B y verifica tú la corriente y la tensión admitidas.",
  ],
};
