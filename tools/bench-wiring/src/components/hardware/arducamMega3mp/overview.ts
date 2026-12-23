import type { Overview } from "../shared/contract.ts";
import { spiCameraUses } from "../shared/spiCamera.ts";

export const overview: Overview = {
  summary: [
    "A ready camera in a small case with 3 megapixels. Six wires are enough, and nearly every controller can use it.",
    "Готовая камера на 3 мегапикселя в маленьком корпусе. Достаточно шести проводов, подойдёт почти любой контроллер.",
    "Eine fertige Kamera mit 3 Megapixeln im kleinen Gehäuse. Sechs Adern genügen, und fast jeder Controller kann sie nutzen.",
    "Una cámara lista de 3 megapíxeles en una caja pequeña. Bastan seis hilos y casi cualquier controlador puede usarla.",
  ],
  works: [
    "The controller sends simple commands over SPI. The camera takes the picture, keeps it in its memory and hands it out byte by byte. A slow controller only needs more time and loses nothing.",
    "Контроллер посылает по SPI простые команды. Камера делает снимок, хранит его в памяти и отдаёт байт за байтом. Медленному контроллеру нужно лишь больше времени, данные не теряются.",
    "Der Controller sendet einfache Befehle über SPI. Die Kamera nimmt das Bild auf, behält es im Speicher und gibt es Byte für Byte heraus. Ein langsamer Controller braucht nur mehr Zeit und verliert nichts.",
    "El controlador envía órdenes sencillas por SPI. La cámara toma la foto, la guarda en su memoria y la entrega byte a byte. Un controlador lento solo necesita más tiempo y no pierde nada.",
  ],
  uses: spiCameraUses,
  care: [
    "It needs up to 154 mA while it works, more than most sensors. Signals are safe for 3.3 V controllers, still use 3.3 V as the supply there. The case is not waterproof.",
    "Во время работы ей нужно до 154 мА, больше, чем большинству датчиков. С контроллером на 3,3 В и питание берите 3,3 В. Корпус не защищён от воды.",
    "Im Betrieb braucht sie bis zu 154 mA, mehr als die meisten Sensoren. An einem 3,3-V-Controller auch mit 3,3 V versorgen. Das Gehäuse ist nicht wasserdicht.",
    "En funcionamiento consume hasta 154 mA, más que la mayoría de los sensores. Con un controlador de 3,3 V, aliméntala también con 3,3 V. La caja no es impermeable.",
  ],
  source: "https://docs.arducam.com/Arduino-SPI-camera/MEGA-SPI/MEGA-SPI-Camera/",
};
