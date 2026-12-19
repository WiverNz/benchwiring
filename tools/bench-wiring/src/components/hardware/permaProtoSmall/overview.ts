import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A breadboard layout for a small mint tin. Its two rails run through the middle.",
    "Расположение макетной платы для маленькой жестяной коробки. Две её шины проходят посередине.",
    "Ein Steckbrett-Lochbild für eine kleine Pfefferminzdose. Die zwei Schienen laufen durch die Mitte.",
    "La disposición de una placa de pruebas para una lata pequeña. Sus dos carriles pasan por el centro.",
  ],
  works: [
    "Copper joins the five holes of each half column. Two rails lie in the gap between the halves. Holes at both ends stand alone.",
    "Медь соединяет пять отверстий каждой половины колонки. Две шины лежат между половинами. Отверстия у краёв стоят отдельно.",
    "Kupfer verbindet die fünf Löcher jeder Spaltenhälfte. Zwei Schienen liegen im Spalt zwischen den Hälften. Die Löcher an beiden Enden stehen allein.",
    "El cobre une los cinco orificios de cada media columna. Dos carriles están en el hueco entre las mitades. Los orificios de ambos extremos están separados.",
  ],
  uses: [
    "A very small finished device, such as one sensor with its supply.",
    "Очень маленькое готовое устройство, например один датчик с питанием.",
    "Ein sehr kleines fertiges Gerät, etwa ein Sensor mit seiner Versorgung.",
    "Un equipo terminado muy pequeño, por ejemplo un sensor con su alimentación.",
  ],
  care: [
    "The tin is metal. Insulate it from every joint. Look at the print for plus and minus. From the solder side left and right are swapped. Not for pump current.",
    "Коробка металлическая. Изолируйте от неё все пайки. Плюс и минус смотрите по надписи. Со стороны пайки левая и правая стороны меняются местами. Не для тока насоса.",
    "Die Dose ist aus Metall. Jede Lötstelle davon isolieren. Plus und Minus am Aufdruck ablesen. Von der Lötseite sind links und rechts vertauscht. Nicht für Pumpenstrom.",
    "La lata es de metal. Aísla de ella todas las soldaduras. Mira la impresión para el positivo y el negativo. Desde el lado de soldadura izquierda y derecha se invierten. No sirve para la corriente de una bomba.",
  ],
  source: "https://github.com/adafruit/Adafruit-Perma-Proto-PCB",
};
