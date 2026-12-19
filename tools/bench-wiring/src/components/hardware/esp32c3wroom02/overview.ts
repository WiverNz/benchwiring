import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A Wi-Fi and Bluetooth LE module for products, larger than the MINI-1. Its pads are at the edge, so they are easier to solder and inspect.",
    "Модуль Wi-Fi и Bluetooth LE для готовых изделий, крупнее MINI-1. Площадки выходят на край, поэтому их проще паять и проверять.",
    "Ein Modul mit WLAN und Bluetooth LE für Produkte, größer als das MINI-1. Die Pads liegen am Rand und lassen sich leichter löten und prüfen.",
    "Un módulo con Wi-Fi y Bluetooth LE para productos, mayor que el MINI-1. Los pads están en el borde, así que es más fácil soldarlos y revisarlos.",
  ],
  works: [
    "It is soldered onto a circuit board that supplies 3.3 V, resets the chip through EN and connects the other parts.",
    "Его припаивают к печатной плате, которая даёт 3,3 В, сбрасывает чип через EN и соединяет его с остальными деталями.",
    "Es wird auf eine Platine gelötet, die 3,3 V liefert, den Chip über EN zurücksetzt und die übrigen Teile verbindet.",
    "Se suelda a una placa de circuito que da 3,3 V, reinicia el chip por EN y lo une a los demás componentes.",
  ],
  uses: [
    "First own boards and small series, where hand soldering or easy repair matters more than size.",
    "Первые собственные платы и малые серии, где ручная пайка и простой ремонт важнее размера.",
    "Erste eigene Platinen und Kleinserien, bei denen Handlöten oder einfache Reparatur wichtiger sind als die Größe.",
    "Primeras placas propias y series pequeñas, donde soldar a mano o reparar fácilmente importa más que el tamaño.",
  ],
  care: [
    "It does not fit a breadboard, its pads are 1.5 mm apart. It still uses an older chip revision than the MINI-1-N4X. Keep 15 mm around the antenna free.",
    "В макетную плату он не вставляется: шаг площадок 1,5 мм. Ревизия чипа старее, чем у MINI-1-N4X. Вокруг антенны оставьте свободными 15 мм.",
    "Es passt nicht auf ein Steckbrett, die Pads liegen 1,5 mm auseinander. Die Chiprevision ist älter als beim MINI-1-N4X. Rund um die Antenne 15 mm frei lassen.",
    "No encaja en una placa de pruebas, sus pads están a 1,5 mm. Su revisión de chip es más antigua que la del MINI-1-N4X. Deja 15 mm libres alrededor de la antena.",
  ],
};
