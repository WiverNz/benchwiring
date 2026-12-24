import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small board that asks a USB-C charger for a higher voltage and puts it on two terminals.",
    "Маленькая плата, которая просит у зарядного устройства USB-C более высокое напряжение и выводит его на две клеммы.",
    "Eine kleine Platine, die ein USB-C-Netzteil um eine höhere Spannung bittet und sie an zwei Klemmen ausgibt.",
    "Una placa pequeña que pide a un cargador USB-C una tensión más alta y la entrega en dos bornes.",
  ],
  works: [
    "A charger with Power Delivery starts at 5 V. The chip on the board talks to it over the cable and requests the voltage set by jumpers, or later the one a controller sends over I²C. The charger switches only if it offers that voltage.",
    "Зарядное устройство с Power Delivery начинает с 5 В. Микросхема на плате договаривается с ним по кабелю и запрашивает напряжение, заданное перемычками, или то, что потом передаст контроллер по I²C. Зарядка переключится, только если поддерживает его.",
    "Ein Netzteil mit Power Delivery beginnt mit 5 V. Der Chip auf der Platine verhandelt über das Kabel und fordert die per Lötbrücken gewählte Spannung an, oder später die, die ein Controller über I²C sendet. Das Netzteil schaltet nur um, wenn es diese Spannung anbietet.",
    "Un cargador con Power Delivery empieza con 5 V. El chip de la placa negocia por el cable y pide la tensión fijada con los puentes, o luego la que envía un controlador por I²C. El cargador solo cambia si ofrece esa tensión.",
  ],
  uses: [
    "Feeding a 12 V pump, a lamp or a step-down converter from a common USB-C charger.",
    "Питание насоса или лампы на 12 В или понижающего преобразователя от обычного зарядного устройства USB-C.",
    "Eine 12-V-Pumpe, eine Lampe oder einen Abwärtswandler aus einem üblichen USB-C-Netzteil versorgen.",
    "Alimentar una bomba o lámpara de 12 V o un convertidor reductor desde un cargador USB-C común.",
  ],
  care: [
    "Measure the output without a load before connecting anything, because a wrong jumper can give up to 20 V. The board has no regulator for logic, so never wire its output to a GPIO or a 3.3 V pin.",
    "Измерьте выход без нагрузки, прежде чем что-то подключать: неверная перемычка даёт до 20 В. На плате нет стабилизатора для логики, поэтому никогда не соединяйте её выход с GPIO или выводом 3,3 В.",
    "Den Ausgang ohne Last messen, bevor etwas angeschlossen wird, denn eine falsche Brücke liefert bis zu 20 V. Die Platine hat keinen Regler für Logik, also den Ausgang nie an einen GPIO oder 3,3-V-Pin legen.",
    "Mide la salida sin carga antes de conectar nada, porque un puente equivocado da hasta 20 V. La placa no tiene regulador para lógica, así que nunca lleves su salida a un GPIO ni a un pin de 3,3 V.",
  ],
};
