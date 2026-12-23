import type { Overview } from "../shared/contract.ts";
import { dvpCare, dvpUses } from "../shared/dvpOverview.ts";

export const overview: Overview = {
  summary: [
    "A small and common camera with 2 megapixels. It compresses pictures itself, which saves memory in the controller.",
    "Небольшая распространённая камера на 2 мегапикселя. Она сама сжимает снимки и экономит память контроллера.",
    "Eine kleine, verbreitete Kamera mit 2 Megapixeln. Sie komprimiert Bilder selbst und spart so Speicher im Controller.",
    "Una cámara pequeña y común de 2 megapíxeles. Comprime las imágenes ella misma y ahorra memoria en el controlador.",
  ],
  works: [
    "The sensor sends the picture over eight parallel lines together with a clock. The controller sets size and exposure over two more lines. The board supplies all voltages through the flat cable.",
    "Сенсор передаёт снимок по восьми параллельным линиям вместе с тактовым сигналом. Размер и экспозицию контроллер задаёт ещё по двум линиям. Все напряжения приходят с платы по шлейфу.",
    "Der Sensor sendet das Bild über acht parallele Leitungen mit einem Takt. Größe und Belichtung stellt der Controller über zwei weitere ein. Alle Spannungen kommen über das Flachkabel von der Platine.",
    "El sensor envía la imagen por ocho líneas paralelas junto con un reloj. El controlador ajusta tamaño y exposición por otras dos. La placa entrega todas las tensiones por el cable plano.",
  ],
  uses: dvpUses,
  care: dvpCare,
  source: "https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/",
};
