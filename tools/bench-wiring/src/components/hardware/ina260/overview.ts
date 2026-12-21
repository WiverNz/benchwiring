import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A meter on a small board. It measures the current, voltage and power of a supply line and reports them to a microcontroller.",
    "Измеритель на небольшой плате. Он измеряет ток, напряжение и мощность в линии питания и передаёт их микроконтроллеру.",
    "Ein Messgerät auf einer kleinen Platine. Es misst Strom, Spannung und Leistung einer Versorgungsleitung und meldet sie an einen Mikrocontroller.",
    "Un medidor en una placa pequeña. Mide la corriente, la tensión y la potencia de una línea de alimentación y las envía a un microcontrolador.",
  ],
  works: [
    "The load current flows through a tiny built-in resistor between VIN+ and VIN-. The chip measures the small voltage across it and sends the result over I²C.",
    "Ток нагрузки проходит через крошечный встроенный резистор между VIN+ и VIN-. Микросхема измеряет на нём малое напряжение и передаёт результат по I²C.",
    "Der Laststrom fließt durch einen winzigen eingebauten Widerstand zwischen VIN+ und VIN-. Der Chip misst die kleine Spannung daran und sendet das Ergebnis über I²C.",
    "La corriente de la carga pasa por una pequeña resistencia interna entre VIN+ y VIN-. El chip mide la tensión en ella y envía el resultado por I²C.",
  ],
  uses: [
    "Finding out how much a device or battery uses, watching a solar panel, stopping a load at too much current.",
    "Измерение потребления устройства или батареи, наблюдение за солнечной панелью, отключение нагрузки при слишком большом токе.",
    "Verbrauch eines Geräts oder Akkus ermitteln, ein Solarmodul beobachten, eine Last bei zu hohem Strom abschalten.",
    "Saber cuánto consume un dispositivo o una batería, vigilar un panel solar y parar una carga con demasiada corriente.",
  ],
  care: [
    "Only for DC up to 36 V and 15 A. Connect VIN+ and VIN- in series with the load, never across a supply. With an ESP32 use 3.3 V at VCC. Several boards on one bus need different address jumpers.",
    "Только для постоянного тока до 36 В и 15 А. VIN+ и VIN- включают последовательно с нагрузкой, никогда параллельно источнику. С ESP32 подавайте на VCC 3,3 В. На одной шине у плат должны быть разные адреса.",
    "Nur für Gleichstrom bis 36 V und 15 A. VIN+ und VIN- in Reihe zur Last anschließen, nie parallel zu einer Versorgung. Mit einem ESP32 3,3 V an VCC nutzen. Mehrere Platinen an einem Bus brauchen verschiedene Adressen.",
    "Solo para corriente continua hasta 36 V y 15 A. Conecta VIN+ y VIN- en serie con la carga, nunca en paralelo con una fuente. Con un ESP32 usa 3,3 V en VCC. Varias placas en un bus necesitan direcciones distintas.",
  ],
};
