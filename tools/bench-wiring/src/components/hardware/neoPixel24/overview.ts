import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "The NeoPixel ring links 24 individually controlled RGB LEDs in a single data chain.",
    "Кольцо NeoPixel объединяет 24 адресных светодиода RGB в цепочку данных.",
    "Der NeoPixel-Ring verbindet 24 einzeln steuerbare RGB-LEDs in einer Datenkette.",
    "El anillo NeoPixel encadena 24 LED RGB de control individual por una línea.",
  ],
  works: [
    "Feed data to DIN and use DOUT for the next ring. Check logic levels and supply current.",
    "Подайте данные на DIN и используйте DOUT для следующего кольца. Проверьте уровни и ток.",
    "Daten an DIN legen und DOUT für den nächsten Ring nutzen. Pegel und Strom prüfen.",
    "Usa DIN para datos y DOUT para el siguiente anillo. Revisa los niveles y la corriente.",
  ],
  uses: [
    "Use sectors of the ring to show a level or alert state.",
    "Отображайте уровень или предупреждение секторами кольца.",
    "Mit den Segmenten des Rings einen Füllstand oder Alarm anzeigen.",
    "Usa sectores del anillo para mostrar un nivel o una alarma.",
  ],
  care: [
    "With power off, match the contact labels to the part. The drawing shows functions, not a drilling template.",
    "Без питания сверьте маркировку контактов с деталью. Схема показывает функции, размеры условны.",
    "Die Anschlüsse stromlos mit dem Bauteil abgleichen. Die Zeichnung ist keine Bohrschablone.",
    "Sin alimentación, compara los contactos con la pieza. El dibujo no es una plantilla de montaje.",
  ],
};
