import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A converter that keeps its output steady even when the input is higher or lower. It can make 3.3 V or 5 V from a battery or adapter.",
    "Преобразователь, который держит выход стабильным, даже если вход выше или ниже. Он может получить 3,3 В или 5 В от батареи или адаптера.",
    "Ein Wandler, der seinen Ausgang stabil hält, auch wenn der Eingang höher oder niedriger ist. Er erzeugt 3,3 V oder 5 V aus Akku oder Netzteil.",
    "Un convertidor que mantiene estable su salida aunque la entrada sea mayor o menor. Puede dar 3,3 V o 5 V desde una batería o un adaptador.",
  ],
  works: [
    "It switches a coil very quickly and stores energy in it. That way it can lower or raise the voltage with little loss.",
    "Он очень быстро переключает катушку и накапливает в ней энергию. Так он понижает или повышает напряжение с малыми потерями.",
    "Er schaltet eine Spule sehr schnell und speichert darin Energie. So senkt oder hebt er die Spannung mit wenig Verlust.",
    "Conmuta una bobina muy rápido y almacena energía en ella. Así baja o sube la tensión con pocas pérdidas.",
  ],
  uses: [
    "A steady 3.3 V rail from a battery whose voltage falls while it empties, or 5 V from a 12 V supply.",
    "Стабильные 3,3 В от аккумулятора, напряжение которого падает при разряде, или 5 В от источника 12 В.",
    "Stabile 3,3 V aus einem Akku, dessen Spannung beim Entladen sinkt, oder 5 V aus einer 12-V-Versorgung.",
    "Una línea estable de 3,3 V desde una batería que se descarga, o 5 V desde una fuente de 12 V.",
  ],
  care: [
    "Input 3 to 16 V. Set the switch on the board and measure VOUT before connecting a load. A wrong position can destroy a 3.3 V module.",
    "Вход от 3 до 16 В. Выставьте переключатель на плате и измерьте VOUT до подключения нагрузки. Неверное положение может погубить модуль на 3,3 В.",
    "Eingang 3 bis 16 V. Schalter auf der Platine einstellen und VOUT messen, bevor eine Last angeschlossen wird. Eine falsche Stellung kann ein 3,3-V-Modul zerstören.",
    "Entrada de 3 a 16 V. Ajusta el interruptor de la placa y mide VOUT antes de conectar una carga. Una posición equivocada puede destruir un módulo de 3,3 V.",
  ],
};
