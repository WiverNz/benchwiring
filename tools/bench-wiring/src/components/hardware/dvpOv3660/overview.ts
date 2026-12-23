import type { Overview } from "../shared/contract.ts";
import { dvpCare, dvpUses } from "../shared/dvpOverview.ts";

export const overview: Overview = {
  summary: [
    "A camera with 3 megapixels for boards with a camera socket. It shows more detail than the usual 2 megapixel module.",
    "Камера на 3 мегапикселя для плат с разъёмом камеры. Деталей больше, чем у обычного модуля на 2 мегапикселя.",
    "Eine Kamera mit 3 Megapixeln für Platinen mit Kamerabuchse. Sie zeigt mehr Details als das übliche Modul mit 2 Megapixeln.",
    "Una cámara de 3 megapíxeles para placas con zócalo de cámara. Muestra más detalle que el módulo habitual de 2 megapíxeles.",
  ],
  works: [
    "Eight data lines carry the picture, three more mark the clock, lines and frames. The controller must collect all of it at once, so it needs a camera interface and enough memory for a whole picture.",
    "Снимок идёт по восьми линиям данных, ещё три отмечают такт, строки и кадры. Контроллер принимает всё сразу, поэтому нужны интерфейс камеры и память на целый снимок.",
    "Acht Datenleitungen tragen das Bild, drei weitere markieren Takt, Zeilen und Bilder. Der Controller muss alles sofort aufnehmen und braucht daher eine Kameraschnittstelle und Speicher für ein ganzes Bild.",
    "Ocho líneas de datos llevan la imagen y otras tres marcan reloj, líneas y cuadros. El controlador debe recogerlo todo a la vez, así que necesita interfaz de cámara y memoria para una imagen completa.",
  ],
  uses: dvpUses,
  care: dvpCare,
  source: "https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/",
};
