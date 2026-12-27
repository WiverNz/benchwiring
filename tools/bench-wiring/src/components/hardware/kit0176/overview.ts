import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small scale to build, up to 1 kg. Its board reads the load cell itself and tells a microcontroller the weight over I²C.",
    "Небольшие весы для сборки, до 1 кг. Их плата сама опрашивает тензодатчик и сообщает вес микроконтроллеру по I²C.",
    "Eine kleine Waage zum Aufbauen, bis 1 kg. Ihre Platine liest die Wägezelle selbst und meldet das Gewicht über I²C an einen Mikrocontroller.",
    "Una pequeña báscula para montar, hasta 1 kg. Su placa lee la célula de carga y comunica el peso a un microcontrolador por I²C.",
  ],
  works: [
    "The load cell sits between two acrylic plates. Weight bends it a little. An HX711 on the board measures that, a second chip turns it into a weight and answers on I²C. CAL calibrates and RST sets zero.",
    "Тензодатчик стоит между двумя акриловыми пластинами. Вес слегка изгибает его. HX711 на плате измеряет изгиб, вторая микросхема переводит его в вес и отвечает по I²C. CAL калибрует, RST обнуляет.",
    "Die Wägezelle sitzt zwischen zwei Acrylplatten. Gewicht biegt sie ein wenig. Ein HX711 auf der Platine misst das, ein zweiter Chip rechnet daraus das Gewicht und antwortet über I²C. CAL kalibriert, RST setzt null.",
    "La célula de carga está entre dos placas de acrílico. El peso la dobla un poco. Un HX711 de la placa lo mide, un segundo chip lo convierte en peso y responde por I²C. CAL calibra y RST pone a cero.",
  ],
  uses: [
    "Weighing a small pot, seeds, letters or food without writing a driver for the HX711.",
    "Взвешивание небольшого горшка, семян, писем или продуктов без собственного драйвера для HX711.",
    "Einen kleinen Topf, Samen, Briefe oder Lebensmittel wiegen, ohne einen Treiber für den HX711 zu schreiben.",
    "Pesar una maceta pequeña, semillas, cartas o alimentos sin escribir un controlador para el HX711.",
  ],
  care: [
    "Keep the load below 1 kg. Up to 4 boards share one bus with addresses set by A0 and A1, a new address works after a power cycle. Check the labels of the board before wiring.",
    "Держите нагрузку ниже 1 кг. До 4 плат работают на одной шине с адресами, заданными A0 и A1, новый адрес действует после перезапуска питания. Перед подключением сверьтесь с надписями на плате.",
    "Die Last unter 1 kg halten. Bis zu 4 Platinen teilen einen Bus mit Adressen über A0 und A1, eine neue Adresse gilt nach einem Neustart der Versorgung. Vor dem Anschluss die Beschriftung prüfen.",
    "Mantén la carga por debajo de 1 kg. Hasta 4 placas comparten un bus con direcciones fijadas por A0 y A1, una dirección nueva vale tras cortar la alimentación. Revisa la serigrafía antes de conectar.",
  ],
};
