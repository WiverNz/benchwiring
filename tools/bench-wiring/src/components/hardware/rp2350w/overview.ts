import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small board with the RP2350 microcontroller, Wi-Fi and Bluetooth. This version has its header pins already soldered, so it goes straight into a breadboard.",
    "Небольшая плата с микроконтроллером RP2350, Wi-Fi и Bluetooth. В этой версии выводы уже припаяны, поэтому её сразу вставляют в макетную плату.",
    "Eine kleine Platine mit dem Mikrocontroller RP2350, WLAN und Bluetooth. Bei dieser Version sind die Stiftleisten schon eingelötet, sie passt direkt ins Steckbrett.",
    "Una placa pequeña con el microcontrolador RP2350, Wi-Fi y Bluetooth. Esta versión trae los pines soldados y entra directamente en la placa de pruebas.",
  ],
  works: [
    "A program is copied over USB or loaded with a debug probe. An on-board converter makes 3.3 V for the chip, and a separate radio chip handles the wireless connection.",
    "Программу копируют по USB или загружают отладчиком. Преобразователь на плате делает 3,3 В для чипа, а за беспроводную связь отвечает отдельный радиочип.",
    "Das Programm wird über USB kopiert oder mit einer Debug Probe geladen. Ein Wandler auf der Platine erzeugt 3,3 V, und ein eigener Funkchip übernimmt die drahtlose Verbindung.",
    "El programa se copia por USB o se carga con una sonda de depuración. Un convertidor de la placa genera 3,3 V para el chip, y un chip de radio aparte se ocupa de la conexión inalámbrica.",
  ],
  uses: [
    "Projects that need many pins, exact timing or a chip that is not from the ESP family.",
    "Проекты, где нужно много выводов, точные интервалы времени или чип не из семейства ESP.",
    "Projekte, die viele Pins, genaues Timing oder einen Chip außerhalb der ESP-Familie brauchen.",
    "Proyectos que necesitan muchos pines, tiempos exactos o un chip que no sea de la familia ESP.",
  ],
  care: [
    "The pins work with 3.3 V and are not made for motors or pumps. Do not join a second supply to VSYS without a diode. Keep the end with the antenna free of metal.",
    "Выводы рассчитаны на 3,3 В и не годятся для питания моторов и насосов. Не подключайте второй источник к VSYS без диода. Не держите металл у края с антенной.",
    "Die Pins arbeiten mit 3,3 V und sind nicht für Motoren oder Pumpen gemacht. Keine zweite Versorgung ohne Diode an VSYS legen. Das Ende mit der Antenne von Metall freihalten.",
    "Los pines trabajan a 3,3 V y no sirven para motores ni bombas. No conectes una segunda fuente a VSYS sin un diodo. Mantén el extremo de la antena libre de metal.",
  ],
};
