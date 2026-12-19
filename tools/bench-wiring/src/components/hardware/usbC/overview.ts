import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A USB-C socket for your own board. It brings 5 V onto the board and can connect the module to a computer.",
    "Гнездо USB-C для собственной платы. Оно подаёт на плату 5 В и может соединить модуль с компьютером.",
    "Eine USB-C-Buchse für die eigene Platine. Sie bringt 5 V auf die Platine und kann das Modul mit einem Computer verbinden.",
    "Una toma USB-C para tu propia placa. Lleva 5 V a la placa y puede conectar el módulo a un ordenador.",
  ],
  works: [
    "Two resistors at CC1 and CC2 tell the charger that a device is there. D+ and D- lead to the USB pads of the module.",
    "Два резистора на CC1 и CC2 сообщают зарядному устройству, что подключён прибор. D+ и D- идут к USB-площадкам модуля.",
    "Zwei Widerstände an CC1 und CC2 melden dem Ladegerät, dass ein Gerät da ist. D+ und D- führen zu den USB-Pads des Moduls.",
    "Dos resistencias en CC1 y CC2 avisan al cargador de que hay un equipo. D+ y D- van a los pads USB del módulo.",
  ],
  uses: [
    "Supply, programming and log messages through one cable, if the housing may have an opening.",
    "Питание, прошивка и журнал по одному кабелю, если в корпусе допустимо отверстие.",
    "Versorgung, Programmieren und Meldungen über ein Kabel, wenn das Gehäuse eine Öffnung haben darf.",
    "Alimentación, programación y mensajes por un solo cable, si la caja puede tener una abertura.",
  ],
  care: [
    "Without 5.1 kΩ from CC1 and CC2 to ground many chargers give no voltage. 5 V must not reach the module directly. Add ESD protection and choose a real connector.",
    "Без 5,1 кОм от CC1 и CC2 к земле многие зарядные устройства не дадут напряжения. 5 В нельзя подавать прямо на модуль. Добавьте защиту от статики и выберите настоящий разъём.",
    "Ohne 5,1 kΩ von CC1 und CC2 nach Masse liefern viele Ladegeräte keine Spannung. 5 V dürfen das Modul nicht direkt erreichen. ESD-Schutz ergänzen und einen echten Stecker wählen.",
    "Sin 5,1 kΩ de CC1 y CC2 a masa muchos cargadores no dan tensión. Los 5 V no deben llegar directamente al módulo. Añade protección ESD y elige un conector real.",
  ],
};
