import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "A wide-angle camera with 5 megapixels on a board with pins. It needs a fast controller with many free pins.",
    "Широкоугольная камера на 5 мегапикселей на плате с контактами. Ей нужен быстрый контроллер с большим числом свободных выводов.",
    "Eine Weitwinkelkamera mit 5 Megapixeln auf einer Platine mit Stiften. Sie braucht einen schnellen Controller mit vielen freien Pins.",
    "Una cámara gran angular de 5 megapíxeles en una placa con pines. Necesita un controlador rápido con muchos pines libres.",
  ],
  works: [
    "The sensor puts out the picture over eight lines at once, without storing it. A clock tells the controller when each piece is valid. Regulators and pull-ups are on the board, so a single supply is enough.",
    "Сенсор выдаёт снимок сразу по восьми линиям и не хранит его. Такт показывает контроллеру, когда данные верны. Стабилизаторы и подтяжки уже на плате, достаточно одного питания.",
    "Der Sensor gibt das Bild über acht Leitungen gleichzeitig aus, ohne es zu speichern. Ein Takt zeigt dem Controller, wann die Daten gültig sind. Regler und Pull-ups sind auf der Platine, eine Versorgung genügt.",
    "El sensor entrega la imagen por ocho líneas a la vez, sin guardarla. Un reloj indica al controlador cuándo son válidos los datos. Los reguladores y pull-ups están en la placa, basta una alimentación.",
  ],
  uses: [
    "Trying a parallel camera on a breadboard, wide views over several pots.",
    "Опыты с параллельной камерой на макетной плате, широкий обзор нескольких горшков.",
    "Versuche mit einer parallelen Kamera auf dem Steckbrett, weiter Blick über mehrere Töpfe.",
    "Pruebas con una cámara paralela en protoboard, vista amplia de varias macetas.",
  ],
  care: [
    "Feed it only regulated 3.3 V. Solder the pins first. Short, equal wires matter, because the clock runs at 24 MHz. Check that no display on the same bus uses the address of the camera.",
    "Подавайте только стабильные 3,3 В. Сначала припаяйте контакты. Важны короткие одинаковые провода: такт работает на 24 МГц. Проверьте, что дисплей на той же шине не занимает адрес камеры.",
    "Nur geregelte 3,3 V anlegen. Zuerst die Stifte einlöten. Kurze, gleich lange Leitungen sind wichtig, denn der Takt läuft mit 24 MHz. Prüfen, dass kein Display am selben Bus die Adresse der Kamera nutzt.",
    "Aliméntala solo con 3,3 V regulados. Suelda antes los pines. Importan los cables cortos e iguales, porque el reloj va a 24 MHz. Comprueba que ninguna pantalla del mismo bus use la dirección de la cámara.",
  ],
  source: "https://learn.adafruit.com/adafruit-ov5640-camera-breakout",
};
