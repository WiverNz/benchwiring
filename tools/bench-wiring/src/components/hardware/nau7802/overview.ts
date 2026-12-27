import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A precise converter for kitchen-scale sensors. It turns the tiny voltage of up to two load cells into numbers for a microcontroller.",
    "Точный преобразователь для датчиков кухонных весов. Он переводит крошечное напряжение до двух тензодатчиков в числа для микроконтроллера.",
    "Ein genauer Wandler für Sensoren von Küchenwaagen. Er macht aus der winzigen Spannung von bis zu zwei Wägezellen Zahlen für einen Mikrocontroller.",
    "Un convertidor preciso para sensores de básculas de cocina. Convierte la diminuta tensión de hasta dos células de carga en números para un microcontrolador.",
  ],
  works: [
    "The board feeds the bridge of the load cell from E+ and E-. Weight bends the bar and changes the voltage between A+ and A- by a few millivolts. The chip amplifies it, converts it with 24 bits and sends it over I²C.",
    "Плата питает мост тензодатчика через E+ и E-. Вес изгибает балку и меняет напряжение между A+ и A- на несколько милливольт. Микросхема усиливает его, оцифровывает с разрядностью 24 бита и передаёт по I²C.",
    "Die Platine speist die Brücke der Wägezelle über E+ und E-. Gewicht biegt den Balken und ändert die Spannung zwischen A+ und A- um wenige Millivolt. Der Chip verstärkt sie, wandelt sie mit 24 Bit und sendet sie über I²C.",
    "La placa alimenta el puente de la célula por E+ y E-. El peso dobla la barra y cambia la tensión entre A+ y A- unos milivoltios. El chip la amplifica, la convierte con 24 bits y la envía por I²C.",
  ],
  uses: [
    "Weighing a plant pot, a water tank or food, and noticing small changes of weight over time.",
    "Взвешивание цветочного горшка, бака с водой или продуктов и наблюдение за малыми изменениями веса со временем.",
    "Einen Blumentopf, einen Wassertank oder Lebensmittel wiegen und kleine Gewichtsänderungen über die Zeit erkennen.",
    "Pesar una maceta, un depósito de agua o alimentos y notar pequeños cambios de peso con el tiempo.",
  ],
  care: [
    "Give VIN the logic level of the controller, 3.3 V for an ESP32. The excitation at E+ gives at most 10 mA for all cells together. Calibrate with a known weight. Only one board fits a bus, its address is fixed.",
    "Подавайте на VIN логический уровень контроллера, для ESP32 - 3,3 В. Выход E+ даёт не более 10 мА на все датчики вместе. Калибруйте известным грузом. На шине может быть только одна плата, адрес фиксирован.",
    "VIN bekommt den Logikpegel des Controllers, 3,3 V bei einem ESP32. E+ liefert höchstens 10 mA für alle Zellen zusammen. Mit einem bekannten Gewicht kalibrieren. Nur eine Platine pro Bus, die Adresse ist fest.",
    "Da a VIN el nivel lógico del controlador, 3,3 V con un ESP32. E+ da como máximo 10 mA para todas las células juntas. Calibra con un peso conocido. Solo cabe una placa por bus, su dirección es fija.",
  ],
};
