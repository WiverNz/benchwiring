import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "The PCA9548 routes a controller bus to independent downstream I2C ports.",
    "Модуль PCA9548 направляет сигналы контроллера на независимые порты I2C.",
    "Der PCA9548 leitet den Bus des Controllers an getrennte I2C-Anschlüsse.",
    "El PCA9548 conecta el bus del controlador a canales independientes de I2C.",
  ],
  works: [
    "Check pull-ups on each branch and select the active channel in the diagram.",
    "Проверьте подтяжки на каждой ветви и выберите активный канал на схеме.",
    "Die Pull-ups an jedem Zweig prüfen und den aktiven Kanal im Plan wählen.",
    "Revisa las resistencias de cada rama y selecciona el canal activo del esquema.",
  ],
  uses: [
    "Put sensors with the same fixed address on different channels.",
    "Разнесите датчики с одинаковым адресом по разным каналам.",
    "Sensoren mit derselben festen Adresse auf verschiedene Kanäle verteilen.",
    "Separa en canales distintos los sensores con la misma dirección fija.",
  ],
  care: [
    "With power off, match the contact labels to the part. The drawing shows functions, not a drilling template.",
    "Без питания сверьте маркировку контактов с деталью. Схема показывает функции, размеры условны.",
    "Die Anschlüsse stromlos mit dem Bauteil abgleichen. Die Zeichnung ist keine Bohrschablone.",
    "Sin alimentación, compara los contactos con la pieza. El dibujo no es una plantilla de montaje.",
  ],
};
