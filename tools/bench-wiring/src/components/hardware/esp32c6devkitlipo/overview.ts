import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "An open-source controller board with the ESP32-C6, a LiPo charger and a UEXT connector for ready-made modules. It fits a breadboard.",
    "Открытая плата контроллера с ESP32-C6, зарядкой LiPo и разъёмом UEXT для готовых модулей. Её можно вставить в макетную плату.",
    "Eine quelloffene Controller-Platine mit dem ESP32-C6, einem LiPo-Lader und einem UEXT-Anschluss für fertige Module. Sie passt auf ein Steckbrett.",
    "Una placa de hardware abierto con el ESP32-C6, un cargador LiPo y un conector UEXT para módulos ya hechos. Encaja en una placa de pruebas.",
  ],
  works: [
    "One USB-C port goes through a serial converter, the other directly to the chip for debugging. When USB is unplugged, the board continues on the battery.",
    "Один порт USB-C работает через преобразователь в UART, другой подключён прямо к чипу для отладки. Когда USB отключают, плата продолжает работать от аккумулятора.",
    "Ein USB-C-Anschluss führt über einen seriellen Wandler, der andere direkt zum Chip für das Debugging. Ohne USB läuft die Platine mit dem Akku weiter.",
    "Un puerto USB-C pasa por un convertidor serie y el otro va directo al chip para depurar. Al desconectar el USB, la placa sigue con la batería.",
  ],
  uses: [
    "Devices that must survive a power cut, and trying out UEXT sensors and displays.",
    "Устройства, которые должны пережить отключение питания, и проверка датчиков и дисплеев UEXT.",
    "Geräte, die einen Stromausfall überstehen sollen, und das Ausprobieren von UEXT-Sensoren und Displays.",
    "Aparatos que deben soportar un corte de luz y pruebas de sensores y pantallas UEXT.",
  ],
  care: [
    "Do not feed the 5 V pin while USB is connected. This can damage the board and the computer. Signals use 3.3 V. Motors and pumps need their own supply and driver.",
    "Не подавайте питание на вывод 5 В при подключённом USB. Это может повредить плату и компьютер. Сигналы рассчитаны на 3,3 В. Моторам и насосам нужны свои источник и драйвер.",
    "Den 5-V-Pin nicht speisen, solange USB angeschlossen ist. Das kann die Platine und den Rechner beschädigen. Signale arbeiten mit 3,3 V. Motoren und Pumpen brauchen eine eigene Versorgung und einen Treiber.",
    "No alimentes el pin de 5 V con el USB conectado. Puede dañar la placa y el ordenador. Las señales usan 3,3 V. Los motores y las bombas necesitan su propia fuente y un driver.",
  ],
};
