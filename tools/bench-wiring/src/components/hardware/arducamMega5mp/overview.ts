import type { Overview } from "../shared/contract.ts";
import { spiCameraUses } from "../shared/spiCamera.ts";

export const overview: Overview = {
  summary: [
    "The larger sister of the 3 megapixel model. It has 5 megapixels and focuses by itself, which helps with close leaves.",
    "Старшая модель рядом с версией на 3 мегапикселя. У неё 5 мегапикселей и автофокус, что удобно для листьев вблизи.",
    "Die größere Schwester des Modells mit 3 Megapixeln. Sie hat 5 Megapixel und stellt selbst scharf, was bei nahen Blättern hilft.",
    "La hermana mayor del modelo de 3 megapíxeles. Tiene 5 megapíxeles y enfoca sola, útil con hojas cercanas.",
  ],
  works: [
    "The controller sends simple commands over SPI. The camera takes the picture, keeps it in its memory and hands it out byte by byte. A slow controller only needs more time and loses nothing.",
    "Контроллер посылает по SPI простые команды. Камера делает снимок, хранит его в памяти и отдаёт байт за байтом. Медленному контроллеру нужно лишь больше времени, данные не теряются.",
    "Der Controller sendet einfache Befehle über SPI. Die Kamera nimmt das Bild auf, behält es im Speicher und gibt es Byte für Byte heraus. Ein langsamer Controller braucht nur mehr Zeit und verliert nichts.",
    "El controlador envía órdenes sencillas por SPI. La cámara toma la foto, la guarda en su memoria y la entrega byte a byte. Un controlador lento solo necesita más tiempo y no pierde nada.",
  ],
  uses: spiCameraUses,
  care: [
    "Give the lens a moment to focus before the picture. It takes up to 154 mA, so check the supply of the board. A picture in full size needs several seconds over SPI. Keep the case dry.",
    "Перед снимком дайте объективу навестись на резкость. Камера берёт до 154 мА, проверьте питание платы. Снимок полного размера передаётся по SPI несколько секунд. Держите корпус сухим.",
    "Dem Objektiv vor dem Bild Zeit zum Scharfstellen geben. Sie nimmt bis zu 154 mA auf, also die Versorgung der Platine prüfen. Ein Bild in voller Größe braucht über SPI mehrere Sekunden. Gehäuse trocken halten.",
    "Deja que la lente enfoque antes de la foto. Consume hasta 154 mA, así que comprueba la alimentación de la placa. Una imagen a tamaño completo tarda varios segundos por SPI. Mantén la caja seca.",
  ],
  source: "https://docs.arducam.com/Arduino-SPI-camera/MEGA-SPI/MEGA-SPI-Camera/",
};
