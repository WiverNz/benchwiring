import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "A small camera board with 2 megapixels and pins on its back. It was made for controllers with a camera interface.",
    "Небольшая плата камеры на 2 мегапикселя с контактами сзади. Рассчитана на контроллеры с интерфейсом камеры.",
    "Eine kleine Kameraplatine mit 2 Megapixeln und Stiften auf der Rückseite. Sie ist für Controller mit Kameraschnittstelle gedacht.",
    "Una placa de cámara pequeña de 2 megapíxeles con pines detrás. Está pensada para controladores con interfaz de cámara.",
  ],
  works: [
    "Eight data lines and three timing lines go straight to the controller. The camera keeps nothing, so a picture that is not read in time is lost. The sensor can compress the picture before it sends it.",
    "Восемь линий данных и три линии синхронизации идут прямо в контроллер. Камера ничего не хранит, и не прочитанный вовремя снимок теряется. Сенсор может сжать снимок перед передачей.",
    "Acht Datenleitungen und drei Taktleitungen führen direkt zum Controller. Die Kamera speichert nichts, ein nicht rechtzeitig gelesenes Bild geht verloren. Der Sensor kann das Bild vor dem Senden komprimieren.",
    "Ocho líneas de datos y tres de sincronización van directas al controlador. La cámara no guarda nada, y una imagen no leída a tiempo se pierde. El sensor puede comprimir la imagen antes de enviarla.",
  ],
  uses: [
    "Camera experiments with boards that have many free pins, such as the larger ESP32-S3 board.",
    "Опыты с камерой на платах с большим числом свободных выводов, например на большой плате ESP32-S3.",
    "Kameraversuche mit Platinen, die viele freie Pins haben, etwa der größeren ESP32-S3-Platine.",
    "Pruebas de cámara con placas que tienen muchos pines libres, como la placa ESP32-S3 grande.",
  ],
  care: [
    "It takes 3.3 V. Count the pins from the mark, the header is on the back and appears mirrored there. Measure the signal level before the first connection. Keep the jumper wires short.",
    "Питание 3,3 В. Считайте контакты от метки: гребёнка на обратной стороне и там выглядит зеркально. Перед первым подключением измерьте уровень сигналов. Провода берите короткие.",
    "Sie arbeitet mit 3,3 V. Die Stifte ab der Markierung zählen, die Leiste sitzt hinten und erscheint dort gespiegelt. Vor dem ersten Anschluss den Signalpegel messen. Die Steckbrücken kurz halten.",
    "Funciona con 3,3 V. Cuenta los pines desde la marca: el conector está detrás y allí se ve en espejo. Mide el nivel de las señales antes de la primera conexión. Usa cables cortos.",
  ],
  source: "https://www.olimex.com/Products/Components/Camera/CAMERA-OV2640/",
};
