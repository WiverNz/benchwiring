import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A sensor board for the temperature and relative humidity of the air. It reports both values to a microcontroller over two wires.",
    "Плата датчика температуры и относительной влажности воздуха. Передаёт оба значения микроконтроллеру по двум проводам.",
    "Eine Sensorplatine für Temperatur und relative Luftfeuchte. Sie meldet beide Werte über zwei Leitungen an einen Mikrocontroller.",
    "Una placa con sensor de temperatura y humedad relativa del aire. Envía ambos valores a un microcontrolador por dos cables.",
  ],
  works: [
    "The chip measures on a thin tongue of the board and answers over I²C at address 0x44. A regulator makes 3.3 V for the chip, and level shifters fit the signals to the supply at VIN.",
    "Чип измеряет воздух на тонком язычке платы и отвечает по I²C с адресом 0x44. Стабилизатор даёт чипу 3,3 В, а преобразователи уровня подстраивают сигналы под питание на VIN.",
    "Der Chip misst auf einer schmalen Zunge der Platine und antwortet über I²C mit der Adresse 0x44. Ein Regler erzeugt 3,3 V für den Chip, Pegelwandler passen die Signale an die Versorgung an VIN an.",
    "El chip mide en una lengüeta estrecha de la placa y responde por I²C en la dirección 0x44. Un regulador genera 3,3 V para el chip y unos adaptadores ajustan las señales a la tensión de VIN.",
  ],
  uses: [
    "Climate in a greenhouse, grow tent, room or enclosure. Together with leaf temperature for the vapor pressure deficit.",
    "Климат в теплице, гроубоксе, комнате или корпусе. Вместе с температурой листа - для расчёта дефицита давления пара.",
    "Klima in Gewächshaus, Growzelt, Raum oder Gehäuse. Zusammen mit der Blatttemperatur für das Dampfdruckdefizit.",
    "Clima en un invernadero, una carpa de cultivo, una sala o una caja. Con la temperatura de la hoja, para el déficit de presión de vapor.",
  ],
  care: [
    "Use 3.3 V at VIN with an ESP32 or Pico, because the pull-ups follow VIN. Keep the sensor away from water drops, warm parts and direct lamp light. The header must be soldered first.",
    "С ESP32 или Pico подавайте на VIN 3,3 В, потому что подтяжки идут к VIN. Берегите датчик от капель, тёплых деталей и прямого света лампы. Штыри сначала нужно припаять.",
    "Mit ESP32 oder Pico 3,3 V an VIN nutzen, denn die Pull-ups folgen VIN. Den Sensor von Wassertropfen, warmen Teilen und direktem Lampenlicht fernhalten. Die Stiftleiste muss erst gelötet werden.",
    "Con un ESP32 o Pico usa 3,3 V en VIN, porque las resistencias van a VIN. Mantén el sensor lejos de gotas, piezas calientes y luz directa. Primero hay que soldar los pines.",
  ],
};
