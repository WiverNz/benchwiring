import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A USB stick that connects a computer to an RS485 bus. It lets you talk to a sensor from a PC without a microcontroller.",
    "USB-адаптер, который подключает компьютер к шине RS485. С ним можно общаться с датчиком прямо с ПК, без микроконтроллера.",
    "Ein USB-Stick, der einen Computer mit einem RS485-Bus verbindet. Damit lässt sich ein Sensor ohne Mikrocontroller vom PC aus ansprechen.",
    "Un adaptador USB que conecta un ordenador a un bus RS485. Permite hablar con un sensor desde el PC sin microcontrolador.",
  ],
  works: [
    "The computer sees a serial port. The chip inside turns its data into signals on lines A and B at the screw terminals.",
    "Компьютер видит последовательный порт. Микросхема внутри превращает его данные в сигналы на линиях A и B у винтовых клемм.",
    "Der Computer sieht eine serielle Schnittstelle. Der Chip im Inneren macht daraus Signale auf den Leitungen A und B an den Schraubklemmen.",
    "El ordenador ve un puerto serie. El chip interno convierte los datos en señales en las líneas A y B de los bornes.",
  ],
  uses: [
    "Setting the address of a Modbus sensor, testing a bus and comparing with the readings of a controller.",
    "Настройка адреса датчика Modbus, проверка шины и сравнение с показаниями контроллера.",
    "Die Adresse eines Modbus-Sensors einstellen, einen Bus testen und mit den Werten eines Controllers vergleichen.",
    "Configurar la dirección de un sensor Modbus, probar un bus y comparar con las lecturas de un controlador.",
  ],
  care: [
    "Do not assume isolation. Its ground is the ground of the computer. The 5V terminal comes from USB and cannot replace a 12 V sensor supply.",
    "Не рассчитывайте на изоляцию: земля адаптера - это земля компьютера. Клемма 5V питается от USB и не заменит питание датчика 12 В.",
    "Keine galvanische Trennung voraussetzen. Seine Masse ist die des Computers. Die Klemme 5V kommt vom USB und ersetzt keine Sensorversorgung mit 12 V.",
    "No supongas que está aislado. Su masa es la del ordenador. El borne 5V viene del USB y no sustituye una alimentación de sensor de 12 V.",
  ],
};
