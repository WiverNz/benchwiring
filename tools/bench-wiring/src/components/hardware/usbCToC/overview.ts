import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A USB cable from a computer or charger with a USB-C socket to a board with a USB-C port. It brings 5 V and, as a data cable, the program.",
    "USB-кабель от компьютера или зарядки с гнездом USB-C к плате с портом USB-C. Он подаёт 5 В, а кабель с линиями данных передаёт и программу.",
    "Ein USB-Kabel vom Computer oder Ladegerät mit USB-C-Buchse zu einer Platine mit USB-C-Anschluss. Es liefert 5 V und als Datenkabel auch das Programm.",
    "Un cable USB desde un ordenador o cargador con toma USB-C hasta una placa con puerto USB-C. Lleva 5 V y, si es de datos, también el programa.",
  ],
  works: [
    "Both ends have the same plug. The host switches 5 V on only after it finds a resistor of 5.1 kΩ in the port of the board.",
    "На обоих концах одинаковые штекеры. Хост включает 5 В, только когда находит в порту платы резистор 5,1 kΩ.",
    "Beide Enden haben den gleichen Stecker. Der Host schaltet 5 V erst ein, wenn er im Anschluss der Platine einen Widerstand mit 5,1 kΩ findet.",
    "Ambos extremos tienen el mismo conector. El host activa los 5 V solo cuando encuentra una resistencia de 5,1 kΩ en el puerto de la placa.",
  ],
  uses: [
    "Connecting a controller board with a USB-C port to a newer computer or charger that has no USB-A socket.",
    "Подключение платы контроллера с портом USB-C к новому компьютеру или зарядке без гнезда USB-A.",
    "Eine Controller-Platine mit USB-C-Anschluss an einen neueren Computer oder ein Ladegerät ohne USB-A-Buchse anschließen.",
    "Conectar una placa con puerto USB-C a un ordenador o cargador más nuevo sin toma USB-A.",
  ],
  care: [
    "A charging cable without data wires cannot load a program. A board without the resistor in its port gets no power from this cable. Unplug it before you change wires.",
    "Зарядным кабелем без линий данных программу не загрузить. Плата без резистора в порту питания от этого кабеля не получит. Перед изменением проводки отсоедините его.",
    "Ein Ladekabel ohne Datenadern kann kein Programm übertragen. Eine Platine ohne den Widerstand im Anschluss bekommt über dieses Kabel keinen Strom. Vor dem Umverdrahten abziehen.",
    "Un cable de carga sin hilos de datos no puede cargar un programa. Una placa sin la resistencia en su puerto no recibe corriente con este cable. Retíralo antes de cambiar el cableado.",
  ],
};
