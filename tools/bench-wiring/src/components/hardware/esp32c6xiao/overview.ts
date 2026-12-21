import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A very small controller board with the ESP32-C6. It offers eleven signal pins, Wi-Fi and Bluetooth LE on an area as large as a thumb.",
    "Очень маленькая плата контроллера с ESP32-C6. Одиннадцать сигнальных выводов, Wi-Fi и Bluetooth LE на площади размером с большой палец.",
    "Eine sehr kleine Controller-Platine mit dem ESP32-C6. Sie bietet elf Signalpins, WLAN und Bluetooth LE auf der Fläche eines Daumens.",
    "Una placa muy pequeña con el ESP32-C6. Ofrece once pines de señal, Wi-Fi y Bluetooth LE en el espacio de un pulgar.",
  ],
  works: [
    "The program is loaded over USB-C. A switch on the board connects the radio either to the built-in antenna or to a small socket for an external one.",
    "Программу загружают по USB-C. Переключатель на плате соединяет радиочасть со встроенной антенной или с гнездом для внешней.",
    "Das Programm kommt über USB-C. Ein Schalter auf der Platine verbindet den Funkteil mit der eingebauten Antenne oder mit einer kleinen Buchse für eine externe.",
    "El programa se carga por USB-C. Un conmutador de la placa une la radio con la antena integrada o con un pequeño conector para una externa.",
  ],
  uses: [
    "Small devices and enclosures where a larger development board does not fit.",
    "Небольшие устройства и корпуса, куда не помещается обычная отладочная плата.",
    "Kleine Geräte und Gehäuse, in die eine größere Entwicklerplatine nicht passt.",
    "Dispositivos y cajas pequeños donde no cabe una placa de desarrollo más grande.",
  ],
  care: [
    "Solder the headers before use. The pins take 3.3 V, never 5 V. The 5V pin is joined to USB, so do not feed both. No pin may supply a motor or a pump.",
    "Перед работой припаяйте выводы. Они рассчитаны на 3,3 В, а не на 5 В. Вывод 5V соединён с USB, не подавайте питание на оба. Моторы и насосы от выводов не питают.",
    "Vor der Nutzung die Stiftleisten einlöten. Die Pins vertragen 3,3 V, nie 5 V. Der Pin 5V ist mit USB verbunden, also nicht beide speisen. Kein Pin darf Motor oder Pumpe versorgen.",
    "Suelda los pines antes de usarla. Admiten 3,3 V, nunca 5 V. El pin 5V está unido al USB, así que no alimentes ambos. Ningún pin puede alimentar un motor ni una bomba.",
  ],
};
