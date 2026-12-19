import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A wall adapter that supplies 12 V DC with up to 2 A. It feeds sensors and modules that need more than USB can give.",
    "Сетевой адаптер на 12 В постоянного тока, до 2 А. Он питает датчики и модули, которым не хватает USB.",
    "Ein Steckernetzteil mit 12 V DC und bis zu 2 A. Es versorgt Sensoren und Module, denen USB nicht reicht.",
    "Un adaptador de red que da 12 V CC y hasta 2 A. Alimenta sensores y módulos que necesitan más de lo que ofrece el USB.",
  ],
  works: [
    "It converts mains voltage into a fixed low DC voltage. The round plug carries plus and minus in one connector.",
    "Он превращает сетевое напряжение в постоянное низкое. Круглый штекер несёт плюс и минус в одном разъёме.",
    "Es wandelt Netzspannung in eine feste niedrige Gleichspannung. Der runde Stecker führt Plus und Minus in einem Anschluss.",
    "Convierte la tensión de red en una tensión continua baja y fija. El conector redondo lleva positivo y negativo en una sola clavija.",
  ],
  uses: [
    "Powering RS485 sensors, relays and other 12 V devices through a screw terminal adapter.",
    "Питание датчиков RS485, реле и других устройств на 12 В через переходник с винтовыми клеммами.",
    "RS485-Sensoren, Relais und andere 12-V-Geräte über einen Adapter mit Schraubklemmen versorgen.",
    "Alimentar sensores RS485, relés y otros equipos de 12 V con un adaptador de bornes.",
  ],
  care: [
    "Measure voltage and polarity before the first connection. 12 V destroys an ESP32 and the DFR0523 pump. Work on the wiring only when it is unplugged.",
    "Перед первым подключением измерьте напряжение и полярность. 12 В выведут из строя ESP32 и насос DFR0523. Проводку меняйте только при отключённом адаптере.",
    "Vor dem ersten Anschluss Spannung und Polarität messen. 12 V zerstören einen ESP32 und die Pumpe DFR0523. Nur bei gezogenem Netzteil verdrahten.",
    "Mide la tensión y la polaridad antes de la primera conexión. 12 V destruyen un ESP32 y la bomba DFR0523. Cambia el cableado solo con el adaptador desenchufado.",
  ],
};
