import type { Overview } from "../shared/contract.ts";
import { spiCameraUses } from "../shared/spiCamera.ts";

export const overview: Overview = {
  summary: [
    "A 2 megapixel camera that keeps each picture in its own memory. Even a small controller can fetch it at leisure.",
    "Камера на 2 мегапикселя, которая держит снимок в собственной памяти. Забрать его не спеша может даже маленький контроллер.",
    "Eine Kamera mit 2 Megapixeln, die jedes Bild im eigenen Speicher hält. Auch ein kleiner Controller kann es in Ruhe abholen.",
    "Una cámara de 2 megapíxeles que guarda cada imagen en su propia memoria. Hasta un controlador pequeño puede recogerla con calma.",
  ],
  works: [
    "The controller sets up the sensor over I²C and asks for a picture over SPI. The camera stores the finished JPEG in its buffer. The controller then reads it in pieces over SPI.",
    "Контроллер настраивает сенсор по I²C и запрашивает снимок по SPI. Камера сохраняет готовый JPEG в буфере, затем контроллер читает его по SPI частями.",
    "Der Controller stellt den Sensor über I²C ein und fordert über SPI ein Bild an. Die Kamera legt das fertige JPEG im Puffer ab. Danach liest der Controller es stückweise über SPI.",
    "El controlador configura el sensor por I²C y pide una imagen por SPI. La cámara guarda el JPEG terminado en su búfer. Después el controlador lo lee por partes a través de SPI.",
  ],
  uses: spiCameraUses,
  care: [
    "Use 3.3 V with a 3.3 V controller. Keep the wires short, long jumpers disturb SPI. It is made for single pictures, not for smooth video. Keep moisture off the board and the lens.",
    "С контроллером на 3,3 В используйте питание 3,3 В. Провода делайте короткими: длинные перемычки мешают SPI. Камера рассчитана на отдельные снимки, не на плавное видео. Берегите плату и объектив от влаги.",
    "Mit einem 3,3-V-Controller 3,3 V verwenden. Leitungen kurz halten, lange Steckbrücken stören SPI. Sie ist für Einzelbilder gedacht, nicht für flüssiges Video. Platine und Objektiv trocken halten.",
    "Usa 3,3 V con un controlador de 3,3 V. Mantén los cables cortos, los largos perturban el SPI. Está pensada para fotos sueltas, no para vídeo fluido. Protege la placa y la lente de la humedad.",
  ],
  source: "https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/",
};
