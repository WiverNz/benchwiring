import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A USB-C socket on a tiny board that brings its power and data lines out to a row of holes.",
    "Гнездо USB-C на крошечной плате, которая выводит его линии питания и данных на ряд отверстий.",
    "Eine USB-C-Buchse auf einer winzigen Platine, die Versorgung und Datenleitungen auf eine Lochreihe führt.",
    "Un conector USB-C en una placa diminuta que saca sus líneas de alimentación y datos a una fila de agujeros.",
  ],
  works: [
    "Two resistors on the configuration lines tell the computer or charger that a simple device is attached, so it turns on 5 V. Power and data then pass straight through to the holes.",
    "Два резистора на линиях конфигурации сообщают компьютеру или зарядному устройству, что подключено простое устройство, и оно включает 5 В. Питание и данные проходят прямо на отверстия.",
    "Zwei Widerstände an den Konfigurationsleitungen melden dem Rechner oder Netzteil ein einfaches Gerät, also schaltet es 5 V ein. Versorgung und Daten gehen direkt zu den Löchern.",
    "Dos resistencias en las líneas de configuración indican al ordenador o cargador que hay un dispositivo simple, así que activa 5 V. La alimentación y los datos pasan directos a los agujeros.",
  ],
  uses: [
    "Giving a homemade board a USB-C power input, or reaching the USB data lines for a test.",
    "Вход питания USB-C для самодельной платы или доступ к линиям данных USB для проверки.",
    "Einer selbstgebauten Platine einen USB-C-Eingang geben oder die USB-Datenleitungen für einen Test erreichen.",
    "Dar a una placa casera una entrada USB-C o acceder a las líneas de datos USB para una prueba.",
  ],
  care: [
    "There is no fuse and no regulator, so a short on the holes reaches the charger directly. It asks for 5 V only and never for a higher Power Delivery voltage.",
    "Здесь нет предохранителя и стабилизатора, поэтому замыкание на отверстиях сразу нагружает зарядное устройство. Плата просит только 5 В и никогда не запрашивает более высокое напряжение Power Delivery.",
    "Es gibt keine Sicherung und keinen Regler, ein Kurzschluss an den Löchern trifft also direkt das Netzteil. Sie fordert nur 5 V an und nie eine höhere Power-Delivery-Spannung.",
    "No hay fusible ni regulador, así que un cortocircuito en los agujeros llega directo al cargador. Solo pide 5 V y nunca una tensión Power Delivery más alta.",
  ],
};
