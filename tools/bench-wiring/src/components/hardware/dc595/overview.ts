import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A desktop power supply with 5.95 V DC and up to 3 A. It suits loads such as the DFR0523 pump that draw a lot of current.",
    "Настольный блок питания на 5,95 В постоянного тока, до 3 А. Подходит для нагрузок с большим током, например насоса DFR0523.",
    "Ein Tischnetzteil mit 5,95 V DC und bis zu 3 A. Es passt zu Lasten mit hohem Strom wie der Pumpe DFR0523.",
    "Una fuente de sobremesa de 5,95 V CC y hasta 3 A. Sirve para cargas con mucha corriente, como la bomba DFR0523.",
  ],
  works: [
    "It converts mains voltage into a fixed low DC voltage. The round plug carries plus and minus in one connector.",
    "Он превращает сетевое напряжение в постоянное низкое. Круглый штекер несёт плюс и минус в одном разъёме.",
    "Es wandelt Netzspannung in eine feste niedrige Gleichspannung. Der runde Stecker führt Plus und Minus in einem Anschluss.",
    "Convierte la tensión de red en una tensión continua baja y fija. El conector redondo lleva positivo y negativo en una sola clavija.",
  ],
  uses: [
    "A separate supply for a pump or motor, so that its current does not disturb the controller.",
    "Отдельное питание насоса или мотора, чтобы их ток не мешал контроллеру.",
    "Eine eigene Versorgung für Pumpe oder Motor, damit deren Strom den Controller nicht stört.",
    "Una fuente aparte para una bomba o un motor, para que su corriente no moleste al controlador.",
  ],
  care: [
    "The plug is 5.5 × 2.5 mm and does not match a 5.5 × 2.1 mm jack. Use rated wires and terminals, not a breadboard. Measure polarity first.",
    "Штекер 5,5 × 2,5 мм не подходит к гнезду 5,5 × 2,1 мм. Используйте провода и клеммы на нужный ток, а не макетную плату. Сначала измерьте полярность.",
    "Der Stecker misst 5,5 × 2,5 mm und passt nicht zu einer Buchse mit 5,5 × 2,1 mm. Geeignete Leitungen und Klemmen nutzen, kein Steckbrett. Zuerst die Polarität messen.",
    "La clavija es de 5,5 × 2,5 mm y no encaja en un conector de 5,5 × 2,1 mm. Usa cables y bornes adecuados, no una placa de pruebas. Mide antes la polaridad.",
  ],
};
