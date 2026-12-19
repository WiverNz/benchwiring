import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A soil sensor with three steel prongs. It measures soil moisture, temperature and electrical conductivity, which rises with the salt content.",
    "Датчик почвы с тремя стальными электродами. Он измеряет влажность, температуру и электропроводность почвы, которая растёт с содержанием солей.",
    "Ein Bodensensor mit drei Stahlstiften. Er misst Feuchte, Temperatur und elektrische Leitfähigkeit des Bodens, die mit dem Salzgehalt steigt.",
    "Un sensor de suelo con tres varillas de acero. Mide la humedad, la temperatura y la conductividad eléctrica, que aumenta con la salinidad.",
  ],
  works: [
    "The sensor waits for a question on the RS485 bus and answers with its readings in the Modbus RTU format.",
    "Датчик ждёт запроса по шине RS485 и отвечает измеренными значениями в формате Modbus RTU.",
    "Der Sensor wartet auf eine Anfrage über den RS485-Bus und antwortet mit seinen Messwerten im Format Modbus RTU.",
    "El sensor espera una pregunta por el bus RS485 y responde con sus lecturas en formato Modbus RTU.",
  ],
  uses: [
    "Automatic watering, greenhouses and long-term soil monitoring. The housing is rated IP68 and may stay buried.",
    "Автоматический полив, теплицы и долгое наблюдение за почвой. Корпус имеет защиту IP68 и может оставаться в земле.",
    "Automatische Bewässerung, Gewächshäuser und Langzeitbeobachtung des Bodens. Das Gehäuse ist nach IP68 geschützt und darf vergraben bleiben.",
    "Riego automático, invernaderos y seguimiento prolongado del suelo. La carcasa tiene protección IP68 y puede quedar enterrada.",
  ],
  care: [
    "Supply 5 to 30 V DC. An ESP32 cannot read it directly, an RS485 converter is needed. Several sensors on one bus need different addresses. Check the wire colors before connecting.",
    "Питание от 5 до 30 В постоянного тока. ESP32 не прочитает его напрямую, нужен преобразователь RS485. Нескольким датчикам на одной шине нужны разные адреса. Перед подключением сверьте цвета проводов.",
    "Versorgung 5 bis 30 V DC. Ein ESP32 kann ihn nicht direkt lesen, nötig ist ein RS485-Wandler. Mehrere Sensoren am selben Bus brauchen verschiedene Adressen. Aderfarben vor dem Anschluss prüfen.",
    "Alimentación de 5 a 30 V CC. Un ESP32 no puede leerlo directamente, hace falta un convertidor RS485. Varios sensores en un bus necesitan direcciones distintas. Comprueba los colores antes de conectar.",
  ],
};
