import type { Overview } from "../shared/contract.ts";
import { spiCameraUses } from "../shared/spiCamera.ts";

export const overview: Overview = {
  summary: [
    "A cheap copy of a camera with its own picture memory. It could give the present ESP32-C3 board eyes, once it is tested.",
    "Недорогой аналог камеры с собственной памятью для снимка. После проверки он может подойти к имеющейся плате ESP32-C3.",
    "Ein günstiger Nachbau einer Kamera mit eigenem Bildspeicher. Nach einer Prüfung kann er an der vorhandenen ESP32-C3-Platine arbeiten.",
    "Una copia barata de una cámara con memoria propia. Una vez comprobada, puede servir con la placa ESP32-C3 disponible.",
  ],
  works: [
    "The idea is that of the original: the sensor is set up over I²C, the picture waits in a buffer and is read over SPI. Which chip does this on a copy, and whether it knows the same commands, shows only a test.",
    "Принцип как у оригинала: сенсор настраивают по I²C, снимок ждёт в буфере, его читают по SPI. Какой чип стоит в аналоге и знает ли он те же команды, покажет только проверка.",
    "Das Prinzip ist das des Originals: Der Sensor wird über I²C eingestellt, das Bild wartet im Puffer und wird über SPI gelesen. Welcher Chip das im Nachbau tut und ob er dieselben Befehle kennt, zeigt nur ein Test.",
    "La idea es la del original: el sensor se ajusta por I²C, la imagen espera en un búfer y se lee por SPI. Qué chip lo hace en una copia y si conoce los mismos comandos solo lo dirá una prueba.",
  ],
  uses: spiCameraUses,
  care: [
    "Do not trust the drawing, read the names on your board. Begin with a 3.3 V supply and measure the signal pins before they touch the controller. A board without a buffer chip is a different product and does not fit.",
    "Не полагайтесь на схему, читайте надписи на своей плате. Начните с питания 3,3 В и измерьте сигнальные контакты до подключения к контроллеру. Плата без чипа буфера - другое изделие и не подойдёт.",
    "Nicht der Zeichnung vertrauen, sondern die Namen auf der eigenen Platine lesen. Mit 3,3 V beginnen und die Signalpins messen, bevor sie den Controller berühren. Eine Platine ohne Pufferchip ist ein anderes Produkt und passt nicht.",
    "No te fíes del dibujo, lee los nombres de tu placa. Empieza con 3,3 V y mide los pines de señal antes de unirlos al controlador. Una placa sin chip de búfer es otro producto y no sirve.",
  ],
  source: "https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/",
};
