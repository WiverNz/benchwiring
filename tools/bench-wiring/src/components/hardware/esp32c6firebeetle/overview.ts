import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A narrow controller board with the ESP32-C6 for battery projects. It has a charger for one lithium cell and an input for a small solar panel.",
    "Узкая плата контроллера с ESP32-C6 для устройств с аккумулятором. На ней есть зарядка для одного литиевого элемента и вход для небольшой солнечной панели.",
    "Eine schmale Controller-Platine mit dem ESP32-C6 für Akkuprojekte. Sie hat einen Laderegler für eine Lithiumzelle und einen Eingang für ein kleines Solarmodul.",
    "Una placa estrecha con el ESP32-C6 para proyectos con batería. Incluye un cargador para una celda de litio y una entrada para un panel solar pequeño.",
  ],
  works: [
    "The program is loaded through the USB-C port. The board switches between the external supply and the battery, and the battery voltage can be read by the program.",
    "Программу загружают через порт USB-C. Плата переключается между внешним питанием и аккумулятором, а программа может измерить его напряжение.",
    "Das Programm kommt über den USB-C-Anschluss. Die Platine wechselt zwischen externer Versorgung und Akku, und das Programm kann die Akkuspannung messen.",
    "El programa se carga por el puerto USB-C. La placa cambia entre la alimentación externa y la batería, y el programa puede leer la tensión de la batería.",
  ],
  uses: [
    "Wireless sensors that run for a long time on a battery or on a solar panel.",
    "Беспроводные датчики, которые долго работают от аккумулятора или солнечной панели.",
    "Drahtlose Sensoren, die lange mit einem Akku oder mit einem Solarmodul laufen.",
    "Sensores inalámbricos que funcionan mucho tiempo con una batería o con un panel solar.",
  ],
  care: [
    "All signals use 3.3 V. Measure the polarity of the battery plug before the first connection. The GPIO pins and the 3V3 pin must not feed a motor or a pump.",
    "Все сигналы рассчитаны на 3,3 В. Перед первым подключением измерьте полярность разъёма аккумулятора. Выводы GPIO и 3V3 не должны питать мотор или насос.",
    "Alle Signale arbeiten mit 3,3 V. Vor dem ersten Anschluss die Polarität des Akkusteckers messen. Die GPIO-Pins und der Pin 3V3 dürfen keinen Motor und keine Pumpe speisen.",
    "Todas las señales usan 3,3 V. Mide la polaridad del conector de la batería antes de la primera conexión. Los pines GPIO y el pin 3V3 no deben alimentar un motor ni una bomba.",
  ],
};
