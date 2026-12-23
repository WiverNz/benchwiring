import type { Overview } from "../shared/contract.ts";
import { dvpCare, dvpUses } from "../shared/dvpOverview.ts";

export const overview: Overview = {
  summary: [
    "The camera that DFRobot now packs with its larger ESP32-S3 board. It has 2 megapixels and sends uncompressed pictures.",
    "Камера, которую DFRobot сейчас кладёт в комплект большой платы ESP32-S3. У неё 2 мегапикселя, снимки она передаёт без сжатия.",
    "Die Kamera, die DFRobot jetzt seiner größeren ESP32-S3-Platine beilegt. Sie hat 2 Megapixel und sendet unkomprimierte Bilder.",
    "La cámara que DFRobot incluye ahora con su placa ESP32-S3 grande. Tiene 2 megapíxeles y envía imágenes sin comprimir.",
  ],
  works: [
    "Every picture arrives as plain color values over eight parallel lines. That needs much more memory than a compressed picture. The controller has to make the JPEG file itself before it sends or stores it.",
    "Каждый снимок приходит простыми значениями цвета по восьми параллельным линиям. Памяти нужно намного больше, чем для сжатого. Файл JPEG перед отправкой или записью создаёт сам контроллер.",
    "Jedes Bild kommt als reine Farbwerte über acht parallele Leitungen. Das braucht viel mehr Speicher als ein komprimiertes Bild. Die JPEG-Datei muss der Controller vor dem Senden oder Speichern selbst erzeugen.",
    "Cada imagen llega como valores de color por ocho líneas paralelas. Eso exige mucha más memoria que una imagen comprimida. El controlador debe crear el archivo JPEG antes de enviarlo o guardarlo.",
  ],
  uses: dvpUses,
  care: dvpCare,
  source: "https://wiki.dfrobot.com/dfr0975/",
};
