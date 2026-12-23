import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A controller board with Wi-Fi, a charger and a socket for a flat camera cable. It also works well without a camera.",
    "Плата контроллера с Wi-Fi, зарядкой и разъёмом для шлейфа камеры. Хорошо работает и без камеры.",
    "Eine Controller-Platine mit WLAN, Laderegler und Buchse für ein flaches Kamerakabel. Sie arbeitet auch ohne Kamera gut.",
    "Una placa con Wi-Fi, cargador y zócalo para el cable plano de una cámara. También funciona bien sin cámara.",
  ],
  works: [
    "The camera cable carries picture data, clock and three supplies at once. Its data lines are also on the headers, so those pins are free only while the socket stays empty. Extra memory holds whole pictures.",
    "Шлейф камеры несёт сразу данные снимка, такт и три напряжения. Эти линии выведены и на гребёнки, поэтому такие контакты свободны только при пустом разъёме. Дополнительная память вмещает целые снимки.",
    "Das Kamerakabel führt Bilddaten, Takt und drei Spannungen zugleich. Die Datenleitungen liegen auch an den Leisten, diese Pins sind also nur bei leerer Buchse frei. Zusatzspeicher fasst ganze Bilder.",
    "El cable de la cámara lleva a la vez datos, reloj y tres tensiones. Esas líneas llegan también a los conectores, así que esos pines solo están libres con el zócalo vacío. La memoria adicional guarda imágenes completas.",
  ],
  uses: [
    "One device for soil, light, watering and pictures of the plant, with many pins left for sensors.",
    "Одно устройство для почвы, света, полива и снимков растения, для датчиков остаётся много контактов.",
    "Ein Gerät für Boden, Licht, Bewässerung und Pflanzenbilder, mit vielen freien Pins für Sensoren.",
    "Un solo equipo para suelo, luz, riego y fotos de la planta, con muchos pines libres para sensores.",
  ],
  care: [
    "Solder the headers before use. Signals take 3.3 V. Measure the battery polarity before the first connection. The printed 5 V contact drops to the cell voltage when USB is removed. Look up the board version, the camera supply differs.",
    "Перед работой припаяйте гребёнки. Сигналы рассчитаны на 3,3 В. Полярность батареи измерьте до первого подключения. Без USB на контакте 5 В остаётся напряжение элемента. Посмотрите версию платы: питание камеры отличается.",
    "Vor der Nutzung die Stiftleisten einlöten. Signale vertragen 3,3 V. Vor dem ersten Anschluss die Akkupolarität messen. Ohne USB fällt der 5-V-Kontakt auf die Zellenspannung. Die Platinenversion nachsehen, die Kameraversorgung ist verschieden.",
    "Suelda los conectores antes de usarla. Las señales admiten 3,3 V. Mide la polaridad de la batería antes de conectarla. Sin USB, el contacto de 5 V baja a la tensión de la celda. Mira la versión de la placa, la alimentación de la cámara cambia.",
  ],
};
