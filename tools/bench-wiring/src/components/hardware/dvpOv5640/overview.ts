import type { Overview } from "../shared/contract.ts";
import { dvpCare, dvpUses } from "../shared/dvpOverview.ts";

export const overview: Overview = {
  summary: [
    "A camera with 5 megapixels for close pictures of leaves. Some versions can focus by themselves.",
    "Камера на 5 мегапикселей для крупных снимков листьев. Некоторые версии сами наводят резкость.",
    "Eine Kamera mit 5 Megapixeln für nahe Bilder von Blättern. Manche Ausführungen stellen selbst scharf.",
    "Una cámara de 5 megapíxeles para fotos cercanas de hojas. Algunas versiones enfocan solas.",
  ],
  works: [
    "It works like the smaller parallel cameras, with more points per picture. A module with autofocus has a tiny motor at the lens, which gets its own supply through the last two contacts of the flat cable.",
    "Работает как меньшие параллельные камеры, но даёт больше точек на снимок. В модуле с автофокусом у объектива стоит крошечный мотор. Он получает питание через два последних контакта шлейфа.",
    "Sie arbeitet wie die kleineren parallelen Kameras, mit mehr Bildpunkten. Ein Modul mit Autofokus hat am Objektiv einen winzigen Motor, der über die letzten zwei Kontakte des Flachkabels versorgt wird.",
    "Funciona como las cámaras paralelas más pequeñas, con más puntos por imagen. Un módulo con autoenfoque tiene un motor diminuto en la lente, alimentado por los dos últimos contactos del cable plano.",
  ],
  uses: dvpUses,
  care: dvpCare,
  source: "https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/",
};
