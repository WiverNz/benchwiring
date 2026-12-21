import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "xvf3800",
  mpn: ["114993701"],
  name: "ReSpeaker XVF3800",
  url: "https://wiki.seeedstudio.com/respeaker_xvf3800_introduction/",
  note: "Check revision, firmware and accessible ports.",
  grid: [260, 276],
  k: 2.725,
  terminals: [
    ["USB", 80, 250, "port", "USB-C · data + power"],
    ["AUX", 124, 262, "port", "3.5 mm audio out"],
    ["SPK", 204, 234, "port", "JST speaker output"],
  ],
  size: { mm: [102, 102], source: "verified", ref: "Seeed product page, version with case", at: [33, 16, 643, 643] },
  about: {
    manufacturer: "Seeed Studio",
    model: "ReSpeaker XMOS XVF3800 with enclosure",
    category: "audio",
    level: "partial",
    supply: "USB-C power and data",
    limitations: "Check enclosure access and firmware. No assumed XIAO, I²S or I²C header. USB-C cable unconfirmed.",
  },
  caption: "Microphone array",
  overview,
  artwork: {
    source: "[Seeed wiki](https://wiki.seeedstudio.com/respeaker_xvf3800_introduction/)",
    detail: "Round enclosure, light ring and edge ports. Speaker access through the enclosure is unconfirmed",
  },
  texts: {
    "Check revision, firmware and accessible ports.": ["Сверьте ревизию, прошивку и доступные разъёмы.", "Revision, Firmware und zugängliche Anschlüsse prüfen.", "Comprueba revisión, firmware y puertos accesibles."],
    "Microphone array": ["Микрофонный массив", "Mikrofonarray", "Matriz de micrófonos"],
    "ReSpeaker XMOS XVF3800 with enclosure": ["ReSpeaker XMOS XVF3800 в корпусе", "ReSpeaker XMOS XVF3800 mit Gehäuse", "ReSpeaker XMOS XVF3800 con carcasa"],
    "USB-C · data + power": ["USB-C · данные и питание", "USB-C · Daten und Strom", "USB-C · datos y alimentación"],
    "3.5 mm audio out": ["Аудиовыход 3,5 мм", "Audioausgang 3,5 mm", "Salida de audio 3,5 mm"],
    "JST speaker output": ["JST для динамика", "JST-Lautsprecherausgang", "Salida JST para altavoz"],
  },
});
