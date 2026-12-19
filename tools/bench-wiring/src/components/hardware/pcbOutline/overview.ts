import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "The outline of a circuit board you want to have made. Place production parts on it to see whether they fit and what is still missing.",
    "Контур печатной платы, которую вы хотите заказать. Разместите на нём серийные детали и увидите, помещаются ли они и чего не хватает.",
    "Der Umriss einer Platine, die gefertigt werden soll. Serienteile darauf zeigen, ob alles passt und was noch fehlt.",
    "El contorno de una placa que quieres fabricar. Coloca encima componentes de producción para ver si caben y qué falta.",
  ],
  works: [
    "Parts are drawn larger than on the breadboard, all at the same scale. Dashed lines between them mean that two pads belong together.",
    "Детали здесь крупнее, чем на макетной плате, но все в одном масштабе. Пунктир между ними значит, что две площадки относятся к одной цепи.",
    "Die Teile sind größer gezeichnet als am Steckbrett, alle im selben Maßstab. Gestrichelte Linien bedeuten, dass zwei Pads zusammengehören.",
    "Los componentes se dibujan más grandes que en la placa de pruebas, todos a la misma escala. Las líneas discontinuas indican que dos pads van unidos.",
  ],
  uses: [
    "A first plan for a product: board size, module position, connectors and the list of supporting parts.",
    "Первый план изделия: размер платы, место модуля, разъёмы и список вспомогательных деталей.",
    "Ein erster Plan für ein Produkt: Platinengröße, Lage des Moduls, Stecker und die Liste der Zusatzteile.",
    "Un primer plan de un producto: tamaño de la placa, posición del módulo, conectores y lista de componentes auxiliares.",
  ],
  care: [
    "This is not a layout. Traces, layers, ground areas, spacing and manufacturing rules are missing. Make them in PCB software and have the design checked before ordering.",
    "Это не разводка. Дорожек, слоёв, земляных полигонов, зазоров и правил производства здесь нет. Сделайте их в программе для печатных плат и проверьте проект до заказа.",
    "Das ist kein Layout. Leiterbahnen, Lagen, Masseflächen, Abstände und Fertigungsregeln fehlen. Diese in einer PCB-Software erstellen und vor der Bestellung prüfen lassen.",
    "Esto no es un layout. Faltan pistas, capas, planos de masa, separaciones y reglas de fabricación. Hazlo en un programa de PCB y revisa el diseño antes de pedirlo.",
  ],
};
