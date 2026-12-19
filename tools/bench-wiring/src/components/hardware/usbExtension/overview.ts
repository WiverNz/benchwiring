import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "An extension for a USB-A cable. It bridges a longer distance between the computer and a device.",
    "Удлинитель для кабеля USB-A. Он позволяет отнести устройство дальше от компьютера.",
    "Eine Verlängerung für ein USB-A-Kabel. Sie überbrückt mehr Abstand zwischen Computer und Gerät.",
    "Un alargador para un cable USB-A. Permite más distancia entre el ordenador y un equipo.",
  ],
  works: [
    "It passes supply and data straight through from plug to socket. There are no electronics inside.",
    "Он напрямую передаёт питание и данные от штекера к гнезду. Электроники внутри нет.",
    "Sie führt Versorgung und Daten direkt vom Stecker zur Buchse. Elektronik ist nicht enthalten.",
    "Pasa la alimentación y los datos directamente del conector a la toma. No lleva electrónica.",
  ],
  uses: [
    "Placing a USB adapter or a board beside the test setup.",
    "Размещение USB-адаптера или платы рядом со стендом.",
    "Einen USB-Adapter oder eine Platine neben den Versuchsaufbau legen.",
    "Colocar un adaptador USB o una placa junto al montaje de pruebas.",
  ],
  care: [
    "Every extra meter costs voltage. Use a short extension if a device restarts or drops out under load.",
    "Каждый лишний метр снижает напряжение. Если устройство под нагрузкой перезапускается или отключается, возьмите удлинитель короче.",
    "Jeder zusätzliche Meter kostet Spannung. Startet ein Gerät unter Last neu oder fällt aus, eine kürzere Verlängerung nehmen.",
    "Cada metro adicional resta tensión. Usa un alargador más corto si un equipo se reinicia o se desconecta bajo carga.",
  ],
};
