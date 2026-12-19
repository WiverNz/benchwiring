import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small development board with the ESP32-C3 microcontroller. It runs your program, reads sensors, switches modules and connects over Wi-Fi or Bluetooth LE.",
    "Небольшая отладочная плата с микроконтроллером ESP32-C3. Она выполняет вашу программу, читает датчики, управляет модулями и выходит на связь по Wi-Fi или Bluetooth LE.",
    "Eine kleine Entwicklerplatine mit dem Mikrocontroller ESP32-C3. Sie führt dein Programm aus, liest Sensoren, schaltet Module und funkt über WLAN oder Bluetooth LE.",
    "Una placa de desarrollo pequeña con el microcontrolador ESP32-C3. Ejecuta tu programa, lee sensores, controla módulos y se comunica por Wi-Fi o Bluetooth LE.",
  ],
  works: [
    "A computer loads the program through the Micro-USB port. The program then sets each GPIO pin as an input, an output or a bus such as UART and I²C.",
    "Программу загружают с компьютера через порт Micro-USB. Затем она настраивает каждый вывод GPIO как вход, выход или шину, например UART или I²C.",
    "Ein Computer lädt das Programm über den Micro-USB-Anschluss. Das Programm legt dann für jeden GPIO fest, ob er Eingang, Ausgang oder Teil eines Busses wie UART und I²C ist.",
    "El ordenador carga el programa por el puerto Micro-USB. El programa define después cada GPIO como entrada, salida o bus, por ejemplo UART o I²C.",
  ],
  uses: [
    "Wireless sensors, small controllers and trying out modules on a breadboard.",
    "Беспроводные датчики, небольшие контроллеры и проверка модулей на макетной плате.",
    "Drahtlose Sensoren, kleine Steuerungen und das Ausprobieren von Modulen auf dem Steckbrett.",
    "Sensores inalámbricos, controladores pequeños y pruebas de módulos en una placa de pruebas.",
  ],
  care: [
    "The pins work with 3.3 V. Do not apply 5 V to them. Use only one supply: USB, the 5V pin or the 3V3 pin. The pins cannot feed motors or pumps.",
    "Выводы рассчитаны на 3,3 В. Не подавайте на них 5 В. Используйте только одно питание: USB, вывод 5V или вывод 3V3. Моторы и насосы от выводов питать нельзя.",
    "Die Pins arbeiten mit 3,3 V. Keine 5 V anlegen. Nur eine Versorgung nutzen: USB, den Pin 5V oder den Pin 3V3. Motoren und Pumpen dürfen nicht an den Pins hängen.",
    "Los pines trabajan a 3,3 V. No les apliques 5 V. Usa una sola alimentación: USB, el pin 5V o el pin 3V3. Los pines no pueden alimentar motores ni bombas.",
  ],
};
