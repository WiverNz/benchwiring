import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A USB cable from a computer or charger to the board. It supplies 5 V and, with a data cable, also loads the program.",
    "USB-кабель от компьютера или зарядного устройства к плате. Он подаёт 5 В, а если поддерживает данные, через него загружают и программу.",
    "Ein USB-Kabel vom Computer oder Ladegerät zur Platine. Es liefert 5 V und überträgt mit Datenleitungen auch das Programm.",
    "Un cable USB del ordenador o cargador a la placa. Suministra 5 V y, si es de datos, también carga el programa.",
  ],
  works: [
    "The flat USB-A plug goes into the computer, the small Micro-B plug into the board. Inside are two supply wires and, in data cables, two data wires.",
    "Плоский разъём USB-A вставляют в компьютер, маленький Micro-B - в плату. Внутри два провода питания и, в кабелях для данных, два провода данных.",
    "Der flache USB-A-Stecker gehört an den Computer, der kleine Micro-B an die Platine. Innen liegen zwei Versorgungsadern und bei Datenkabeln zwei Datenadern.",
    "El conector plano USB-A va al ordenador y el pequeño Micro-B a la placa. Dentro hay dos hilos de alimentación y, en los cables de datos, dos hilos de datos.",
  ],
  uses: [
    "Powering a development board, loading firmware and reading its messages.",
    "Питание отладочной платы, загрузка прошивки и чтение её сообщений.",
    "Eine Entwicklerplatine versorgen, Firmware laden und ihre Meldungen lesen.",
    "Alimentar una placa de desarrollo, cargar el firmware y leer sus mensajes.",
  ],
  care: [
    "Some cables only charge and carry no data. Do not combine USB with another supply of the same board. Unplug it before changing wires.",
    "Некоторые кабели только заряжают и не передают данные. Не подключайте USB вместе с другим питанием той же платы. Перед изменением проводки отключайте его.",
    "Manche Kabel laden nur und übertragen keine Daten. USB nicht zusammen mit einer anderen Versorgung derselben Platine nutzen. Vor dem Umverdrahten abziehen.",
    "Algunos cables solo cargan y no llevan datos. No combines USB con otra alimentación de la misma placa. Desconéctalo antes de cambiar el cableado.",
  ],
};
