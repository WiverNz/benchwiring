import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A round DC plug to solder to your own cable. It fits sockets with a 2.1 mm center pin.",
    "Круглый штекер питания, который припаивают к своему кабелю. Подходит к гнёздам со штырём 2,1 мм.",
    "Ein runder DC-Stecker zum Anlöten an ein eigenes Kabel. Er passt in Buchsen mit 2,1-mm-Mittelstift.",
    "Un conector redondo de CC para soldar a tu propio cable. Encaja en tomas con pin central de 2,1 mm.",
  ],
  works: [
    "The hollow inside and the outer metal sleeve are two separate contacts. Each has its own solder lug under the cover.",
    "Внутренний канал и внешняя металлическая гильза - два отдельных контакта. У каждого свой вывод под пайку внутри корпуса.",
    "Die Innenseite und die äußere Metallhülse sind zwei getrennte Kontakte. Jeder hat unter der Kappe eine eigene Lötfahne.",
    "El interior hueco y el casquillo metálico exterior son dos contactos separados. Cada uno tiene su terminal de soldar bajo la tapa.",
  ],
  uses: [
    "Making a cable from a switch or terminal to a lamp, camera or router.",
    "Изготовление кабеля от ключа или клеммы к лампе, камере или роутеру.",
    "Ein Kabel vom Schalter oder von der Klemme zu Lampe, Kamera oder Router bauen.",
    "Hacer un cable desde un interruptor o borne hasta una lámpara, una cámara o un router.",
  ],
  care: [
    "Nothing on the plug tells which contact is positive. Measure the supply first and write it down. A 2.5 mm version looks alike and makes poor contact.",
    "По штекеру не видно, где плюс. Сначала измерьте блок питания и запишите результат. Вариант 2,5 мм выглядит так же и даёт плохой контакт.",
    "Dem Stecker sieht man nicht an, welcher Kontakt positiv ist. Erst das Netzteil messen und notieren. Eine 2,5-mm-Version sieht gleich aus und hat schlechten Kontakt.",
    "El conector no muestra cuál contacto es positivo. Mide antes la fuente y apúntalo. Una versión de 2,5 mm parece igual y hace mal contacto.",
  ],
};
