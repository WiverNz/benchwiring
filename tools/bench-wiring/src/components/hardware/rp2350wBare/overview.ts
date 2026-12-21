import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small board with the RP2350 microcontroller, Wi-Fi and Bluetooth. This version comes without header pins, only with two rows of holes along the edges.",
    "Небольшая плата с микроконтроллером RP2350, Wi-Fi и Bluetooth. Эта версия поставляется без штырьков, только с двумя рядами отверстий по краям.",
    "Eine kleine Platine mit dem Mikrocontroller RP2350, WLAN und Bluetooth. Diese Version kommt ohne Stiftleisten, nur mit zwei Lochreihen an den Kanten.",
    "Una placa pequeña con el microcontrolador RP2350, Wi-Fi y Bluetooth. Esta versión viene sin pines, solo con dos filas de orificios en los bordes.",
  ],
  works: [
    "A program is copied over USB or loaded with a debug probe. An on-board converter makes 3.3 V for the chip, and a separate radio chip handles the wireless connection.",
    "Программу копируют по USB или загружают отладчиком. Преобразователь на плате делает 3,3 В для чипа, а за беспроводную связь отвечает отдельный радиочип.",
    "Das Programm wird über USB kopiert oder mit einer Debug Probe geladen. Ein Wandler auf der Platine erzeugt 3,3 V, und ein eigener Funkchip übernimmt die drahtlose Verbindung.",
    "El programa se copia por USB o se carga con una sonda de depuración. Un convertidor de la placa genera 3,3 V para el chip, y un chip de radio aparte se ocupa de la conexión inalámbrica.",
  ],
  uses: [
    "Finished devices where wires or the whole board are soldered in place. For a breadboard, the version with headers saves the soldering.",
    "Готовые устройства, где провода или вся плата припаяны. Для макетной платы удобнее версия с выводами, её не нужно паять.",
    "Fertige Geräte, in denen Drähte oder die ganze Platine eingelötet werden. Fürs Steckbrett spart die Version mit Stiftleisten das Löten.",
    "Aparatos terminados donde se sueldan los cables o la placa entera. Para una placa de pruebas, la versión con pines evita soldar.",
  ],
  care: [
    "Solder the headers before you plug it in, because loose pins make no reliable contact. The pins work with 3.3 V. Keep the end with the antenna free of metal.",
    "Перед установкой припаяйте штырьки: просто вставленные, они не дают надёжного контакта. Выводы рассчитаны на 3,3 В. Не держите металл у края с антенной.",
    "Vor dem Einstecken die Stiftleisten einlöten, denn lose Stifte geben keinen sicheren Kontakt. Die Pins arbeiten mit 3,3 V. Das Ende mit der Antenne von Metall freihalten.",
    "Suelda los pines antes de insertarla, porque sueltos no hacen buen contacto. Los pines trabajan a 3,3 V. Mantén el extremo de la antena libre de metal.",
  ],
};
