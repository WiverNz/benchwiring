import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A prototyping board that sits on a Raspberry Pi. Its long strips carry the supplies of the Pi, and nearly every signal has its own hole.",
    "Макетная плата, которая надевается на Raspberry Pi. По длинным полосам идёт питание от Pi, а почти каждый сигнал выведен на отдельное отверстие.",
    "Eine Experimentierplatine, die auf einem Raspberry Pi sitzt. Lange Streifen führen die Versorgungen des Pi, und fast jedes Signal hat ein eigenes Loch.",
    "Una placa de prototipos que se monta sobre una Raspberry Pi. Las pistas largas llevan las alimentaciones de la Pi y casi cada señal tiene su propio orificio.",
  ],
  works: [
    "The 40-pin header connects to the Pi. Copper leads from it to the 3.3 V, 5 V and ground strips and to the row of signal holes. The field below works like a breadboard.",
    "Разъём на 40 контактов соединяется с Pi. От него медь идёт к полосам 3,3 В, 5 В и земли и к ряду сигнальных отверстий. Поле ниже работает как макетная плата.",
    "Die 40-polige Leiste verbindet mit dem Pi. Kupfer führt von dort zu den Streifen für 3,3 V, 5 V und Masse und zur Reihe der Signallöcher. Das Feld darunter arbeitet wie ein Steckbrett.",
    "El conector de 40 pines se une a la Pi. Desde él el cobre llega a las pistas de 3,3 V, 5 V y masa y a la fila de señales. El campo inferior funciona como una placa de pruebas.",
  ],
  uses: [
    "Own add-on boards for a Raspberry Pi, such as sensors, buttons or a driver stage.",
    "Собственные платы расширения для Raspberry Pi, например с датчиками, кнопками или драйвером.",
    "Eigene Aufsteckplatinen für einen Raspberry Pi, etwa mit Sensoren, Tastern oder Treibern.",
    "Placas de ampliación propias para una Raspberry Pi, por ejemplo con sensores, botones o un driver.",
  ],
  care: [
    "The supply strips are live as soon as the Pi runs. Signals take 3.3 V only. GPIO26 has no hole of its own in the signal row. Never feed 5 V from two sources.",
    "Полосы питания под напряжением, как только Pi включён. Сигналы рассчитаны только на 3,3 В. Для GPIO26 в сигнальном ряду отверстия нет. Не подавайте 5 В от двух источников.",
    "Die Versorgungsstreifen führen Spannung, sobald der Pi läuft. Signale vertragen nur 3,3 V. GPIO26 hat kein eigenes Loch in der Signalreihe. 5 V nie aus zwei Quellen speisen.",
    "Las pistas de alimentación tienen tensión en cuanto la Pi funciona. Las señales solo admiten 3,3 V. GPIO26 no tiene orificio propio en la fila de señales. No alimentes los 5 V desde dos fuentes.",
  ],
  source: "https://github.com/adafruit/Adafruit-Perma-Proto-HAT-PCB",
};
