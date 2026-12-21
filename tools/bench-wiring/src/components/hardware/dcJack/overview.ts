import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A round DC socket to solder to your own cable. It takes a plug with a hole for the 2.1 mm center pin.",
    "Круглое гнездо питания, которое припаивают к своему кабелю. Принимает штекер с отверстием под штырь 2,1 мм.",
    "Eine runde DC-Buchse zum Anlöten an ein eigenes Kabel. Sie nimmt einen Stecker mit Loch für den 2,1-mm-Mittelstift auf.",
    "Una toma redonda de CC para soldar a tu propio cable. Admite un conector con hueco para el pin central de 2,1 mm.",
  ],
  works: [
    "The center pin touches the inside of the plug, a spring touches its outer sleeve. Both contacts stay separate and end at two solder lugs.",
    "Центральный штырь касается внутренней части штекера, пружина - внешней гильзы. Контакты разделены и выведены на два лепестка под пайку.",
    "Der Mittelstift berührt das Innere des Steckers, eine Feder die äußere Hülse. Beide Kontakte bleiben getrennt und enden an zwei Lötfahnen.",
    "El pin central toca el interior del conector y un muelle toca el casquillo. Ambos contactos quedan separados y terminan en dos terminales de soldar.",
  ],
  uses: [
    "Giving a box or a cable a removable power input for a plug-in supply.",
    "Съёмный вход питания для корпуса или кабеля от сетевого блока.",
    "Einem Gehäuse oder Kabel einen steckbaren Eingang für ein Netzteil geben.",
    "Dar a una caja o a un cable una entrada desmontable para una fuente de alimentación.",
  ],
  care: [
    "Mark the polarity on the cable after measuring it with the real supply. Check that the socket is deep enough for a 10 mm plug. The rating depends on the part you buy.",
    "Измерьте полярность с реальным блоком и подпишите её на кабеле. Проверьте, что гнездо принимает штекер длиной 10 мм. Допустимый ток зависит от купленной детали.",
    "Polarität mit dem echten Netzteil messen und am Kabel notieren. Prüfen, ob die Buchse tief genug für einen 10-mm-Stecker ist. Die Belastbarkeit hängt vom gekauften Teil ab.",
    "Mide la polaridad con la fuente real y márcala en el cable. Comprueba que la toma admite un conector de 10 mm. La capacidad depende de la pieza que compres.",
  ],
};
