import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A half-size breadboard layout cut to fit a mint tin, with extra single holes at both ends.",
    "Расположение половинной макетной платы под размер жестяной коробки от мятных конфет, с отдельными отверстиями по краям.",
    "Das Lochbild eines halben Steckbretts, passend für eine Pfefferminzdose, mit einzelnen Löchern an beiden Enden.",
    "La disposición de media placa de pruebas con la medida de una lata de caramelos, con orificios sueltos en ambos extremos.",
  ],
  works: [
    "Copper joins the five holes of each half column. Four rails run along 26 columns. Holes at both ends stand alone.",
    "Медь соединяет пять отверстий каждой половины колонки. Четыре шины идут вдоль 26 колонок. Отверстия у краёв стоят отдельно.",
    "Kupfer verbindet die fünf Löcher jeder Spaltenhälfte. Vier Schienen laufen an 26 Spalten entlang. Die Löcher an beiden Enden stehen allein.",
    "El cobre une los cinco orificios de cada media columna. Cuatro carriles recorren 26 columnas. Los orificios de ambos extremos están separados.",
  ],
  uses: [
    "A finished device in a mint tin, with room for a module and its connectors.",
    "Готовое устройство в жестяной коробке, где помещаются модуль и его разъёмы.",
    "Ein fertiges Gerät in einer Dose, mit Platz für ein Modul und seine Anschlüsse.",
    "Un equipo terminado en una lata, con sitio para un módulo y sus conectores.",
  ],
  care: [
    "The tin is metal. Insulate it from every joint. Look at the print for plus and minus. From the solder side left and right are swapped. Not for pump current.",
    "Коробка металлическая. Изолируйте от неё все пайки. Плюс и минус смотрите по надписи. Со стороны пайки левая и правая стороны меняются местами. Не для тока насоса.",
    "Die Dose ist aus Metall. Jede Lötstelle davon isolieren. Plus und Minus am Aufdruck ablesen. Von der Lötseite sind links und rechts vertauscht. Nicht für Pumpenstrom.",
    "La lata es de metal. Aísla de ella todas las soldaduras. Mira la impresión para el positivo y el negativo. Desde el lado de soldadura izquierda y derecha se invierten. No sirve para la corriente de una bomba.",
  ],
  source: "https://github.com/adafruit/Adafruit-Perma-Proto-PCB",
};
