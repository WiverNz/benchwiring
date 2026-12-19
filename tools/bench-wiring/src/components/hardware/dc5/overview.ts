import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A placeholder for any 5 V DC supply. Use it in a plan when the real power supply is not chosen yet.",
    "Условное обозначение любого источника 5 В постоянного тока. Пригодится в плане, когда настоящий блок питания ещё не выбран.",
    "Ein Platzhalter für eine beliebige Versorgung mit 5 V DC. Nützlich in einem Plan, solange das echte Netzteil noch nicht feststeht.",
    "Un marcador para cualquier fuente de 5 V CC. Úsalo en un plan cuando aún no se ha elegido la fuente real.",
  ],
  works: [
    "It stands for two wires: plus with 5 V and minus as the return. Current flows only when both are connected.",
    "Он обозначает два провода: плюс 5 В и минус, обратный провод. Ток идёт, только когда подключены оба.",
    "Er steht für zwei Leitungen: Plus mit 5 V und Minus als Rückleiter. Strom fließt nur, wenn beide angeschlossen sind.",
    "Representa dos cables: el positivo con 5 V y el negativo como retorno. La corriente circula solo si ambos están conectados.",
  ],
  uses: [
    "Planning supplies for modules and small loads.",
    "Планирование питания модулей и небольших нагрузок.",
    "Versorgungen für Module und kleine Lasten planen.",
    "Planear la alimentación de módulos y cargas pequeñas.",
  ],
  care: [
    "It describes no real product, so its current limit is unknown. Replace it with the actual supply and measure that before connecting anything.",
    "Это не реальный товар, поэтому допустимый ток неизвестен. Замените его настоящим источником и измерьте его до подключения.",
    "Er beschreibt kein echtes Produkt, die Strombelastbarkeit ist also unbekannt. Durch die tatsächliche Versorgung ersetzen und diese vor dem Anschluss messen.",
    "No describe un producto real, así que su corriente máxima se desconoce. Cámbialo por la fuente real y mídela antes de conectar nada.",
  ],
};
