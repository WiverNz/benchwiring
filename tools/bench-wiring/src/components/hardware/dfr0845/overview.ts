import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A converter between a microcontroller's UART and an RS485 bus. It keeps both sides electrically isolated and can power a small sensor with 12 V.",
    "Преобразователь между UART микроконтроллера и шиной RS485. Он электрически изолирует обе стороны и может питать небольшой датчик напряжением 12 В.",
    "Ein Wandler zwischen dem UART eines Mikrocontrollers und einem RS485-Bus. Er trennt beide Seiten galvanisch und kann einen kleinen Sensor mit 12 V versorgen.",
    "Un convertidor entre el UART de un microcontrolador y un bus RS485. Aísla eléctricamente ambos lados y puede alimentar un sensor pequeño con 12 V.",
  ],
  works: [
    "The controller sends on T and receives on R. The module turns this into the difference between lines A and B, which survives long cables and noise.",
    "Контроллер передаёт на T и принимает с R. Модуль превращает сигнал в разность между линиями A и B, которая выдерживает длинные кабели и помехи.",
    "Der Controller sendet an T und empfängt an R. Das Modul macht daraus die Differenz der Leitungen A und B, die lange Kabel und Störungen verträgt.",
    "El controlador envía por T y recibe por R. El módulo lo convierte en la diferencia entre las líneas A y B, que resiste cables largos y ruido.",
  ],
  uses: [
    "Reading Modbus sensors such as the SEN0601 from an ESP32, links over longer distances and in noisy surroundings.",
    "Чтение датчиков Modbus, например SEN0601, с помощью ESP32, связь на большие расстояния и рядом с источниками помех.",
    "Modbus-Sensoren wie den SEN0601 mit einem ESP32 auslesen, Verbindungen über größere Strecken und in gestörter Umgebung.",
    "Leer sensores Modbus como el SEN0601 desde un ESP32, y enlaces a mayor distancia o en entornos con ruido.",
  ],
  care: [
    "Power the logic side from 3.3 V with an ESP32. The 12 V output gives at most 2 W. Keep the isolated ground apart from the logic ground, or the isolation is lost.",
    "С ESP32 питайте логическую сторону от 3,3 В. Выход 12 В отдаёт не более 2 Вт. Не соединяйте изолированную землю с логической, иначе изоляция пропадёт.",
    "Die Logikseite mit einem ESP32 aus 3,3 V versorgen. Der 12-V-Ausgang liefert höchstens 2 W. Isolierte Masse und Logikmasse getrennt halten, sonst entfällt die Trennung.",
    "Con un ESP32 alimenta el lado lógico a 3,3 V. La salida de 12 V da como máximo 2 W. Mantén la masa aislada separada de la masa lógica o se pierde el aislamiento.",
  ],
};
