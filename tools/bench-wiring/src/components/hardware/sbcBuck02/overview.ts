import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "The SBC-Buck02 steps a higher DC supply down to a fixed output of 5 V.",
    "Модуль SBC-Buck02 понижает постоянное напряжение до фиксированных 5 В.",
    "Der SBC-Buck02 senkt eine höhere Gleichspannung auf eine feste Spannung von 5 V.",
    "El SBC-Buck02 reduce una tensión continua a una salida fija de 5 V.",
  ],
  works: [
    "Keep the common return connected and check cooling before applying a load.",
    "Проверьте общий обратный провод и охлаждение до подключения нагрузки.",
    "Den gemeinsamen Rückleiter und die Kühlung vor dem Anschluss der Last prüfen.",
    "Revisa el retorno común y la refrigeración antes de conectar la carga.",
  ],
  uses: [
    "Power a low voltage branch from a higher voltage DC rail.",
    "Запитайте низковольтную ветвь от шины большего напряжения.",
    "Einen Niederspannungszweig aus einer höheren Gleichspannung versorgen.",
    "Alimenta una rama de baja tensión desde una línea de mayor tensión.",
  ],
  care: [
    "With power off, match the contact labels to the part. The drawing shows functions, not a drilling template.",
    "Без питания сверьте маркировку контактов с деталью. Схема показывает функции, размеры условны.",
    "Die Anschlüsse stromlos mit dem Bauteil abgleichen. Die Zeichnung ist keine Bohrschablone.",
    "Sin alimentación, compara los contactos con la pieza. El dibujo no es una plantilla de montaje.",
  ],
};
