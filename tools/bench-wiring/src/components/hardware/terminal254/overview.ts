import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A very small screw terminal that is soldered to a board. It lets you connect and remove wires with a screwdriver.",
    "Очень маленькая винтовая клемма, которую впаивают в плату. Провода подключают и отключают отвёрткой.",
    "Eine sehr kleine Schraubklemme zum Einlöten. Drähte lassen sich mit dem Schraubendreher anschließen und lösen.",
    "Un borne de tornillo muy pequeño que se suelda a una placa. Permite conectar y quitar cables con un destornillador.",
  ],
  works: [
    "Each opening is joined to the solder pin behind it and to nothing else. The screw presses a metal cage onto the stripped wire end.",
    "Каждое отверстие соединено только со своим выводом под пайку. Винт прижимает металлическую рамку к зачищенному концу провода.",
    "Jede Öffnung ist nur mit dem Lötstift dahinter verbunden. Die Schraube drückt einen Metallkäfig auf das abisolierte Drahtende.",
    "Cada entrada está unida solo a su pin de soldar. El tornillo aprieta una jaula metálica contra el extremo pelado del cable.",
  ],
  uses: [
    "Sensor cables, bus lines and small supplies on a soldered prototype that must stay removable.",
    "Кабели датчиков, шины и небольшое питание на паяном прототипе, если их нужно отключать.",
    "Sensorkabel, Busleitungen und kleine Versorgungen auf einem gelöteten Prototyp, die lösbar bleiben sollen.",
    "Cables de sensores, líneas de bus y pequeñas alimentaciones en un prototipo soldado que deban poder quitarse.",
  ],
  care: [
    "The maker rates it for 6 A, but thin board strips take less. It wants 1.3 mm holes, so try it in your board before soldering. Tighten gently, the screw is tiny. Pull each wire to check it.",
    "Производитель допускает 6 А, но тонкие дорожки выдержат меньше. Нужны отверстия 1,3 мм, поэтому примерьте клемму до пайки. Затягивайте осторожно, винт крошечный. Проверьте каждый провод, потянув за него.",
    "Der Hersteller nennt 6 A, dünne Leiterbahnen vertragen weniger. Sie braucht 1,3-mm-Löcher, also vor dem Löten einstecken. Vorsichtig anziehen, die Schraube ist winzig. An jedem Draht zur Probe ziehen.",
    "El fabricante indica 6 A, pero las pistas finas aguantan menos. Necesita orificios de 1,3 mm, así que pruébalo antes de soldar. Aprieta con cuidado, el tornillo es diminuto. Tira de cada cable para comprobarlo.",
  ],
};
