import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A USB-C board that gets a chosen voltage from a Power Delivery charger. A row of small switches picks the voltage.",
    "Плата USB-C, которая получает от зарядного устройства с Power Delivery выбранное напряжение. Его выбирают рядом маленьких переключателей.",
    "Eine USB-C-Platine, die von einem Power-Delivery-Netzteil eine gewählte Spannung bekommt. Eine Reihe kleiner Schalter wählt sie aus.",
    "Una placa USB-C que obtiene una tensión elegida de un cargador Power Delivery. Una fila de pequeños interruptores la selecciona.",
  ],
  works: [
    "The chip negotiates over the cable and asks for the voltage of the switch that is on. A controller can change the request over I²C. A green LED shows when the terminals carry power.",
    "Микросхема договаривается по кабелю и запрашивает напряжение включённого переключателя. Контроллер может изменить запрос по I²C. Зелёный светодиод показывает, что на клеммах есть питание.",
    "Der Chip verhandelt über das Kabel und fordert die Spannung des eingeschalteten Schalters an. Ein Controller kann die Anfrage über I²C ändern. Eine grüne LED zeigt, dass die Klemmen Spannung führen.",
    "El chip negocia por el cable y pide la tensión del interruptor encendido. Un controlador puede cambiar la petición por I²C. Un LED verde indica que los bornes tienen tensión.",
  ],
  uses: [
    "Trying out a pump, a lamp or a converter at several supply voltages from one charger.",
    "Проверка насоса, лампы или преобразователя при разных напряжениях питания от одного зарядного устройства.",
    "Eine Pumpe, eine Lampe oder einen Wandler mit mehreren Spannungen aus einem Netzteil ausprobieren.",
    "Probar una bomba, una lámpara o un convertidor con varias tensiones desde un solo cargador.",
  ],
  care: [
    "With every switch off it asks for the highest voltage, up to 20 V. Turn on exactly one switch, then measure without a load. Never wire the output to a GPIO.",
    "Если все переключатели выключены, плата просит максимальное напряжение, до 20 В. Включите ровно один и измерьте выход без нагрузки. Никогда не соединяйте выход с GPIO.",
    "Sind alle Schalter aus, fordert sie die höchste Spannung an, bis zu 20 V. Genau einen Schalter einschalten und ohne Last messen. Den Ausgang nie an einen GPIO legen.",
    "Con todos los interruptores apagados pide la tensión más alta, hasta 20 V. Enciende exactamente uno y mide sin carga. Nunca lleves la salida a un GPIO.",
  ],
};
