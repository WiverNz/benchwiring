import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small board that keeps 5 V running from one lithium cell when the USB supply fails. It was made to sit on a Raspberry Pi Zero.",
    "Небольшая плата, которая продолжает выдавать 5 В от одного литиевого элемента, когда пропадает питание USB. Она сделана для установки на Raspberry Pi Zero.",
    "Eine kleine Platine, die aus einer Lithiumzelle weiter 5 V liefert, wenn die USB-Versorgung ausfällt. Sie ist zum Aufstecken auf einen Raspberry Pi Zero gemacht.",
    "Una placa pequeña que sigue dando 5 V desde una celda de litio cuando falla la alimentación USB. Está hecha para montarse sobre un Raspberry Pi Zero.",
  ],
  works: [
    "With Micro-USB connected it charges the cell and feeds the output. When the input goes away, a converter raises the cell voltage to 5 V. A small controller reports cell voltage and charge over I²C and drives five LEDs.",
    "При подключённом Micro-USB плата заряжает элемент и питает выход. Когда вход пропадает, преобразователь повышает напряжение элемента до 5 В. Небольшой контроллер сообщает напряжение и заряд элемента по I²C и управляет пятью светодиодами.",
    "Mit angeschlossenem Micro-USB lädt sie die Zelle und speist den Ausgang. Fällt der Eingang weg, hebt ein Wandler die Zellspannung auf 5 V an. Ein kleiner Controller meldet Zellspannung und Ladestand über I²C und steuert fünf LEDs.",
    "Con el Micro-USB conectado carga la celda y alimenta la salida. Cuando falta la entrada, un convertidor eleva la tensión de la celda a 5 V. Un pequeño controlador informa de la tensión y la carga por I²C y maneja cinco LED.",
  ],
  uses: [
    "Safe shutdown of a Raspberry Pi, mobile camera or data logger projects, and any small 5 V board that has to ride through a power cut.",
    "Безопасное выключение Raspberry Pi, мобильные проекты с камерой или регистратором данных и любая небольшая плата на 5 В, которая должна пережить отключение питания.",
    "Sicheres Herunterfahren eines Raspberry Pi, mobile Kamera- oder Datenlogger-Projekte und jede kleine 5-V-Platine, die einen Stromausfall überstehen muss.",
    "Apagado seguro de un Raspberry Pi, proyectos móviles con cámara o registro de datos y cualquier placa pequeña de 5 V que deba aguantar un corte de luz.",
  ],
  care: [
    "Check the polarity of the battery plug with a meter first: plugs of the same type are sold wired both ways. Use only a single 3.7 V lithium cell, and expect the board to get warm.",
    "Сначала проверьте полярность штекера аккумулятора мультиметром: штекеры одного типа продаются с обеими раскладками. Используйте только один литиевый элемент 3,7 В и учтите, что плата нагревается.",
    "Zuerst die Polarität des Akkusteckers mit einem Messgerät prüfen: Stecker derselben Bauart werden in beiden Belegungen verkauft. Nur eine einzelne 3,7-V-Lithiumzelle verwenden und mit Erwärmung der Platine rechnen.",
    "Comprueba primero con un multímetro la polaridad del conector de la batería: los conectores del mismo tipo se venden cableados de ambas formas. Usa solo una celda de litio de 3,7 V y cuenta con que la placa se calienta.",
  ],
};
